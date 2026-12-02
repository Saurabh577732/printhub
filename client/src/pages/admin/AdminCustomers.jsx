import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Loader from '../../components/Loader';
import Empty from '../../components/Empty';
import Pagination from '../../components/Pagination';
import { ConfirmDialog } from '../../components/Modal';
import { date } from '../../utils/format';
export default function AdminCustomers() {
  const [data, setData] = useState(null); const [f, setF] = useState({ search: '', active: '', sort: 'newest', page: 1 }); const [target, setTarget] = useState(null);
  const load = useCallback(() => api.get('/admin/customers', { params: f }).then((r) => setData(r.data)), [f]);
  useEffect(() => { const t = setTimeout(load, f.search ? 300 : 0); return () => clearTimeout(t); }, [load]); // eslint-disable-line
  const upd = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value, page: 1 }));
  const toggle = async (c) => { try { await api.patch(`/admin/customers/${c._id}/toggle`); toast.success(c.isActive ? 'Account deactivated' : 'Account activated'); load(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div><h1 className="mb-4 text-3xl font-extrabold">Customers</h1>
      <div className="mb-4 grid gap-3 md:grid-cols-3"><input className="input" aria-label="Search" placeholder="Search name, email or phone" value={f.search} onChange={upd('search')} />
        <select className="input" aria-label="Status" value={f.active} onChange={upd('active')}><option value="">All accounts</option><option value="true">Active</option><option value="false">Deactivated</option></select>
        <select className="input" aria-label="Sort" value={f.sort} onChange={upd('sort')}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div>
      {!data ? <Loader /> : data.customers.length === 0 ? <Empty title="No customers found" /> : (<><div className="card overflow-x-auto p-0"><table className="w-full min-w-[640px]"><thead><tr><th className="th">Name</th><th className="th">Email</th><th className="th">Phone</th><th className="th">Joined</th><th className="th">Orders</th><th className="th">Status</th><th /></tr></thead>
        <tbody>{data.customers.map((c) => <tr key={c._id}><td className="td font-semibold">{c.name}</td><td className="td">{c.email}</td><td className="td">{c.phone || '-'}</td><td className="td">{date(c.createdAt)}</td><td className="td">{c.orders}</td><td className="td">{c.isActive ? 'Active' : 'Deactivated'}</td><td className="td text-right"><button className="btn-outline btn-sm" onClick={() => setTarget(c)}>{c.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div>
        <Pagination page={f.page} pages={data.pages} onChange={(p) => setF({ ...f, page: p })} /></>)}
      <ConfirmDialog open={!!target} title={target?.isActive ? 'Deactivate this customer?' : 'Activate this customer?'} text={target?.isActive ? `${target?.name} will not be able to log in until you activate the account again.` : `${target?.name} will be able to log in again.`} confirmLabel={target?.isActive ? 'Deactivate' : 'Activate'} danger={target?.isActive} onConfirm={() => toggle(target)} onClose={() => setTarget(null)} />
    </div>
  );
}
