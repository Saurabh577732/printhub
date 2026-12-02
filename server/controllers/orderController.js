const Cart = require('../models/Cart');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Address = require('../models/Address');
const Coupon = require('../models/Coupon');
const Payment = require('../models/Payment');
const User = require('../models/User');
const UploadedFile = require('../models/UploadedFile');
const Notification = require('../models/Notification');
const WebsiteSettings = require('../models/WebsiteSettings');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const genOrderId = require('../utils/orderId');
const logActivity = require('../utils/logActivity');
const { calculate } = require('../services/priceService');
const { sendMail, templates } = require('../services/emailService');
const streamInvoice = require('../services/invoiceService');
const payments = require('../services/paymentService');

const isStaff = (u) => u.role !== 'customer';

async function pushStatus(order, status, by, note) {
  order.status = status; order.statusHistory.push({ status, by, note });
}
async function notify(order, status) {
  const user = await User.findById(order.user);
  await Notification.create({ user: order.user, type: 'order', message: `Order ${order.orderId} is now: ${status}`, link: `/orders/${order._id}` });
  if (user) sendMail({ to: user.email, ...templates.status(user, order) });
}

exports.create = asyncHandler(async (req, res) => {
  const { fulfillment, addressId, paymentMethod, couponCode } = req.body;
  const settings = await WebsiteSettings.get();
  if (paymentMethod === 'cod' && !settings.codEnabled) throw new ApiError(400, 'Cash on delivery is not available');
  if (paymentMethod === 'store' && !settings.payAtStoreEnabled) throw new ApiError(400, 'Pay at store is not available');
  if (paymentMethod === 'cod' && fulfillment !== 'delivery') throw new ApiError(400, 'Cash on delivery needs the delivery option');
  if (paymentMethod === 'store' && fulfillment !== 'pickup') throw new ApiError(400, 'Pay at store needs the pickup option');

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.service').populate('items.file');
  if (!cart || !cart.items.length) throw new ApiError(400, 'Your cart is empty');

  let address;
  if (fulfillment === 'delivery') {
    const a = await Address.findOne({ _id: addressId, user: req.user._id });
    if (!a) throw new ApiError(400, 'Choose a delivery address');
    address = { name: a.name, phone: a.phone, line1: a.line1, line2: a.line2, city: a.city, state: a.state, pincode: a.pincode };
  }

  const coupon = couponCode ? await Coupon.findOne({ code: String(couponCode).toUpperCase() }) : null;
  if (couponCode && !coupon) throw new ApiError(400, 'Coupon code not found');
  const quote = await calculate({ items: cart.items, settings, fulfillment, coupon });

  if (coupon) { // atomic: respects usage limit even with simultaneous orders
    const ok = await Coupon.findOneAndUpdate({ _id: coupon._id, $or: [{ usageLimit: 0 }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] }, { $inc: { usedCount: 1 } });
    if (!ok) throw new ApiError(400, 'This coupon has been fully used');
  }

  const order = new Order({
    orderId: genOrderId(), user: req.user._id, fulfillment, address, breakdown: quote.breakdown, coupon: coupon?.code,
    paymentMethod, statusHistory: [{ status: 'Order Placed', by: req.user._id }],
  });
  const items = await OrderItem.insertMany(cart.items.map((it, i) => ({
    order: order._id, service: it.service._id, serviceName: it.service.name, file: it.file?._id, fileName: it.file?.originalName,
    options: it.options.toObject ? it.options.toObject() : it.options, pages: it.pages, copies: it.copies, lineTotal: quote.lines[i].lineTotal,
  })));
  order.items = items.map((i) => i._id);

  if (paymentMethod !== 'online') {
    const p = await Payment.create({ order: order._id, user: req.user._id, amount: quote.breakdown.total, method: paymentMethod, status: 'pending_offline' });
    order.payment = p._id;
  }
  await order.save();

  const keep = new Date(Date.now() + settings.retentionDays * 86400000);
  await UploadedFile.updateMany({ _id: { $in: cart.items.map((i) => i.file?._id).filter(Boolean) } }, { status: 'attached', expiresAt: keep });
  cart.items = []; await cart.save();

  await Notification.create({ user: req.user._id, type: 'order', message: `Order ${order.orderId} placed`, link: `/orders/${order._id}` });
  sendMail({ to: req.user.email, ...templates.orderPlaced(req.user, order) });
  res.status(201).json({ order });
});

exports.mine = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = 10;
  const q = { user: req.user._id }; if (req.query.status) q.status = req.query.status;
  const [orders, total] = await Promise.all([Order.find(q).sort('-createdAt').skip((page - 1) * limit).limit(limit), Order.countDocuments(q)]);
  res.json({ orders, total, pages: Math.ceil(total / limit) });
});

