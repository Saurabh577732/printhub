import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const items = [
  ['/admin', 'Dashboard', 'VIEW_REPORTS'], ['/admin/orders', 'Orders', 'MANAGE_ORDERS'], ['/admin/customers', 'Customers', 'MANAGE_CUSTOMERS'],
  ['/admin/services', 'Services', 'MANAGE_SERVICES'], ['/admin/pricing', 'Pricing', 'MANAGE_PRICING'], ['/admin/coupons', 'Coupons', 'MANAGE_PRICING'],
  ['/admin/payments', 'Payments', 'MANAGE_PAYMENTS'], ['/admin/support', 'Support', 'MANAGE_ORDERS'], ['/admin/reports', 'Reports', 'VIEW_REPORTS'],
  ['/admin/admins', 'Admin management', null, true], ['/admin/settings', 'Website settings', 'MANAGE_ADMINS'],
];
export default function AdminLayout() {
  const { user, can, logout } = useAuth(); const nav = useNavigate(); const [open, setOpen] = useState(false);
  const visible = items.filter(([, , p, sup]) => (sup ? user.role === 'superadmin' : can(p)));
  return (
    <div className="min-h-screen md:flex">
      <aside className={`${open ? 'block' : 'hidden'} bg-key text-white md:block md:w-60 md:flex-none`}>
        <div className="hidden p-5 md:block [&_a]:text-white"><Logo to="/admin" /></div>
        <nav aria-label="Admin" className="space-y-1 p-3">
          {visible.map(([to, t]) => <NavLink key={to} to={to} end={to === '/admin'} onClick={() => setOpen(false)} className={({ isActive }) => `block rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-white text-key' : 'text-gray-300 hover:bg-white/10'}`}>{t}</NavLink>)}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-rule bg-white px-4 py-3">
          <button className="md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}><svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18" /></svg></button>
          <p className="text-sm text-gray-600">{user.name} · {user.role === 'superadmin' ? 'Super Admin' : 'Admin'}</p>
          <button className="btn-outline btn-sm" onClick={async () => { await logout(); nav('/admin/login'); }}>Log out</button>
        </header>
        <main className="p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
