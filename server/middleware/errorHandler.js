const env = require('../config/env');
exports.notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Server error';
  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => e.message).join(', '); }
  if (err.code === 11000) { status = 409; message = `Duplicate value for ${Object.keys(err.keyValue || {}).join(', ')}`; }
  if (err.name === 'CastError') { status = 400; message = 'Invalid id'; }
  if (err.code === 'LIMIT_FILE_SIZE') { status = 400; message = 'File is larger than the allowed size'; }
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 && env.isProd ? 'Server error' : message, details: err.details });
};
