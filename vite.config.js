import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const productionApiUrl = 'https://crm-server-i0nz.onrender.com/api/v1';

export default defineConfig(({ mode }) => {
  const { VITE_API_URL } = loadEnv(mode, process.cwd(), 'VITE_');
  if (mode === 'production') {
    if (!VITE_API_URL) {
      throw new Error('VITE_API_URL must be set for production builds.');
    }

    let apiUrl;
    try {
      apiUrl = new URL(VITE_API_URL);
    } catch {
      throw new Error('Production VITE_API_URL must be an absolute HTTPS URL ending in /api/v1.');
    }

    if (VITE_API_URL.replace(/\/+$/, '') !== productionApiUrl) {
      throw new Error(`Production VITE_API_URL must be ${productionApiUrl}.`);
    }
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
        }
      }
    }
  };
})
