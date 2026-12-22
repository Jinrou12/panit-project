import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';

/**
 * Local Dev Middleware mounting ALL Vercel Serverless APIs (`/api/auth`, `/api/users`,
 * `/api/sync`, `/api/telemetry`, `/api/telegram`, `/api/gemini`, `/api/key-health`)
 * directly inside Vite dev server so both PC (`localhost:5173`) and Mobile over LAN
 * behave 100% identically to Vercel Production!
 */
const LOCAL_API_ROUTES = {
  '/api/telegram': './api/telegram.js',
  '/api/auth': './api/auth.js',
  '/api/users': './api/users.js',
  '/api/sync': './api/sync.js',
  '/api/telemetry': './api/telemetry.js',
  '/api/gemini': './api/gemini.js',
  '/api/key-health': './api/key-health.js'
};

function localServerlessApiPlugin() {
  return {
    name: 'local-serverless-api-middleware',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');
      for (const [k, v] of Object.entries(env)) {
        if (process.env[k] === undefined) {
          process.env[k] = v;
        }
      }
      process.env.OA_VITE_DEV_LOCAL = '1';

      Object.entries(LOCAL_API_ROUTES).forEach(([routePath, moduleFile]) => {
        server.middlewares.use(routePath, async (req, res, next) => {
          if (req.url && req.url !== '/' && !req.url.startsWith('/?')) {
            return next();
          }
          try {
            const parsedUrl = new URL(req.url || '/', 'http://localhost');
            req.query = Object.fromEntries(parsedUrl.searchParams.entries());
            if (
              req.method === 'POST' &&
              req.body === undefined &&
              String(req.headers['content-type'] || '').toLowerCase().includes('application/json')
            ) {
              const chunks = [];
              for await (const chunk of req) {
                chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
              }
              const rawStr = Buffer.concat(chunks).toString('utf8').trim();
              req.body = rawStr ? JSON.parse(rawStr) : {};
            }
            const mod = await import(moduleFile);
            const handler = mod.default;
            const wrappedRes = {
              get statusCode() {
                return res.statusCode;
              },
              set statusCode(code) {
                res.statusCode = code;
              },
              setHeader: (name, value) => res.setHeader(name, value),
              flushHeaders: () => typeof res.flushHeaders === 'function' && res.flushHeaders(),
              write: (chunk) => res.write(chunk),
              end: (chunk) => res.end(chunk),
              status(code) {
                res.statusCode = code;
                return this;
              },
              json(obj) {
                if (!res.headersSent) {
                  res.setHeader('Content-Type', 'application/json; charset=utf-8');
                }
                res.end(JSON.stringify(obj));
                return this;
              }
            };
            await handler(req, wrappedRes);
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                ok: false,
                error: err?.message || `Local ${routePath} error`
              })
            );
          }
        });
      });
    }
  };
}

const useDevHttps = process.env.VITE_DEV_HTTPS === '1';

export default defineConfig({
  plugins: [react(), ...(useDevHttps ? [basicSsl()] : []), localServerlessApiPlugin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    https: useDevHttps
  }
});

