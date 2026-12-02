import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Field from '../../components/Field';
import AuthShell from './AuthShell';
export default function ResetPassword() {
  const { token } = useParams(); const nav = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async (v) => { try { await api.post(`/auth/reset-password/${token}`, { password: v.password }); toast.success('Password updated. Log in with your new password'); nav('/login'); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <AuthShell title="Choose a new password">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="New password" error={errors.password} hint="At least 8 characters with letters and numbers"><input type="password" autoComplete="new-password" className="input" {...register('password', { required: 'Choose a password', minLength: { value: 8, message: 'Use at least 8 characters' }, validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Include letters and numbers' })} /></Field>
        <Field label="Confirm password" error={errors.confirm}><input type="password" autoComplete="new-password" className="input" {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} /></Field>
        <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save new password'}</button>
      </form>
    </AuthShell>
  );
}
