import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../services/api';
import Field from '../../components/Field';
import AuthShell from '../public/AuthShell';
export default function AdminLogin() {
  const { login } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async (v) => { try { await login(v.email, v.password, true); nav(loc.state?.from || '/admin', { replace: true }); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <AuthShell title="Staff login" subtitle="For admins and the Super Admin.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Email" error={errors.email}><input type="email" className="input" {...register('email', { required: 'Enter your email' })} /></Field>
        <Field label="Password" error={errors.password}><input type="password" className="input" {...register('password', { required: 'Enter your password' })} /></Field>
        <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Log in'}</button>
      </form>
    </AuthShell>
  );
}
