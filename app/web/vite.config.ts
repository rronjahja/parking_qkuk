import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev proxy: the CAP backend runs on :4004, the web app on :5173.
// In production on SAP BTP, the AppRouter takes over this role
// (route /api/** and /ws to the CAP backend, /** to the static app).
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:4004',
      '/ws': { target: 'ws://localhost:4004', ws: true },
    },
  },
});
