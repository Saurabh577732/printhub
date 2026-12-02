import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Field from '../../components/Field';
import { ConfirmDialog } from '../../components/Modal';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [addresses, setAddresses] = useState([]); const [del, setDel] = useState(null);
  const p = useForm({ defaultValues: { name: user.name, phone: user.phone || '' } });
  const pw = useForm(); const ad = useForm();
  const loadAddr = () => api.get('/me/addresses').then((r) => setAddresses(r.data.addresses));
  useEffect(() => { loadAddr(); }, []);
  const saveProfile = async (v) => { try { const { data } = await api.put('/me', v); setUser(data.user); toast.success('Profile saved'); } catch (e) { toast.error(errMsg(e)); } };
  const changePw = async (v) => { try { await api.post('/auth/change-password', { currentPassword: v.currentPassword, newPassword: v.newPassword }); toast.success('Password changed'); pw.reset(); } catch (e) { toast.error(errMsg(e)); } };
  const addAddr = async (v) => { try { await api.post('/me/addresses', v); toast.success('Address saved'); ad.reset(); loadAddr(); } catch (e) { toast.error(errMsg(e)); } };
  const makeDefault = async (a) => { await api.put(`/me/addresses/${a._id}`, { isDefault: true }); loadAddr(); };
  const remove = async (a) => { try { await api.delete(`/me/addresses/${a._id}`); toast.success('Address removed'); loadAddr(); } catch (e) { toast.error(errMsg(e)); } };
  const req = (m) => ({ required: m });
  return (
    <div className="space-y-6"><h1 className="text-3xl font-extrabold">My profile</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={p.handleSubmit(saveProfile)} className="card space-y-4" noValidate><h2 className="text-lg font-bold">Details</h2>
          <Field label="Name" error={p.formState.errors.name}><input className="input" {...p.register('name', req('Enter your name'))} /></Field>
          <Field label="Email" hint="Email cannot be changed"><input className="input bg-paper" value={user.email} disabled readOnly /></Field>
          <Field label="Mobile number" error={p.formState.errors.phone}><input className="input" inputMode="numeric" {...p.register('phone', { pattern: { value: /^[6-9]\d{9}$|^$/, message: 'Enter a 10-digit mobile number' } })} /></Field>
          <button className="btn-primary" disabled={p.formState.isSubmitting}>Save details</button></form>
        <form onSubmit={pw.handleSubmit(changePw)} className="card space-y-4" noValidate><h2 className="text-lg font-bold">Change password</h2>
          <Field label="Current password" error={pw.formState.errors.currentPassword}><input type="password" autoComplete="current-password" className="input" {...pw.register('currentPassword', req('Enter your current password'))} /></Field>
          <Field label="New password" error={pw.formState.errors.newPassword} hint="At least 8 characters with letters and numbers"><input type="password" autoComplete="new-password" className="input" {...pw.register('newPassword', { ...req('Choose a new password'), minLength: { value: 8, message: 'Use at least 8 characters' }, validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Include letters and numbers' })} /></Field>
          <button className="btn-primary" disabled={pw.formState.isSubmitting}>Change password</button></form>
      </div>
      <section className="card"><h2 className="mb-3 text-lg font-bold">Saved addresses</h2>
        {addresses.length === 0 ? <p className="mb-4 text-sm text-gray-600">No addresses saved yet.</p> : <ul className="mb-5 divide-y divide-rule">{addresses.map((a) => (<li key={a._id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span><b>{a.label}{a.isDefault ? ' (default)' : ''}:</b> {a.name}, {a.phone}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.pincode}</span><span className="flex gap-2">{!a.isDefault && <button className="btn-outline btn-sm" onClick={() => makeDefault(a)}>Make default</button>}<button className="btn-outline btn-sm" onClick={() => setDel(a)}>Delete</button></span></li>))}</ul>}
        <form onSubmit={ad.handleSubmit(addAddr)} className="grid gap-3 sm:grid-cols-2" noValidate>
          <Field label="Full name" error={ad.formState.errors.name}><input className="input" {...ad.register('name', req('Enter a name'))} /></Field>
          <Field label="Phone" error={ad.formState.errors.phone}><input className="input" inputMode="numeric" {...ad.register('phone', { ...req('Enter a phone number'), pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a 10-digit mobile number' } })} /></Field>
          <div className="sm:col-span-2"><Field label="Address line 1" error={ad.formState.errors.line1}><input className="input" {...ad.register('line1', req('Enter the address'))} /></Field></div>
          <Field label="City" error={ad.formState.errors.city}><input className="input" {...ad.register('city', req('Enter the city'))} /></Field>
          <Field label="State" error={ad.formState.errors.state}><input className="input" {...ad.register('state', req('Enter the state'))} /></Field>
          <Field label="PIN code" error={ad.formState.errors.pincode}><input className="input" inputMode="numeric" {...ad.register('pincode', { ...req('Enter the PIN code'), pattern: { value: /^[1-9][0-9]{5}$/, message: 'Enter a 6-digit PIN code' } })} /></Field>
          <Field label="Label"><input className="input" placeholder="Home, Office…" {...ad.register('label')} /></Field>
          <div className="sm:col-span-2"><button className="btn-primary" disabled={ad.formState.isSubmitting}>Add address</button></div>
        </form></section>
      <ConfirmDialog open={!!del} title="Delete this address?" text={del ? `${del.line1}, ${del.city}` : ''} confirmLabel="Delete address" danger onConfirm={() => remove(del)} onClose={() => setDel(null)} />
    </div>
  );
}
