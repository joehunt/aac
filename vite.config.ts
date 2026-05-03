import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Vite dev server proxy for Anthropic API. The browser cannot call the API
// directly without exposing the key, so the dev server forwards /api/anthropic/*
// to api.anthropic.com and injects the key from .env.local. This is dev-only;
// production deployment needs a real backend.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiKey = env.ANTHROPIC_API_KEY;

  // Surface presence of the key via a VITE_-prefixed env var so import.meta.env
  // sees it, without exposing the key itself to the browser bundle.
  process.env.VITE_HAS_ANTHROPIC_KEY = apiKey ? 'true' : 'false';

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api/anthropic': {
          target: 'https://api.anthropic.com',
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api\/anthropic/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              if (apiKey) {
                proxyReq.setHeader('x-api-key', apiKey);
                proxyReq.setHeader('anthropic-version', '2023-06-01');
                // Anthropic flags requests with browser Origin/Referer as
                // "browser" and rejects them unless this header is present.
                // The proxy strips the request's exposure of the API key, so
                // setting this is safe.
                proxyReq.setHeader('anthropic-dangerous-direct-browser-access', 'true');
              }
            });
          },
        },
      },
    },
  };
});