exports.getOne = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('items').populate('payment').populate('user', 'name email phone');
  if (!order) throw new ApiError(404, 'Order not found');
  if (!isStaff(req.user) && String(order.user._id) !== String(req.user._id)) throw new ApiError(404, 'Order not found');
  res.json({ order });
});

exports.cancel = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  const settings = await WebsiteSettings.get();
  if (!settings.cancelWindowStatuses.includes(order.status)) throw new ApiError(400, `Orders cannot be cancelled once they reach "${order.status}"`);
  let note = 'Cancelled by customer';
  if (order.paymentStatus === 'paid' && order.paymentMethod === 'online') {
    const p = await Payment.findById(order.payment);
    try {
      const r = await payments.refund(p.razorpayPaymentId, order.breakdown.total);
      p.refunds.push({ razorpayRefundId: r.id, amount: order.breakdown.total, reason: 'Order cancelled', by: req.user._id }); p.status = 'refunded'; await p.save();
      order.paymentStatus = 'refunded'; note += ' (refund initiated)';
    } catch (e) { note += ' (refund needs manual action)'; }
  }
  if (order.coupon) await Coupon.updateOne({ code: order.coupon, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
  await pushStatus(order, 'Cancelled', req.user._id, note); await order.save();
  notify(order, 'Cancelled');
  res.json({ order });
});

exports.invoice = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('items');
  if (!order) throw new ApiError(404, 'Order not found');
  if (!isStaff(req.user) && String(order.user) !== String(req.user._id)) throw new ApiError(404, 'Order not found');
  const user = await User.findById(order.user);
  streamInvoice(res, order, order.items, user, await WebsiteSettings.get());
});

// ----- admin
exports.adminList = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = Math.min(50, Number(req.query.limit) || 15);
  const q = {};
  if (req.query.status) q.status = req.query.status;
  if (req.query.paymentStatus) q.paymentStatus = req.query.paymentStatus;
  if (req.query.search) {
    const s = String(req.query.search).trim().slice(0, 50).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const users = await User.find({ $or: [{ name: new RegExp(s, 'i') }, { email: new RegExp(s, 'i') }] }).select('_id');
    q.$or = [{ orderId: new RegExp(s, 'i') }, { user: { $in: users.map((u) => u._id) } }];
  }
  const sortMap = { newest: '-createdAt', oldest: 'createdAt', amount_high: '-breakdown.total', amount_low: 'breakdown.total' };
  const [orders, total] = await Promise.all([
    Order.find(q).sort(sortMap[req.query.sort] || '-createdAt').skip((page - 1) * limit).limit(limit).populate('user', 'name email'),
    Order.countDocuments(q),
  ]);
  res.json({ orders, total, pages: Math.ceil(total / limit) });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.status === 'Cancelled' || order.status === 'Delivered') throw new ApiError(400, `This order is already ${order.status.toLowerCase()}`);
  if (order.fulfillment === 'pickup' && status === 'Out for Delivery') throw new ApiError(400, 'Pickup orders cannot be set to Out for Delivery');
  if (order.fulfillment === 'delivery' && status === 'Ready for Pickup') throw new ApiError(400, 'Delivery orders cannot be set to Ready for Pickup');
  if (status === 'Cancelled') throw new ApiError(400, 'Use the cancel option for cancellations');
  if (order.paymentMethod === 'online' && order.paymentStatus !== 'paid' && status !== 'Order Placed') throw new ApiError(400, 'Online payment is not confirmed yet');
  await pushStatus(order, status, req.user._id, note);
  if (status === 'Delivered' && order.paymentMethod !== 'online' && order.paymentStatus === 'pending') {
    order.paymentStatus = 'paid'; await Payment.updateOne({ _id: order.payment }, { status: 'paid' });
  }
  await order.save(); logActivity(req, 'order.status', order.orderId, { status });
  notify(order, status);
  res.json({ order });
});

exports.adminCancel = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (['Delivered', 'Cancelled'].includes(order.status)) throw new ApiError(400, 'This order can no longer be cancelled');
  await pushStatus(order, 'Cancelled', req.user._id, req.body.note || 'Cancelled by staff');
  if (order.coupon) await Coupon.updateOne({ code: order.coupon, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
  await order.save(); logActivity(req, 'order.cancel', order.orderId); notify(order, 'Cancelled');
  res.json({ order, message: order.paymentStatus === 'paid' ? 'Cancelled. Issue a refund from Payments if needed' : 'Cancelled' });
});
