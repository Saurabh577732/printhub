import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/Loader';
import { money } from '../../utils/format';

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true); s.onerror = () => resolve(false); document.body.appendChild(s);
  });
}
export default function Payment() {
  const { id } = useParams(); const nav = useNavigate(); const { user } = useAuth();
  const [order, setOrder] = useState(null); const [busy, setBusy] = useState(false); const [failed, setFailed] = useState('');
  useEffect(() => { api.get(`/orders/${id}`).then((r) => { if (r.data.order.paymentStatus === 'paid') nav(`/orders/${id}`, { replace: true }); else setOrder(r.data.order); }).catch(() => nav('/orders')); }, [id, nav]);

  async function pay() {
    setBusy(true); setFailed('');
    try {
      if (!(await loadRazorpay())) throw new Error('Could not load the payment window. Check your internet connection');
      const { data } = await api.post(`/payments/order/${id}`);
      const rz = new window.Razorpay({
        key: data.keyId, amount: data.amount, currency: data.currency, order_id: data.razorpayOrderId, name: 'PrintHub', description: `Order ${data.orderId}`,
        prefill: { name: user.name, email: user.email, contact: user.phone || '' }, theme: { color: '#0090BC' },
        handler: async (resp) => {
          try { await api.post('/payments/verify', resp); toast.success('Payment received'); nav(`/orders/${id}?paid=1`, { replace: true }); }
          catch (e) { setFailed(errMsg(e)); setBusy(false); }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on('payment.failed', async (r) => {
        const reason = r.error?.description || 'Payment failed';
        setFailed(reason); setBusy(false);
        api.post('/payments/failed', { razorpay_order_id: data.razorpayOrderId, reason }).catch(() => {});
      });
      rz.open();
    } catch (e) { toast.error(errMsg(e)); setBusy(false); }
  }
  if (!order) return <Loader full />;
  return (
    <div className="mx-auto max-w-lg"><h1 className="text-3xl font-extrabold">Pay for your order</h1>
      <div className="card mt-5"><p className="text-sm text-gray-600">Order {order.orderId}</p><p className="mt-1 font-display text-4xl font-extrabold">{money(order.breakdown.total)}</p>
        {failed && <p role="alert" className="mt-4 rounded-md bg-magenta-soft p-3 text-sm text-magenta">Payment did not go through: {failed}. You can try again. Nothing was charged if the payment failed.</p>}
        <button className="btn-primary mt-5 w-full py-3" onClick={pay} disabled={busy}>{busy ? 'Waiting for payment…' : failed ? 'Try payment again' : `Pay ${money(order.breakdown.total)}`}</button>
        <p className="mt-3 text-xs text-gray-600">Secure checkout by Razorpay. We never see your card or bank details.</p>
        <p className="mt-4 text-xs text-gray-600">Test mode: use UPI id <b>success@razorpay</b>, or card 4111 1111 1111 1111 with any future expiry and any CVV.</p>
      </div>
      <p className="mt-4 text-sm"><Link className="text-cyan-dark underline" to={`/orders/${id}`}>Pay later from my orders</Link></p>
    </div>
  );
}
