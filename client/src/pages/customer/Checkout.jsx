import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useConfig } from '../../context/ConfigContext';
import Loader from '../../components/Loader';
import Field from '../../components/Field';
import PriceBreakdown from '../../components/PriceBreakdown';
import Modal from '../../components/Modal';

function AddressForm({ onSaved, onCancel }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async (v) => { try { const { data } = await api.post('/me/addresses', v); toast.success('Address saved'); onSaved(data.address); } catch (e) { toast.error(errMsg(e)); } };
  const req = (m) => ({ required: m });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2" noValidate>
      <Field label="Full name" error={errors.name}><input className="input" {...register('name', req('Enter the receiver\u2019s name'))} /></Field>
      <Field label="Phone" error={errors.phone}><input className="input" inputMode="numeric" {...register('phone', { ...req('Enter a phone number'), pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a 10-digit mobile number' } })} /></Field>
      <div className="sm:col-span-2"><Field label="Address line 1" error={errors.line1}><input className="input" {...register('line1', req('Enter the address'))} /></Field></div>
      <div className="sm:col-span-2"><Field label="Address line 2 (optional)"><input className="input" {...register('line2')} /></Field></div>
      <Field label="City" error={errors.city}><input className="input" {...register('city', req('Enter the city'))} /></Field>
      <Field label="State" error={errors.state}><input className="input" {...register('state', req('Enter the state'))} /></Field>
      <Field label="PIN code" error={errors.pincode}><input className="input" inputMode="numeric" {...register('pincode', { ...req('Enter the PIN code'), pattern: { value: /^[1-9][0-9]{5}$/, message: 'Enter a 6-digit PIN code' } })} /></Field>
      <Field label="Label"><input className="input" placeholder="Home, Office…" {...register('label')} /></Field>
      <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="btn-outline" onClick={onCancel}>Cancel</button><button className="btn-primary" disabled={isSubmitting}>Save address</button></div>
    </form>
  );
}

export default function Checkout() {
  const { cart, refresh } = useCart(); const { settings } = useConfig(); const nav = useNavigate();
  const [fulfillment, setFulfillment] = useState('pickup'); const [addresses, setAddresses] = useState(null); const [addressId, setAddressId] = useState('');
  const [coupon, setCoupon] = useState(''); const [applied, setApplied] = useState(''); const [quote, setQuote] = useState(null); const [method, setMethod] = useState('online');
  const [adding, setAdding] = useState(false); const [placing, setPlacing] = useState(false);

  useEffect(() => { api.get('/me/addresses').then((r) => { setAddresses(r.data.addresses); setAddressId(r.data.addresses.find((a) => a.isDefault)?._id || r.data.addresses[0]?._id || ''); }); }, []);
  useEffect(() => {
    api.get('/cart/quote', { params: { fulfillment, coupon: applied || undefined } }).then((r) => setQuote(r.data)).catch((e) => { toast.error(errMsg(e)); if (applied) { setApplied(''); } });
  }, [fulfillment, applied, cart]);
  useEffect(() => { // keep payment choice valid when fulfillment changes
    if (method === 'cod' && fulfillment !== 'delivery') setMethod('online');
    if (method === 'store' && fulfillment !== 'pickup') setMethod('online');
  }, [fulfillment, method]);

  if (!cart || !addresses || !settings) return <Loader full />;
  if (!cart.items.length) return <div className="card text-center"><p>Your cart is empty.</p><Link to="/upload" className="btn-primary mt-3">Upload a file</Link></div>;

  const methods = [['online', 'Pay online', 'UPI, cards, net banking'], ...(fulfillment === 'delivery' && settings.codEnabled ? [['cod', 'Cash on delivery', 'Pay when it arrives']] : []), ...(fulfillment === 'pickup' && settings.payAtStoreEnabled ? [['store', 'Pay at store', 'Pay when you collect']] : [])];
  async function place() {
    if (fulfillment === 'delivery' && !addressId) return toast.error('Choose or add a delivery address');
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', { fulfillment, addressId: fulfillment === 'delivery' ? addressId : undefined, paymentMethod: method, couponCode: applied || undefined });
      await refresh();
      nav(method === 'online' ? `/pay/${data.order._id}` : `/orders/${data.order._id}?placed=1`);
    } catch (e) { toast.error(errMsg(e)); setPlacing(false); }
  }
  const choice = (checked) => `flex cursor-pointer items-start gap-3 rounded-md border p-3 ${checked ? 'border-key bg-cyan-soft' : 'border-rule bg-white'}`;
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2"><h1 className="text-3xl font-extrabold">Checkout</h1>
        <section className="card"><h2 className="mb-3 text-lg font-bold">How do you want to get it?</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[['pickup', 'Pickup from shop', 'Free'], ['delivery', 'Home delivery', `₹${settings.pricing.deliveryCharge}, free above ₹${settings.pricing.freeDeliveryAbove}`]].map(([v, t, d]) => (
              <label key={v} className={choice(fulfillment === v)}><input type="radio" name="f" className="mt-1" checked={fulfillment === v} onChange={() => setFulfillment(v)} /><span><span className="block font-semibold">{t}</span><span className="text-xs text-gray-600">{d}</span></span></label>))}
          </div>
          {fulfillment === 'pickup' && <p className="mt-3 text-sm text-gray-700">Collect from {settings.address}.</p>}
        </section>
        {fulfillment === 'delivery' && (
          <section className="card"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Delivery address</h2><button className="btn-outline btn-sm" onClick={() => setAdding(true)}>Add new address</button></div>
            {addresses.length === 0 ? <p className="text-sm text-gray-700">You have no saved addresses yet. Add one to continue.</p> : (
              <div className="space-y-2">{addresses.map((a) => (<label key={a._id} className={choice(addressId === a._id)}><input type="radio" name="a" className="mt-1" checked={addressId === a._id} onChange={() => setAddressId(a._id)} /><span className="text-sm"><b>{a.label}: {a.name}</b>, {a.phone}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.pincode}</span></label>))}</div>)}
          </section>)}
        <section className="card"><h2 className="mb-3 text-lg font-bold">Payment</h2>
          <div className="grid gap-3 sm:grid-cols-2">{methods.map(([v, t, d]) => (<label key={v} className={choice(method === v)}><input type="radio" name="m" className="mt-1" checked={method === v} onChange={() => setMethod(v)} /><span><span className="block font-semibold">{t}</span><span className="text-xs text-gray-600">{d}</span></span></label>))}</div>
        </section>
      </div>
      <aside className="lg:sticky lg:top-24 lg:self-start"><div className="card"><h2 className="mb-3 text-lg font-bold">Order summary</h2>
        <p className="mb-3 text-sm text-gray-600">{cart.items.length} item{cart.items.length > 1 ? 's' : ''}</p>
        <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); setApplied(coupon.trim().toUpperCase()); }}>
          <label className="sr-only" htmlFor="cp">Coupon code</label><input id="cp" className="input" placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
          {applied ? <button type="button" className="btn-outline" onClick={() => { setApplied(''); setCoupon(''); }}>Remove</button> : <button className="btn-outline" disabled={!coupon.trim()}>Apply</button>}
        </form>
        {applied && quote?.breakdown.discount > 0 && <p className="mb-3 text-sm text-green-700">Coupon {applied} applied.</p>}
        <PriceBreakdown b={quote?.breakdown} taxPercent={quote?.taxPercent} />
        <button className="btn-primary mt-4 w-full" disabled={placing || !quote} onClick={place}>{placing ? 'Placing order…' : method === 'online' ? 'Place order and pay' : 'Place order'}</button>
      </div></aside>
      <Modal open={adding} onClose={() => setAdding(false)} title="Add delivery address" wide>
        <AddressForm onCancel={() => setAdding(false)} onSaved={(a) => { setAddresses((p) => [...p, a]); setAddressId(a._id); setAdding(false); }} />
      </Modal>
    </div>
  );
}
