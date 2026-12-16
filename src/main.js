/**
 * SITE BEHAVIOUR (home page and case-study pages)
 * The HTML is complete without this file (rendered from content/ by src/render.js).
 *
 * Videos: grid videos play on mute while on screen. "Sound on" restarts that video with
 * sound, mutes every other one, and brings it forward (glow + scale) while its neighbours
 * step back. The bar along the bottom of each video shows progress and seeks.
 */
import { PhotoFocus } from '../js/photo-focus.js';
import { track, sendLead } from './track.js';
import { openWhenReady } from './cut.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wide = () => matchMedia('(min-width: 900px)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ================================================================ TRACKING */
// Anonymous visit funnel: visit → saw the work → reached booking → clicked → sent.
// See src/track.js for where it goes (dev: local file, live: the Google Sheet).
track('visit');
document.addEventListener('click', (e) => { const a = e.target.closest('[data-track]'); if (a) track(`click_${a.dataset.track}`); });
const seen = (sel, event) => { const el = $(sel); if (!el) return; const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { track(event); io.disconnect(); } }, { threshold: 0.2 }); io.observe(el); };
seen('#work', 'saw_work'); seen('#cases', 'saw_cases'); seen('#book', 'reached_booking'); seen('.bd, .kit', 'saw_case_study');

/* =================================================================== MEDIA */
const players = [];
const ensureSrc = (v) => { if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; };
let audioOwner = null; // the one player with sound on

function muteAllExcept(keep) {
  $$('video').forEach((v) => { if (v !== keep) v.muted = true; });
  players.forEach((p) => { if (p.video !== keep) p.setSoundUi(false); });
}
function clearAudioFocus() {
  $$('.is-audio').forEach((e) => e.classList.remove('is-audio'));
  $$('.has-audio').forEach((e) => e.classList.remove('has-audio'));
}

function initPlayer(el) {
  const v = $('video', el);
  const play = $('[data-pl-play]', el), sound = $('[data-pl-sound]', el), expand = $('[data-pl-expand]', el);
  const fill = $('[data-pl-fill]', el), seek = $('[data-pl-seek]', el), hair = $('[data-pl-hair]', el);
  const p = { el, video: v, userPaused: false, visible: false, seeking: false };

  p.setSoundUi = (on) => { sound.setAttribute('aria-pressed', String(on)); sound.textContent = on ? 'Sound on' : 'Sound off'; if (!on) el.classList.remove('is-audio'); };
  const syncPlay = () => { const paused = v.paused; play.textContent = paused ? 'Play' : 'Pause'; play.setAttribute('aria-label', paused ? 'Play' : 'Pause'); el.classList.toggle('is-paused', paused); };
  p.play = () => { ensureSrc(v); return v.play().catch(() => {}); };
  p.soundOn = () => {
    clearAudioFocus();
    muteAllExcept(v);
    audioOwner = p;
    ensureSrc(v);
    v.muted = false;
    v.currentTime = 0; // sound on = hear it from the start
    p.userPaused = false; p.play();
    p.setSoundUi(true);
    el.classList.add('is-audio');
    el.closest('[data-audio-group]')?.classList.add('has-audio');
    document.dispatchEvent(new CustomEvent('pl-sound', { detail: { el, on: true } }));
  };
  // Touch screens have no hover: the first tap shows the controls for a few seconds.
  let uiTimer;
  const showUi = () => { el.classList.add('show-ui'); clearTimeout(uiTimer); uiTimer = setTimeout(() => el.classList.remove('show-ui'), 3200); };
  el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && e.target.closest('.pl__ui')) showUi(); });

  play.addEventListener('click', () => { if (v.paused) { p.userPaused = false; p.play(); } else { p.userPaused = true; v.pause(); } });
  v.addEventListener('click', () => { if (!finePointer && !el.classList.contains('show-ui')) { showUi(); return; } play.click(); });
  v.addEventListener('play', syncPlay); v.addEventListener('pause', syncPlay);
  v.addEventListener('timeupdate', () => {
    if (!v.duration) return;
    const r = v.currentTime / v.duration;
    fill.style.transform = `scaleX(${r})`;
    if (hair) hair.style.transform = `scaleX(${r})`;
    if (!p.seeking) seek.value = Math.round(r * 1000);
    el.dispatchEvent(new CustomEvent('pl-progress', { detail: r, bubbles: true }));
  });
  seek.addEventListener('input', () => { p.seeking = true; ensureSrc(v); if (v.duration) { v.currentTime = (seek.value / 1000) * v.duration; fill.style.transform = `scaleX(${seek.value / 1000})`; } });
  seek.addEventListener('change', () => { p.seeking = false; });

  sound.addEventListener('click', () => {
    if (sound.getAttribute('aria-pressed') !== 'true') p.soundOn();
    else { v.muted = true; p.setSoundUi(false); clearAudioFocus(); audioOwner = null; document.dispatchEvent(new CustomEvent('pl-sound', { detail: { el, on: false } })); }
  });
  expand.addEventListener('click', () => openLightbox({ src: el.dataset.full || v.dataset.src, poster: v.poster, title: el.dataset.title, start: v.currentTime, tall: el.classList.contains('pl--tall') }));
  syncPlay();
  el._p = p;
  players.push(p);
  return p;
}

