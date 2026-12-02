import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { download, errMsg } from '../../services/api';
import Loader from '../../components/Loader';
import Empty from '../../components/Empty';
import Modal, { ConfirmDialog } from '../../components/Modal';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { date, dateTime, money, STATUS_FLOW } from '../../utils/format';

export default function AdminOrders() {
  const [data, setData] = useState(null); const [f, setF] = useState({ search: '', status: '', paymentStatus: '', sort: 'newest', page: 1 });
  const [view, setView] = useState(null); const [cancel, setCancel] = useState(null);
  const load = useCallback(() => api.get('/admin/orders', { params: f }).then((r) => setData(r.data)).catch((e) => toast.error(errMsg(e))), [f]);
  useEffect(() => { const t = setTimeout(load, f.search ? 300 : 0); return () => clearTimeout(t); }, [load]); // eslint-disable-line
  const upd = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value, page: 1 }));
  async function open(o) { const { data: d } = await api.get(`/orders/${o._id}`); setView(d.order); }
  async function setStatus(o, status) { try { await api.patch(`/admin/orders/${o._id}/status`, { status }); toast.success(`${o.orderId}: ${status}`); load(); if (view) open(o); } catch (e) { toast.error(errMsg(e)); } }
  async function doCancel(o) { try { const { data: d } = await api.post(`/admin/orders/${o._id}/cancel`, {}); toast.success(d.message); load(); setView(null); } catch (e) { toast.error(errMsg(e)); } }
  const next = (o) => { const flow = STATUS_FLOW.filter((s) => (o.fulfillment === 'pickup' ? s !== 'Out for Delivery' : s !== 'Ready for Pickup')); return flow[flow.indexOf(o.status) + 1]; };
  return (
    <div><h1 className="mb-4 text-3xl font-extrabold">Orders</h1>
      <div className="mb-4 grid gap-3 md:grid-cols-4">
        <input className="input" placeholder="Search order ID, name or email" aria-label="Search" value={f.search} onChange={upd('search')} />
        <select className="input" aria-label="Status" value={f.status} onChange={upd('status')}><option value="">All statuses</option>{[...STATUS_FLOW, 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input" aria-label="Payment" value={f.paymentStatus} onChange={upd('paymentStatus')}><option value="">Any payment</option>{['pending', 'paid', 'failed', 'refunded', 'partially_refunded'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select>
        <select className="input" aria-label="Sort" value={f.sort} onChange={upd('sort')}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="amount_high">Amount: high to low</option><option value="amount_low">Amount: low to high</option></select>
      </div>
      {!data ? <Loader /> : data.orders.length === 0 ? <Empty title="No orders match" text="Try clearing the filters." /> : (
        <><div className="card overflow-x-auto p-0"><table className="w-full min-w-[760px]"><thead><tr><th className="th">Order</th><th className="th">Customer</th><th className="th">Date</th><th className="th">Status</th><th className="th">Payment</th><th className="th text-right">Total</th><th /></tr></thead>
          <tbody>{data.orders.map((o) => { const n = next(o); const live = !['Delivered', 'Cancelled'].includes(o.status); return (
            <tr key={o._id}><td className="td font-semibold">{o.orderId}</td><td className="td">{o.user?.name}<span className="block text-xs text-gray-600">{o.user?.email}</span></td><td className="td">{date(o.createdAt)}</td><td className="td"><StatusBadge status={o.status} /></td><td className="td"><StatusBadge status={o.paymentStatus} /></td><td className="td text-right tabular-nums">{money(o.breakdown.total)}</td>
              <td className="td"><div className="flex justify-end gap-2"><button className="btn-outline btn-sm" onClick={() => open(o)}>View</button>{live && n && <button className="btn-primary btn-sm" onClick={() => setStatus(o, n)}>Mark: {n}</button>}</div></td></tr>); })}</tbody></table></div>
          <Pagination page={f.page} pages={data.pages} onChange={(p) => setF({ ...f, page: p })} /></>)}

      <Modal open={!!view} onClose={() => setView(null)} title={view ? `Order ${view.orderId}` : ''} wide>
        {view && (<div className="space-y-4 text-sm">
          <p>{view.user?.name} · {view.user?.email} · {view.user?.phone || 'no phone'}<br />{view.fulfillment === 'pickup' ? 'Pickup' : `Deliver to ${view.address?.name}, ${view.address?.line1}, ${view.address?.city} ${view.address?.pincode}`} · {view.paymentMethod}</p>
          <ul className="divide-y divide-rule rounded-md border border-rule">{view.items.map((it) => (<li key={it._id} className="flex flex-wrap items-center justify-between gap-2 p-3"><div><b>{it.serviceName}</b> · {it.fileName || 'no file'}<br /><span className="text-xs text-gray-600">{it.options.paperSize}, {it.options.paperType}, {it.options.colorMode === 'color' ? 'colour' : 'B&W'}, {it.options.sided}-sided, {it.options.binding} binding, {it.options.lamination} lamination · {it.pages}p × {it.copies}{it.options.pageRange ? ` · pages ${it.options.pageRange}` : ''}{it.options.notes ? ` · Note: ${it.options.notes}` : ''}</span></div>
            {it.file && <button className="btn-outline btn-sm" onClick={() => download(`/files/${it.file}/download`, it.fileName).catch((e) => toast.error(errMsg(e)))}>Download file</button>}</li>))}</ul>
          <div className="flex flex-wrap items-center gap-3"><label className="font-medium" htmlFor="st">Set status</label>
            <select id="st" className="input w-auto" value={view.status} disabled={['Delivered', 'Cancelled'].includes(view.status)} onChange={(e) => setStatus(view, e.target.value)}>{STATUS_FLOW.filter((s) => (view.fulfillment === 'pickup' ? s !== 'Out for Delivery' : s !== 'Ready for Pickup')).map((s) => <option key={s}>{s}</option>)}{view.status === 'Cancelled' && <option>Cancelled</option>}</select>
            {!['Delivered', 'Cancelled'].includes(view.status) && <button className="btn-danger btn-sm" onClick={() => setCancel(view)}>Cancel order</button>}</div>
          <ol className="text-xs text-gray-600">{view.statusHistory.map((h, i) => <li key={i}>{dateTime(h.at)}: {h.status}{h.note ? ` (${h.note})` : ''}</li>)}</ol>
        </div>)}
      </Modal>
      <ConfirmDialog open={!!cancel} title="Cancel this order?" text="The customer will be emailed. If it was paid, issue a refund from the Payments page." confirmLabel="Cancel order" danger onConfirm={() => doCancel(cancel)} onClose={() => setCancel(null)} />
    </div>
  );
}
