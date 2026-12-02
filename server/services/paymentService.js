const crypto = require('crypto');
const Razorpay = require('razorpay');
const ApiError = require('../utils/ApiError');

let client;
function rz() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_ID.includes('xxxx'))
    throw new ApiError(503, 'Online payment is not configured. Add Razorpay test keys to server/.env');
  if (!client) client = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  return client;
}
const createOrder = (amountRupees, receipt) => rz().orders.create({ amount: Math.round(amountRupees * 100), currency: 'INR', receipt });
const verifySignature = (orderId, paymentId, signature) => {
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');
  const a = Buffer.from(expected); const b = Buffer.from(String(signature || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const refund = (paymentId, amountRupees) => rz().payments.refund(paymentId, { amount: Math.round(amountRupees * 100) });
module.exports = { createOrder, verifySignature, refund };
