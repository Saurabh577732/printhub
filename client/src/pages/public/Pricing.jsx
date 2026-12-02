import { useEffect, useState } from 'react';
import api from '../../services/api';
import Loader from '../../components/Loader';
import { useConfig } from '../../context/ConfigContext';
import { money } from '../../utils/format';
export default function Pricing() {
  const { settings: s } = useConfig(); const [rows, setRows] = useState(null);
  useEffect(() => { api.get('/pricing').then((r) => setRows(r.data.pricing)); }, []);
  if (!rows || !s) return <Loader full />;
  const groups = rows.reduce((a, r) => { const k = r.service?.name || 'Other'; (a[k] = a[k] || []).push(r); return a; }, {});
  const extras = (m) => Object.entries(m).filter(([k, v]) => k !== 'none' && v > 0);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-extrabold">Pricing</h1>
      <p className="mt-2 max-w-xl text-gray-700">Prices are per printed side. Double-sided printing is {s.pricing.doubleSidedDiscountPercent}% cheaper. Tax ({s.pricing.taxPercent}%) is added at checkout.</p>
      <div className="mt-8 space-y-6">
        {Object.entries(groups).map(([name, list]) => (
          <section key={name} className="card overflow-x-auto"><h2 className="text-lg font-bold">{name}</h2>
            <table className="mt-3 w-full min-w-[420px]"><thead><tr><th className="th">Size</th><th className="th">Paper</th><th className="th">Colour</th><th className="th text-right">Per side</th></tr></thead>
              <tbody>{list.map((r) => <tr key={r._id}><td className="td">{r.paperSize}</td><td className="td">{r.paperType}</td><td className="td">{r.colorMode === 'color' ? 'Colour' : 'Black & white'}</td><td className="td text-right tabular-nums">{money(r.pricePerSide)}</td></tr>)}</tbody></table>
          </section>))}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="card"><h3 className="font-bold">Binding (per copy)</h3><ul className="mt-2 space-y-1 text-sm capitalize">{extras(s.pricing.binding).map(([k, v]) => <li key={k} className="flex justify-between"><span>{k}</span><span>{money(v)}</span></li>)}</ul></div>
        <div className="card"><h3 className="font-bold">Lamination (per page)</h3><ul className="mt-2 space-y-1 text-sm capitalize">{extras(s.pricing.lamination).map(([k, v]) => <li key={k} className="flex justify-between"><span>{k}</span><span>{money(v)}</span></li>)}</ul></div>
        <div className="card"><h3 className="font-bold">Delivery</h3><p className="mt-2 text-sm">{money(s.pricing.deliveryCharge)}, free above {money(s.pricing.freeDeliveryAbove)}. Packaging {money(s.pricing.packagingCharge)} per order.</p></div>
      </div>
    </div>
  );
}
