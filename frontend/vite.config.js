
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use Docker service name inside Docker.
// Use localhost during normal local development.
const backend = process.env.DOCKER
  ? 'http://backend:5000'
  : 'http://localhost:5000';

const proxy = {
  '/api': backend,
  '/uploads': backend,
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy,
  },
  preview: {
    port: 5173,
    proxy,
  },
});
