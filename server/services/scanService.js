const fs = require('fs');
const { execFile } = require('child_process');

const MAGIC = {
  pdf: (b) => b.slice(0, 4).toString() === '%PDF',
  jpg: (b) => b[0] === 0xff && b[1] === 0xd8,
  jpeg: (b) => b[0] === 0xff && b[1] === 0xd8,
  png: (b) => b.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  docx: (b) => b[0] === 0x50 && b[1] === 0x4b,                       // zip container
  doc: (b) => b.slice(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0])),
};

// 1) magic-byte check: the real content must match the extension
// 2) optional external scanner (e.g. ClamAV) via SCAN_COMMAND, "{file}" is replaced by the path
async function scanFile(filePath, ext) {
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(8);
  fs.readSync(fd, buf, 0, 8, 0); fs.closeSync(fd);
  if (!MAGIC[ext] || !MAGIC[ext](buf)) return { ok: false, reason: 'File content does not match its type' };

  const cmd = (process.env.SCAN_COMMAND || '').trim();
  if (!cmd) return { ok: true, status: 'skipped' };
  const parts = cmd.split(/\s+/).map((x) => x.replace('{file}', filePath));
  return new Promise((resolve) => {
    execFile(parts[0], parts.slice(1), { timeout: 60000 }, (err) =>
      resolve(err ? { ok: false, reason: 'File failed the virus scan' } : { ok: true, status: 'clean' }));
  });
}
module.exports = { scanFile };
