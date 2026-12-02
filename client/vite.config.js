import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// The dev server forwards /api to the backend, so cookies stay same-origin.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } } },
});
