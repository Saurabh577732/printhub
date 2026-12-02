const Order = require('../models/Order');
const Payment = require('../models/Payment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const svc = require('../services/paymentService');
const logActivity = require('../utils/logActivity');

exports.createRazorpayOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.orderId, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.paymentMethod !== 'online') throw new ApiError(400, 'This order is not an online payment order');
  if (order.paymentStatus === 'paid') throw new ApiError(400, 'This order is already paid');
  if (order.status === 'Cancelled') throw new ApiError(400, 'This order was cancelled');
  const rzOrder = await svc.createOrder(order.breakdown.total, order.orderId); // amount comes from DB, never from the browser
  const p = await Payment.create({ order: order._id, user: req.user._id, amount: order.breakdown.total, method: 'online', razorpayOrderId: rzOrder.id, status: 'created' });
  order.payment = p._id; await order.save();
  res.json({ keyId: process.env.RAZORPAY_KEY_ID, razorpayOrderId: rzOrder.id, amount: rzOrder.amount, currency: rzOrder.currency, orderId: order.orderId });
});

exports.verify = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const p = await Payment.findOne({ razorpayOrderId: razorpay_order_id, user: req.user._id });
  if (!p) throw new ApiError(404, 'Payment not found');
  if (p.status === 'paid') return res.json({ message: 'Already confirmed' });
  if (!svc.verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
    p.status = 'failed'; p.failureReason = 'Signature mismatch'; await p.save();
    throw new ApiError(400, 'Payment could not be verified');
  }
  p.status = 'paid'; p.razorpayPaymentId = razorpay_payment_id; p.signatureVerified = true; await p.save();
  const order = await Order.findById(p.order);
  order.paymentStatus = 'paid';
  if (order.status === 'Order Placed') { order.status = 'Payment Confirmed'; order.statusHistory.push({ status: 'Payment Confirmed', note: 'Online payment verified' }); }
  await order.save();
  res.json({ message: 'Payment confirmed', order });
});

exports.reportFailure = asyncHandler(async (req, res) => {
  const p = await Payment.findOne({ razorpayOrderId: req.body.razorpay_order_id, user: req.user._id });
  if (p && p.status === 'created') { p.status = 'failed'; p.failureReason = String(req.body.reason || 'Payment failed').slice(0, 200); await p.save(); await Order.updateOne({ _id: p.order, paymentStatus: 'pending' }, { paymentStatus: 'failed' }); }
  res.json({ message: 'Recorded' });
});

exports.mine = asyncHandler(async (req, res) =>
  res.json({ payments: await Payment.find({ user: req.user._id }).sort('-createdAt').limit(100).populate('order', 'orderId') }));

exports.adminList = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = 15;
  const q = {}; if (req.query.status) q.status = req.query.status; if (req.query.method) q.method = req.query.method;
  const [payments, total] = await Promise.all([
    Payment.find(q).sort('-createdAt').skip((page - 1) * limit).limit(limit).populate('order', 'orderId').populate('user', 'name email'),
    Payment.countDocuments(q)]);
  res.json({ payments, total, pages: Math.ceil(total / limit) });
});

exports.refund = asyncHandler(async (req, res) => {
  const p = await Payment.findById(req.params.id);
  if (!p) throw new ApiError(404, 'Payment not found');
  if (!['paid', 'partially_refunded'].includes(p.status)) throw new ApiError(400, 'Only paid payments can be refunded');
  const done = p.refunds.reduce((s, r) => s + r.amount, 0);
  const amount = Number(req.body.amount);
  if (!amount || amount <= 0 || amount + done > p.amount + 0.001) throw new ApiError(400, `Refund must be between ₹0.01 and ₹${(p.amount - done).toFixed(2)}`);
  let refundId = 'manual';
  if (p.method === 'online') refundId = (await svc.refund(p.razorpayPaymentId, amount)).id;
  p.refunds.push({ razorpayRefundId: refundId, amount, reason: String(req.body.reason || '').slice(0, 200), by: req.user._id });
  const full = Math.abs(done + amount - p.amount) < 0.01;
  p.status = full ? 'refunded' : 'partially_refunded'; await p.save();
  await Order.updateOne({ _id: p.order }, { paymentStatus: full ? 'refunded' : 'partially_refunded' });
  logActivity(req, 'payment.refund', String(p._id), { amount });
  res.json({ payment: p });
});
