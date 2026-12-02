import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useConfig } from '../../context/ConfigContext';
import Loader from '../../components/Loader';
import PriceBreakdown from '../../components/PriceBreakdown';
import { countRange } from '../../utils/format';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export default function Configure() {
  const { fileId } = useParams(); const [sp] = useSearchParams(); const editId = sp.get('item');
  const nav = useNavigate(); const { refresh } = useCart(); const { settings } = useConfig();
  const [services, setServices] = useState(null); const [pricing, setPricing] = useState([]); const [file, setFile] = useState(null);
  const [svcId, setSvcId] = useState(''); const [o, setO] = useState({ sided: 'single', binding: 'none', lamination: 'none', pageRange: '', notes: '' });
  const [copies, setCopies] = useState(1); const [manualPages, setManualPages] = useState(''); const [quote, setQuote] = useState(null); const [qLoading, setQLoading] = useState(false); const [saving, setSaving] = useState(false);

  // Load services, prices, and either the file or the cart item being edited
  useEffect(() => {
    (async () => {
      try {
        const [s, p] = await Promise.all([api.get('/services'), api.get('/pricing')]);
        setServices(s.data.services); setPricing(p.data.pricing);
        if (editId) {
          const it = (await api.get('/cart')).data.cart.items.find((i) => i._id === editId);
          if (!it) throw new Error('Item not found');
          setFile(it.file || null); setSvcId(it.service._id); setO({ ...it.options }); setCopies(it.copies);
          if (!it.file) setManualPages(String(it.pages));
        } else if (fileId) {
          const f = (await api.get('/files')).data.files.find((x) => x._id === fileId);
          if (!f) throw new Error('File not found');
          setFile(f);
          const img = /^image\//.test(f.mimeType);
          const pick = s.data.services.find((x) => (img ? x.category === 'photo' : x.category === 'document')) || s.data.services[0];
          setSvcId(pick?._id || '');
        } else setSvcId(s.data.services[0]?._id || '');
      } catch (e) { toast.error(errMsg(e)); nav('/upload'); }
    })();
  }, [fileId, editId, nav]);

  const svc = useMemo(() => services?.find((s) => s._id === svcId), [services, svcId]);
  const colorModes = useMemo(() => [...new Set(pricing.filter((p) => p.service?._id === svcId && p.paperSize === o.paperSize && p.paperType === o.paperType).map((p) => p.colorMode))], [pricing, svcId, o.paperSize, o.paperType]);

  // When the service changes, reset the choices to ones that service offers
  useEffect(() => {
    if (!svc || editId && o.paperSize && svc.paperSizes.includes(o.paperSize)) return;
    setO((p) => ({ ...p, paperSize: svc.paperSizes[0], paperType: svc.paperTypes[0], binding: 'none', lamination: 'none', sided: 'single' }));
  }, [svc]); // eslint-disable-line
  useEffect(() => { if (colorModes.length && !colorModes.includes(o.colorMode)) setO((p) => ({ ...p, colorMode: colorModes[0] })); }, [colorModes]); // eslint-disable-line

  const total = file?.pageCount || Number(manualPages) || 0;
  const range = countRange(o.pageRange, total); const pages = range.count || 0;
  const copiesOk = Number.isInteger(Number(copies)) && copies >= 1 && copies <= 1000;

  // Live price from the server (prices are never calculated in the browser)
  useEffect(() => {
    if (!svc || !o.paperSize || !pages || !copiesOk || !o.colorMode) { setQuote(null); return undefined; }
    setQLoading(true);
    const t = setTimeout(async () => {
      try { setQuote((await api.post('/quote', { items: [{ service: svcId, options: o, pages, copies: Number(copies) }] })).data); }
      catch (e) { setQuote(null); toast.error(errMsg(e), { id: 'quote' }); } finally { setQLoading(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [svcId, o, pages, copies]); // eslint-disable-line

  const set = (k) => (e) => setO((p) => ({ ...p, [k]: e.target.value }));
  async function submit(e) {
    e.preventDefault();
    if (range.error) return toast.error(range.error);
    if (!pages) return toast.error('Enter the number of pages');
    if (!copiesOk) return toast.error('Copies must be between 1 and 1000');
    setSaving(true);
    try {
      const body = { service: svcId, file: file?._id, pages: Number(manualPages) || undefined, copies: Number(copies), options: o };
      if (editId) await api.put(`/cart/items/${editId}`, body); else await api.post('/cart/items', body);
      await refresh(); toast.success(editId ? 'Cart updated' : 'Added to cart'); nav('/cart');
    } catch (err) { toast.error(errMsg(err)); } finally { setSaving(false); }
  }
  if (!services || !svc) return <Loader full />;
  const sel = (label, key, list, fmt = (x) => x) => (<div><label className="label">{label}</label><select className="input" value={o[key] || ''} onChange={set(key)}>{list.map((x) => <option key={x} value={x}>{fmt(x)}</option>)}</select></div>);
  const radio = (label, key, opts) => (<fieldset><legend className="label">{label}</legend><div className="flex gap-2">{opts.map(([v, t, disabled]) => (<label key={v} className={`flex-1 cursor-pointer rounded-md border px-3 py-2 text-center text-sm ${o[key] === v ? 'border-key bg-key text-white' : 'border-rule bg-white'} ${disabled ? 'cursor-not-allowed opacity-40' : ''}`}><input type="radio" className="sr-only" name={key} value={v} disabled={disabled} checked={o[key] === v} onChange={set(key)} />{t}</label>))}</div></fieldset>);

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div><h1 className="text-3xl font-extrabold">{editId ? 'Edit print options' : 'Choose print options'}</h1>{file && <p className="mt-1 text-gray-700">{file.originalName} · {file.pageCount ? `${file.pageCount} pages` : 'page count entered by you'}</p>}</div>
        <div className="card grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Service</label><select className="input" value={svcId} disabled={!!editId} onChange={(e) => setSvcId(e.target.value)}>{services.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
          {sel('Paper size', 'paperSize', svc.paperSizes)}{sel('Paper type', 'paperType', svc.paperTypes)}
          {radio('Colour', 'colorMode', [['bw', 'Black & white', !colorModes.includes('bw')], ['color', 'Colour', !colorModes.includes('color') || !svc.allowColor]])}
          {radio('Sides', 'sided', [['single', 'Single-sided'], ['double', 'Double-sided', !svc.allowDouble]])}
          {svc.bindings.length > 1 && sel('Binding', 'binding', ['none', ...svc.bindings.filter((b) => b !== 'none')], (x) => (x === 'none' ? 'No binding' : `${cap(x)} binding${settings?.pricing.binding[x] ? ` (+₹${settings.pricing.binding[x]} per copy)` : ''}`))}
          {svc.laminations.length > 1 && sel('Lamination', 'lamination', ['none', ...svc.laminations.filter((b) => b !== 'none')], (x) => (x === 'none' ? 'No lamination' : `${cap(x)} lamination${settings?.pricing.lamination[x] ? ` (+₹${settings.pricing.lamination[x]} per page)` : ''}`))}
          <div><label className="label" htmlFor="copies">Number of copies</label><input id="copies" type="number" min="1" max="1000" className="input" value={copies} onChange={(e) => setCopies(e.target.value)} />{!copiesOk && <p className="err">Enter 1 to 1000</p>}</div>
          {(!file || !file.pageCount) && <div><label className="label" htmlFor="pg">Total pages</label><input id="pg" type="number" min="1" className="input" value={manualPages} onChange={(e) => setManualPages(e.target.value)} /></div>}
          {total > 1 && <div><label className="label" htmlFor="range">Page range (optional)</label><input id="range" className="input" placeholder={`All ${total} pages, or e.g. 1-5, 8`} value={o.pageRange || ''} onChange={set('pageRange')} />{range.error && <p className="err">{range.error}</p>}</div>}
          <div className="sm:col-span-2"><label className="label" htmlFor="notes">Notes for the printer (optional)</label><textarea id="notes" rows="2" maxLength="500" className="input" value={o.notes || ''} onChange={set('notes')} /></div>
        </div>
      </div>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card"><h2 className="mb-3 text-lg font-bold">Estimated price</h2>
          {pages > 0 && <p className="mb-3 text-sm text-gray-600">{pages} page{pages > 1 ? 's' : ''} × {copiesOk ? copies : '?'} cop{Number(copies) === 1 ? 'y' : 'ies'}</p>}
          <PriceBreakdown b={quote?.breakdown} taxPercent={quote?.taxPercent} loading={qLoading} />
          <p className="mt-3 text-xs text-gray-500">Delivery and coupons are applied at checkout.</p>
          <button className="btn-primary mt-4 w-full" disabled={saving || !quote}>{saving ? 'Saving…' : editId ? 'Save changes' : 'Add to cart'}</button>
        </div>
      </aside>
    </form>
  );
}
