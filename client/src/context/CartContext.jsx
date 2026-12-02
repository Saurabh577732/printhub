import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
const Ctx = createContext({ cart: null, count: 0, refresh: () => {} });
export const useCart = () => useContext(Ctx);
export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const refresh = useCallback(async () => {
    if (!user || user.role !== 'customer') return setCart(null);
    try { setCart((await api.get('/cart')).data.cart); } catch { /* ignore */ }
  }, [user]);
  useEffect(() => { refresh(); }, [refresh]);
  return <Ctx.Provider value={{ cart, setCart, count: cart?.items?.length || 0, refresh }}>{children}</Ctx.Provider>;
}
