/**
 * THE CUT — loading screen and page-to-page transition (markup: cutOverlay in render.js).
 *  - First visit: the screen stays covered while the opening videos load (with a counter),
 *    so the page starts without stalled or stuttering video. Gives up after a few seconds.
 *  - Clicking a link to another page (home, a case study, about): the bars close, then the
 *    next page opens them.
 */
const html = document.documentElement;
const cut = document.querySelector('[data-cut]');
const first = html.classList.contains('cut-first');

// What to wait for before opening: media elements (and images) that should be ready.
export function openWhenReady(items = [], { maxWait } = {}) {
  if (!cut) return Promise.resolve();
  const limit = maxWait ?? (first ? 7000 : 2200);
  const minShow = first ? 1100 : 250;
  const t0 = performance.now();
  const pct = cut.querySelector('[data-cut-pct]');
  const segs = [...cut.querySelectorAll('.cut__track span')];
  const track = cut.querySelector('.cut__track');
  let done = 0;
  const total = items.length + 1; // + fonts
  const paint = () => {
    const p = done / total;
    if (pct) pct.textContent = `${String(Math.round(p * 100)).padStart(2, '0')}%`;
    track?.style.setProperty('--p', p.toFixed(3));
    segs.forEach((s, i) => s.style.setProperty('--f', Math.min(1, Math.max(0, p * segs.length - i)).toFixed(3)));
  };
  const one = (fn) => new Promise((res) => { let ok = false; const fin = () => { if (!ok) { ok = true; done++; paint(); res(); } }; fn(fin); });
  const waits = items.map((el) => one((fin) => {
    if (el instanceof HTMLImageElement) { if (el.complete) fin(); else { el.addEventListener('load', fin, { once: true }); el.addEventListener('error', fin, { once: true }); } return; }
    if (el.readyState >= 3) return fin();
    el.preload = 'auto';
    el.addEventListener('canplaythrough', fin, { once: true });
    el.addEventListener('error', fin, { once: true });
    el.load?.();
  }));
  waits.push(one((fin) => (document.fonts?.ready || Promise.resolve()).then(fin)));
  paint();
  const all = Promise.all(waits);
  const cap = new Promise((r) => setTimeout(r, limit));
  return Promise.race([all, cap])
    .then(() => new Promise((r) => setTimeout(r, Math.max(0, minShow - (performance.now() - t0)))))
    .then(() => { done = total; paint(); return new Promise((r) => setTimeout(r, first ? 220 : 0)); })
    .then(open);
}

function open() {
  if (!cut) return;
  cut.classList.remove('is-shut');
  cut.classList.add('is-open');
  try { sessionStorage.setItem('gk-seen', '1'); } catch {}
  html.classList.remove('cut-first');
  document.dispatchEvent(new CustomEvent('cut-open'));
}

function leave(href) {
  if (!cut) { location.href = href; return; }
  cut.classList.remove('is-open');
  cut.classList.add('is-shut');
  document.querySelectorAll('video, audio').forEach((m) => { try { m.pause(); } catch {} });
  setTimeout(() => { location.href = href; }, 760);
}

// Internal links to another page get the transition.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target && a.target !== '_self') return;
  if (a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  const samePage = url.pathname.replace(/\.html$/, '').replace(/\/$/, '') === location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
  if (samePage) return; // in-page anchors scroll as usual
  e.preventDefault();
  leave(url.href);
});

// Coming back with the browser's back button: never leave the page covered.
addEventListener('pageshow', (e) => { if (e.persisted) open(); });

export { open as openCut };
