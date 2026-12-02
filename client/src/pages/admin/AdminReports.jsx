import { useEffect, useState } from 'react';
import api from '../../services/api';
import Loader from '../../components/Loader';
import { BarBox, LineBox, PieBox } from '../../components/Charts';
export default function AdminReports() {
  const [days, setDays] = useState(30); const [r, setR] = useState(null);
  useEffect(() => { setR(null); api.get('/admin/reports', { params: { days } }).then((x) => setR(x.data)); }, [days]);
  return (
    <div className="space-y-4"><div className="flex items-center justify-between"><h1 className="text-3xl font-extrabold">Reports</h1><select className="input w-auto" aria-label="Period" value={days} onChange={(e) => setDays(Number(e.target.value))}>{[[7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days'], [365, 'Last year']].map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
      {!r ? <Loader /> : (<div className="grid gap-4 lg:grid-cols-2">
        <LineBox title="Daily revenue" data={r.daily} y="revenue" name="Revenue" money />
        <BarBox title="Monthly revenue" data={r.monthly} y="revenue" name="Revenue" color="#0090BC" money />
        <PieBox title="Orders by status" data={r.byStatus} />
        <BarBox title="Most popular services" data={r.popular} y="count" name="Orders" />
        <PieBox title="Payment methods" data={r.methods} />
        <LineBox title="New customers per day" data={r.growth} y="count" name="Customers" /></div>)}
    </div>
  );
}
