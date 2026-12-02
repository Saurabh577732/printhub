const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { setAuthCookies, clearAuthCookies, sha256 } = require('../utils/tokens');
const { sendMail, templates } = require('../services/emailService');
const env = require('../config/env');

async function startSession(res, user) {
  const refresh = setAuthCookies(res, user);
  await User.updateOne({ _id: user._id }, { refreshTokenHash: sha256(refresh), lastLoginAt: new Date() });
}

exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (await User.findOne({ email: String(email).toLowerCase() })) throw new ApiError(409, 'An account with this email already exists');
  const user = await User.create({ name, email, phone, password, role: 'customer' });
  await startSession(res, user);
  sendMail({ to: user.email, ...templates.welcome(user) });
  res.status(201).json({ user: user.toSafe() });
});

const loginWith = (adminOnly) => asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) throw new ApiError(401, 'Email or password is incorrect');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated. Contact support');
  const isStaff = user.role !== 'customer';
  if (adminOnly && !isStaff) throw new ApiError(403, 'This login is for staff only');
  if (!adminOnly && isStaff) throw new ApiError(403, 'Staff members should use the admin login page');
  await startSession(res, user);
  res.json({ user: user.toSafe() });
});
exports.login = loginWith(false);
exports.adminLogin = loginWith(true);

exports.refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new ApiError(401, 'Please log in');
  let p; try { p = jwt.verify(token, process.env.JWT_REFRESH_SECRET); } catch { throw new ApiError(401, 'Session expired'); }
  const user = await User.findById(p.id).select('+refreshTokenHash');
  if (!user || !user.isActive || user.refreshTokenHash !== sha256(token)) { clearAuthCookies(res); throw new ApiError(401, 'Please log in again'); }
  await startSession(res, user);
  res.json({ user: user.toSafe() });
});

exports.logout = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) { try { const p = jwt.verify(token, process.env.JWT_REFRESH_SECRET); await User.updateOne({ _id: p.id }, { $unset: { refreshTokenHash: 1 } }); } catch { /* ignore */ } }
  clearAuthCookies(res);
  res.json({ message: 'Logged out' });
});

exports.me = asyncHandler(async (req, res) => res.json({ user: req.user.toSafe() }));

exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (user && user.isActive) {
    const raw = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = sha256(raw); user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
    const link = `${env.clientUrl}/reset-password/${raw}`;
    await sendMail({ to: user.email, ...templates.reset(user, link) });
  }
  res.json({ message: 'If that email is registered, a reset link has been sent' }); // same answer either way
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ resetTokenHash: sha256(req.params.token), resetTokenExpires: { $gt: new Date() } }).select('+resetTokenHash +resetTokenExpires');
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired');
  user.password = req.body.password; user.resetTokenHash = undefined; user.resetTokenExpires = undefined; user.refreshTokenHash = undefined;
  await user.save();
  res.json({ message: 'Password updated. You can log in now' });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  user.password = req.body.newPassword; await user.save();
  res.json({ message: 'Password changed' });
});
