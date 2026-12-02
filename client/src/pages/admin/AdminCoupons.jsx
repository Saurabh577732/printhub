import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Loader from '../../components/Loader';
import Field from '../../components/Field';
import { ConfirmDialog } from '../../components/Modal';
import { date } from '../../utils/format';
export default function AdminCoupons() {
  const [rows, setRows] = useState(null); const [del, setDel] = useState(null);
  const load = () => api.get('/admin/coupons').then((r) => setRows(r.data.coupons)); useEffect(() => { load(); }, []);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: { type: 'percent' } });
  const add = async (v) => {
    const body = { code: v.code, description: v.description, type: v.type, value: Number(v.value), minOrder: Number(v.minOrder) || 0, maxDiscount: Number(v.maxDiscount) || 0, usageLimit: Number(v.usageLimit) || 0, validTo: v.validTo || undefined };
    try { await api.post('/admin/coupons', body); toast.success('Coupon created'); reset({ type: 'percent' }); load(); } catch (e) { toast.error(errMsg(e)); }
  };
  const toggle = async (c) => { await api.put(`/admin/coupons/${c._id}`, { isActive: !c.isActive }); load(); };
  const remove = async (c) => { try { await api.delete(`/admin/coupons/${c._id}`); toast.success('Coupon deleted'); load(); } catch (e) { toast.error(errMsg(e)); } };
  if (!rows) return <Loader full />;
  return (
    <div className="space-y-6"><h1 className="text-3xl font-extrabold">Coupons</h1>
      <form onSubmit={handleSubmit(add)} className="card grid gap-3 md:grid-cols-4" noValidate>
        <Field label="Code" error={errors.code}><input className="input uppercase" {...register('code', { required: 'Enter a code', pattern: { value: /^[A-Za-z0-9]{3,20}$/, message: '3-20 letters or numbers' } })} /></Field>
        <Field label="Type"><select className="input" {...register('type')}><option value="percent">Percent off</option><option value="flat">Flat ₹ off</option></select></Field>
        <Field label="Value" error={errors.value}><input type="number" step="0.01" min="0" className="input" {...register('value', { required: 'Enter a value', min: { value: 0.01, message: 'Must be above 0' } })} /></Field>
        <Field label="Minimum order ₹"><input type="number" min="0" className="input" {...register('minOrder')} /></Field>
        <Field label="Max discount ₹ (0 = none)"><input type="number" min="0" className="input" {...register('maxDiscount')} /></Field>
        <Field label="Usage limit (0 = unlimited)"><input type="number" min="0" className="input" {...register('usageLimit')} /></Field>
        <Field label="Valid until"><input type="date" className="input" {...register('validTo')} /></Field>
        <Field label="Description"><input className="input" {...register('description')} /></Field>
        <div className="md:col-span-4"><button className="btn-primary" disabled={isSubmitting}>Create coupon</button></div>
      </form>
      <div className="card overflow-x-auto p-0"><table className="w-full min-w-[640px]"><thead><tr><th className="th">Code</th><th className="th">Discount</th><th className="th">Min order</th><th className="th">Used</th><th className="th">Valid until</th><th className="th">Status</th><th /></tr></thead>
        <tbody>{rows.map((c) => <tr key={c._id}><td className="td font-semibold">{c.code}</td><td className="td">{c.type === 'percent' ? `${c.value}%${c.maxDiscount ? ` (max ₹${c.maxDiscount})` : ''}` : `₹${c.value}`}</td><td className="td">₹{c.minOrder}</td><td className="td">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ''}</td><td className="td">{c.validTo ? date(c.validTo) : 'No expiry'}</td><td className="td">{c.isActive ? 'Active' : 'Off'}</td>
          <td className="td"><div className="flex justify-end gap-2"><button className="btn-outline btn-sm" onClick={() => toggle(c)}>{c.isActive ? 'Turn off' : 'Turn on'}</button><button className="btn-outline btn-sm" onClick={() => setDel(c)}>Delete</button></div></td></tr>)}</tbody></table></div>
      <ConfirmDialog open={!!del} title="Delete this coupon?" text={`${del?.code} will stop working immediately.`} confirmLabel="Delete coupon" danger onConfirm={() => remove(del)} onClose={() => setDel(null)} />
    </div>
  );
}
