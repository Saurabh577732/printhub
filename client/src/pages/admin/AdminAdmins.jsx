import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Loader from '../../components/Loader';
import Field from '../../components/Field';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import { dateTime } from '../../utils/format';
const nice = (p) => p.replace('MANAGE_', 'Manage ').replace('VIEW_', 'View ').replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase());

function AdminForm({ admin, perms, onDone }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { name: admin?.name || '', email: admin?.email || '', permissions: admin?.permissions || [], password: '' } });
  const onSubmit = async (v) => {
    try {
      if (admin) await api.put(`/admin/admins/${admin._id}`, { name: v.name, permissions: v.permissions, password: v.password || undefined });
      else await api.post('/admin/admins', v);
      toast.success('Admin saved'); onDone();
    } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Field label="Name" error={errors.name}><input className="input" {...register('name', { required: 'Enter a name' })} /></Field>
      <Field label="Email" error={errors.email}><input type="email" className="input" disabled={!!admin} {...register('email', { required: 'Enter an email' })} /></Field>
      <Field label={admin ? 'New password (leave empty to keep)' : 'Password'} error={errors.password} hint="At least 8 characters with letters and numbers"><input type="password" autoComplete="new-password" className="input" {...register('password', { required: admin ? false : 'Set a password', validate: (v) => !v || ((v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v)) || 'Use 8+ characters with letters and numbers') })} /></Field>
      <fieldset><legend className="label">Permissions</legend><div className="grid gap-2 sm:grid-cols-2">{perms.map((p) => <label key={p} className="flex items-center gap-2 text-sm"><input type="checkbox" value={p} {...register('permissions')} />{nice(p)}</label>)}</div></fieldset>
      <div className="flex justify-end"><button className="btn-primary" disabled={isSubmitting}>Save admin</button></div>
    </form>
  );
}
export default function AdminAdmins() {
  const [d, setD] = useState(null); const [edit, setEdit] = useState(null); const [logs, setLogs] = useState(null); const [page, setPage] = useState(1);
  const load = () => api.get('/admin/admins').then((r) => setD(r.data)); useEffect(() => { load(); }, []);
  useEffect(() => { api.get('/admin/activity', { params: { page } }).then((r) => setLogs(r.data)); }, [page]);
  const toggle = async (a) => { try { await api.put(`/admin/admins/${a._id}`, { isActive: !a.isActive }); toast.success(a.isActive ? 'Admin deactivated' : 'Admin activated'); load(); } catch (e) { toast.error(errMsg(e)); } };
  if (!d) return <Loader full />;
  return (
    <div className="space-y-8"><div className="flex items-center justify-between"><h1 className="text-3xl font-extrabold">Admin management</h1><button className="btn-primary" onClick={() => setEdit({})}>Create admin</button></div>
      <div className="card overflow-x-auto p-0"><table className="w-full min-w-[640px]"><thead><tr><th className="th">Name</th><th className="th">Email</th><th className="th">Role</th><th className="th">Permissions</th><th className="th">Status</th><th /></tr></thead>
        <tbody>{d.admins.map((a) => <tr key={a._id}><td className="td font-semibold">{a.name}</td><td className="td">{a.email}</td><td className="td">{a.role === 'superadmin' ? 'Super Admin' : 'Admin'}</td><td className="td text-xs">{a.role === 'superadmin' ? 'Everything' : a.permissions.map(nice).join(', ') || 'None'}</td><td className="td">{a.isActive ? 'Active' : 'Deactivated'}</td>
          <td className="td text-right">{a.role === 'admin' && <div className="flex justify-end gap-2"><button className="btn-outline btn-sm" onClick={() => setEdit(a)}>Edit</button><button className="btn-outline btn-sm" onClick={() => toggle(a)}>{a.isActive ? 'Deactivate' : 'Activate'}</button></div>}</td></tr>)}</tbody></table></div>
      <section><h2 className="mb-3 text-xl font-bold">Admin activity</h2>
        {!logs ? <Loader /> : <><div className="card overflow-x-auto p-0"><table className="w-full min-w-[560px]"><thead><tr><th className="th">When</th><th className="th">Who</th><th className="th">Action</th><th className="th">Target</th></tr></thead><tbody>{logs.logs.map((l) => <tr key={l._id}><td className="td">{dateTime(l.createdAt)}</td><td className="td">{l.admin?.name}</td><td className="td">{l.action}</td><td className="td">{l.target}</td></tr>)}</tbody></table></div><Pagination page={page} pages={logs.pages} onChange={setPage} /></>}
      </section>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?._id ? 'Edit admin' : 'Create admin'}>{edit && <AdminForm admin={edit._id ? edit : null} perms={d.allPermissions} onDone={() => { setEdit(null); load(); }} />}</Modal>
    </div>
  );
}
