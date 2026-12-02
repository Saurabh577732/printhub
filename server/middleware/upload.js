const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const ApiError = require('../utils/ApiError');
const WebsiteSettings = require('../models/WebsiteSettings');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MIME = {
  pdf: ['application/pdf'],
  doc: ['application/msword'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  jpg: ['image/jpeg'], jpeg: ['image/jpeg'], png: ['image/png'],
};

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  // random name, no user input in the path
  filename: (req, file, cb) => cb(null, crypto.randomBytes(24).toString('hex') + path.extname(file.originalname).toLowerCase()),
});

// Reads limits from website settings on every request, so admin changes apply instantly
module.exports = async (req, res, next) => {
  try {
    const s = await WebsiteSettings.get();
    const m = multer({
      storage,
      limits: { fileSize: s.maxFileSizeMB * 1024 * 1024, files: 10 },
      fileFilter: (r, file, cb) => {
        const ext = path.extname(file.originalname).slice(1).toLowerCase();
        if (!s.allowedExtensions.includes(ext) || !MIME[ext]) return cb(new ApiError(400, `.${ext || '?'} files are not allowed`));
        if (!MIME[ext].includes(file.mimetype)) return cb(new ApiError(400, `${file.originalname}: file type does not match its extension`));
        cb(null, true);
      },
    }).array('files', 10);
    m(req, res, next);
  } catch (e) { next(e); }
};
module.exports.UPLOAD_DIR = UPLOAD_DIR;
