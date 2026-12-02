const mongoose = require('mongoose');
const STATUSES = ['Order Placed','Payment Confirmed','Order Accepted','Printing in Progress','Quality Check','Ready for Pickup','Out for Delivery','Delivered','Cancelled'];
const s = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ type: mongoose.Schema.Types.ObjectId, ref: 'OrderItem' }],
  fulfillment: { type: String, enum: ['pickup', 'delivery'], required: true },
  address: { name: String, phone: String, line1: String, line2: String, city: String, state: String, pincode: String },
  breakdown: {
    printing: Number, binding: Number, lamination: Number, packaging: Number,
    delivery: Number, discount: Number, taxable: Number, tax: Number, total: Number,
  },
  coupon: String,
  paymentMethod: { type: String, enum: ['online', 'cod', 'store'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'], default: 'pending' },
  payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  status: { type: String, enum: STATUSES, default: 'Order Placed', index: true },
  statusHistory: [{ status: String, at: { type: Date, default: Date.now }, by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, note: String }],
}, { timestamps: true });
s.index({ user: 1, createdAt: -1 });
s.index({ createdAt: -1 });
module.exports = mongoose.model('Order', s);
module.exports.STATUSES = STATUSES;
