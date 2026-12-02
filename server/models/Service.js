const mongoose = require('mongoose');
const s = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  category: { type: String, enum: ['document', 'book', 'photo', 'certificate', 'additional'], required: true, index: true },
  description: { type: String, default: '' },
  // Options the customer may pick for this service (all managed by admin)
  paperSizes: [String],
  paperTypes: [String],
  bindings: [String],      // e.g. none, spiral, soft, hard
  laminations: [String],   // e.g. none, matte, glossy
  allowColor: { type: Boolean, default: true },
  allowDouble: { type: Boolean, default: true },
  requiresFile: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true, index: true },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });
module.exports = mongoose.model('Service', s);
