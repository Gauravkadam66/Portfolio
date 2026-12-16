import { defineConfig } from 'vite';
import { readdirSync, writeFileSync, existsSync, mkdirSync, unlinkSync, readFileSync, appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const contentDir = resolve(root, 'content');
const workDir = resolve(contentDir, 'work');
const caseDir = resolve(root, 'case');
const isBuild = process.argv.includes('build');

// Fresh import every time, so edits to content/ show up without restarting the dev server.
const load = async (file) => (await import(`${pathToFileURL(file).href}?t=${Date.now()}`));

const loadAll = async () => {
  const [site, faq, testimonials, library, render] = await Promise.all([
    load(resolve(contentDir, 'site.js')), load(resolve(contentDir, 'faq.js')),
    load(resolve(contentDir, 'testimonials.js')), load(resolve(contentDir, 'library.js')),
    load(resolve(root, 'src/render.js')),
  ]);
  const work = await Promise.all(readdirSync(workDir).filter((f) => f.endsWith('.js'))
    .map(async (f) => (await load(resolve(workDir, f))).default));
  return { site: site.default, faq: faq.default, testimonials: testimonials.default, library, work, render };
};

// One HTML file per case study, made from content/work/*.js. Drafts get a page on the
// dev server only. These files are generated: edit content/work, not case/*.html.
const caseIds = () => {
  const ids = [];
  for (const f of readdirSync(workDir).filter((x) => x.endsWith('.js'))) {
    const src = readFileSync(resolve(workDir, f), 'utf8');
    const id = src.match(/id:\s*'([^']+)'/)?.[1];
    const live = /status:\s*'live'/.test(src);
    const draft = /status:\s*'draft'/.test(src);
    if (id && (live || (draft && !isBuild))) ids.push(id);
  }
  return ids;
};
const caseStub = (id) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Case study · Gaurav Kadam</title>
  <meta name="theme-color" content="#050812">
  <script>(function(d){d.classList.add('js');try{if(!sessionStorage.getItem('gk-seen'))d.classList.add('cut-first')}catch(e){}})(document.documentElement);</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap">
  <link rel="stylesheet" href="/src/styles/sales.css">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23050812'/><text y='68' x='50' text-anchor='middle' font-size='60' font-family='sans-serif' font-weight='bold' fill='%23F2F3F5'>G</text></svg>">
</head>
<body class="is-case">
  <!--case-page:${id}-->
  <script type="module" src="/src/main.js"></script>