// Loading in two stages, so the video you're looking at gets the bandwidth:
// 1. warmIO: a player that's about to scroll in fetches only its first frames (preload=metadata),
//    so it can start the moment it arrives.
// 2. autoIO: a player plays (and downloads properly) only while it's actually on screen, and
//    pauses when it leaves. Off-screen players no longer download in the background.
const warmIO = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => {
    const v = target._p?.video; if (!v || !isIntersecting) return;
    if (v.preload === 'none') v.preload = 'metadata';
    ensureSrc(v);
    warmIO.unobserve(target);
  });
}, { rootMargin: '700px 500px' });
const autoIO = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => {
    const p = target._p; if (!p) return;
    p.visible = isIntersecting;
    if (isIntersecting && !p.userPaused) { p.video.preload = 'auto'; p.play(); }
    else if (!isIntersecting) { p.video.pause(); if (audioOwner === p) { p.video.muted = true; p.setSoundUi(false); clearAudioFocus(); audioOwner = null; } }
  });
}, { threshold: 0.05, rootMargin: '80px 60px' });

/* ================================================================ LIGHTBOX */
const lb = $('[data-lightbox]');
const lbVideo = lb && $('[data-lb-video]', lb);
function openLightbox({ src, poster, title = '', link, start = 0, tall = false }) {
  if (!lb) return;
  muteAllExcept(lbVideo); clearAudioFocus(); audioOwner = null;
  players.forEach((p) => p.video.pause());
  lb.classList.toggle('is-tall', !!tall);
  lbVideo.poster = poster || ''; lbVideo.src = src; lbVideo.muted = false; lbVideo.currentTime = start || 0;
  $('[data-lb-title]', lb).textContent = title;
  const a = $('[data-lb-link]', lb); a.hidden = !link; if (link) a.href = link;
  lb.showModal(); lbVideo.play().catch(() => {});
}
if (lb) {
  $('[data-lb-close]', lb).addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('close', () => { lbVideo.pause(); lbVideo.removeAttribute('src'); lbVideo.load(); players.forEach((p) => { if (p.visible && !p.userPaused) p.play(); }); });
}

