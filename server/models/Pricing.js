const mongoose = require('mongoose');
// Price of ONE printed side for a combination of options.
const s = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true, index: true },
  paperSize: { type: String, required: true },
  paperType: { type: String, required: true },
  colorMode: { type: String, enum: ['bw', 'color'], required: true },
  pricePerSide: { type: Number, required: true, min: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
s.index({ service: 1, paperSize: 1, paperType: 1, colorMode: 1 }, { unique: true });
module.exports = mongoose.model('Pricing', s);
