/**
 * SALES PAGE BEHAVIOUR
 * The HTML is complete without this file (rendered from content/ by src/render.js).
 * This adds: the scroll playhead, the hero frame, the pinned argument, both case-study
 * interactions, video players (one playing at a time, sound off by default), work filters,
 * the lightbox and the booking form.
 */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// ?motion in the URL forces full motion (for testing on a machine with reduced motion on)
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches && !new URLSearchParams(location.search).has('motion');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------------------------------------------------------------- MEDIA */
// Every video on the page goes through here, so only one plays at a time.
const allVideos = new Set();
const ensureSrc = (v) => { if (!v.src && v.dataset.src) { v.src = v.dataset.src; } };
const playOnly = (v) => {
  allVideos.forEach((o) => { if (o !== v && !o.paused) o.pause(); });
  ensureSrc(v);
  return v.play().catch(() => {});
};
const register = (v) => { allVideos.add(v); return v; };

// Decorative loops (hero, the clip in the sentence, kit loops): play while on screen,
// unless a real player is running.
let userPlaying = null;
const decorative = new Set();
const decoIO = new IntersectionObserver((entries) => {
  entries.forEach(({ target: v, isIntersecting }) => {
    v._visible = isIntersecting;
    if (isIntersecting && !userPlaying && !reduced) { ensureSrc(v); v.play().catch(() => {}); } else v.pause();
  });
}, { threshold: 0.25 });
const addDecorative = (v) => { register(v); decorative.add(v); decoIO.observe(v); };
const resumeDecorative = () => decorative.forEach((v) => { if (v._visible && !reduced && !userPlaying) v.play().catch(() => {}); });