/* ================================================================ PLAYHEAD */
function initPlayhead() {
  const ph = $('[data-playhead]'); const navEl = $('[data-nav]');
  if (!ph) return;
  const fill = $('[data-ph-fill]', ph), head = $('[data-ph-head]', ph), label = $('[data-ph-label]', ph), tc = $('[data-ph-tc]', ph), marks = $('[data-ph-marks]', ph);
  const sections = $$('[data-marker]'); const book = $('#book');
  const FPS = 25, TOTAL = 180;
  let stops = [];
  const measure = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    stops = sections.map((s) => ({ name: s.dataset.marker, at: Math.min(1, Math.max(0, (s.getBoundingClientRect().top + scrollY - innerHeight * 0.4) / max)) }));
    marks.innerHTML = stops.map((s) => `<span style="left:${s.at * 100}%" data-name="${s.name}"></span>`).join('');
  };
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    fill.style.transform = `scaleX(${p})`; head.style.left = `${p * 100}%`;
    const atEnd = (book && book.getBoundingClientRect().top < innerHeight * 0.35) || p > 0.995;
    let name = stops[0]?.name || '';
    stops.forEach((s) => { if (p >= s.at - 0.001) name = s.name; });
    label.textContent = atEnd ? 'EXPORT' : name;
    ph.classList.toggle('is-export', !!atEnd);
    const t = p * TOTAL;
    tc.textContent = `00:${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}:${String(Math.floor((t % 1) * FPS)).padStart(2, '0')}`;
    navEl?.classList.toggle('is-solid', scrollY > 40);
  };
  let q = false;
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; update(); }); } }, { passive: true });
  addEventListener('resize', () => { measure(); update(); });
  addEventListener('load', () => { measure(); update(); });
  setTimeout(() => { measure(); update(); }, 1500);
  measure(); update();
}

