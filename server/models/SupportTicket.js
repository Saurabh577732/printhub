const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },   // optional for guests
  name: String, email: String,
  subject: { type: String, required: true, maxlength: 150 },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open', index: true },
  messages: [{ from: { type: String, enum: ['customer', 'staff'] }, text: { type: String, maxlength: 2000 }, at: { type: Date, default: Date.now } }],
}, { timestamps: true });
module.exports = mongoose.model('SupportTicket', s);
