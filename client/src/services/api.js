import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', withCredentials: true });

// When the 15-minute access token expires, silently get a new one with the refresh cookie and retry once.
api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const orig = err.config;
    if (err.response?.status === 401 && orig && !orig._retry && !orig.url.startsWith('/auth/')) {
      orig._retry = true;
      try { await api.post('/auth/refresh'); return api(orig); }
      catch { window.dispatchEvent(new Event('auth:expired')); }
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong. Please try again';

// Download a protected file or invoice (cookies are sent, so no public URL is needed)
export async function download(url, fallbackName) {
  const res = await api.get(url, { responseType: 'blob' });
  const cd = res.headers['content-disposition'] || '';
  const m = cd.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(res.data);
  a.download = m ? decodeURIComponent(m[1]) : fallbackName;
  a.click();
  URL.revokeObjectURL(a.href);
}
export default api;