/* ==================================================================== HERO */
function initHero() {
  const hero = $('.hero'); if (!hero) return;
  const v = $('[data-hero-video]', hero), tc = $('[data-hero-tc]', hero), frame = $('[data-hero-frame]', hero);
  v.muted = true;
  v.play().catch(() => {});
  new IntersectionObserver((e) => { if (e[0].isIntersecting) v.play().catch(() => {}); else v.pause(); }).observe(hero);
  // a running REC timecode
  const t0 = performance.now();
  const tick = () => {
    if (scrollY < innerHeight * 1.2) {
      const s = (performance.now() - t0) / 1000;
      tc.textContent = `00:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}:${String(Math.floor((s % 1) * 25)).padStart(2, '0')}`;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // the frame drifts gently with the cursor
  if (finePointer) {
    hero.addEventListener('pointermove', (e) => {
      frame.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
      frame.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
    });
  }
  const reveal = () => hero.classList.add('is-in');
  if (document.querySelector('[data-cut]')) document.addEventListener('cut-open', reveal, { once: true }); else reveal();
}

/* ================================================================ ARGUMENT */
// Desktop: pinned, one line at a time. Behind it, an audience-retention line draws itself:
// a dot rides the line and the line draws itself behind it: steady for the idea and the
// footage, falling at "ten seconds", then climbing the edit's line for "That's where I come in".
// The labelled timeline at the bottom shows where you are.
function initArgument() {
  const root = $('[data-arg]'); if (!root) return;
  const lines = $$('[data-arg-line]', root), dots = $$('[data-arg-dot]', root), head = $('[data-arg-head]', root);
  const raws = $$('.arg__raw', root), cutLine = $('.arg__cut', root), node = $('[data-arg-node]', root);
  const lens = new Map();
  const len = (el) => { if (!lens.has(el)) lens.set(el, el.getTotalLength()); return lens.get(el); };
  const clipWrap = $('[data-arg-clip-wrap]', root);
  if (clipWrap) {
    // hover enlarges it with a mouse (CSS); a tap does it on touch screens
    clipWrap.addEventListener('click', () => clipWrap.classList.toggle('is-big'));
    const cv = $('video', clipWrap); cv.muted = true; cv.play().catch(() => {});
    // browsers pause muted videos that leave the screen; start it again every time it's back
    const kick = () => { if (cv.paused) { cv.muted = true; cv.play().catch(() => {}); } };
    new IntersectionObserver((e) => { if (e[0].isIntersecting) kick(); }, { threshold: 0 }).observe(root);
    clipWrap.addEventListener('pointerenter', kick);
    root._kick = kick;
  }
  let pinned = false;
  const n = lines.length;
  const set = (p) => {
    const i = Math.min(n - 1, Math.floor(p * n));
    lines.forEach((l, j) => { l.classList.toggle('is-on', j === i); l.classList.toggle('is-past', j < i); });
    if (root._kick && lines[i]?.contains(clipWrap)) root._kick();
    dots.forEach((d, j) => { d.style.setProperty('--f', Math.min(1, Math.max(0, p * n - j)).toFixed(3)); d.classList.toggle('is-on', j === i); });
    if (head) head.style.left = `${(p * 100).toFixed(2)}%`;
    // k: the dot rides the usual curve from 100% down to the drop (it reaches the drop during
    // "ten seconds"). k2: from that same point it climbs the edit's curve, while the rest of the
    // usual curve fades in behind it as the "without the edit" ghost.
    const k = Math.min(1, p / 0.7);
    const k2 = Math.min(1, Math.max(0, (p - 0.75) / 0.2));
    // an undrawn line is hidden outright: its round cap would otherwise show as a stray dot
    const draw = (el, f) => { if (!el) return; el.style.strokeDashoffset = (1 - f).toFixed(4); el.style.visibility = f > 0.001 ? '' : 'hidden'; };
    draw(raws[0], k); draw(raws[1], k2); draw(cutLine, k2);
    if (node && raws[0]) {
      const path = k2 > 0 && cutLine ? cutLine : raws[0];
      const pt = path.getPointAtLength((path === cutLine ? k2 : k) * len(path));
      node.style.left = `${(pt.x / 10).toFixed(3)}%`; // viewBox is 1000 x 400
      node.style.top = `${(pt.y / 4).toFixed(3)}%`;
    }
    root.dataset.step = String(i);
  };
  let target = 0, shown = 0, raf = 0;
  const tick = () => {
    shown += (target - shown) * 0.07;
    if (Math.abs(target - shown) < 0.0004) shown = target;
    set(shown);
    raf = shown === target ? 0 : requestAnimationFrame(tick);
  };
  const onScroll = () => {
    if (!pinned) return;
    const r = root.getBoundingClientRect();
    target = Math.min(0.999, Math.max(0, -r.top / (r.height - innerHeight)));
    // jumped far (a link to #work, reload mid-page): go straight there instead of crawling
    if (Math.abs(target - shown) > 0.5) shown = target;
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const apply = () => {
    pinned = wide();
    root.classList.toggle('is-pinned', pinned);
    if (pinned) onScroll(); else { lines.forEach((l) => l.classList.remove('is-on', 'is-past')); set(0.999); }
  };
  // stacked layout (phones): lines rise in as they arrive
  const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-in'); }), { threshold: 0.4 });
  lines.forEach((l) => io.observe(l));
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', apply);
  apply();
}

/* ======================================================== HORIZONTAL STRIP */
// Desktop: the section pins and vertical scrolling moves the strip sideways.
// Phones: a normal swipeable row.
function initStrip() {
  const root = $('[data-hs]'); if (!root) return;
  const track = $('[data-hs-track]', root), bar = $('[data-hs-bar]', root);
  let dist = 0, on = false;
  const update = () => {
    if (!on) { if (bar) bar.style.transform = `scaleX(${track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth)})`; return; }
    const r = root.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, dist)));
    track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
    if (bar) bar.style.transform = `scaleX(${p})`;
  };
  const measure = () => {
    on = wide();
    root.classList.toggle('is-pinned', on);
    if (!on) { root.style.height = ''; track.style.transform = ''; update(); return; }
    track.style.transform = '';
    dist = Math.max(0, track.scrollWidth - innerWidth);
    root.style.height = `${dist + innerHeight}px`;
    update();
  };
  addEventListener('scroll', update, { passive: true });
  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  measure();
}

