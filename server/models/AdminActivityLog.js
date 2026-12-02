const mongoose = require('mongoose');
const s = new mongoose.Schema({
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  action: { type: String, required: true },
  target: String,
  meta: Object,
  ip: String,
}, { timestamps: true });
s.index({ createdAt: -1 });
module.exports = mongoose.model('AdminActivityLog', s);