/* --------------------------------------------------------------- PLAYHEAD */
function initPlayhead() {
  const ph = $('[data-playhead]');
  const nav = $('[data-nav]');
  if (!ph) return;
  const fill = $('[data-ph-fill]', ph), head = $('[data-ph-head]', ph), label = $('[data-ph-label]', ph), tc = $('[data-ph-tc]', ph), marks = $('[data-ph-marks]', ph);
  const sections = $$('[data-marker]');
  const book = $('#book');
  const FPS = 25, TOTAL = 180; // the page reads as a three-minute edit
  let stops = [];

  const measure = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    stops = sections.map((s) => ({ name: s.dataset.marker, at: Math.min(1, Math.max(0, (s.offsetTop - innerHeight * 0.4) / max)) }));
    marks.innerHTML = stops.map((s) => `<span style="left:${s.at * 100}%" data-name="${s.name}"></span>`).join('');
  };
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    fill.style.width = `${p * 100}%`;
    head.style.left = `${p * 100}%`;
    const atEnd = book && book.getBoundingClientRect().top < innerHeight * 0.35 || p > 0.995;
    let name = stops[0]?.name || '';
    stops.forEach((s) => { if (p >= s.at - 0.001) name = s.name; });
    label.textContent = atEnd ? 'EXPORT' : name;
    ph.classList.toggle('is-export', !!atEnd);
    const t = p * TOTAL, f = Math.floor((t % 1) * FPS);
    tc.textContent = `00:${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
    nav?.classList.toggle('is-solid', scrollY > 40);
  };
  let q = false;
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; update(); }); } }, { passive: true });
  addEventListener('resize', () => { measure(); update(); });
  addEventListener('load', () => { measure(); update(); });
  measure(); update();
}

/* ------------------------------------------------------------------- HERO */
function initHero() {
  const v = $('[data-hero-video]');
  if (!v) return;
  // Poster first; the video only starts loading once the page has painted.
  const start = () => addDecorative(v);
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1200 }); else setTimeout(start, 400);
}

/* --------------------------------------------------------------- ARGUMENT */
function initArgument() {
  const root = $('[data-arg]');
  if (!root) return;
  const lines = $$('[data-arg-line]', root);
  const dots = $$('[data-arg-dot]', root);
  const clip = $('[data-arg-clip]', root);
  if (clip) addDecorative(clip);

  const canPin = () => !reduced && matchMedia('(min-width: 821px)').matches;
  let pinned = false;
  const set = (i) => {
    lines.forEach((l, j) => { l.classList.toggle('is-on', j === i); l.classList.toggle('is-past', j < i); });
    dots.forEach((d, j) => d.classList.toggle('is-on', j <= i));
  };
  const onScroll = () => {
    if (!pinned) return;
    const r = root.getBoundingClientRect();
    const p = Math.min(0.999, Math.max(0, -r.top / (r.height - innerHeight)));
    set(Math.floor(p * lines.length));
  };
  const apply = () => {
    pinned = canPin();
    root.classList.toggle('is-pinned', pinned);
    if (pinned) onScroll(); else lines.forEach((l) => l.classList.remove('is-on', 'is-past'));
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', apply);
  apply();
}

/* ----------------------------------------------- CASE STUDY: BREAKDOWN */
function initBreakdown(root) {
  const data = JSON.parse($('[data-bd-data]', root).textContent);
  const D = Number(root.dataset.length);
  const rail = $('[data-bd-rail]', root);
  const pins = $$('[data-bd-pin]', root);
  const shot = $('[data-bd-shot]', root), tc = $('[data-bd-tc]', root), title = $('[data-bd-title]', root), why = $('[data-bd-why]', root), link = $('[data-bd-link]', root);
  let n = Number(root.dataset.start) || 0;

  const go = (i) => {
    n = (i + data.length) % data.length;
    const s = data[n];
    shot.src = s.still; shot.alt = s.alt;
    tc.textContent = s.fmt; title.textContent = s.title; why.textContent = s.why; link.href = s.href;
    pins.forEach((b, j) => b.setAttribute('aria-pressed', String(j === n)));
  };
  // Drag the playhead: snaps to the nearest marked moment
  let drag = false;
  const at = (e) => {
    const r = rail.getBoundingClientRect();
    const t = ((e.clientX - r.left) / r.width) * D;
    let best = 0;
    data.forEach((s, i) => { if (Math.abs(s.time - t) < Math.abs(data[best].time - t)) best = i; });
    if (best !== n) go(best);
  };
  rail.addEventListener('pointerdown', (e) => { drag = true; at(e); });
  addEventListener('pointermove', (e) => { if (drag) at(e); });
  addEventListener('pointerup', () => { drag = false; });
  addEventListener('pointercancel', () => { drag = false; });
  pins.forEach((b, i) => b.addEventListener('click', (e) => { if (!e.detail) go(i); })); // keyboard
  rail.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(n + 1); pins[n].focus(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(n - 1); pins[n].focus(); }
  });
  $('[data-bd-prev]', root).addEventListener('click', () => go(n - 1));
  $('[data-bd-next]', root).addEventListener('click', () => go(n + 1));
  // warm the cache so dragging feels instant
  const warm = () => data.forEach((s) => { new Image().src = s.still; });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { warm(); o.disconnect(); } }, { rootMargin: '400px' }).observe(root);
}

/* ------------------------------------------------ CASE STUDY: SWITCHER */
function initSwitcher(root) {
  const endings = JSON.parse($('[data-sw-data]', root).textContent);
  const body = Number(root.dataset.body), bridge = Number(root.dataset.bridge);
  const art = root.closest('.case');
  const reel = [...$('[data-sw-reel]', art).children];
  const total = $('[data-sw-total]', art), why = $('[data-sw-why]', art);
  const mix = () => {
    const q = (k) => $(`[data-sw="${k}"]:checked`, root).value;
    const e = endings[`${q('offer')}-${q('place')}`];
    const d = [body, bridge, e.seconds];
    reel.forEach((r, i) => { r.style.flex = `${d[i]} 1 0`; r.lastElementChild.textContent = `${d[i].toFixed(1)}s`; });
    total.textContent = `${(d[0] + d[1] + d[2]).toFixed(1)}s`;
    why.textContent = e.why;
  };
  $$('[data-sw]', root).forEach((i) => i.addEventListener('change', mix));
  mix();
}

function initLoops(root) {
  const V = $$('video', root);
  if (reduced) { V.forEach((v) => { v.controls = true; register(v); }); return; }
  let cur = 0, on = false;
  const play = (i) => { cur = i; V.forEach((v, j) => { if (j !== i) v.pause(); }); if (on && !userPlaying) V[i].play().catch(() => {}); };
  V.forEach((v, i) => { register(v); v.addEventListener('ended', () => play((i + 1) % V.length)); v.addEventListener('pointerenter', () => play(i)); });
  new IntersectionObserver((e) => { on = e[0].isIntersecting; if (on) play(cur); else V.forEach((v) => v.pause()); }, { threshold: 0.3 }).observe(root);
}

/* ---------------------------------------------------------------- PLAYERS */
function initPlayer(el) {
  const v = register($('video', el));
  const playBtn = $('[data-pl-play]', el), sound = $('[data-pl-sound]', el), tc = $('[data-pl-tc]', el), expand = $('[data-pl-expand]', el);
  el._video = v;
  const sync = () => { playBtn.textContent = v.paused ? 'Play' : 'Pause'; playBtn.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); };
  v.addEventListener('play', () => { userPlaying = v; decorative.forEach((d) => d.pause()); sync(); });
  v.addEventListener('pause', () => { if (userPlaying === v) { userPlaying = null; resumeDecorative(); } sync(); });
  v.addEventListener('timeupdate', () => { tc.textContent = `${fmt(v.currentTime)}${v.duration ? ` / ${fmt(v.duration)}` : ''}`; });
  playBtn.addEventListener('click', () => { el._userPaused = !v.paused; if (v.paused) playOnly(v); else v.pause(); });
  v.addEventListener('click', () => { if (el.closest('.is-side')) return; el._userPaused = !v.paused; if (v.paused) playOnly(v); else v.pause(); });
  sound.addEventListener('click', () => {
    const on = v.muted;
    allVideos.forEach((o) => { o.muted = true; });
    $$('[data-pl-sound]').forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Sound off'; });
    v.muted = !on;
    sound.setAttribute('aria-pressed', String(on)); sound.textContent = on ? 'Sound on' : 'Sound off';
    if (on && v.paused) playOnly(v);
  });
  expand.addEventListener('click', () => { const t = v.currentTime; v.pause(); openLightbox({ src: v.dataset.src, poster: v.poster, start: t, tall: el.classList.contains('player--tall') || el.closest('.twin__cut--tall') }); });
  sync();
}

// Auto-play: of the players marked data-autoplay that are on screen, only the most visible
// one plays (muted). A player the visitor paused stays paused.
function initAutoplay() {
  const ratios = new Map();
  const pick = () => {
    if (reduced) return;
    let best = null, bestR = 0.55;
    ratios.forEach((r, el) => { if (r > bestR && el.hasAttribute('data-autoplay') && !el.closest('[hidden]')) { best = el; bestR = r; } });
    $$('[data-player]').forEach((el) => {
      const v = el._video;
      if (!v || !el.hasAttribute('data-autoplay')) return;
      if (el === best) { if (v.paused && !el._userPaused && (!userPlaying || userPlaying === v || userPlaying.muted)) playOnly(v); }
      else if (!v.paused && v.muted) v.pause();
    });
  };
  const io = new IntersectionObserver((entries) => { entries.forEach((e) => ratios.set(e.target, e.intersectionRatio)); pick(); }, { threshold: [0, 0.3, 0.55, 0.75, 1] });
  $$('[data-player]').forEach((el) => io.observe(el));
  return pick;
}

/* --------------------------------------------------------------- TRAILERS */
function initTrailers(repick) {
  const tabs = $$('[data-tab]');
  const panels = $$('[data-twin]');
  const setFocus = (panel, focus, fromUser = false) => {
    panel.dataset.focus = focus;
    $$('[data-cut]', panel).forEach((cut) => {
      const main = cut.dataset.cut === focus;
      cut.classList.toggle('is-side', !main);
      const player = $('[data-player]', cut);
      player.toggleAttribute('data-autoplay', main);
      if (!main) { player._video.pause(); player._video.muted = true; const s = $('[data-pl-sound]', player); s.setAttribute('aria-pressed', 'false'); s.textContent = 'Sound off'; }
      $('.twin__swap', cut).tabIndex = main ? -1 : 0;
      $('.twin__swap', cut).setAttribute('aria-hidden', String(main));
    });
    $$('[data-seg]', panel).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.seg === focus)));
    const mainPlayer = $(`[data-cut="${focus}"] [data-player]`, panel);
    if (fromUser) { mainPlayer._userPaused = false; if (!reduced) playOnly(mainPlayer._video); } else repick();
  };
  panels.forEach((p) => {
    setFocus(p, p.dataset.focus || 'wide');
    $$('[data-swap]', p).forEach((b) => b.addEventListener('click', () => setFocus(p, b.dataset.swap, true)));
    $$('[data-cut]', p).forEach((cut) => $('.player', cut).addEventListener('click', () => { if (cut.classList.contains('is-side')) setFocus(p, cut.dataset.cut, true); }));
    $$('[data-seg]', p).forEach((b) => b.addEventListener('click', () => setFocus(p, b.dataset.seg, true)));
  });
  const select = (tab) => {
    tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    panels.forEach((p) => {
      const on = p.id === tab.getAttribute('aria-controls');
      if (!on) $$('video', p).forEach((v) => v.pause());
      p.hidden = !on;
    });
    setTimeout(repick, 50);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { const nx = tabs[(i + d + tabs.length) % tabs.length]; nx.focus(); select(nx); }
    });
  });
}

/* -------------------------------------------------------------- MORE WORK */
function initWork() {
  const chips = $$('[data-filter]');
  const cards = $$('.wcard');
  const grids = $$('[data-wgrid]');
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
    const f = c.dataset.filter;
    cards.forEach((card) => { card.hidden = !(f === 'all' || card.dataset.cat === f); });
    grids.forEach((g) => g.classList.toggle('is-empty', !$$('.wcard:not([hidden])', g).length));
  }));

  cards.forEach((card) => {
    const btn = $('.wcard__btn', card);
    const v = register($('video', card));
    let timer;
    if (finePointer && !reduced) {
      btn.addEventListener('mouseenter', () => { timer = setTimeout(() => { playOnly(v).then(() => card.classList.add('is-previewing')); }, 140); });
      btn.addEventListener('mouseleave', () => { clearTimeout(timer); v.pause(); card.classList.remove('is-previewing'); });
    }
    btn.addEventListener('click', () => {
      v.pause(); card.classList.remove('is-previewing');
      openLightbox({ src: btn.dataset.open, poster: btn.dataset.poster, title: btn.dataset.title, link: btn.dataset.link, tall: card.classList.contains('wcard--tall') });
    });
  });
}

/* --------------------------------------------------------------- LIGHTBOX */
const lb = $('[data-lightbox]');
const lbVideo = lb && register($('[data-lb-video]', lb));
function openLightbox({ src, poster, title = '', link, start = 0, tall = false }) {
  if (!lb) return;
  allVideos.forEach((v) => v !== lbVideo && v.pause());
  lb.classList.toggle('is-tall', !!tall);
  lbVideo.poster = poster || '';
  lbVideo.src = src;
  lbVideo.muted = false;
  lbVideo.currentTime = start || 0;
  $('[data-lb-title]', lb).textContent = title;
  const a = $('[data-lb-link]', lb);
  a.hidden = !link; if (link) a.href = link;
  lb.showModal();
  lbVideo.play().catch(() => {});
}
if (lb) {
  const close = () => lb.close();
  $('[data-lb-close]', lb).addEventListener('click', close);
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  lb.addEventListener('close', () => { lbVideo.pause(); lbVideo.removeAttribute('src'); lbVideo.load(); resumeDecorative(); });
}

/* ------------------------------------------------------------------- FORM */
function initForm() {
  const form = $('[data-book-form]');
  if (!form) return;
  const note = $('[data-form-note]', form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.name, link = form.elements.link;
    let bad = null;
    [link, name].forEach((el) => { const ok = el.value.trim().length > 1; el.setAttribute('aria-invalid', String(!ok)); if (!ok) bad = el; });
    if (bad) { note.textContent = 'Add your name and a link to your channel or site, then send.'; note.className = 'form__note is-error'; bad.focus(); return; }
    const d = new FormData(form);
    const needs = d.getAll('need').join(', ') || 'Not said';
    const lines = [
      `Name: ${d.get('name')}`,
      `Channel / website: ${d.get('link')}`,
      `What I need: ${needs}`,
      `Videos per month: ${d.get('volume') || 'Not said'}`,
      `Monthly budget: ${d.get('budget') || 'Not said'}`,
      '',
      'What would make this a success:',
      d.get('goal') || '',
      '',
      'I’ll bring one video to the call.',
    ].join('\n');
    const subject = `Call request: ${d.get('name')} (${needs})`;
    location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
    const wa = `https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(`${subject}\n\n${lines}`)}`;
    note.innerHTML = `Your email app should open with this filled in. Nothing opened? <a class="link" href="${wa}" target="_blank" rel="noopener">Send it on WhatsApp</a> or email <a class="link" href="mailto:${form.dataset.email}">${form.dataset.email}</a>.`;
    note.className = 'form__note is-sent';
  });
  form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim().length > 1) e.target.setAttribute('aria-invalid', 'false'); });
}

/* ---------------------------------------------------------------- REVEALS */
function initFades() {
  const els = $$('.fade');
  if (reduced || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.2 });
  els.forEach((e, i) => { e.style.transitionDelay = `${(i % 4) * 80}ms`; io.observe(e); });
}

/* ------------------------------------------------------------------- BOOT */
initPlayhead();
initHero();
initArgument();
$$('[data-breakdown]').forEach(initBreakdown);
$$('[data-switcher]').forEach(initSwitcher);
$$('[data-loops]').forEach(initLoops);
$$('[data-player]').forEach(initPlayer);
const repick = initAutoplay();
initTrailers(repick);
initWork();
initForm();
initFades();
// Pause everything when the tab is hidden
document.addEventListener('visibilitychange', () => { if (document.hidden) allVideos.forEach((v) => v.pause()); });
