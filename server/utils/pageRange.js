// "1-5, 8, 10-12" -> number of pages (validated against total when given)
module.exports = function countRange(range, total) {
  if (!range || !range.trim()) return total;
  const seen = new Set();
  for (const part of range.split(',')) {
    const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) throw new Error('Page range looks wrong. Use a format like 1-5, 8, 10-12');
    const a = Number(m[1]); const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b < a || (total && b > total)) throw new Error(`Page range must be between 1 and ${total || 'the last page'}`);
    for (let i = a; i <= b; i++) seen.add(i);
  }
  return seen.size;
};
