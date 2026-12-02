import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import Field from '../../components/Field';
import { date, money, fileSize } from '../../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const load = () => Promise.all([api.get('/orders', { params: { page: 1 } }), api.get('/files'), api.get('/payments'), api.get('/me/addresses'), api.get('/me/tickets'), api.get('/orders', { params: { status: 'Cancelled' } })])
    .then(([o, f, p, a, t, c]) => setD({ orders: o.data.orders, totalOrders: o.data.total, files: f.data.files, payments: p.data.payments, addresses: a.data.addresses, tickets: t.data.tickets, cancelled: c.data.total }));
  useEffect(() => { load(); }, []);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  if (!d) return <Loader full />;
  const done = d.orders.filter((o) => o.status === 'Delivered').length;
  const pending = d.orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status)).length;
  const stats = [['Total orders', d.totalOrders], ['Pending', pending], ['Completed', done], ['Cancelled', d.cancelled]];
  const ticket = async (v) => { try { await api.post('/support', v); toast.success('Request sent'); reset(); load(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div className="space-y-8">
      <div><h1 className="text-3xl font-extrabold">Hi {user.name.split(' ')[0]}</h1><p className="text-gray-700">Here is where your orders and files stand.</p></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map(([k, v]) => <div key={k} className="card"><p className="text-sm text-gray-600">{k}</p><p className="font-display text-3xl font-extrabold">{v}</p></div>)}</div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card"><div className="mb-3 flex justify-between"><h2 className="text-lg font-bold">Recent orders</h2><Link className="text-sm text-cyan-dark underline" to="/orders">All orders</Link></div>
          {d.orders.length === 0 ? <p className="text-sm text-gray-600">No orders yet. <Link className="text-cyan-dark underline" to="/upload">Upload a file</Link> to start.</p> : (
            <ul className="divide-y divide-rule">{d.orders.slice(0, 5).map((o) => (<li key={o._id} className="flex items-center justify-between gap-2 py-2.5"><Link to={`/orders/${o._id}`} className="text-sm font-semibold hover:underline">{o.orderId}<span className="block text-xs font-normal text-gray-600">{date(o.createdAt)} · {money(o.breakdown.total)}</span></Link><StatusBadge status={o.status} /></li>))}</ul>)}
        </section>
        <section className="card"><div className="mb-3 flex justify-between"><h2 className="text-lg font-bold">Uploaded documents</h2><Link className="text-sm text-cyan-dark underline" to="/upload">Manage</Link></div>
          {d.files.length === 0 ? <p className="text-sm text-gray-600">No files uploaded.</p> : <ul className="divide-y divide-rule">{d.files.slice(0, 5).map((f) => <li key={f._id} className="flex justify-between gap-2 py-2.5 text-sm"><span className="truncate">{f.originalName}</span><span className="flex-none text-xs text-gray-600">{fileSize(f.size)}</span></li>)}</ul>}
        </section>
        <section className="card"><h2 className="mb-3 text-lg font-bold">Payment history</h2>
          {d.payments.length === 0 ? <p className="text-sm text-gray-600">No payments yet.</p> : <ul className="divide-y divide-rule">{d.payments.slice(0, 5).map((p) => <li key={p._id} className="flex items-center justify-between gap-2 py-2.5 text-sm"><span>{p.order?.orderId}<span className="block text-xs text-gray-600">{date(p.createdAt)}</span></span><span className="flex items-center gap-2"><span className="tabular-nums">{money(p.amount)}</span><StatusBadge status={p.status} /></span></li>)}</ul>}
          <p className="mt-3 text-xs text-gray-600">Invoices are on each order page.</p>
        </section>
        <section className="card"><h2 className="mb-3 text-lg font-bold">Saved addresses</h2>
          {d.addresses.length === 0 ? <p className="text-sm text-gray-600">None yet. You can add one at checkout or in <Link className="text-cyan-dark underline" to="/profile">your profile</Link>.</p> : <ul className="space-y-2 text-sm">{d.addresses.slice(0, 3).map((a) => <li key={a._id}><b>{a.label}</b>: {a.line1}, {a.city} {a.pincode}</li>)}</ul>}
        </section>
      </div>
      <section className="card"><h2 className="mb-3 text-lg font-bold">Support</h2>
        <form onSubmit={handleSubmit(ticket)} className="grid gap-3 md:grid-cols-3" noValidate>
          <Field label="Subject" error={errors.subject}><input className="input" {...register('subject', { required: 'Add a subject' })} /></Field>
          <div className="md:col-span-2"><Field label="How can we help?" error={errors.message}><input className="input" {...register('message', { required: 'Tell us what you need' })} /></Field></div>
          <div className="md:col-span-3"><button className="btn-primary" disabled={isSubmitting}>Send request</button></div>
        </form>
        {d.tickets.length > 0 && <ul className="mt-4 divide-y divide-rule text-sm">{d.tickets.slice(0, 5).map((t) => <li key={t._id} className="py-2.5"><div className="flex items-center justify-between"><b>{t.subject}</b><StatusBadge status={t.status} /></div>{t.messages.slice(-1).map((m, i) => <p key={i} className="mt-1 text-gray-700"><span className="text-xs text-gray-500">{m.from === 'staff' ? 'Reply from us: ' : 'You: '}</span>{m.text}</p>)}</li>)}</ul>}
      </section>
    </div>
  );
}
