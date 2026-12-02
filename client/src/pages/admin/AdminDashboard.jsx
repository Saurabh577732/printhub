import { useEffect, useState } from 'react';
import api from '../../services/api';
import Loader from '../../components/Loader';
import { LineBox, PieBox } from '../../components/Charts';
import { money } from '../../utils/format';
export default function AdminDashboard() {
  const [k, setK] = useState(null); const [r, setR] = useState(null);
  useEffect(() => { api.get('/admin/dashboard').then((x) => setK(x.data.kpis)); api.get('/admin/reports', { params: { days: 30 } }).then((x) => setR(x.data)); }, []);
  if (!k) return <Loader full />;
  const cards = [['Total revenue', money(k.revenue)], ['Total orders', k.totalOrders], ['Pending orders', k.pending], ['Completed orders', k.completed], ['Registered customers', k.customers], ["Today's orders", k.today]];
  return (
    <div className="space-y-6"><h1 className="text-3xl font-extrabold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{cards.map(([t, v]) => <div key={t} className="card"><p className="text-sm text-gray-600">{t}</p><p className="mt-1 font-display text-3xl font-extrabold">{v}</p></div>)}</div>
      {r && <div className="grid gap-4 lg:grid-cols-2"><LineBox title="Daily revenue (last 30 days)" data={r.daily} y="revenue" name="Revenue" money /><PieBox title="Orders by status" data={r.byStatus} /></div>}
    </div>
  );
}
