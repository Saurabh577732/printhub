const rateLimit = require('express-rate-limit');
const mk = (windowMin, max, message) => rateLimit({ windowMs: windowMin * 60 * 1000, max, standardHeaders: true, legacyHeaders: false, message: { message } });
exports.apiLimiter = mk(15, 600, 'Too many requests, please slow down');
exports.authLimiter = mk(15, 20, 'Too many login attempts. Try again in 15 minutes');
exports.uploadLimiter = mk(15, 100, 'Too many uploads. Try again later');
