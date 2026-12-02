import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the session after a page refresh
  useEffect(() => {
    (async () => {
      try { setUser((await api.get('/auth/me')).data.user); }
      catch {
        try { setUser((await api.post('/auth/refresh')).data.user); } catch { setUser(null); }
      } finally { setLoading(false); }
    })();
    const onExpired = () => setUser(null);
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  const login = useCallback(async (email, password, admin = false) => {
    const { data } = await api.post(admin ? '/auth/admin-login' : '/auth/login', { email, password });
    setUser(data.user); return data.user;
  }, []);
  const register = useCallback(async (form) => { const { data } = await api.post('/auth/register', form); setUser(data.user); return data.user; }, []);
  const logout = useCallback(async () => { try { await api.post('/auth/logout'); } finally { setUser(null); } }, []);
  const can = useCallback((perm) => !!user && (user.role === 'superadmin' || (user.role === 'admin' && user.permissions?.includes(perm))), [user]);

  return <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, can }}>{children}</AuthContext.Provider>;
}
