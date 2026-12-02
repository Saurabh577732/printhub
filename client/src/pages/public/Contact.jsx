import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useConfig } from '../../context/ConfigContext';
import Field from '../../components/Field';
export default function Contact() {
  const { user } = useAuth(); const { settings: s } = useConfig();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: { name: user?.name || '', email: user?.email || '' } });
  const onSubmit = async (v) => { try { await api.post('/support', v); toast.success('Message sent. We will reply by email'); reset({ ...v, subject: '', message: '' }); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2">
      <div><h1 className="text-4xl font-extrabold">Contact us</h1><address className="mt-6 space-y-2 not-italic text-gray-700"><p>{s?.address}</p><p>{s?.contactPhone}</p><p>{s?.contactEmail}</p></address></div>
      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4" noValidate>
        <Field label="Your name" error={errors.name}><input className="input" {...register('name', { required: 'Enter your name' })} /></Field>
        <Field label="Email" error={errors.email}><input type="email" className="input" {...register('email', { required: 'Enter your email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} /></Field>
        <Field label="Subject" error={errors.subject}><input className="input" {...register('subject', { required: 'Add a subject', maxLength: { value: 150, message: 'Keep it under 150 characters' } })} /></Field>
        <Field label="Message" error={errors.message}><textarea rows="5" className="input" {...register('message', { required: 'Write your message', maxLength: { value: 2000, message: 'Keep it under 2000 characters' } })} /></Field>
        <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send message'}</button>
      </form>
    </div>
  );
}
