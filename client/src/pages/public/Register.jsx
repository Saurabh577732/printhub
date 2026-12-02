import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../services/api';
import Field from '../../components/Field';
import AuthShell from './AuthShell';
export default function Register() {
  const { register: signUp } = useAuth(); const nav = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async ({ confirm, ...v }) => { try { await signUp(v); toast.success('Account created'); nav('/upload'); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <AuthShell title="Create your account" subtitle="One account for uploads, orders and invoices.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Full name" error={errors.name}><input autoComplete="name" className="input" {...register('name', { required: 'Enter your name', maxLength: { value: 80, message: 'Name is too long' } })} /></Field>
        <Field label="Email" error={errors.email}><input type="email" autoComplete="email" className="input" {...register('email', { required: 'Enter your email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} /></Field>
        <Field label="Mobile number (optional)" error={errors.phone}><input inputMode="numeric" className="input" {...register('phone', { pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a 10-digit Indian mobile number' } })} /></Field>
        <Field label="Password" error={errors.password} hint="At least 8 characters with letters and numbers"><input type="password" autoComplete="new-password" className="input" {...register('password', { required: 'Choose a password', minLength: { value: 8, message: 'Use at least 8 characters' }, validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Include letters and numbers' })} /></Field>
        <Field label="Confirm password" error={errors.confirm}><input type="password" autoComplete="new-password" className="input" {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} /></Field>
        <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating…' : 'Create account'}</button>
      </form>
      <p className="mt-4 text-sm">Already registered? <Link className="text-cyan-dark underline" to="/login">Log in</Link></p>
    </AuthShell>
  );
}
