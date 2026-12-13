// frontend/vite.config.js

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// הגדרת ה-Proxy שמקשר בין React ל-Node.js
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ['.trycloudflare.com'],
    proxy: {
      // כל פנייה שמתחילה ב- /api תועבר אוטומטית לשרת ה-Node.js בפורט 5000
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});