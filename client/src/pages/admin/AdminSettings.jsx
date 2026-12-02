import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useConfig } from '../../context/ConfigContext';
import Loader from '../../components/Loader';

export default function AdminSettings() {
  const { reload } = useConfig(); const [s, setS] = useState(null); const [saving, setSaving] = useState(false);
  useEffect(() => { api.get('/admin/settings').then((r) => setS(r.data.settings)); }, []);
  if (!s) return <Loader full />;
  const top = (k) => (e) => setS((p) => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const pr = (k) => (e) => setS((p) => ({ ...p, pricing: { ...p.pricing, [k]: e.target.value } }));
  const mapSet = (m, k) => (e) => setS((p) => ({ ...p, pricing: { ...p.pricing, [m]: { ...p.pricing[m], [k]: e.target.value } } }));
  const addKey = (m) => { const k = window.prompt('Name of the new option (for example: wiro)'); if (k && /^[a-z0-9-]+$/i.test(k.trim())) setS((p) => ({ ...p, pricing: { ...p.pricing, [m]: { ...p.pricing[m], [k.trim().toLowerCase()]: 0 } } })); else if (k) toast.error('Use letters and numbers only'); };
  async function save(e) {
    e.preventDefault(); setSaving(true);
    const num = (v) => Number(v);
    const mapNum = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, num(v)]));
    const body = { siteName: s.siteName, tagline: s.tagline, contactEmail: s.contactEmail, contactPhone: s.contactPhone, address: s.address, maxFileSizeMB: num(s.maxFileSizeMB), retentionDays: num(s.retentionDays), codEnabled: s.codEnabled, payAtStoreEnabled: s.payAtStoreEnabled,
      allowedExtensions: Array.isArray(s.allowedExtensions) ? s.allowedExtensions : String(s.allowedExtensions).split(',').map((x) => x.trim().toLowerCase()).filter(Boolean),
      pricing: { doubleSidedDiscountPercent: num(s.pricing.doubleSidedDiscountPercent), packagingCharge: num(s.pricing.packagingCharge), deliveryCharge: num(s.pricing.deliveryCharge), freeDeliveryAbove: num(s.pricing.freeDeliveryAbove), taxPercent: num(s.pricing.taxPercent), binding: mapNum(s.pricing.binding), lamination: mapNum(s.pricing.lamination), specialPaper: mapNum(s.pricing.specialPaper || {}) } };
    try { const { data } = await api.put('/admin/settings', body); setS(data.settings); await reload(); toast.success('Settings saved'); } catch (er) { toast.error(errMsg(er)); } finally { setSaving(false); }
  }
  const In = ({ label, value, onChange, type = 'text', ...rest }) => (<div><label className="label">{label}</label><input className="input" type={type} value={value ?? ''} onChange={onChange} {...rest} /></div>);
  const MapEditor = ({ title, m, unit }) => (<div><h3 className="mb-2 font-semibold">{title}</h3><div className="space-y-2">{Object.entries(s.pricing[m]).map(([k, v]) => <div key={k} className="flex items-center gap-2"><span className="w-24 text-sm capitalize">{k}</span><input type="number" min="0" step="0.01" aria-label={`${title} ${k}`} className="input" value={v} onChange={mapSet(m, k)} /><span className="text-xs text-gray-600">{unit}</span></div>)}</div><button type="button" className="btn-outline btn-sm mt-2" onClick={() => addKey(m)}>Add option</button></div>);
  return (
    <form onSubmit={save} className="max-w-4xl space-y-6"><h1 className="text-3xl font-extrabold">Website settings</h1>
      <section className="card grid gap-4 sm:grid-cols-2"><h2 className="text-lg font-bold sm:col-span-2">Business</h2>
        <In label="Business name" value={s.siteName} onChange={top('siteName')} required /><In label="Tagline" value={s.tagline} onChange={top('tagline')} />
        <In label="Contact email" type="email" value={s.contactEmail} onChange={top('contactEmail')} /><In label="Contact phone" value={s.contactPhone} onChange={top('contactPhone')} />
        <div className="sm:col-span-2"><In label="Address" value={s.address} onChange={top('address')} /></div></section>
      <section className="card grid gap-4 sm:grid-cols-2"><h2 className="text-lg font-bold sm:col-span-2">Charges</h2>
        <In label="Double-sided discount (%)" type="number" min="0" max="100" value={s.pricing.doubleSidedDiscountPercent} onChange={pr('doubleSidedDiscountPercent')} /><In label="Tax (%)" type="number" min="0" max="100" value={s.pricing.taxPercent} onChange={pr('taxPercent')} />
        <In label="Packaging charge (₹ per order)" type="number" min="0" value={s.pricing.packagingCharge} onChange={pr('packagingCharge')} /><In label="Delivery charge (₹)" type="number" min="0" value={s.pricing.deliveryCharge} onChange={pr('deliveryCharge')} />
        <In label="Free delivery above (₹)" type="number" min="0" value={s.pricing.freeDeliveryAbove} onChange={pr('freeDeliveryAbove')} />
        <MapEditor title="Binding" m="binding" unit="₹ per copy" /><MapEditor title="Lamination" m="lamination" unit="₹ per page" /></section>
      <section className="card grid gap-4 sm:grid-cols-2"><h2 className="text-lg font-bold sm:col-span-2">Files and payments</h2>
        <In label="Max file size (MB)" type="number" min="1" max="500" value={s.maxFileSizeMB} onChange={top('maxFileSizeMB')} /><In label="Delete files after (days)" type="number" min="1" value={s.retentionDays} onChange={top('retentionDays')} />
        <div className="sm:col-span-2"><In label="Allowed file types" value={Array.isArray(s.allowedExtensions) ? s.allowedExtensions.join(', ') : s.allowedExtensions} onChange={top('allowedExtensions')} /><p className="mt-1 text-xs text-gray-600">Only pdf, doc, docx, jpg, jpeg and png are supported by the server.</p></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.codEnabled} onChange={top('codEnabled')} />Allow cash on delivery</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.payAtStoreEnabled} onChange={top('payAtStoreEnabled')} />Allow pay at store</label></section>
      <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button>
    </form>
  );
}
