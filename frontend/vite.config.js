import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Requests to /api and /uploads are forwarded to the Express server
const proxy = {
  '/api': 'http://localhost:5000',
  '/uploads': 'http://localhost:5000',
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { port: 5173, proxy },
});
