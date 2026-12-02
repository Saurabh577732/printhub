const mongoose = require('mongoose');
const s = new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  siteName: { type: String, default: 'PrintHub' },
  tagline: { type: String, default: 'Upload. Configure. We print.' },
  contactEmail: { type: String, default: 'hello@printhub.local' },
  contactPhone: { type: String, default: '+91 90000 00000' },
  address: { type: String, default: '12, Printers Lane, Bengaluru, Karnataka 560001' },
  currency: { type: String, default: 'INR' },
  maxFileSizeMB: { type: Number, default: 50 },
  allowedExtensions: { type: [String], default: ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'] },
  retentionDays: { type: Number, default: 30 },
  cancelWindowStatuses: { type: [String], default: ['Order Placed', 'Payment Confirmed', 'Order Accepted'] },
  codEnabled: { type: Boolean, default: true },
  payAtStoreEnabled: { type: Boolean, default: true },
  pricing: {
    doubleSidedDiscountPercent: { type: Number, default: 10 },
    binding: { type: Map, of: Number, default: { none: 0, spiral: 40, soft: 60, hard: 150 } },
    lamination: { type: Map, of: Number, default: { none: 0, matte: 20, glossy: 20 } },
    specialPaper: { type: Map, of: Number, default: {} },
    packagingCharge: { type: Number, default: 15 },
    deliveryCharge: { type: Number, default: 50 },
    freeDeliveryAbove: { type: Number, default: 999 },
    taxPercent: { type: Number, default: 18 },
  },
}, { timestamps: true });
s.statics.get = async function () {
  let d = await this.findOne({ key: 'main' });
  if (!d) d = await this.create({ key: 'main' });
  return d;
};
module.exports = mongoose.model('WebsiteSettings', s);
