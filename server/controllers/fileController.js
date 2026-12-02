const fs = require('fs');
const path = require('path');
const UploadedFile = require('../models/UploadedFile');
const WebsiteSettings = require('../models/WebsiteSettings');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { scanFile } = require('../services/scanService');
const { countPages } = require('../services/pdfService');
const { UPLOAD_DIR } = require('../middleware/upload');
const logActivity = require('../utils/logActivity');

const rm = (name) => fs.promises.unlink(path.join(UPLOAD_DIR, name)).catch(() => {});

exports.upload = asyncHandler(async (req, res) => {
  if (!req.files || !req.files.length) throw new ApiError(400, 'Choose at least one file');
  const settings = await WebsiteSettings.get();
  const saved = []; const rejected = [];
  for (const f of req.files) {
    const ext = path.extname(f.originalname).slice(1).toLowerCase();
    const full = path.join(UPLOAD_DIR, f.filename);
    const scan = await scanFile(full, ext);
    if (!scan.ok) { await rm(f.filename); rejected.push({ name: f.originalname, reason: scan.reason }); continue; }
    const pageCount = await countPages(full, ext);
    const doc = await UploadedFile.create({
      owner: req.user._id, originalName: path.basename(f.originalname).slice(0, 200), storedName: f.filename, mimeType: f.mimetype, size: f.size,
      pageCount, scanStatus: scan.status, expiresAt: new Date(Date.now() + settings.retentionDays * 86400000),
    });
    saved.push(doc);
  }
  res.status(201).json({ files: saved, rejected });
});

exports.mine = asyncHandler(async (req, res) =>
  res.json({ files: await UploadedFile.find({ owner: req.user._id, status: { $ne: 'deleted' } }).sort('-createdAt').limit(100) }));

exports.setPageCount = asyncHandler(async (req, res) => {
  const n = Number(req.body.pageCount);
  if (!Number.isInteger(n) || n < 1 || n > 20000) throw new ApiError(400, 'Enter a valid page count');
  const f = await UploadedFile.findOneAndUpdate({ _id: req.params.id, owner: req.user._id, status: { $ne: 'deleted' } }, { pageCount: n }, { new: true });
  if (!f) throw new ApiError(404, 'File not found'); res.json({ file: f });
});

exports.remove = asyncHandler(async (req, res) => {
  const f = await UploadedFile.findOne({ _id: req.params.id, owner: req.user._id });
  if (!f) throw new ApiError(404, 'File not found');
  if (f.status === 'attached') throw new ApiError(400, 'This file belongs to an order and cannot be removed');
  await rm(f.storedName); f.status = 'deleted'; await f.save();
  res.json({ message: 'File removed' });
});

// Owner, or staff with MANAGE_ORDERS. Never served from a public folder.
exports.download = asyncHandler(async (req, res) => {
  const f = await UploadedFile.findById(req.params.id);
  if (!f || f.status === 'deleted') throw new ApiError(404, 'File not found');
  const u = req.user;
  const isOwner = String(f.owner) === String(u._id);
  const isStaff = u.role === 'superadmin' || (u.role === 'admin' && u.permissions.includes('MANAGE_ORDERS'));
  if (!isOwner && !isStaff) throw new ApiError(403, 'You cannot access this file');
  const full = path.join(UPLOAD_DIR, path.basename(f.storedName));
  if (!fs.existsSync(full)) throw new ApiError(404, 'File is no longer stored');
  if (!isOwner) logActivity(req, 'file.download', f.originalName, { file: String(f._id) });
  res.download(full, f.originalName);
});

// Used by the retention job
exports.purgeExpired = async () => {
  const old = await UploadedFile.find({ expiresAt: { $lt: new Date() }, status: { $ne: 'deleted' } });
  for (const f of old) { await rm(f.storedName); f.status = 'deleted'; await f.save(); }
  return old.length;
};
