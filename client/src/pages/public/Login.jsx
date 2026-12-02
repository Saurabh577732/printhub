import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../services/api';
import Field from '../../components/Field';
import AuthShell from './AuthShell';
export default function Login() {
  const { login } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async (v) => { try { await login(v.email, v.password); nav(loc.state?.from || '/dashboard', { replace: true }); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <AuthShell title="Log in" subtitle="Welcome back. Pick up where you left off.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Email" error={errors.email}><input type="email" autoComplete="email" className="input" {...register('email', { required: 'Enter your email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} /></Field>
        <Field label="Password" error={errors.password}><input type="password" autoComplete="current-password" className="input" {...register('password', { required: 'Enter your password' })} /></Field>
        <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Log in'}</button>
      </form>
      <div className="mt-4 flex justify-between text-sm"><Link className="text-cyan-dark underline" to="/forgot-password">Forgot password?</Link><Link className="text-cyan-dark underline" to="/register">Create an account</Link></div>
    </AuthShell>
  );
}
