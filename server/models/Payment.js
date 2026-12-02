const mongoose = require('mongoose');
const s = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true },        // in rupees
  currency: { type: String, default: 'INR' },
  method: { type: String, enum: ['online', 'cod', 'store'], default: 'online' },
  razorpayOrderId: { type: String, index: true },
  razorpayPaymentId: String,
  signatureVerified: { type: Boolean, default: false },
  status: { type: String, enum: ['created', 'paid', 'failed', 'refunded', 'partially_refunded', 'pending_offline'], default: 'created' },
  failureReason: String,
  refunds: [{ razorpayRefundId: String, amount: Number, reason: String, at: { type: Date, default: Date.now }, by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } }],
}, { timestamps: true });
module.exports = mongoose.model('Payment', s);
