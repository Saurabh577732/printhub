const mongoose = require('mongoose');
const itemSchema = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  file: { type: mongoose.Schema.Types.ObjectId, ref: 'UploadedFile' },
  options: {
    paperSize: String, paperType: String,
    colorMode: { type: String, enum: ['bw', 'color'], default: 'bw' },
    sided: { type: String, enum: ['single', 'double'], default: 'single' },
    binding: { type: String, default: 'none' },
    lamination: { type: String, default: 'none' },
    pageRange: String,
    notes: { type: String, maxlength: 500 },
  },
  pages: { type: Number, required: true, min: 1 },
  copies: { type: Number, required: true, min: 1, max: 1000 },
});
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [itemSchema],
}, { timestamps: true });
module.exports = mongoose.model('Cart', s);