/* ================================================================ TRAILERS */
// One trailer at a time. The format (16:9 or 9:16) is shared by all trailers, so the arrows
// move between trailers in the same format. Switching trailer or format starts from 0:00.
function initTrailers() {
  const root = $('[data-tc]'); if (!root) return;
  const slides = $$('[data-tc-slide]', root), dots = $$('[data-tc-to]', root), n = $('[data-tc-n]', root);
  const convertLabel = $('[data-tc-convert-label]', root);
  let index = 0, inView = false;
  const mode = () => root.dataset.mode;
  const cut = (slide, which) => $(`[data-tc-cut="${which}"] [data-pl]`, slide)._p;
  const mainP = (s) => cut(s, mode());
  const sideP = (s) => cut(s, mode() === 'wide' ? 'tall' : 'wide');

  // the main cut plays; the other cut keeps playing quietly, blurred, at the side
  const run = () => {
    slides.forEach((s, i) => { if (i !== index || !inView) [cut(s, 'wide'), cut(s, 'tall')].forEach((p) => p.video.pause()); });
    if (!inView) return;
    const s = slides[index];
    const m = mainP(s), sd = sideP(s);
    if (!m.userPaused) m.play();
    sd.video.muted = true; sd.setSoundUi(false); sd.el.classList.remove('is-audio'); sd.play();
  };
  const restart = (hadSound) => {
    const m = mainP(slides[index]);
    m.userPaused = false; ensureSrc(m.video); m.video.currentTime = 0;
    if (hadSound) m.soundOn(); else { muteAllExcept(null); clearAudioFocus(); audioOwner = null; }
    run();
  };
  const hasSound = () => !!audioOwner && root.contains(audioOwner.el);
  const setMode = (to) => {
    const had = hasSound();
    root.dataset.mode = to;
    const k = to === 'wide' ? 'Convert to portrait' : 'Back to 16:9';
    convertLabel.textContent = k;
    slides.forEach((s) => { $('[data-tc-alt-k]', s).textContent = k; $('[data-tc-sidename]', s).textContent = to === 'wide' ? '9:16 cut' : '16:9 cut'; });
    root.classList.remove('is-flip'); void root.offsetWidth; root.classList.add('is-flip');
    restart(had);
  };
  const go = (to) => {
    const had = hasSound();
    index = (to + slides.length) % slides.length;
    const s = slides[index];
    slides.forEach((x, i) => { x.classList.toggle('is-active', i === index); x.hidden = i !== index; });
    dots.forEach((d, i) => { d.setAttribute('aria-selected', String(i === index)); d.style.setProperty('--p', 0); });
    n.textContent = String(index + 1).padStart(2, '0');
    s.classList.remove('is-enter'); void s.offsetWidth; s.classList.add('is-enter');
    restart(had);
  };
  $$('[data-tc-go]', root).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); go(index + Number(b.dataset.tcGo)); }));
  dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.tcTo))));
  const flip = () => setMode(mode() === 'wide' ? 'tall' : 'wide');
  $('[data-tc-convert]', root).addEventListener('click', flip);
  slides.forEach((s) => {
    $('[data-tc-convert-side]', s).addEventListener('click', flip);
    // clicking the blurred cut at the side brings it to the centre
    $$('[data-tc-cut]', s).forEach((c) => c.addEventListener('click', (e) => { if (c.dataset.tcCut !== mode()) { e.stopPropagation(); e.preventDefault(); flip(); } }, true));
  });
  // the playing trailer's progress fills its tab, behind the name
  root.addEventListener('pl-progress', (e) => {
    if (!mainP(slides[index]).el.contains(e.target)) return;
    dots[index].style.setProperty('--p', e.detail.toFixed(4));
  });
  // 'in view' = overlapping the middle half of the screen, whatever the section's height
  new IntersectionObserver((e) => { inView = e[0].isIntersecting; run(); }, { threshold: 0, rootMargin: '-25% 0px -25% 0px' }).observe(root);
}

/* ==================================================================== VLOG */
// Pressing play starts the vlog from the beginning with sound; the rest of the page dims
// and blurs (still visible) until it's paused, muted, or scrolled away.
function initVlog() {
  const root = $('[data-vlog]'); if (!root) return;
  const el = $('[data-vlog-player]', root), p = el?._p, start = $('[data-vlog-start]', root), th = $('[data-theatre]');
  if (!p) return;
  let on = false;
  const enter = () => {
    if (on) return; on = true;
    th.hidden = false; requestAnimationFrame(() => th.classList.add('is-on'));
    root.classList.add('is-watching'); document.body.classList.add('is-theatre');
  };
  const exit = () => {
    if (!on) return; on = false;
    th.classList.remove('is-on'); root.classList.remove('is-watching'); document.body.classList.remove('is-theatre');
    setTimeout(() => { if (!on) th.hidden = true; }, 600);
  };
  const stopSound = () => { if (!p.video.muted) $('[data-pl-sound]', el).click(); };
  start.addEventListener('click', () => { p.soundOn(); enter(); });
  document.addEventListener('pl-sound', (e) => { if (e.detail.el === el) (e.detail.on ? enter : exit)(); else if (e.detail.on) exit(); });
  p.video.addEventListener('pause', () => { if (on && !document.hidden) exit(); });
  th.addEventListener('click', stopSound);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && on) stopSound(); });
  new IntersectionObserver((en) => { if (!en[0].isIntersecting && on) stopSound(); }, { threshold: 0.3 }).observe($('.vlog__stage', root));
}

