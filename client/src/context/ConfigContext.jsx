import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
const Ctx = createContext({ settings: null });
export const useConfig = () => useContext(Ctx);
export function ConfigProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const reload = () => api.get('/config').then((r) => setSettings(r.data.settings)).catch(() => {});
  useEffect(() => { reload(); }, []);
  return <Ctx.Provider value={{ settings, reload }}>{children}</Ctx.Provider>;
}
