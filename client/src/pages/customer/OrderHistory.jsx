import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Loader from '../../components/Loader';
import Empty from '../../components/Empty';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { date, money } from '../../utils/format';
export default function OrderHistory() {
  const [data, setData] = useState(null); const [page, setPage] = useState(1);
  useEffect(() => { setData(null); api.get('/orders', { params: { page } }).then((r) => setData(r.data)); }, [page]);
  return (
    <div><h1 className="mb-4 text-3xl font-extrabold">Order history</h1>
      {!data ? <Loader /> : data.orders.length === 0 ? <Empty title="No orders yet" text="Your orders will show up here." action={<Link to="/upload" className="btn-primary">Place your first order</Link>} /> : (
        <><div className="card overflow-x-auto p-0"><table className="w-full min-w-[560px]"><thead><tr><th className="th">Order</th><th className="th">Date</th><th className="th">Status</th><th className="th">Payment</th><th className="th text-right">Total</th><th /></tr></thead>
          <tbody>{data.orders.map((o) => (<tr key={o._id}><td className="td font-semibold">{o.orderId}</td><td className="td">{date(o.createdAt)}</td><td className="td"><StatusBadge status={o.status} /></td><td className="td"><StatusBadge status={o.paymentStatus} /></td><td className="td text-right tabular-nums">{money(o.breakdown.total)}</td><td className="td text-right"><Link className="text-cyan-dark underline" to={`/orders/${o._id}`}>View</Link></td></tr>))}</tbody></table></div>
          <Pagination page={page} pages={data.pages} onChange={setPage} /></>)}
    </div>
  );
}