/* ============================================================ CASE: BREAKDOWN */
function initBreakdown(root) {
  const data = JSON.parse($('[data-bd-data]', root).textContent);
  const D = Number(root.dataset.length);
  const rail = $('[data-bd-rail]', root), pins = $$('[data-bd-pin]', root), hint = $('[data-bd-hint]', root);
  const clip = $('[data-bd-clip]', root);
  const shot = $('[data-bd-shot]', root), tc = $('[data-bd-tc]', root), title = $('[data-bd-title]', root), why = $('[data-bd-why]', root), link = $('[data-bd-link]', root), num = $('[data-bd-n]', root);
  let n = Number(root.dataset.start) || 0;
  const used = () => hint?.classList.add('is-done');
  const go = (i) => {
    n = (i + data.length) % data.length;
    const s = data[n];
    shot.classList.add('is-swapping');
    setTimeout(() => { shot.src = s.still; shot.alt = s.alt; shot.classList.remove('is-swapping'); }, 130);
    if (clip) {
      if (s.clip) { clip.hidden = false; if (clip.getAttribute('src') !== s.clip) clip.src = s.clip; clip.play().catch(() => {}); }
      else { clip.pause(); clip.hidden = true; clip.removeAttribute('src'); }
    }
    tc.textContent = s.fmt; title.textContent = s.title; why.textContent = s.why; link.href = s.href;
    if (num) num.textContent = `${n + 1} / ${data.length}`;
    pins.forEach((b, j) => b.setAttribute('aria-pressed', String(j === n)));
  };
  let drag = false;
  const at = (e) => {
    const r = rail.getBoundingClientRect();
    const t = ((e.clientX - r.left) / r.width) * D;
    let best = 0;
    data.forEach((s, i) => { if (Math.abs(s.time - t) < Math.abs(data[best].time - t)) best = i; });
    if (best !== n) go(best);
  };
  rail.addEventListener('pointerdown', (e) => { drag = true; used(); at(e); });
  addEventListener('pointermove', (e) => { if (drag) at(e); });
  addEventListener('pointerup', () => { drag = false; });
  addEventListener('pointercancel', () => { drag = false; });
  pins.forEach((b, i) => b.addEventListener('click', (e) => { if (!e.detail) { used(); go(i); } }));
  rail.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); used(); go(n + 1); pins[n].focus(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); used(); go(n - 1); pins[n].focus(); }
  });
  $('[data-bd-prev]', root).addEventListener('click', () => { used(); go(n - 1); });
  $('[data-bd-next]', root).addEventListener('click', () => { used(); go(n + 1); });
  data.forEach((s) => { new Image().src = s.still; });
}

/* ============================================================= CASE: ADS */
function initSwitcher(root) {
  const endings = JSON.parse($('[data-sw-data]', root).textContent);
  const body = Number(root.dataset.body), bridge = Number(root.dataset.bridge);
  const sec = root.closest('.ads');
  const reel = [...$('[data-sw-reel]', sec).children];
  const total = $('[data-sw-total]', sec), why = $('[data-sw-why]', sec), hint = $('[data-sw-hint]', sec);
  let shown = 0;
  const countTo = (to) => {
    const from = shown, t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / 500); total.textContent = `${(from + (to - from) * (1 - (1 - k) ** 3)).toFixed(1)}s`; if (k < 1) requestAnimationFrame(step); };
    shown = to;
    requestAnimationFrame(step);
  };
  const mix = (animate) => {
    const q = (k) => $(`[data-sw="${k}"]:checked`, root).value;
    const e = endings[`${q('offer')}-${q('place')}`];
    const d = [body, bridge, e.seconds];
    reel.forEach((r, i) => { r.style.flex = `${d[i]} 1 0`; r.lastElementChild.textContent = `${d[i].toFixed(1)}s`; });
    const sum = d[0] + d[1] + d[2];
    if (animate) { countTo(sum); reel[2].classList.remove('flash'); void reel[2].offsetWidth; reel[2].classList.add('flash'); } else { total.textContent = `${sum.toFixed(1)}s`; shown = sum; }
    why.textContent = e.why;
  };
  $$('[data-sw]', root).forEach((i) => i.addEventListener('change', () => { hint?.classList.add('is-done'); mix(true); }));
  mix(false);
}

