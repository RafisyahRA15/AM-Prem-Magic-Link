import { defineConfig } from 'vite';
import { loadEnv } from 'vite';
import { dispatch } from './server/router.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, value] of Object.entries(env)) if (!process.env[key]) process.env[key] = value;
  return {
    plugins: [{
      name: 'portal-local-api',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!req.url?.startsWith('/api/')) return next();
          dispatch(req, res, { development: true }).catch(() => {
            if (!res.headersSent) { res.statusCode = 500; res.end('{"error":"Terjadi kesalahan server."}'); }
          });
        });
      }
    }]
  };
});
