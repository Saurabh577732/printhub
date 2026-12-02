import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Loader from '../../components/Loader';
import Empty from '../../components/Empty';
import StatusBadge from '../../components/StatusBadge';
import { dateTime } from '../../utils/format';
export default function AdminSupport() {
  const [rows, setRows] = useState(null); const [status, setStatus] = useState('');
  const load = () => api.get('/admin/tickets', { params: { status: status || undefined } }).then((r) => setRows(r.data.tickets)); useEffect(() => { load(); }, [status]); // eslint-disable-line
  const reply = async (t, e) => { e.preventDefault(); const message = e.target.msg.value.trim(); try { await api.post(`/admin/tickets/${t._id}/reply`, { message: message || undefined, status: e.target.st.value }); toast.success('Saved'); load(); } catch (er) { toast.error(errMsg(er)); } };
  return (
    <div><div className="mb-4 flex items-center justify-between"><h1 className="text-3xl font-extrabold">Support requests</h1><select className="input w-auto" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select></div>
      {!rows ? <Loader /> : rows.length === 0 ? <Empty title="No support requests" /> : (<ul className="space-y-3">{rows.map((t) => (
        <li key={t._id} className="card"><div className="flex flex-wrap items-center justify-between gap-2"><div><b>{t.subject}</b><p className="text-xs text-gray-600">{t.name} · {t.email} · {dateTime(t.createdAt)}</p></div><StatusBadge status={t.status} /></div>
          <ul className="my-3 space-y-1 text-sm">{t.messages.map((m, i) => <li key={i}><span className="text-xs text-gray-500">{m.from === 'staff' ? 'Staff' : 'Customer'}: </span>{m.text}</li>)}</ul>
          <form onSubmit={(e) => reply(t, e)} className="flex flex-wrap gap-2"><input name="msg" aria-label="Reply" className="input min-w-[200px] flex-1" placeholder="Write a reply" maxLength="2000" /><select name="st" aria-label="Set status" defaultValue={t.status} className="input w-auto">{['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select><button className="btn-primary">Save</button></form></li>))}</ul>)}
    </div>
  );
}