/* ================================================================ COUNTERS */
// Big numbers count up from zero the first time they're seen.
function initCounters() {
  const els = $$('[data-count]').filter((e) => e.dataset.count !== '');
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target, to = Number(el.dataset.count), dec = Number(el.dataset.decimals || 0), suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1600;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), ease = 1 - (1 - k) ** 4;
      el.textContent = `${(to * ease).toFixed(dec)}${suf}`;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  els.forEach((e) => { e.textContent = `${(0).toFixed(Number(e.dataset.decimals || 0))}${e.dataset.suffix || ''}`; io.observe(e); });
}

/* ==================================================================== FORM */
function initForm() {
  const form = $('[data-book-form]'); if (!form) return;
  const note = $('[data-form-note]', form), send = $('[data-send]', form), label = $('[data-send-label]', form);
  const panel = $('[data-book-panel]'), done = $('[data-sent]', panel);
  const fields = $$('[data-tl]', form), count = $('[data-tl-count]', form);
  const filled = (el) => (el.type === 'email' ? /\S+@\S+\.\S+/.test(el.value) : el.value.trim().length > 0);
  const refresh = () => {
    let k = 0;
    fields.forEach((el) => { const on = filled(el); if (on) k++; $(`[data-tl-clip="${el.dataset.tl}"]`, form)?.classList.toggle('is-on', on); });
    count.textContent = k === fields.length ? 'Timeline ready to export' : `${k} / ${fields.length} clips on the timeline`;
    form.classList.toggle('is-ready', k === fields.length);
  };
  form.addEventListener('input', (e) => { refresh(); if (e.target.getAttribute('aria-invalid') === 'true' && filled(e.target)) e.target.setAttribute('aria-invalid', 'false'); });
  form.addEventListener('change', refresh);
  form.addEventListener('focusin', () => track('form_started'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.elements.company_site.value) return; // bots fill hidden fields
    let bad = null;
    ['goal', 'email', 'name', 'need'].forEach((k) => {
      const el = form.elements[k];
      if (!el.required) return;
      const ok = filled(el); el.setAttribute('aria-invalid', String(!ok)); if (!ok) bad = el;
    });
    if (bad) { note.textContent = 'Pick what you need, and add your name and email so I can reply.'; note.className = 'form__note is-error'; bad.focus(); return; }
    note.textContent = 'I read every request myself and reply by email.'; note.className = 'form__note muted';
    const d = Object.fromEntries(new FormData(form));
    delete d.company_site;
    // the send button renders like an export
    form.classList.add('is-sending'); send.disabled = true;
    const t0 = performance.now(), dur = 1800;
    const anim = new Promise((res) => {
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        send.style.setProperty('--p', k.toFixed(3));
        label.textContent = k < 1 ? `Exporting… ${Math.round(k * 100)}%` : 'Exported ✓';
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
    let ok = false;
    ok = await sendLead(d);
    await anim;
    track('form_sent');
    if (!ok) {
      // the inbox couldn't be reached: fall back to email so the request is never lost
      const lines = Object.entries(d).map(([k, v]) => `${k}: ${v}`).join('\n');
      location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(`Call request: ${d.name}`)}&body=${encodeURIComponent(lines)}`;
    }
    $('[data-sent-name]', done).textContent = d.name.trim().split(' ')[0];
    const cal = form.dataset.calendly;
    if (cal) {
      try {
        const u = new URL(cal);
        u.searchParams.set('name', d.name); u.searchParams.set('email', d.email);
        u.searchParams.set('hide_gdpr_banner', '1'); u.searchParams.set('background_color', '0b1126'); u.searchParams.set('text_color', 'f2f3f5'); u.searchParams.set('primary_color', 'a9baff');
        $('[data-sent-cal]', done).innerHTML = `<iframe src="${u}" title="Pick a time for the call" loading="lazy"></iframe>`;
      } catch {}
    } else {
      $('[data-sent-text]', done).textContent = ok ? 'Your request is in. I’ll email you within a day to set up the call. Bring one video.' : 'Your email app should have opened with this filled in. If not, email me directly.';
    }
    panel.classList.add('is-sent');
    setTimeout(() => {
      form.hidden = true; done.hidden = false;
      // the confirmation takes the whole width, under the heading
      panel.closest('.book')?.classList.add('is-done');
      done.focus({ preventScroll: true });
      done.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 500);
  });
  refresh();
}

/* ===================================================================== FAQ */
// Answers open slowly: the panel grows, then the text rises in.
function initFaq() {
  $$('.faq__item').forEach((d) => {
    const sum = $('summary', d), body = $('.faq__a', d);
    let anim;
    sum.addEventListener('click', (e) => {
      e.preventDefault();
      anim?.cancel();
      if (!d.open || d.classList.contains('is-closing')) {
        d.classList.remove('is-closing');
        d.open = true;
        const h = body.scrollHeight;
        anim = body.animate([{ height: '0px' }, { height: `${h}px` }], { duration: 1100, easing: 'cubic-bezier(.65, 0, .25, 1)' });
        [...body.children].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(16px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 900, delay: 320 + i * 110, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' }));
      } else {
        d.classList.add('is-closing');
        anim = body.animate([{ height: `${body.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.7, 0, .2, 1)' });
        anim.onfinish = () => { d.open = false; d.classList.remove('is-closing'); };
      }
    });
  });
}

