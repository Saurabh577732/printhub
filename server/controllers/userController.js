const User = require('../models/User');
const Address = require('../models/Address');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.updateProfile = asyncHandler(async (req, res) => {
  const u = await User.findById(req.user._id);
  if (req.body.name) u.name = req.body.name;
  if (req.body.phone !== undefined) u.phone = req.body.phone;
  await u.save();
  res.json({ user: u.toSafe() });
});

exports.listAddresses = asyncHandler(async (req, res) => res.json({ addresses: await Address.find({ user: req.user._id }).sort('-isDefault -createdAt') }));
exports.addAddress = asyncHandler(async (req, res) => {
  const { label, name, phone, line1, line2, city, state, pincode, isDefault } = req.body;
  const count = await Address.countDocuments({ user: req.user._id });
  if (count >= 10) throw new ApiError(400, 'You can save up to 10 addresses');
  if (isDefault || count === 0) await Address.updateMany({ user: req.user._id }, { isDefault: false });
  const a = await Address.create({ user: req.user._id, label, name, phone, line1, line2, city, state, pincode, isDefault: !!isDefault || count === 0 });
  res.status(201).json({ address: a });
});
exports.updateAddress = asyncHandler(async (req, res) => {
  const a = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!a) throw new ApiError(404, 'Address not found');
  ['label', 'name', 'phone', 'line1', 'line2', 'city', 'state', 'pincode'].forEach((k) => { if (req.body[k] !== undefined) a[k] = req.body[k]; });
  if (req.body.isDefault) { await Address.updateMany({ user: req.user._id }, { isDefault: false }); a.isDefault = true; }
  await a.save(); res.json({ address: a });
});
exports.deleteAddress = asyncHandler(async (req, res) => {
  const r = await Address.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!r.deletedCount) throw new ApiError(404, 'Address not found');
  res.json({ message: 'Address removed' });
});

exports.notifications = asyncHandler(async (req, res) => res.json({ notifications: await Notification.find({ user: req.user._id }).sort('-createdAt').limit(30) }));
exports.markNotificationsRead = asyncHandler(async (req, res) => { await Notification.updateMany({ user: req.user._id, read: false }, { read: true }); res.json({ message: 'ok' }); });
