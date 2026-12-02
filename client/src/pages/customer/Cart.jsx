import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useCart } from '../../context/CartContext';
import Loader from '../../components/Loader';
import Empty from '../../components/Empty';
import PriceBreakdown from '../../components/PriceBreakdown';
import { ConfirmDialog } from '../../components/Modal';

export default function Cart() {
  const { cart, refresh } = useCart(); const nav = useNavigate();
  const [quote, setQuote] = useState(null); const [removing, setRemoving] = useState(null); const [err, setErr] = useState('');
  useEffect(() => {
    if (!cart) return;
    if (!cart.items.length) return setQuote(null);
    api.get('/cart/quote').then((r) => { setQuote(r.data); setErr(''); }).catch((e) => { setQuote(null); setErr(errMsg(e)); });
  }, [cart]);
  async function remove(id) { try { await api.delete(`/cart/items/${id}`); await refresh(); toast.success('Item removed'); } catch (e) { toast.error(errMsg(e)); } }
  if (!cart) return <Loader full />;
  if (!cart.items.length) return (<div><h1 className="mb-4 text-3xl font-extrabold">Your cart</h1><Empty title="Your cart is empty" text="Upload a file and choose print options to add it here." action={<Link to="/upload" className="btn-primary">Upload a file</Link>} /></div>);
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2"><h1 className="mb-4 text-3xl font-extrabold">Your cart</h1>
        <ul className="space-y-3">
          {cart.items.map((it, i) => (
            <li key={it._id} className="card"><div className="flex flex-wrap justify-between gap-3">
              <div><p className="font-bold">{it.service.name}</p><p className="text-sm text-gray-700">{it.file?.originalName || 'No file'}</p>
                <p className="mt-1 text-xs text-gray-600">{it.options.paperSize}, {it.options.paperType} · {it.options.colorMode === 'color' ? 'Colour' : 'Black & white'} · {it.options.sided === 'double' ? 'Double-sided' : 'Single-sided'}{it.options.binding !== 'none' ? ` · ${it.options.binding} binding` : ''}{it.options.lamination !== 'none' ? ` · ${it.options.lamination} lamination` : ''}</p>
                <p className="text-xs text-gray-600">{it.pages} pages × {it.copies} copies{it.options.pageRange ? ` (pages ${it.options.pageRange})` : ''}</p></div>
              <div className="flex flex-col items-end gap-2"><p className="font-semibold tabular-nums">{quote ? `₹${quote.lines[i]?.lineTotal.toFixed(2)}` : ''}</p>
                <div className="flex gap-2"><Link className="btn-outline btn-sm" to={`/configure?item=${it._id}`}>Edit options</Link><button className="btn-outline btn-sm" onClick={() => setRemoving(it)}>Remove</button></div></div>
            </div></li>))}
        </ul></div>
      <aside className="lg:sticky lg:top-24 lg:self-start"><div className="card"><h2 className="mb-3 text-lg font-bold">Order summary</h2>
        {err ? <p className="text-sm text-magenta">{err}. Edit or remove that item to continue.</p> : <PriceBreakdown b={quote?.breakdown} taxPercent={quote?.taxPercent} />}
        <button className="btn-primary mt-4 w-full" disabled={!quote} onClick={() => nav('/checkout')}>Go to checkout</button>
        <Link to="/upload" className="btn-outline mt-2 w-full">Add another file</Link></div></aside>
      <ConfirmDialog open={!!removing} title="Remove from cart?" text={`${removing?.service?.name} (${removing?.file?.originalName || 'no file'}) will be removed. Your uploaded file stays in your account.`} confirmLabel="Remove item" danger onConfirm={() => remove(removing._id)} onClose={() => setRemoving(null)} />
    </div>
  );
}
