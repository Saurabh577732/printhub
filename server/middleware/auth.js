const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies.accessToken;
  if (!token) throw new ApiError(401, 'Please log in to continue');
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET); }
  catch { throw new ApiError(401, 'Session expired'); }
  const user = await User.findById(payload.id);
  if (!user || !user.isActive) throw new ApiError(401, 'Account not available');
  req.user = user;
  next();
});

exports.optionalAuth = asyncHandler(async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;
    if (token) { const p = jwt.verify(token, process.env.JWT_ACCESS_SECRET); req.user = await User.findById(p.id); }
  } catch { /* guest */ }
  next();
});

exports.authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new ApiError(403, 'You do not have access to this resource'));

// Super admin always passes. Admin needs the specific permission.
exports.requirePermission = (perm) => (req, res, next) => {
  const u = req.user;
  if (u.role === 'superadmin') return next();
  if (u.role === 'admin' && u.permissions.includes(perm)) return next();
  next(new ApiError(403, `Missing permission: ${perm}`));
};
exports.staff = exports.authorize('admin', 'superadmin');
