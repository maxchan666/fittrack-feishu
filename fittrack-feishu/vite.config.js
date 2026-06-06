import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      // netlify dev 跑在 8888 端口；如果直接 vite dev 用 8888 后端
      '/api': process.env.VITE_API_TARGET || 'http://localhost:8888'
    }
  }
});
