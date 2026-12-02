import { NavLink, Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
const items = [['/dashboard', 'Dashboard'], ['/upload', 'Upload documents'], ['/cart', 'Cart'], ['/orders', 'Order history'], ['/profile', 'My profile']];
export default function CustomerLayout() {
  return (
    <div className="min-h-screen"><Navbar />
      <div className="mx-auto max-w-6xl gap-8 px-4 py-6 md:flex">
        <nav aria-label="Account" className="mb-6 flex gap-2 overflow-x-auto md:mb-0 md:w-52 md:flex-none md:flex-col">
          {items.map(([to, t]) => <NavLink key={to} to={to} className={({ isActive }) => `whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-key text-white' : 'hover:bg-white'}`}>{t}</NavLink>)}
        </nav>
        <main className="min-w-0 flex-1"><Outlet /></main>
      </div>
    </div>
  );
}
