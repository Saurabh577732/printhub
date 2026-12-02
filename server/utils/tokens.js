const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const env = require('../config/env');

const signAccess = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: `${env.accessMinutes}m` });
const signRefresh = (user) => jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: `${env.refreshDays}d` });
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

const cookieBase = { httpOnly: true, secure: env.isProd, sameSite: env.isProd ? 'none' : 'lax', path: '/' };
function setAuthCookies(res, user) {
  const refresh = signRefresh(user);
  res.cookie('accessToken', signAccess(user), { ...cookieBase, maxAge: env.accessMinutes * 60 * 1000 });
  res.cookie('refreshToken', refresh, { ...cookieBase, maxAge: env.refreshDays * 86400 * 1000 });
  return refresh;
}
function clearAuthCookies(res) {
  res.clearCookie('accessToken', cookieBase); res.clearCookie('refreshToken', cookieBase);
}
module.exports = { signAccess, signRefresh, sha256, setAuthCookies, clearAuthCookies };
