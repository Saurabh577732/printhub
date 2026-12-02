import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Loader from '../../components/Loader';
import Empty from '../../components/Empty';
import Field from '../../components/Field';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { dateTime, money } from '../../utils/format';
export default function AdminPayments() {
  const [data, setData] = useState(null); const [f, setF] = useState({ status: '', method: '', page: 1 }); const [refund, setRefund] = useState(null);
  const load = useCallback(() => api.get('/admin/payments', { params: f }).then((r) => setData(r.data)), [f]); useEffect(() => { load(); }, [load]);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  const left = (p) => p.amount - p.refunds.reduce((s, r) => s + r.amount, 0);
  const submit = async (v) => { try { await api.post(`/admin/payments/${refund._id}/refund`, { amount: Number(v.amount), reason: v.reason }); toast.success('Refund recorded'); setRefund(null); reset(); load(); } catch (e) { toast.error(errMsg(e)); } };
  const upd = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value, page: 1 }));
  return (
    <div><h1 className="mb-4 text-3xl font-extrabold">Payments and refunds</h1>
      <div className="mb-4 grid gap-3 md:grid-cols-4"><select className="input" aria-label="Status" value={f.status} onChange={upd('status')}><option value="">All statuses</option>{['created', 'paid', 'failed', 'refunded', 'partially_refunded', 'pending_offline'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select>
        <select className="input" aria-label="Method" value={f.method} onChange={upd('method')}><option value="">All methods</option><option value="online">Online</option><option value="cod">Cash on delivery</option><option value="store">Pay at store</option></select></div>
      {!data ? <Loader /> : data.payments.length === 0 ? <Empty title="No payments found" /> : (<><div className="card overflow-x-auto p-0"><table className="w-full min-w-[720px]"><thead><tr><th className="th">Date</th><th className="th">Order</th><th className="th">Customer</th><th className="th">Method</th><th className="th">Status</th><th className="th text-right">Amount</th><th /></tr></thead>
        <tbody>{data.payments.map((p) => <tr key={p._id}><td className="td">{dateTime(p.createdAt)}</td><td className="td font-semibold">{p.order?.orderId}</td><td className="td">{p.user?.name}</td><td className="td">{p.method}</td><td className="td"><StatusBadge status={p.status} /></td><td className="td text-right tabular-nums">{money(p.amount)}</td>
          <td className="td text-right">{['paid', 'partially_refunded'].includes(p.status) && <button className="btn-outline btn-sm" onClick={() => { setRefund(p); reset({ amount: left(p).toFixed(2) }); }}>Refund</button>}</td></tr>)}</tbody></table></div>
        <Pagination page={f.page} pages={data.pages} onChange={(p) => setF({ ...f, page: p })} /></>)}
      <Modal open={!!refund} onClose={() => setRefund(null)} title="Refund payment">
        {refund && <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate><p className="text-sm text-gray-700">Order {refund.order?.orderId}. Refundable: {money(left(refund))}. {refund.method === 'online' ? 'The money goes back through Razorpay.' : 'This records a manual refund. Return the money in person.'}</p>
          <Field label="Amount (₹)" error={errors.amount}><input type="number" step="0.01" className="input" {...register('amount', { required: 'Enter an amount', min: { value: 0.01, message: 'Must be above 0' }, max: { value: left(refund), message: `Cannot exceed ${money(left(refund))}` } })} /></Field>
          <Field label="Reason"><input className="input" {...register('reason')} /></Field>
          <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setRefund(null)}>Cancel</button><button className="btn-danger" disabled={isSubmitting}>Issue refund</button></div></form>}
      </Modal>
    </div>
  );
}
