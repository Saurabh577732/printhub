const ApiError = require('../utils/ApiError');
// rules: { field: { required, type: 'string'|'number'|'email'|'password', min, max, enum } }
module.exports = (rules) => (req, res, next) => {
  const errors = {};
  for (const [field, r] of Object.entries(rules)) {
    let v = req.body[field];
    if (v === undefined || v === null || v === '') {
      if (r.required) errors[field] = `${r.label || field} is required`;
      continue;
    }
    if (typeof v !== 'string' && typeof v !== 'number' && typeof v !== 'boolean') { errors[field] = `${field} is invalid`; continue; }
    if (r.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) errors[field] = 'Enter a valid email address';
    if (r.type === 'password' && (String(v).length < 8 || !/[A-Za-z]/.test(v) || !/\d/.test(v))) errors[field] = 'Password needs 8+ characters with letters and numbers';
    if (r.type === 'number') { const n = Number(v); if (Number.isNaN(n)) errors[field] = `${field} must be a number`; else { if (r.min !== undefined && n < r.min) errors[field] = `${field} must be at least ${r.min}`; if (r.max !== undefined && n > r.max) errors[field] = `${field} must be at most ${r.max}`; } }
    if (r.type === 'string' && r.max && String(v).length > r.max) errors[field] = `${field} is too long`;
    if (r.enum && !r.enum.includes(v)) errors[field] = `${field} must be one of: ${r.enum.join(', ')}`;
  }
  if (Object.keys(errors).length) return next(new ApiError(400, Object.values(errors)[0], errors));
  next();
};