</body>
</html>
`;
function writeCaseStubs() {
  mkdirSync(caseDir, { recursive: true });
  const ids = caseIds();
  if (!isBuild) for (const f of readdirSync(caseDir)) if (f.endsWith('.html') && !ids.includes(f.slice(0, -5))) unlinkSync(resolve(caseDir, f));
  for (const id of ids) {
    const file = resolve(caseDir, `${id}.html`);
    const html = caseStub(id);
    if (!existsSync(file) || readFileSync(file, 'utf8') !== html) writeFileSync(file, html);
  }
  return ids;
}
const ids = writeCaseStubs();

function salesPage() {
  let dev = true;
  return {
    name: 'sales-page',
    configResolved(config) { dev = config.command === 'serve'; },
    configureServer(server) {
      server.watcher.add([contentDir, resolve(root, 'src/render.js')]);
      server.watcher.on('change', (file) => {
        if (file.startsWith(contentDir) || file.endsWith('render.js')) { writeCaseStubs(); server.ws.send({ type: 'full-reload' }); }
      });
      // Clean URLs like on Vercel (vercel.json → cleanUrls): /about → about.html, /case/x → case/x.html
      server.middlewares.use((req, res, next) => {
        const [path, q] = req.url.split('?');
        if (/^\/(about|case\/[\w-]+)\/?$/.test(path)) req.url = `${path.replace(/\/$/, '')}.html${q ? `?${q}` : ''}`;
        next();
      });
      // Local stand-ins for the form and visit-tracking endpoints: saved to leads.local.json
      // and events.local.json in this folder (never committed).
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'POST' || !/^\/api\/(lead|track)/.test(req.url)) return next();
        let body = '';
        req.on('data', (c) => { body += c; });
        req.on('end', () => {
          const file = resolve(root, req.url.startsWith('/api/lead') ? 'leads.local.json' : 'events.local.json');
          appendFileSync(file, `${JSON.stringify({ at: new Date().toISOString(), ...JSON.parse(body || '{}') })}\n`);
          res.setHeader('content-type', 'application/json');
          res.end('{"ok":true}');
        });
      });
    },
    // Videos that aren't cleared for the public site stay out of the build, even though
    // they sit in public/: a case marks them with adsCleared: false.
    async closeBundle() {
      if (dev) return;
      writeSeoFiles(caseIds());
      const { work } = await loadAll();
      for (const c of work) {
        if (c.adsCleared || !c.ads) continue;
        for (const a of c.ads) {
          const name = a.src?.split('/').pop()?.replace(/\.mp4$/, '');
          if (!name) continue;
          for (const f of [`dist/assets/videos/${name}.mp4`, `dist/assets/videos/posters/${name}.jpg`]) {
            const full = resolve(root, f);
            if (existsSync(full)) unlinkSync(full);
          }
        }
      }
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html, ctx) {
        html = await renderPage(html);
        return seoHead(html, ctx, await loadAll());
      },
    },
  };
  async function renderPage(html) {
    {
        // Vercel Web Analytics (page views and visitors, in the Vercel dashboard): live site only
        if (!dev && !html.includes('/_vercel/insights/')) html = html.replace('</head>', '  <script defer src="/_vercel/insights/script.js"></script>\n</head>');
        const home = html.includes('<!--sales-page-->');
        const caseMatch = html.match(/<!--case-page:([\w-]+)-->/);
        if (!home && !caseMatch) return html;
        const { site, faq, testimonials, library, work, render } = await loadAll();
        if (home) return html.replace('<!--sales-page-->', render.renderHome({ site, faq, testimonials, work, library, dev }));
        const id = caseMatch[1];
        const c = work.find((x) => x.id === id);
        const title = c && !render.isTodo(c.title) ? `${c.title.replace(/\.$/, '')} · Case study · Gaurav Kadam` : 'Case study · Gaurav Kadam';
        return html
          .replace(/<title>[^<]*<\/title>/, `<title>${render.esc(title)}</title>\n  <meta name="description" content="${render.esc(c?.oneLiner || '')}">`)
          .replace(caseMatch[0], render.renderCase({ site, work, id, dev }));
    }
  }
}

/* ---------------------------------------------------------------- SEO */
// The site's address. Search engines and link previews are told this is the one real copy of
// every page (the vercel.app address shows the same pages).
export const SITE_URL = 'https://www.workwithgaurav.in';
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const pagePath = (ctx) => {
  const p = (ctx?.path || '/').replace(/index\.html$/, '').replace(/\.html$/, '');
  return p === '' ? '/' : p;
};
function seoHead(html, ctx, { site }) {
  if (html.includes('rel="canonical"')) return html;
  const path = pagePath(ctx);
  const url = SITE_URL + path;
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] || site.name;
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
  const image = `${SITE_URL}/assets/og.jpg`;
  const tags = [
    `<link rel="canonical" href="${url}">`,
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    '<meta name="author" content="Gaurav Kadam">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Work with Gaurav">',
    '<meta property="og:locale" content="en_IN">',
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${desc}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${desc}">`,
    `<meta name="twitter:image" content="${image}">`,
  ];
  // Who this is, for search engines: the person, their profiles (so a search for the LinkedIn
  // name finds this site) and what the business does. Home page only.
  if (path === '/') {
    const person = {
      '@type': 'Person',
      '@id': `${SITE_URL}/#gaurav`,
      name: site.name,
      alternateName: ['Work with Gaurav', 'workwithgaurav'],
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/assets/photos/about-main.jpg`,
      jobTitle: site.role,
      description: desc,
      address: { '@type': 'PostalAddress', addressLocality: 'Nagpur', addressRegion: 'Maharashtra', addressCountry: 'IN' },
      knowsAbout: ['Video editing', 'Motion design', 'YouTube editing', 'VSL editing', 'Podcast trailers', 'Short-form video'],
      sameAs: site.socials.map((s) => s.href),
    };
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        person,
        { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: 'Work with Gaurav', alternateName: ['Gaurav Kadam', 'workwithgaurav.in'], publisher: { '@id': `${SITE_URL}/#gaurav` }, inLanguage: 'en' },
        { '@type': 'ProfessionalService', '@id': `${SITE_URL}/#service`, name: 'Work with Gaurav: video editing and motion design', url: `${SITE_URL}/`, image: `${SITE_URL}/assets/og.jpg`, founder: { '@id': `${SITE_URL}/#gaurav` }, areaServed: 'Worldwide', address: person.address, serviceType: ['YouTube video editing', 'VSL editing', 'Podcast trailer editing', 'Short-form editing', 'Motion graphics'] },
      ],
    };
    tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  }
  return html.replace('</head>', `  ${tags.join('\n  ')}\n</head>`);
}

// sitemap.xml and robots.txt for search engines, written into dist at build time
function writeSeoFiles(ids) {
  const day = new Date().toISOString().slice(0, 10);
  const paths = ['/', '/about', ...ids.map((id) => `/case/${id}`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc><lastmod>${day}</lastmod><priority>${p === '/' ? '1.0' : '0.7'}</priority></url>`).join('\n')}\n</urlset>\n`;
  writeFileSync(resolve(root, 'dist/sitemap.xml'), xml);
  writeFileSync(resolve(root, 'dist/robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
}

export default defineConfig({
  plugins: [salesPage()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        about: resolve(root, 'about.html'),
        ...Object.fromEntries(ids.map((id) => [`case-${id}`, resolve(caseDir, `${id}.html`)])),
      },
    },
  },
  server: {
    // On this drive (V:) the normal file watcher misses edits; polling picks every save up.
    watch: { usePolling: true, interval: 300 },
  },
});
