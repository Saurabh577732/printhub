const mongoose = require('mongoose');
const s = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  originalName: { type: String, required: true },
  storedName: { type: String, required: true, unique: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  pageCount: { type: Number, default: null },   // null = customer must enter it
  status: { type: String, enum: ['temp', 'attached', 'deleted'], default: 'temp', index: true },
  scanStatus: { type: String, enum: ['skipped', 'clean', 'infected'], default: 'skipped' },
  expiresAt: { type: Date, index: true },
}, { timestamps: true });
module.exports = mongoose.model('UploadedFile', s);
