import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { download, errMsg } from '../../services/api';
import { useConfig } from '../../context/ConfigContext';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import PriceBreakdown from '../../components/PriceBreakdown';
import { ConfirmDialog } from '../../components/Modal';
import { dateTime, flowFor, money } from '../../utils/format';

export default function OrderDetail() {
  const { id } = useParams(); const [sp] = useSearchParams(); const { settings } = useConfig(); const nav = useNavigate();
  const [order, setOrder] = useState(null); const [cancel, setCancel] = useState(false);
  const load = useCallback(() => api.get(`/orders/${id}`).then((r) => setOrder(r.data.order)).catch(() => nav('/orders')), [id, nav]);
  useEffect(() => { load(); }, [load]);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({ defaultValues: { rating: 5 } });
  if (!order) return <Loader full />;

  const cancelled = order.status === 'Cancelled';
  const flow = flowFor(order.fulfillment); const at = Object.fromEntries(order.statusHistory.map((h) => [h.status, h.at]));
  const idx = flow.indexOf(order.status);
  const canCancel = settings?.cancelWindowStatuses.includes(order.status);
  const needsPay = order.paymentMethod === 'online' && order.paymentStatus !== 'paid' && !cancelled && order.paymentStatus !== 'refunded';
  const doCancel = async () => { try { await api.post(`/orders/${id}/cancel`); toast.success('Order cancelled'); load(); } catch (e) { toast.error(errMsg(e)); } };
  const review = async (v) => { try { await api.post(`/orders/${id}/review`, v); toast.success('Thanks for your review'); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <div className="space-y-6">
      {sp.get('placed') && <div role="status" className="rounded-md bg-cyan-soft p-4 text-sm font-medium">Order placed. We will email you when its status changes.</div>}
      {sp.get('paid') && <div role="status" className="rounded-md bg-green-100 p-4 text-sm font-medium text-green-800">Payment received. Your order is confirmed.</div>}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="text-3xl font-extrabold">Order {order.orderId}</h1><p className="text-sm text-gray-600">Placed {dateTime(order.createdAt)} · {order.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}</p></div>
        <div className="flex flex-wrap items-center gap-2"><StatusBadge status={order.status} /><StatusBadge status={order.paymentStatus} />
          <button className="btn-outline btn-sm" onClick={() => download(`/orders/${id}/invoice`, `invoice-${order.orderId}.pdf`).catch((e) => toast.error(errMsg(e)))}>Download invoice</button>
          {needsPay && <Link className="btn-primary btn-sm" to={`/pay/${id}`}>Pay now</Link>}
          {canCancel && <button className="btn-danger btn-sm" onClick={() => setCancel(true)}>Cancel order</button>}</div>
      </div>

      <section className="card"><h2 className="mb-4 text-lg font-bold">Order tracking</h2>
        {cancelled ? <p className="text-sm text-magenta">This order was cancelled on {dateTime(at.Cancelled)}.</p> : (
          <ol className="space-y-0">
            {flow.map((s, i) => { const done = i <= idx; return (
              <li key={s} className="flex gap-3"><div className="flex flex-col items-center"><span className={`mt-1 h-3.5 w-3.5 rounded-full border-2 ${done ? 'border-cyan bg-cyan' : 'border-rule bg-white'}`} />{i < flow.length - 1 && <span className={`w-0.5 flex-1 ${i < idx ? 'bg-cyan' : 'bg-rule'}`} />}</div>
                <div className="pb-4"><p className={`text-sm ${done ? 'font-semibold' : 'text-gray-500'}`}>{s}{i === idx ? ' (current)' : ''}</p>{at[s] && <p className="text-xs text-gray-600">{dateTime(at[s])}</p>}</div></li>); })}
          </ol>)}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2"><h2 className="mb-3 text-lg font-bold">Items</h2>
          <ul className="divide-y divide-rule">{order.items.map((it) => (
            <li key={it._id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="font-semibold">{it.serviceName}</p><p className="text-sm text-gray-700">{it.fileName || 'No file'}</p>
              <p className="text-xs text-gray-600">{it.options.paperSize}, {it.options.paperType} · {it.options.colorMode === 'color' ? 'Colour' : 'B&W'} · {it.options.sided === 'double' ? 'Double' : 'Single'}-sided · {it.pages} pages × {it.copies}</p></div>
              <div className="flex items-center gap-3"><span className="tabular-nums">{money(it.lineTotal)}</span>{it.file && <button className="btn-outline btn-sm" onClick={() => download(`/files/${it.file}/download`, it.fileName).catch((e) => toast.error(errMsg(e)))}>Download file</button>}</div></li>))}</ul>
          {order.address?.line1 && <p className="mt-4 text-sm text-gray-700"><b>Delivering to:</b> {order.address.name}, {order.address.line1}, {order.address.city}, {order.address.state} {order.address.pincode}</p>}
        </section>
        <section className="card"><h2 className="mb-3 text-lg font-bold">Payment</h2><PriceBreakdown b={order.breakdown} />
          <p className="mt-3 text-xs text-gray-600">Method: {order.paymentMethod === 'online' ? 'Online' : order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Pay at store'}</p></section>
      </div>

      {order.status === 'Delivered' && (
        <form onSubmit={handleSubmit(review)} className="card flex flex-wrap items-end gap-3"><div><label className="label" htmlFor="rt">Rate this order</label><select id="rt" className="input" {...register('rating')}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}</select></div>
          <div className="min-w-[200px] flex-1"><label className="label" htmlFor="cm">Comment (optional)</label><input id="cm" className="input" maxLength="1000" {...register('comment')} /></div><button className="btn-primary" disabled={isSubmitting}>Send review</button></form>)}
      <ConfirmDialog open={cancel} title="Cancel this order?" text={order.paymentStatus === 'paid' ? 'Your online payment will be refunded to the original payment method.' : 'This cannot be undone.'} confirmLabel="Cancel order" danger onConfirm={doCancel} onClose={() => setCancel(false)} />
    </div>
  );
}
