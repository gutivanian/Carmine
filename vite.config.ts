import { defineConfig, type Connect, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

type Handler = (req: Request) => Promise<Response>;

/** Serves /api/site locally with the same handler Vercel runs (dev: from source, preview: the bundle). */
function siteApi(): Plugin {
  const mount = (use: (fn: Connect.NextHandleFunction) => void, load: () => Promise<Handler>) =>
    use(async (req, res, next) => {
      if (!req.url?.startsWith('/api/site')) return next();
      const out = await (await load())(new Request(new URL(req.url, 'http://localhost')));
      res.statusCode = out.status;
      out.headers.forEach((v, k) => res.setHeader(k, v));
      res.end(await out.text());
    });
  return {
    name: 'carmine-site-api',
    configureServer(server) {
      mount((fn) => server.middlewares.use(fn), async () => (await server.ssrLoadModule('/edge/site.ts')).GET);
    },
    configurePreviewServer(server) {
      mount((fn) => server.middlewares.use(fn), async () => (await import(new URL('./api/site.js', import.meta.url).href)).GET);
    },
  };
}

// The app is static: `npm run build` writes dist/. On Vercel, api/ and middleware.js add link
// previews and the website reader.
export default defineConfig({
  plugins: [svelte(), siteApi()],
  server: { port: 5224 },
  preview: { port: 3005 },
  build: { outDir: 'dist', emptyOutDir: true },
});
