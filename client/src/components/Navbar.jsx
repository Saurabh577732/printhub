import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Logo from './Logo';

const links = [['/services', 'Services'], ['/pricing', 'Pricing'], ['/how-it-works', 'How it works'], ['/faq', 'FAQs'], ['/contact', 'Contact']];
export default function Navbar() {
  const { user, logout } = useAuth(); const { count } = useCart(); const nav = useNavigate(); const [open, setOpen] = useState(false);
  const cls = ({ isActive }) => `text-sm font-medium hover:text-cyan-dark ${isActive ? 'text-cyan-dark' : ''}`;
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">{links.map(([to, t]) => <NavLink key={to} to={to} className={cls}>{t}</NavLink>)}</nav>
        <div className="hidden items-center gap-3 md:flex">
          {user?.role === 'customer' && <Link to="/cart" className="btn-outline btn-sm">Cart{count ? ` (${count})` : ''}</Link>}
          {user ? (
            <>
              <Link to={user.role === 'customer' ? '/dashboard' : '/admin'} className="btn-primary btn-sm">{user.role === 'customer' ? 'My account' : 'Admin panel'}</Link>
              <button className="text-sm text-gray-600 hover:text-key" onClick={async () => { await logout(); nav('/'); }}>Log out</button>
            </>
          ) : (<><Link to="/login" className="text-sm font-medium">Log in</Link><Link to="/register" className="btn-primary btn-sm">Sign up</Link></>)}
        </div>
        <button className="md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
        </button>
      </div>
      {open && (
        <div className="space-y-3 border-t border-rule bg-white px-4 py-4 md:hidden" onClick={() => setOpen(false)}>
          {links.map(([to, t]) => <NavLink key={to} to={to} className={`block ${cls({ isActive: false })}`}>{t}</NavLink>)}
          {user ? (<><Link className="block text-sm font-semibold" to={user.role === 'customer' ? '/dashboard' : '/admin'}>{user.role === 'customer' ? 'My account' : 'Admin panel'}</Link>
            {user.role === 'customer' && <Link className="block text-sm" to="/cart">Cart{count ? ` (${count})` : ''}</Link>}
            <button className="text-sm text-gray-600" onClick={async () => { await logout(); nav('/'); }}>Log out</button></>)
            : (<><Link className="block text-sm" to="/login">Log in</Link><Link className="block text-sm font-semibold" to="/register">Sign up</Link></>)}
        </div>
      )}
    </header>
  );
}
