import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useConfig } from '../../context/ConfigContext';

const steps = [
  ['Upload', 'Add your PDF, Word file or photos. We count the pages for you.'],
  ['Choose', 'Pick size, paper, colour, sides, binding and copies. The price updates as you go.'],
  ['Pay', 'UPI, cards, net banking, or pay when you collect.'],
  ['Collect', 'Track your order, then pick it up or get it delivered.'],
];
export default function Home() {
  const { settings } = useConfig();
  const [services, setServices] = useState([]); const [reviews, setReviews] = useState([]);
  useEffect(() => { api.get('/services').then((r) => setServices(r.data.services)).catch(() => {}); api.get('/reviews').then((r) => setReviews(r.data.reviews)).catch(() => {}); }, []);
  return (
    <>
      <section className="border-b border-rule bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight md:text-6xl">Print anything. Skip the shop queue.</h1>
            <p className="mt-5 max-w-md text-lg text-gray-700">Upload a document, book, photo or certificate, see the exact price, and collect it ready to use.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/upload" className="btn-primary px-6 py-3">Upload and get a price</Link>
              <Link to="/pricing" className="btn-outline px-6 py-3">See pricing</Link>
            </div>
          </div>
          <div className="crop mx-auto w-full max-w-md" aria-hidden="true">
            <div className="rounded border border-rule bg-paper p-6">
              <div className="mb-5 flex gap-2"><span className="h-3 flex-1 bg-cyan" /><span className="h-3 flex-1 bg-magenta" /><span className="h-3 flex-1 bg-yellow" /><span className="h-3 flex-1 bg-key" /></div>
              <p className="font-display text-sm font-bold">Thesis_final.pdf</p>
              <p className="text-xs text-gray-600">212 pages · A4 · double-sided · spiral</p>
              <div className="my-4 space-y-1.5"><div className="h-2 w-full bg-rule" /><div className="h-2 w-5/6 bg-rule" /><div className="h-2 w-2/3 bg-rule" /></div>
              <div className="flex items-end justify-between border-t border-rule pt-3"><span className="text-xs text-gray-600">2 copies</span><span className="font-display text-3xl font-extrabold">₹ 1,184</span></div>
            </div>
          </div>
        </div>
        <div className="colorbar h-1.5" />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold">What we print</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Link key={s._id} to="/upload" className="card block hover:border-key">
              <h3 className="text-lg font-bold">{s.name}</h3><p className="mt-1 text-sm text-gray-600">{s.description}</p>
              <p className="mt-3 text-xs text-gray-500">{s.paperSizes.join(', ')}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-rule bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold">From file to finished print</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-4">
            {steps.map(([t, d], i) => (
              <li key={t}><span className="font-display text-sm font-bold text-cyan-dark">Step {i + 1}</span><h3 className="mt-1 text-lg font-bold">{t}</h3><p className="mt-1 text-sm text-gray-600">{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold">What customers say</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {reviews.slice(0, 3).map((r) => (<figure key={r._id} className="card"><p className="text-sm font-semibold text-yellow-900">{'★'.repeat(r.rating)}</p><blockquote className="mt-2 text-sm">{r.comment || 'Great service.'}</blockquote><figcaption className="mt-3 text-xs text-gray-600">{r.user?.name}</figcaption></figure>))}
          </div>
        </section>
      )}
      <section className="mx-auto max-w-6xl px-4 pb-4"><div className="card flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-bold">Ready when you are</h2><p className="text-sm text-gray-600">Free delivery above ₹{settings?.pricing?.freeDeliveryAbove ?? '—'}. Pickup is always free.</p></div><Link to="/register" className="btn-primary">Create a free account</Link></div></section>
    </>
  );
}
