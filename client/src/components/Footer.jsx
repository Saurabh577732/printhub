import { Link } from 'react-router-dom';
import { useConfig } from '../context/ConfigContext';
import Logo from './Logo';
export default function Footer() {
  const { settings: s } = useConfig();
  return (
    <footer className="mt-20 border-t border-rule bg-white">
      <div className="colorbar h-1.5" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm md:grid-cols-4">
        <div className="md:col-span-2"><Logo /><p className="mt-3 max-w-xs text-gray-600">{s?.tagline}</p></div>
        <div><h4 className="mb-2 font-bold">Company</h4><ul className="space-y-1.5 text-gray-600">
          <li><Link to="/about">About us</Link></li><li><Link to="/contact">Contact</Link></li><li><Link to="/privacy">Privacy policy</Link></li><li><Link to="/terms">Terms and conditions</Link></li></ul></div>
        <div><h4 className="mb-2 font-bold">Reach us</h4><address className="space-y-1.5 not-italic text-gray-600"><p>{s?.address}</p><p>{s?.contactPhone}</p><p>{s?.contactEmail}</p></address></div>
      </div>
    </footer>
  );
}
