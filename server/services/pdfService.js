const fs = require('fs');
const { PDFDocument } = require('pdf-lib');

// Returns page count for PDFs; null for everything else (customer enters pages)
async function countPages(filePath, ext) {
  if (ext === 'pdf') {
    try {
      const doc = await PDFDocument.load(fs.readFileSync(filePath), { ignoreEncryption: true });
      return doc.getPageCount();
    } catch { return null; }
  }
  if (['jpg', 'jpeg', 'png'].includes(ext)) return 1;
  return null;
}
module.exports = { countPages };