/* ================================================================= REVEALS */
function initReveals() {
  const els = $$('.fade, .rise, .grow, .cdiv');
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  els.forEach((e, i) => { if (!e.style.getPropertyValue('--d')) e.style.setProperty('--d', `${(i % 4) * 80}ms`); io.observe(e); });
}

/* ==================================================================== BOOT */
$$('[data-pl]').forEach((el) => { initPlayer(el); if (el.hasAttribute('data-autoplay')) { warmIO.observe(el); autoIO.observe(el); } });
initPlayhead();
initHero();
initArgument();
initStrip();
initTrailers();
initVlog();
initFaq();
$$('[data-breakdown]').forEach(initBreakdown);
$$('[data-switcher]').forEach(initSwitcher);
initCounters();
$$('[data-photo-focus]').forEach((el) => new PhotoFocus(el));
initForm();
initReveals();
// The kit loops and card previews play while on screen
$$('[data-loops] video, video[data-loop]').forEach((v) => new IntersectionObserver((e) => { v._seen = e[0].isIntersecting; if (v._seen) v.play().catch(() => {}); else v.pause(); }).observe(v));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) $$('video').forEach((v) => v.pause());
  else { players.forEach((p) => { if (p.visible && !p.userPaused) p.play(); }); $('[data-hero-video]')?.play().catch(() => {}); $('[data-arg]')?._kick?.(); $$('[data-loops] video, video[data-loop]').forEach((v) => { if (v._seen) v.play().catch(() => {}); }); }
});

/* ===================================================== OPEN THE PAGE (cut.js) */
// Wait for what's on screen first: the hero, the argument clip and the first group of work
// (home), or the first shot (case study). Gives up after a few seconds either way.
{
  const first = [];
  const hv = $('[data-hero-video]'); if (hv) first.push(hv);
  const ac = $('[data-arg-clip]'); if (ac) first.push(ac);
  $$('.wgroup:first-of-type [data-pl] video').forEach((v) => { ensureSrc(v); first.push(v); });
  const shot = $('[data-bd-shot]'); if (shot) first.push(shot);
  openWhenReady(first);
}
