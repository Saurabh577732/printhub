import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Loader from '../../components/Loader';
import Field from '../../components/Field';
import { ConfirmDialog } from '../../components/Modal';
import { money } from '../../utils/format';

export default function AdminPricing() {
  const [rows, setRows] = useState(null); const [services, setServices] = useState([]); const [del, setDel] = useState(null); const [filter, setFilter] = useState('');
  const load = () => api.get('/admin/pricing').then((r) => setRows(r.data.pricing));
  useEffect(() => { load(); api.get('/admin/services').then((r) => setServices(r.data.services)); }, []);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: { colorMode: 'bw' } });
  const add = async (v) => { try { await api.post('/admin/pricing', { ...v, pricePerSide: Number(v.pricePerSide) }); toast.success('Price added'); reset({ colorMode: 'bw' }); load(); } catch (e) { toast.error(errMsg(e)); } };
  const save = async (p, val) => { const n = Number(val); if (Number.isNaN(n) || n < 0) return toast.error('Enter a valid price'); if (n === p.pricePerSide) return; try { await api.put(`/admin/pricing/${p._id}`, { pricePerSide: n }); toast.success('Price updated'); load(); } catch (e) { toast.error(errMsg(e)); } };
  const remove = async (p) => { try { await api.delete(`/admin/pricing/${p._id}`); toast.success('Price removed'); load(); } catch (e) { toast.error(errMsg(e)); } };
  if (!rows) return <Loader full />;
  const shown = rows.filter((r) => !filter || r.service?._id === filter);
  return (
    <div className="space-y-6"><h1 className="text-3xl font-extrabold">Pricing</h1>
      <form onSubmit={handleSubmit(add)} className="card grid gap-3 md:grid-cols-6" noValidate>
        <div className="md:col-span-2"><Field label="Service" error={errors.service}><select className="input" {...register('service', { required: 'Choose a service' })}><option value="">Choose…</option>{services.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></Field></div>
        <Field label="Paper size" error={errors.paperSize}><input className="input" {...register('paperSize', { required: 'Required' })} /></Field>
        <Field label="Paper type" error={errors.paperType}><input className="input" {...register('paperType', { required: 'Required' })} /></Field>
        <Field label="Colour"><select className="input" {...register('colorMode')}><option value="bw">B&W</option><option value="color">Colour</option></select></Field>
        <Field label="₹ per side" error={errors.pricePerSide}><input type="number" step="0.01" min="0" className="input" {...register('pricePerSide', { required: 'Required', min: { value: 0, message: 'Cannot be negative' } })} /></Field>
        <div className="md:col-span-6"><button className="btn-primary" disabled={isSubmitting}>Add price</button><span className="ml-3 text-xs text-gray-600">Size and paper type must match the names used in the service.</span></div>
      </form>
      <div><select className="input mb-3 max-w-xs" aria-label="Filter by service" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">All services</option>{services.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select>
        <div className="card overflow-x-auto p-0"><table className="w-full min-w-[640px]"><thead><tr><th className="th">Service</th><th className="th">Size</th><th className="th">Paper</th><th className="th">Colour</th><th className="th">₹ per side (edit and press Tab)</th><th /></tr></thead>
          <tbody>{shown.map((p) => <tr key={p._id}><td className="td">{p.service?.name}</td><td className="td">{p.paperSize}</td><td className="td">{p.paperType}</td><td className="td">{p.colorMode === 'color' ? 'Colour' : 'B&W'}</td>
            <td className="td"><input aria-label={`Price for ${p.service?.name} ${p.paperSize}`} type="number" step="0.01" min="0" defaultValue={p.pricePerSide} onBlur={(e) => save(p, e.target.value)} className="input w-28 py-1.5" /></td><td className="td text-right"><button className="btn-outline btn-sm" onClick={() => setDel(p)}>Delete</button></td></tr>)}</tbody></table></div></div>
      <ConfirmDialog open={!!del} title="Delete this price?" text={del ? `${del.paperSize}, ${del.paperType}, ${money(del.pricePerSide)}. Customers will not be able to order this combination.` : ''} confirmLabel="Delete price" danger onConfirm={() => remove(del)} onClose={() => setDel(null)} />
    </div>
  );
}
