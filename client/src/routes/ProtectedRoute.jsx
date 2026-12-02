import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

export function CustomerRoute() {
  const { user, loading } = useAuth(); const loc = useLocation();
  if (loading) return <Loader full />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />;
  if (user.role !== 'customer') return <Navigate to="/admin" replace />;
  return <Outlet />;
}
// perm = permission needed to see this page; superOnly = Super Admin only
export function AdminRoute({ perm, superOnly }) {
  const { user, loading, can } = useAuth(); const loc = useLocation();
  if (loading) return <Loader full />;
  if (!user) return <Navigate to="/admin/login" state={{ from: loc.pathname }} replace />;
  if (user.role === 'customer') return <Navigate to="/dashboard" replace />;
  if (superOnly && user.role !== 'superadmin') return <Navigate to="/admin" replace />;
  if (perm && !can(perm)) return <div className="card m-6 text-center"><h2 className="text-lg font-bold">No access</h2><p className="mt-1 text-sm text-gray-600">Your account does not have the {perm.replace('_', ' ').toLowerCase()} permission. Ask the Super Admin.</p></div>;
  return <Outlet />;
}
