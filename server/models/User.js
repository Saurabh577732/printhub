const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const PERMISSIONS = ['MANAGE_ORDERS','MANAGE_CUSTOMERS','MANAGE_PRICING','MANAGE_PAYMENTS','MANAGE_SERVICES','VIEW_REPORTS','MANAGE_ADMINS'];

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['customer', 'admin', 'superadmin'], default: 'customer', index: true },
  permissions: [{ type: String, enum: PERMISSIONS }],
  isActive: { type: Boolean, default: true },
  refreshTokenHash: { type: String, select: false },
  resetTokenHash: { type: String, select: false },
  resetTokenExpires: { type: Date, select: false },
  lastLoginAt: Date,
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
userSchema.methods.comparePassword = function (plain) { return bcrypt.compare(plain, this.password); };
userSchema.methods.toSafe = function () {
  const o = this.toObject();
  delete o.password; delete o.refreshTokenHash; delete o.resetTokenHash; delete o.resetTokenExpires; delete o.__v;
  return o;
};

module.exports = mongoose.model('User', userSchema);
module.exports.PERMISSIONS = PERMISSIONS;
