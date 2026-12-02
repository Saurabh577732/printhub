import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Loader from '../../components/Loader';
import Field from '../../components/Field';
import Modal, { ConfirmDialog } from '../../components/Modal';
const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function ServiceForm({ svc, onDone }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: svc ? { ...svc, paperSizes: svc.paperSizes.join(', '), paperTypes: svc.paperTypes.join(', '), bindings: svc.bindings.join(', '), laminations: svc.laminations.join(', ') } : { category: 'document', allowColor: true, allowDouble: true, requiresFile: true, isActive: true, bindings: 'none', laminations: 'none', sortOrder: 0 } });
  const onSubmit = async (v) => {
    const body = { name: v.name, slug: svc ? svc.slug : slug(v.name), category: v.category, description: v.description, paperSizes: list(v.paperSizes), paperTypes: list(v.paperTypes), bindings: list(v.bindings), laminations: list(v.laminations), allowColor: v.allowColor, allowDouble: v.allowDouble, requiresFile: v.requiresFile, isActive: v.isActive, sortOrder: Number(v.sortOrder) || 0 };
    try { if (svc) await api.put(`/admin/services/${svc._id}`, body); else await api.post('/admin/services', body); toast.success('Service saved'); onDone(); } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2" noValidate>
      <Field label="Service name" error={errors.name}><input className="input" {...register('name', { required: 'Enter a name' })} /></Field>
      <Field label="Category"><select className="input" {...register('category')}>{['document', 'book', 'photo', 'certificate', 'additional'].map((c) => <option key={c}>{c}</option>)}</select></Field>
      <div className="sm:col-span-2"><Field label="Description"><input className="input" {...register('description')} /></Field></div>
      <Field label="Paper sizes" error={errors.paperSizes} hint="Separate with commas"><input className="input" {...register('paperSizes', { required: 'Add at least one size' })} /></Field>
      <Field label="Paper types" error={errors.paperTypes} hint="Separate with commas"><input className="input" {...register('paperTypes', { required: 'Add at least one paper type' })} /></Field>
      <Field label="Bindings" hint="e.g. none, spiral, soft, hard"><input className="input" {...register('bindings')} /></Field>
      <Field label="Laminations" hint="e.g. none, matte, glossy"><input className="input" {...register('laminations')} /></Field>
      <div className="flex flex-wrap gap-4 text-sm sm:col-span-2">{[['allowColor', 'Colour allowed'], ['allowDouble', 'Double-sided allowed'], ['requiresFile', 'Needs a file'], ['isActive', 'Visible to customers']].map(([k, t]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" {...register(k)} />{t}</label>)}</div>
      <div className="flex justify-end sm:col-span-2"><button className="btn-primary" disabled={isSubmitting}>Save service</button></div>
    </form>
  );
}
export default function AdminServices() {
  const [rows, setRows] = useState(null); const [edit, setEdit] = useState(null); const [del, setDel] = useState(null);
  const load = () => api.get('/admin/services').then((r) => setRows(r.data.services)); useEffect(() => { load(); }, []);
  const remove = async (s) => { try { await api.delete(`/admin/services/${s._id}`); toast.success('Service deleted'); load(); } catch (e) { toast.error(errMsg(e)); } };
  const toggle = async (s) => { await api.put(`/admin/services/${s._id}`, { isActive: !s.isActive }); load(); };
  if (!rows) return <Loader full />;
  return (
    <div><div className="mb-4 flex items-center justify-between"><h1 className="text-3xl font-extrabold">Services</h1><button className="btn-primary" onClick={() => setEdit({})}>Add service</button></div>
      <div className="card overflow-x-auto p-0"><table className="w-full min-w-[640px]"><thead><tr><th className="th">Name</th><th className="th">Category</th><th className="th">Sizes</th><th className="th">Status</th><th /></tr></thead>
        <tbody>{rows.map((s) => <tr key={s._id}><td className="td font-semibold">{s.name}</td><td className="td capitalize">{s.category}</td><td className="td">{s.paperSizes.join(', ')}</td><td className="td">{s.isActive ? 'Active' : 'Disabled'}</td>
          <td className="td"><div className="flex justify-end gap-2"><button className="btn-outline btn-sm" onClick={() => setEdit(s)}>Edit</button><button className="btn-outline btn-sm" onClick={() => toggle(s)}>{s.isActive ? 'Disable' : 'Enable'}</button><button className="btn-outline btn-sm" onClick={() => setDel(s)}>Delete</button></div></td></tr>)}</tbody></table></div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?._id ? 'Edit service' : 'Add service'} wide>{edit && <ServiceForm svc={edit._id ? edit : null} onDone={() => { setEdit(null); load(); }} />}</Modal>
      <ConfirmDialog open={!!del} title="Delete this service?" text={`${del?.name} and all its prices will be removed. Past orders are not affected. To hide it temporarily, use Disable instead.`} confirmLabel="Delete service" danger onConfirm={() => remove(del)} onClose={() => setDel(null)} />
    </div>
  );
}
