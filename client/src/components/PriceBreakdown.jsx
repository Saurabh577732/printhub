import { money } from '../utils/format';
export default function PriceBreakdown({ b, taxPercent, loading }) {
  if (!b) return <p className="text-sm text-gray-500">{loading ? 'Calculating price…' : 'Choose your options to see the price.'}</p>;
  const row = (k, v, cls = '') => (v ? <div className={`flex justify-between ${cls}`}><dt>{k}</dt><dd className="tabular-nums">{money(v)}</dd></div> : null);
  return (
    <dl className={`space-y-1.5 text-sm ${loading ? 'opacity-60' : ''}`}>
      {row('Printing', b.printing)}{row('Binding', b.binding)}{row('Lamination', b.lamination)}{row('Packaging', b.packaging)}{row('Delivery', b.delivery)}
      {b.discount ? <div className="flex justify-between text-magenta"><dt>Discount</dt><dd className="tabular-nums">− {money(b.discount)}</dd></div> : null}
      {row(`Tax (${taxPercent ?? ''}%)`, b.tax)}
      <div className="flex justify-between border-t border-rule pt-2 text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{money(b.total)}</dd></div>
    </dl>
  );
}
