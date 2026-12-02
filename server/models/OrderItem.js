const mongoose = require('mongoose');
const s = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', index: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  serviceName: String,
  file: { type: mongoose.Schema.Types.ObjectId, ref: 'UploadedFile' },
  fileName: String,
  options: Object,
  pages: Number,
  copies: Number,
  lineTotal: Number,
}, { timestamps: true });
module.exports = mongoose.model('OrderItem', s);
