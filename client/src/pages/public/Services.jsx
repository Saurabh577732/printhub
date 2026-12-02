import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Loader from '../../components/Loader';
const labels = { document: 'Documents', book: 'Books', photo: 'Photos', certificate: 'Certificates', additional: 'More services' };
export default function Services() {
  const [list, setList] = useState(null);
  useEffect(() => { api.get('/services').then((r) => setList(r.data.services)); }, []);
  if (!list) return <Loader full />;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-extrabold">Printing services</h1>
      <p className="mt-2 max-w-xl text-gray-700">Every service shows its exact price before you pay.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {list.map((s) => (
          <article key={s._id} className="card">
            <p className="text-xs font-semibold text-cyan-dark">{labels[s.category]}</p>
            <h2 className="mt-1 text-xl font-bold">{s.name}</h2><p className="mt-1 text-sm text-gray-700">{s.description}</p>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div><dt className="text-gray-500">Sizes</dt><dd>{s.paperSizes.join(', ')}</dd></div><div><dt className="text-gray-500">Paper</dt><dd>{s.paperTypes.join(', ')}</dd></div>
              {s.bindings.filter((b) => b !== 'none').length > 0 && <div><dt className="text-gray-500">Binding</dt><dd className="capitalize">{s.bindings.filter((b) => b !== 'none').join(', ')}</dd></div>}
              {s.laminations.filter((b) => b !== 'none').length > 0 && <div><dt className="text-gray-500">Lamination</dt><dd className="capitalize">{s.laminations.filter((b) => b !== 'none').join(', ')}</dd></div>}
            </dl>
            <Link to="/upload" className="btn-primary btn-sm mt-4">Upload for {s.name.toLowerCase()}</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
