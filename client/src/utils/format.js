export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const dateTime = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const fileSize = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

// Same rule as the server: "1-5, 8" -> number of pages. Returns {count} or {error}
export function countRange(range, total) {
  if (!range || !range.trim()) return { count: total };
  const seen = new Set();
  for (const part of range.split(',')) {
    const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) return { error: 'Use a format like 1-5, 8, 10-12' };
    const a = Number(m[1]); const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b < a || (total && b > total)) return { error: `Pages must be between 1 and ${total}` };
    for (let i = a; i <= b; i++) seen.add(i);
  }
  return { count: seen.size };
}
export const STATUS_FLOW = ['Order Placed', 'Payment Confirmed', 'Order Accepted', 'Printing in Progress', 'Quality Check', 'Ready for Pickup', 'Out for Delivery', 'Delivered'];
export const flowFor = (fulfillment) => STATUS_FLOW.filter((s) => (fulfillment === 'pickup' ? s !== 'Out for Delivery' : s !== 'Ready for Pickup'));
