import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Zusätzliche Hostnamen (kommagetrennt) kommen aus der Umgebung, damit kein
// VM-spezifischer Preview-Hostname in dieser Datei landet.
const allowedHosts = (process.env.PREVIEW_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3002,
    strictPort: true,
    ...(allowedHosts.length > 0 ? { allowedHosts } : {}),
  },
});
