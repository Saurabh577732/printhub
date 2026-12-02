import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Field from '../../components/Field';
import AuthShell from './AuthShell';
export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async (v) => { try { await api.post('/auth/forgot-password', v); setSent(true); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <AuthShell title="Reset your password" subtitle="We will email you a link that works for 30 minutes.">
      {sent ? <p className="text-sm">If that email is registered, a reset link is on its way. Check your inbox and spam folder.</p> : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Email" error={errors.email}><input type="email" className="input" {...register('email', { required: 'Enter your email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} /></Field>
          <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send reset link'}</button>
        </form>)}
      <p className="mt-4 text-sm"><Link className="text-cyan-dark underline" to="/login">Back to log in</Link></p>
    </AuthShell>
  );
}
