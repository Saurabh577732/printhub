const tone = {
  'Order Placed': 'bg-gray-100 text-gray-700', 'Payment Confirmed': 'bg-cyan-soft text-cyan-dark', 'Order Accepted': 'bg-cyan-soft text-cyan-dark',
  'Printing in Progress': 'bg-yellow-soft text-yellow-900', 'Quality Check': 'bg-yellow-soft text-yellow-900', 'Ready for Pickup': 'bg-green-100 text-green-800',
  'Out for Delivery': 'bg-green-100 text-green-800', Delivered: 'bg-green-100 text-green-800', Cancelled: 'bg-magenta-soft text-magenta',
  paid: 'bg-green-100 text-green-800', pending: 'bg-yellow-soft text-yellow-900', failed: 'bg-magenta-soft text-magenta', refunded: 'bg-gray-100 text-gray-700', partially_refunded: 'bg-gray-100 text-gray-700',
  created: 'bg-gray-100 text-gray-700', pending_offline: 'bg-yellow-soft text-yellow-900', open: 'bg-yellow-soft text-yellow-900', in_progress: 'bg-cyan-soft text-cyan-dark', resolved: 'bg-green-100 text-green-800', closed: 'bg-gray-100 text-gray-700',
};
export default function StatusBadge({ status }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone[status] || 'bg-gray-100 text-gray-700'}`}>{String(status).replace(/_/g, ' ')}</span>;
}
