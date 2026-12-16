import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const contentDir = resolve(root, 'content');

// Fresh import every time, so edits to content/ show up without restarting the dev server.
const load = async (file) => (await import(`${pathToFileURL(file).href}?t=${Date.now()}`));

// Renders content/ into index.html (see src/render.js). The dev server shows drafts and
// TODO boxes; `npm run build` leaves them out.
function salesPage() {
  let dev = true;
  return {
    name: 'sales-page',
    configResolved(config) { dev = config.command === 'serve'; },
    configureServer(server) {
      server.watcher.add([contentDir, resolve(root, 'src/render.js')]);
      server.watcher.on('change', (file) => {
        if (file.startsWith(contentDir) || file.endsWith('render.js')) server.ws.send({ type: 'full-reload' });
      });
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html, ctx) {
        if (!html.includes('<!--sales-page-->')) return html;
        const workDir = resolve(contentDir, 'work');
        const [site, faq, testimonials, library, { renderPage }] = await Promise.all([
          load(resolve(contentDir, 'site.js')), load(resolve(contentDir, 'faq.js')),
          load(resolve(contentDir, 'testimonials.js')), load(resolve(contentDir, 'library.js')),
          load(resolve(root, 'src/render.js')),
        ]);
        const work = await Promise.all(readdirSync(workDir).filter((f) => f.endsWith('.js'))
          .map(async (f) => (await load(resolve(workDir, f))).default));
        return html.replace('<!--sales-page-->', renderPage({
          site: site.default, faq: faq.default, testimonials: testimonials.default, work, library, dev,
        }));
      },
    },
  };
}

export default defineConfig({
  plugins: [salesPage()],
  build: {
    rollupOptions: {
      input: { main: resolve(root, 'index.html'), about: resolve(root, 'about.html') },
    },
  },
  server: {
    // On this drive (V:) the normal file watcher misses edits; polling picks every save up.
    watch: { usePolling: true, interval: 300 },
  },
});
