import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// In development, /api requests are forwarded to the backend, so cookies work without CORS.
// Change API_URL if your backend PORT is not 5000.
const proxy = { '/api': process.env.API_URL || 'http://localhost:5000' };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // "@/..." means "src/...". shadcn/ui components rely on it.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5173, proxy },
  preview: { proxy },
});
