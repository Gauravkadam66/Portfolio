/**
 * PAGE RENDERER (runs in Node, at dev-server request time and at build time).
 * Turns the files in content/ into HTML so every page is complete without JavaScript.
 * src/main.js adds behaviour on top (home page and case-study pages).
 *
 * Rules:
 *  - status: 'draft' content renders on the dev server only.
 *  - A value that starts with "TODO" renders as a visible TODO box on the dev server
 *    and is left out of the production build.
 */

export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const isTodo = (v) => v == null || v === '' || (typeof v === 'string' && /^\s*TODO/i.test(v));

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

export const caseUrl = (c) => `/case/${c.id}`;

function helpers(dev) {
  const t = (v, render = esc, inline = false) => {
    if (!isTodo(v)) return render(v);
    if (!dev) return '';
    const tag = inline ? 'span' : 'div';
    return `<${tag} class="todo" title="Hidden in production">${esc(v || 'TODO')}</${tag}>`;
  };
  return { t };
}

// status 'live' = everywhere, 'draft' = dev server only, 'hidden' = nowhere (parked).
export const visibleCases = (work, dev) => work.filter((c) => c.status === 'live' || (dev && c.status === 'draft')).sort((a, b) => a.order - b.order);

/* ----------------------------------------------------------------- PIECES */

// One video player. Plays muted while on screen; "Sound on" restarts it with sound and
// brings it forward; the bar along the bottom shows progress and seeks.
export function player({ preview, full, poster, title = '', shape = 'wide', autoplay = true, nav = '', tag = '', extra = '' }) {
  return `
<div class="pl pl--${shape}" data-pl ${autoplay ? 'data-autoplay' : ''} data-full="${full}" data-title="${esc(title)}" ${extra}>
  <video muted loop playsinline preload="none" poster="${poster}" data-src="${preview}"></video>
  ${tag}
  ${nav}
  <div class="pl__hair" aria-hidden="true"><i data-pl-hair></i></div>
  <div class="pl__ui">
    <button type="button" class="pl__btn pl__play" data-pl-play aria-label="Pause">Pause</button>
    <div class="pl__bar"><div class="pl__fill" data-pl-fill></div><input type="range" min="0" max="1000" value="0" step="1" aria-label="Seek" data-pl-seek></div>
    <button type="button" class="pl__btn pl__sound" data-pl-sound aria-pressed="false">Sound off</button>
    <button type="button" class="pl__btn pl__expand" data-pl-expand aria-label="Full screen">⤢</button>
  </div>
</div>`;
}

export function nav(site, { home = true } = {}) {
  const h = (x) => (home ? x : `/${x}`);
  return `
<header class="nav" data-nav>
  <div class="nav__inner">
    <a class="nav__logo" href="${home ? '#top' : '/'}">${esc(site.name.toUpperCase())}</a>
    <div class="playhead" data-playhead aria-hidden="true">
      <div class="playhead__track"><div class="playhead__fill" data-ph-fill></div><div class="playhead__head" data-ph-head></div><div class="playhead__marks" data-ph-marks></div></div>
      <p class="playhead__label"><span data-ph-label>${home ? 'HOOK' : 'PROOF'}</span> <span class="playhead__tc" data-ph-tc>00:00:00:00</span></p>
    </div>
    <nav class="nav__links" aria-label="Main">
      <a href="${h('#work')}">Work</a><a href="${h('#cases')}">Case studies</a><a href="/about">About</a>
    </nav>
    <a class="btn btn--book btn--nav" href="${h('#book')}" data-track="nav_book">Book a call</a>
  </div>
</header>`;
}

export function footer(site) {
  return `
<footer class="footer">
  <div class="wrap footer__inner">
    <p><strong>${esc(site.name)}</strong> <span class="muted">· ${esc(site.role)}</span></p>
    <ul class="footer__links">
      <li><a href="mailto:${site.email}">Email</a></li>
      ${site.socials.map((s) => `<li><a href="${s.href}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}
      <li><a href="/about">About</a></li>
    </ul>
    <p class="muted">© ${new Date().getFullYear()} · Made with too many timelines.</p>
  </div>
</footer>`;
}

export const lightbox = `
<dialog class="lightbox" data-lightbox aria-label="Video player">
  <div class="lightbox__inner">
    <video controls playsinline data-lb-video></video>
    <div class="lightbox__bar"><p class="lightbox__title" data-lb-title></p><a class="link" data-lb-link target="_blank" rel="noopener" hidden>See the channel ↗</a><button type="button" class="icon-btn" data-lb-close aria-label="Close">✕</button></div>
  </div>
</dialog>`;

export const cutOverlay = `
<div class="cut" data-cut aria-hidden="true">
  <div class="cut__bars">${'<i><b></b></i>'.repeat(7)}</div>
  <div class="cut__load"><p class="cut__name">Gaurav Kadam</p><div class="cut__track">${'<span></span>'.repeat(5)}</div><p class="cut__meta"><span>Rendering the edit</span><span data-cut-pct>00%</span></p></div>
</div>`;

export const devBanner = (dev) => (dev ? '<div class="dev-banner">LOCAL PREVIEW · TODO boxes and drafts are hidden in production</div>' : '');

/* =================================================================== HOME */
export function renderHome({ site, faq, testimonials, work, library, dev }) {
  const { t } = helpers(dev);
  const cases = visibleCases(work, dev);
  const isLive = (id) => work.some((c) => c.id === id && c.status === 'live');
  const bookBtn = (label = 'Book a call', cls = '', track = 'book') => `<a class="btn btn--book ${cls}" href="#book" data-track="${track}">${esc(label)}</a>`;

  /* HERO */
  const h = site.hero;
  const proofLive = h.proof && (!h.proof.from || isLive(h.proof.from) || dev);
  const words = (s) => s.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
  const marquee = ['YouTube', 'VSLs', 'Podcast trailers', 'Shorts', 'Motion graphics', 'Sound design', 'Captions', 'Ads'];
  const hero = `
<section class="hero" id="top" data-marker="HOOK" aria-labelledby="hero-title">
  <div class="hero__frame" data-hero-frame>
    <video class="hero__video" muted loop playsinline autoplay preload="auto" poster="${h.poster}" src="${h.video}" data-hero-video aria-hidden="true"></video>
    <div class="hero__shade" aria-hidden="true"></div>
    <div class="hero__rec" aria-hidden="true"><span class="rec"></span>REC <span data-hero-tc>00:00:00:00</span></div>
  </div>
  <div class="hero__content wrap">
    <p class="eyebrow"><span class="rec" aria-hidden="true"></span>${esc(h.eyebrow)}</p>
    <h1 class="hero__title" id="hero-title" aria-label="${esc(h.h1)}">${words(h.h1)}</h1>
    <p class="hero__sub">${esc(h.sub)}</p>
    ${proofLive ? `<p class="hero__proof">${esc(h.proof.text)} <span class="as-of">${esc(h.proof.asOf)}</span></p>` : ''}
    <div class="hero__actions">
      ${bookBtn(h.primary, 'btn--lg', 'hero_book')}
      <a class="btn btn--ghost btn--lg" href="#work">${esc(h.secondary)} <span aria-hidden="true">↓</span></a>
    </div>
  </div>
  <div class="marquee" aria-hidden="true"><div class="marquee__track">${[...marquee, ...marquee].map((m) => `<span>${esc(m)}</span>`).join('')}</div></div>
</section>`;

  /* ARGUMENT: one line at a time over an audience-retention line that drops at "ten
     seconds" and recovers with the edit. Illustrative, no numbers. */
  const argLines = site.argument.map((line, i) => {
    let html = line.text.split(' ').map((w, j) => (w === '{clip}' ? w : `<span class="w" style="--j:${j}">${esc(w)}</span>`)).join(' ');
    if (line.clip) {
      html = html.replace('{clip}', `<span class="arg__clip" data-arg-clip-wrap tabindex="0" aria-label="A clip from a podcast trailer. Hover to enlarge."><video muted loop playsinline autoplay preload="auto" poster="${line.poster}" src="${line.clip}" data-arg-clip></video></span>`);
    }
    return `<p class="arg__line" data-arg-line="${i}">${html}</p>`;
  }).join('\n');
  const argSteps = site.argumentSteps || ['The idea', 'The footage', 'The first ten seconds', 'The edit'];
  const argument = `
<section class="arg" id="argument" data-arg aria-label="Why editing matters">
  <div class="arg__pin" data-arg-pin>
    <div class="arg__chart" aria-hidden="true">
      <svg class="arg__graph" viewBox="0 0 1000 400" preserveAspectRatio="none">
        <path class="arg__grid" d="M0 60H1000M0 210H1000M0 360H1000M333 40V360" />
        <path class="arg__raw" pathLength="1" d="M0 60 C120 62 240 66 330 76 C400 86 440 160 480 250" />
        <path class="arg__raw arg__raw--rest" pathLength="1" d="M480 250 C520 318 620 326 1000 330" />
        <path class="arg__cut" pathLength="1" d="M480 250 C520 160 570 112 640 100 C760 88 880 86 1000 84" />
      </svg>
      <span class="arg__dot" data-arg-node></span>
      <p class="arg__y label"><span style="top:15%">100%</span><span style="top:52.5%">50%</span><span style="top:90%">0%</span></p>
      <p class="arg__x label">${['0:00', '0:05', '0:10', '0:15', '0:20', '0:25', '0:30'].map((x, i) => `<span style="left:${(i / 6) * 100}%"${x === '0:10' ? ' class="is-key"' : ''}>${x}</span>`).join('')}</p>
      <p class="arg__axis label">Audience retention</p>
      <p class="arg__tag arg__tag--drop label">Most people leave here</p>
      <p class="arg__tag arg__tag--cut label">With the edit</p>
    </div>
    <div class="arg__lines wrap">${argLines}</div>
    <div class="arg__tl wrap" aria-hidden="true">
      <div class="arg__tl-track">${argSteps.map((x, i) => `<span data-arg-dot="${i}"><i></i><b>${String(i + 1).padStart(2, '0')} ${esc(x)}</b></span>`).join('')}<em class="arg__tl-head" data-arg-head></em></div>
    </div>
  </div>
</section>`;

  /* WORK GRID */
  const { workGroups, shortForm, trailers, vlog } = library;
  const tagFor = (w) => `<p class="pl__tag"><span class="pl__tag-title">${esc(w.title)}</span>${w.badge ? `<span class="pl__tag-badge">${esc(w.badge)}</span>` : ''}${w.link ? `<a class="pl__tag-link" href="${w.link}" target="_blank" rel="noopener">Channel ↗</a>` : ''}</p>`;
  const card = (w, cls = '') => `
    <figure class="wk ${cls}">
      ${player({ preview: w.preview, full: w.full, poster: w.poster, title: w.title, shape: w.shape, tag: tagFor(w) })}
    </figure>`;
  const group = (g) => `
  <div class="wgroup" id="work-${g.id}" data-audio-group>
    <div class="wgroup__head">
      <h3 class="wgroup__label">${esc(g.label)}</h3>
      <p class="wgroup__line">${esc(g.line)}</p>
    </div>
    <div class="wgroup__body${g.feature ? ' wgroup__body--feature' : ''}">
      ${g.feature ? `<div class="wgroup__feature">${card(g.feature, 'wk--feature')}</div>` : ''}
      <div class="wgrid wgrid--${g.feature ? 2 : g.items.length === 3 ? 3 : 4}">${g.items.map((w) => card(w)).join('')}</div>
    </div>
  </div>`;

  /* TRAILERS: carousel. The main cut plays in the centre; the same trailer's other cut plays
     blurred on the right ("Convert to portrait"); the next trailer waits small on the left.
     The 16:9 / 9:16 mode is shared, so arrows move between trailers in the same format. */
  const arrows = trailers.length > 1 ? `
      <button type="button" class="tc__arrow tc__arrow--prev" data-tc-go="-1" aria-label="Previous trailer"><span>←</span></button>
      <button type="button" class="tc__arrow tc__arrow--next" data-tc-go="1" aria-label="Next trailer"><span>→</span></button>` : '';
  const tSlides = trailers.map((tr, i) => {
    const next = trailers[(i + 1) % trailers.length];
    return `
    <div class="tc__slide${i === 0 ? ' is-active' : ''}" data-tc-slide="${i}" ${i === 0 ? '' : 'hidden'}>
      <div class="tc__stage">
        ${trailers.length > 1 ? `<button type="button" class="tc__next" data-tc-go="1" aria-label="Next trailer: ${esc(next.name)}">
          <span class="tc__next-media"><img class="tc__next-wide" src="${next.wide.poster}" alt="" loading="lazy"><img class="tc__next-tall" src="${next.tall.poster}" alt="" loading="lazy"></span>
          <span class="tc__side-label"><span class="label">Next</span>${esc(next.name)} →</span>
        </button>` : '<span></span>'}
        <div class="tc__cut" data-tc-cut="wide">${player({ preview: tr.wide.src, full: tr.wide.src, poster: tr.wide.poster, title: `${tr.name}: 16:9 trailer`, autoplay: false, nav: arrows })}</div>
        <div class="tc__cut" data-tc-cut="tall">${player({ preview: tr.tall.src, full: tr.tall.src, poster: tr.tall.poster, title: `${tr.name}: 9:16 trailer`, shape: 'tall', autoplay: false, nav: arrows })}</div>
        <button type="button" class="tc__alt" data-tc-convert-side>
          <span class="label" data-tc-alt-k>Convert to portrait</span><span class="tc__alt-name">${esc(tr.name)}, <span data-tc-sidename>9:16 cut</span></span>
        </button>
      </div>
      <div class="tc__meta">
        <div>
          <p class="tc__title"><strong>${esc(tr.name)}</strong> <span class="muted">${esc(tr.kind)} · ${esc(tr.duration)}</span></p>
          <p class="tc__note">${esc(tr.note)}</p>
        </div>
      </div>
    </div>`;
  }).join('');
  const trailerGroup = `
  <div class="wgroup wgroup--trailers" id="trailers" aria-labelledby="trailers-title">
    <div class="wgroup__head">
      <h3 class="wgroup__label" id="trailers-title">Podcast trailers</h3>
      <p class="wgroup__line">One episode, two trailers: 16:9 for YouTube, 9:16 for the feed. Reframed shot by shot, not cropped.</p>
    </div>
    <div class="tc" data-tc data-mode="wide" data-audio-group>
      <div class="tc__top">
        <p class="tc__count"><span data-tc-n>01</span> / ${String(trailers.length).padStart(2, '0')}</p>
        <div class="tc__dots" role="tablist" aria-label="Trailers">${trailers.map((tr, i) => `<button type="button" role="tab" class="tc__dot" aria-selected="${i === 0}" data-tc-to="${i}"><i class="tc__wave" aria-hidden="true"><b></b></i><span>${esc(tr.name)}</span></button>`).join('')}</div>
        <button type="button" class="tc__convert" data-tc-convert><span class="tc__convert-icon" aria-hidden="true"></span><span data-tc-convert-label>Convert to portrait</span></button>
      </div>
      <div class="tc__slides">${tSlides}</div>
    </div>
  </div>`;

  const workSection = `
<section class="section section--work" id="work" data-marker="PROOF" aria-labelledby="work-title">
  <div class="wrap">
    <div class="section__intro section__intro--split">
      <div><p class="eyebrow">The work</p><h2 class="h2" id="work-title">Ideas are easy. Making them feel right is the work.</h2></div>
      <p class="lede">Everything plays on mute. Hover a video and press <strong>Sound off</strong> to hear it from the start.</p>
    </div>
    ${workGroups.map(group).join('')}
    ${trailerGroup}
  </div>
</section>`;

  /* VLOG: big and on its own; playing it dims the rest of the page */
  const vv = vlog?.video;
  const vlogSection = vv ? `
<section class="vlog" id="vlog" data-vlog aria-labelledby="vlog-title">
  <div class="wrap">
    <div class="wgroup__head">
      <h3 class="wgroup__label" id="vlog-title">${esc(vlog.label)}</h3>
      <p class="wgroup__line">${esc(vlog.line)}</p>
    </div>
    <div class="vlog__stage">
      ${player({ preview: vv.preview, full: vv.full, poster: vv.poster, title: vv.title, extra: 'data-vlog-player' })}
      <button type="button" class="vlog__start" data-vlog-start><span class="vlog__play" aria-hidden="true"></span><span class="vlog__start-text"><span class="vlog__heading">${esc(vlog.heading)}</span><span class="label">Watch from the start · ${esc(vv.duration)} · with sound</span></span></button>
    </div>
  </div>
</section>
<div class="theatre" data-theatre hidden></div>` : '';

  /* SHORT-FORM: horizontal scroll */
  const strip = `
<section class="hs" id="shorts" data-hs aria-labelledby="shorts-title">
  <div class="hs__pin" data-hs-pin>
    <div class="hs__track" data-hs-track data-audio-group>
      <div class="hs__intro">
        <p class="eyebrow">${esc(shortForm.label)}</p>
        <h2 class="h2" id="shorts-title">${esc(shortForm.heading)}</h2>
      </div>
      ${shortForm.items.map((w) => card(w, 'wk--tall')).join('')}
    </div>
    <div class="hs__progress wrap" aria-hidden="true"><span data-hs-bar></span></div>
  </div>
</section>`;

  /* CASE STUDY CARDS (each opens its own page) */
  const caseCards = cases.map((c, i) => `
    <a class="ccard ccard--${c.theme || c.id} fade" href="${caseUrl(c)}">
      <span class="ccard__media">${c.card?.clip ? `<video src="${c.card.clip}"${c.card.poster ? ` poster="${c.card.poster}"` : ""} muted loop playsinline preload="metadata" data-loop></video>` : c.card?.slides ? `<span class="ccard__slides">${c.card.slides.map((x, k) => `<img src="${x}" alt="" loading="lazy" style="--k:${k};--n:${c.card.slides.length}">`).join('')}</span>` : c.card?.image ? `<img src="${c.card.image}" alt="" loading="lazy">` : ''}${c.card?.bars ? `<span class="ccard__bars">${c.card.bars.map((b) => `<i class="k-${b[0]}" style="--w:${b[1]}"></i>`).join('')}</span>` : ''}</span>
      <span class="ccard__body">
        <span class="label">Case study ${String(i + 1).padStart(2, '0')} · ${esc(c.type)}${c.status !== 'live' ? ' · DRAFT' : ''}</span>
        <span class="ccard__title">${esc(isTodo(c.title) ? 'Untitled draft' : c.title)}</span>
        ${c.card?.stat ? `<span class="ccard__stat">${esc(c.card.stat)}</span>` : ''}
        <span class="ccard__go">Open the case study <span aria-hidden="true">→</span></span>
      </span>
    </a>`).join('');
  const casesSection = `
<section class="section section--cases" id="cases" aria-labelledby="cases-title">
  <div class="wrap">
    <div class="section__intro section__intro--split">
      <div><p class="eyebrow">Case studies</p><h2 class="h2" id="cases-title">Here’s the thinking, not just the cut.</h2></div>
      <p class="lede">Each one opens on its own page. Drag through an edit, or rebuild an ad yourself.</p>
    </div>
    <div class="ccards">${caseCards}</div>
  </div>
</section>`;

  /* HOW IT WORKS */
  const how = `
<section class="section section--calm" id="process" data-marker="PROCESS" aria-labelledby="how-title">
  <div class="wrap">
    <div class="section__intro"><p class="eyebrow">How it works</p><h2 class="h2" id="how-title">Four steps. No surprises.</h2></div>
    <ol class="steps">
      ${site.steps.map((s, i) => `<li class="step fade"><span class="step__n">0${i + 1}</span><h3 class="step__title">${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}
    </ol>
  </div>
</section>`;

  /* WHAT YOU GET */
  const o = site.offer;
  const offer = `
<section class="section section--calm" id="offer" aria-labelledby="offer-title">
  <div class="wrap offer">
    <div><p class="eyebrow">What you get</p><h2 class="h2" id="offer-title">${esc(o.heading)}</h2></div>
    <div>
      <ul class="ticks">${o.includes.map((x) => `<li class="fade">${esc(x)}</li>`).join('')}</ul>
      <p class="offer__also">${esc(o.alsoAvailable)}</p>
      <div class="offer__price"><h3 class="label">What it costs</h3><p>${esc(o.price)}</p></div>
      ${bookBtn('Book a call', '', 'offer_book')}
    </div>
  </div>
</section>`;

  /* DOUBTS */
  const faqItems = faq.filter((f) => dev || !isTodo(f.a)).map((f) => `
    <details class="faq__item">
      <summary><span>${esc(f.q)}</span><span class="faq__icon" aria-hidden="true"></span></summary>
      <div class="faq__a">${t(f.a, (a) => `<p>${esc(a)}</p>`)}</div>
    </details>`).join('');
  const doubts = `
<section class="section section--calm" id="doubts" aria-labelledby="faq-title">
  <div class="wrap faq">
    <div><p class="eyebrow">Doubts</p><h2 class="h2" id="faq-title">Fair questions.</h2></div>
    <div class="faq__list">${faqItems}</div>
  </div>
</section>`;

  /* WHO: three-photo focus gallery */
  const w = site.who;
  const who = `
<section class="section section--calm" id="who" aria-labelledby="who-title">
  <div class="wrap">
    <div class="who">
      <div><p class="eyebrow">Who you work with</p><h2 class="h2" id="who-title">${esc(site.name)}</h2></div>
      <div>${w.lines.map((l) => `<p class="who__line">${esc(l)}</p>`).join('')}
        <p class="who__more"><a class="btn btn--more" href="/about"><span>More about me, the music and the rest</span><i class="btn--more__arr" aria-hidden="true">→</i></a></p></div>
    </div>
    <div class="photo-focus" data-photo-focus role="region" aria-roledescription="carousel" aria-label="Photographs of Gaurav at work">
      <div class="pf-stage" data-pf-stage>
        ${w.photos.map((p) => `<button type="button" class="pf-panel" data-pf-panel data-caption="${esc(p.caption)}"><img src="${p.src}" alt="${esc(p.alt)}" loading="lazy" decoding="async" style="object-position: ${p.focus}"></button>`).join('')}
      </div>
      <div class="pf-footer">
        <p class="pf-caption" data-pf-caption aria-live="polite"></p>
      </div>
    </div>
  </div>
</section>`;

  /* TESTIMONIALS */
  const quotes = testimonials.length ? `
<section class="section section--calm" id="quotes" aria-label="What clients say">
  <div class="wrap quotes">
    ${testimonials.map((q) => `<blockquote class="quote"><p>“${esc(q.quote)}”</p><footer>${esc(q.name)}${q.role ? `, <span class="muted">${esc(q.role)}</span>` : ''}</footer></blockquote>`).join('')}
  </div>
</section>` : '';

  /* BOOK */
  const b = site.book;
  const opts = (list) => list.map((x) => `<option>${esc(x)}</option>`).join('');
  const book = `
<section class="section section--book" id="book" data-marker="CALL" aria-labelledby="book-title">
  <div class="wrap book">
    <div class="book__copy">
      <p class="eyebrow"><span class="rec" aria-hidden="true"></span>Book a call</p>
      <h2 class="h2 h2--xl" id="book-title">${esc(b.heading)}</h2>
      <p class="lede">${esc(b.text)}</p>
      <h3 class="label">What happens on the call</h3>
      <ol class="book__steps">${b.onCall.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      ${t(site.bookingUrl, (u) => `<div class="book__cal"><span class="label">Rather pick a time straight away?</span><a class="btn btn--cal" href="${esc(u)}" target="_blank" rel="noopener" data-track="calendly_direct"><span class="btn--cal__icon" aria-hidden="true"><i></i></span>Open my calendar<span aria-hidden="true">↗</span></a><span class="book__cal-note muted">30 minutes · free · pick any open slot</span></div>`)}
      <p class="book__direct muted">Prefer to write? <a class="link" href="mailto:${site.email}">${esc(site.email)}</a> · <a class="link" href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></p>
    </div>
    <div class="book__panel" data-book-panel>
      <form class="form" data-book-form data-email="${site.email}" data-wa="${site.whatsapp}" data-calendly="${isTodo(site.bookingUrl) ? '' : esc(site.bookingUrl)}" novalidate>
        <div class="form__tl" aria-hidden="true">
          <div class="form__tl-head"><span class="label">Your request</span><span class="form__tl-tc" data-tl-count>0 / 5 clips on the timeline</span></div>
          <div class="form__tl-track">${['Need', 'Name', 'Email', 'Budget', 'Goal'].map((x) => `<span class="form__clip" data-tl-clip="${x.toLowerCase()}"><i></i><b>${x}</b></span>`).join('')}</div>
        </div>
        <div class="field field--big">
          <label for="f-need">What do you need edited?</label>
          <select id="f-need" name="need" required data-tl="need"><option value="">Pick one</option>${opts(b.needs)}</select>
        </div>
        <div class="field-row">
          <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" required data-tl="name"></div>
          <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" required data-tl="email" placeholder="you@company.com"></div>
        </div>
        <div class="field-row">
          <div class="field"><label for="f-vol">Videos per month</label><select id="f-vol" name="volume"><option value="">Choose</option>${opts(b.volumes)}</select></div>
          <div class="field"><label for="f-budget">Monthly budget</label><select id="f-budget" name="budget" data-tl="budget"><option value="">Choose</option>${opts(b.budgets)}</select></div>
        </div>
        <div class="field"><label for="f-goal">What would make this a success?</label><textarea id="f-goal" name="goal" rows="3" data-tl="goal" placeholder="e.g. People watch past the first minute"></textarea></div>
        <input type="text" name="company_site" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
        <button type="submit" class="btn btn--book btn--lg btn--block form__send" data-send data-track="form_submit"><span class="form__send-fill" aria-hidden="true"></span><span class="form__send-label" data-send-label>Send and book a call</span></button>
        <p class="form__note muted" data-form-note>I read every request myself and reply by email.</p>
      </form>
      <div class="sent" data-sent hidden tabindex="-1">
        <p class="eyebrow"><span class="rec" aria-hidden="true"></span>Export complete</p>
        <h3 class="h3">Got it, <span data-sent-name>thanks</span>.</h3>
        <p data-sent-text>Your request is in. Pick a time below and bring one video.</p>
        <div class="sent__cal" data-sent-cal></div>
      </div>
    </div>
  </div>
</section>`;

  return [cutOverlay, devBanner(dev), nav(site), '<main id="main">', hero, argument, workSection, vlogSection, strip, casesSection, how, offer, doubts, who, quotes, book, '</main>', footer(site), lightbox].join('\n');
}

/* ========================================================== CASE PAGES */
export function renderCase({ site, work, id, dev }) {
  const { t } = helpers(dev);
  const cases = visibleCases(work, dev);
  const i = cases.findIndex((c) => c.id === id);
  const c = cases[i];
  if (!c) return `${cutOverlay}${nav(site, { home: false })}<main class="wrap section"><h1 class="h2">Not found.</h1><p><a class="link" href="/#cases">All case studies</a></p></main>`;
  const next = cases[(i + 1) % cases.length];

  const top = `
<div class="cnav wrap">
  <a class="link" href="/#cases">← All case studies</a>
  <p class="cnav__n"><span class="label">Case study</span> <strong>${String(i + 1).padStart(2, '0')}</strong> <span class="muted">/ ${String(cases.length).padStart(2, '0')}</span></p>
  ${cases.length > 1 ? `<a class="link" href="${caseUrl(next)}">Next case →</a>` : '<span></span>'}
</div>`;

  const lead = `
<header class="case__lead wrap">
  <div>
    <p class="eyebrow">Case study ${String(i + 1).padStart(2, '0')} · ${esc(c.type)}</p>
    ${c.status !== 'live' ? '<p class="todo">DRAFT: shown on the dev server only</p>' : ''}
    <h1 class="h2 h2--case rise">${t(c.title)}</h1>
  </div>
  <p class="lede rise" style="--d:140ms">${t(c.oneLiner)}</p>
</header>`;

  let body = '';
  if (c.layout === 'breakdown') body = breakdownBody(c, { t, dev });
  else if (c.layout === 'switcher') body = switcherBody(c, { t, dev });
  else body = `<div class="wrap">${t(c.role, (r) => `<p>${esc(r)}</p>`)}</div>`;

  const n2 = (k) => String(k + 1).padStart(2, '0');
  const nextBlock = cases.length > 1 ? `
<section class="cdiv" aria-label="Next case study">
  <div class="cdiv__cut">
    <span class="cdiv__clip cdiv__clip--this ccard--${c.theme || c.id}" aria-hidden="true"><b>${n2(i)}</b> End of this case</span>
    <span class="cdiv__blade" aria-hidden="true"><i></i></span>
    <a class="cdiv__clip cdiv__clip--next ccard--${next.theme || next.id}" href="${caseUrl(next)}" aria-label="Up next: ${esc(isTodo(next.title) ? 'the next case study' : next.title)}">
      <span class="cdiv__go" aria-hidden="true">Open ${esc(isTodo(next.title) ? 'the next case' : next.title)} <span>→</span></span>
      <b>${n2((i + 1) % cases.length)}</b> Up next
    </a>
  </div>
  <a class="cnext ccard--${next.theme || next.id}" href="${caseUrl(next)}">
    <span class="wrap cnext__inner">
      <span class="label">Case study ${n2((i + 1) % cases.length)} · ${esc(next.type)}</span>
      <span class="cnext__title">${esc(isTodo(next.title) ? 'Untitled draft' : next.title)}</span>
      <span class="cnext__go">Open the next case study <span aria-hidden="true">→</span></span>
    </span>
  </a>
</section>` : '';

  const cta = `
<section class="section ccta">
  <div class="wrap ccta__inner">
    <h2 class="h2">Want this kind of thinking on your videos?</h2>
    <a class="btn btn--book btn--lg" href="/#book" data-track="case_book">Book a call</a>
  </div>
</section>`;

  return [cutOverlay, devBanner(dev), nav(site, { home: false }), `<main id="main" class="case-page theme--${c.theme || c.id}" data-marker="PROOF">`, top, lead, body, cta, '</main>', nextBlock, footer(site), lightbox].join('\n');
}

function breakdownBody(c, { t, dev }) {
  const start = c.startAt ?? 0;
  const m0 = c.breakdown[start];
  const yt = (s) => `${c.videoUrl}&t=${s}s`;
  const data = c.breakdown.map((m) => ({ time: m.time, fmt: fmtTime(m.time), still: m.still, clip: m.clip || '', alt: m.alt, title: m.title, why: m.why, href: yt(m.link ?? m.time) }));
  return `
${dev && isTodo(c.permission) ? `<div class="wrap">${t(c.permission)}</div>` : ''}
<section class="bd" data-breakdown data-length="${c.length}" data-start="${start}" aria-label="Edit breakdown">
  <script type="application/json" data-bd-data>${json(data)}</script>
  <div class="bd__stage"><div class="wrap bd__grid">
    <div class="bd__frame"><img data-bd-shot src="${m0.still}" alt="${esc(m0.alt)}" width="800" height="450" decoding="async"><video data-bd-clip muted loop playsinline autoplay preload="auto" ${m0.clip ? `src="${m0.clip}"` : 'hidden'} aria-hidden="true"></video><span class="bd__frame-n" data-bd-n>${start + 1} / ${data.length}</span></div>
    <div class="bd__note" aria-live="polite">
      <span class="bd__tc" data-bd-tc>${fmtTime(m0.time)}</span>
      <h2 class="h3" data-bd-title>${esc(m0.title)}</h2>
      <p data-bd-why>${esc(m0.why)}</p>
      <a class="link" data-bd-link href="${yt(m0.link ?? m0.time)}" target="_blank" rel="noopener">Watch this moment on YouTube ↗</a>
    </div>
  </div></div>
  <div class="bd__scrub"><div class="wrap">
    <p class="bd__hint" data-bd-hint><span class="bd__hint-hand" aria-hidden="true">⟷</span> Drag the playhead, or hover a marker to preview the shot</p>
    <div class="bd__rail" data-bd-rail role="group" aria-label="Moments in the edit. Drag, or use the buttons.">
      ${c.breakdown.map((m, j) => `<button type="button" style="left:${(m.time / c.length) * 100}%" aria-label="${fmtTime(m.time)}: ${esc(m.title)}" aria-pressed="${j === start}" data-bd-pin="${j}"><span class="bd__thumb" aria-hidden="true"><img src="${m.still}" alt="" loading="lazy"><span>${fmtTime(m.time)}</span></span></button>`).join('')}
    </div>
    <div class="bd__ends"><span>0:00</span><span>${fmtTime(c.length)}</span></div>
    <div class="bd__step"><button type="button" class="btn btn--ghost" data-bd-prev>← Previous shot</button><button type="button" class="btn btn--ghost" data-bd-next>Next shot →</button></div>
  </div></div>
</section>
<section class="wrap facts" aria-label="Results">
  ${c.facts.map((f) => `<div class="fact fade"><span class="big" data-count="${f.count ?? ''}" data-suffix="${esc(f.suffix || '')}" data-decimals="${f.decimals || 0}">${esc(f.value)}</span><p>${esc(f.label)}</p></div>`).join('')}
  <div class="facts__wide">
    <h2 class="h3">${t(c.role)}</h2>
    <div>
      <p>${esc(c.roleDetail || '')}</p>
      <p class="small">For <a class="link" href="${c.clientUrl}" target="_blank" rel="noopener">${esc(c.client)}</a>. ${esc(c.factsNote || '')}</p>
      <p class="small"><a class="link" href="${c.videoUrl}" target="_blank" rel="noopener">Watch the full video on YouTube ↗</a></p>
    </div>
  </div>
</section>`;
}

function switcherBody(c, { t, dev }) {
  const seg = (name, legend, items) => `
    <fieldset><legend>${legend}</legend><div class="pill">${items.map((it, i) => `<label><input type="radio" name="${name}" value="${it.id}" ${i === 0 ? 'checked' : ''} data-sw="${name}"><span>${esc(it.label)}</span></label>`).join('')}</div></fieldset>`;
  const k = c.kit;
  const groups = k.groups.map((g) => `<div class="kit__g"><span>${esc(g.label)}, ${g.clips.length}</span><div>${g.clips.map((s) => `<i class="k-${g.kind} grow" style="width:${(s / 170) * 100}%" title="${s}s"></i>`).join('')}</div></div>`).join('');
  const longest = Math.max(...k.builds.map((b) => b.parts.reduce((a, p) => a + p[1], 0)));
  const builds = k.builds.map((b) => {
    const tot = b.parts.reduce((a, p) => a + p[1], 0);
    return `<div class="kit__mr"><span>${esc(b.label)}, ${Math.round(tot)}s</span><div class="kit__m">${b.parts.map((p) => `<div class="k-${p[0]} grow" style="width:${(p[1] / longest) * 100}%"></div>`).join('')}</div></div>`;
  }).join('');
  const showLoops = c.loopsCleared || dev;
  const loops = showLoops ? `
    <h3 class="h3 kit__mixh">Motion from the kit</h3>
    ${c.loopsCleared ? '' : '<p class="todo">These three loops are hidden in production until the client work is cleared (loopsCleared in 02-modular-ads.js)</p>'}
    <div class="kit__loops" data-loops tabindex="0" role="group" aria-label="Motion graphics from the kit">
      ${c.loops.map((l) => `<figure><video src="${l.src}" poster="${l.poster}" muted playsinline loop preload="metadata"></video><figcaption>${esc(l.caption)}</figcaption></figure>`).join('')}
    </div>` : '';
  const ads = (c.adsCleared || dev) ? (c.ads || []).filter((a) => !isTodo(a.src)) : [];
  const adsBlock = ads.length ? `
  </div></section>
  <section class="fads" aria-labelledby="fads-title"><div class="wrap">
    ${c.adsCleared ? '' : '<p class="todo">Shown on the dev server only: these ads show the presenter and the product name. Set adsCleared: true in 02-modular-ads.js once that’s OK.</p>'}
    <div class="fads__head"><h2 class="h2 fads__h" id="fads-title">${esc(c.adsHeading || 'The finished ads')}</h2><p class="lede">${esc(c.adsNote || '')}</p></div>
    <div class="fads__grid" data-audio-group>${ads.map((a, k) => `<figure class="fads__ad">${player({ preview: a.src, full: a.src, poster: a.poster, title: a.label, shape: a.shape || 'tall', tag: `<p class="pl__tag"><span class="pl__tag-title">${esc(a.label)}</span><span class="pl__tag-badge">${esc(a.note || '')}</span></p>` })}<figcaption><span class="label">Ad ${String(k + 1).padStart(2, '0')}</span> ${esc(a.label)}</figcaption></figure>`).join('')}</div>
  </div></section>
  <section class="kit kit--end"><div class="wrap">` : '';
  const first = c.endings[`${c.offers[0].id}-${c.placements[0].id}`];
  return `
<section class="ads" aria-label="The ad switcher">
  <div class="wrap">
    <p class="ads__try" data-sw-hint><span class="ads__try-dot" aria-hidden="true"></span>Try it: change the offer or the placement and watch the ad rebuild.</p>
    <div class="ads__pick" data-switcher data-body="${c.body}" data-bridge="${c.bridge}">
      <script type="application/json" data-sw-data>${json(c.endings)}</script>
      ${seg('offer', 'What is the ad selling?', c.offers)}
      ${seg('place', 'Where does it run?', c.placements)}
    </div>
    <div class="ads__reel" data-sw-reel>
      <div class="k-body" style="flex:${c.body} 1 0"><span>The ad itself</span><small>${c.body.toFixed(1)}s</small></div>
      <div class="k-br" style="flex:${c.bridge} 1 0"><span>Bridge</span><small>${c.bridge.toFixed(1)}s</small></div>
      <div class="k-cta" style="flex:${first.seconds} 1 0"><span>Ending</span><small>${first.seconds.toFixed(1)}s</small></div>
    </div>
    <div class="ads__out" aria-live="polite"><span class="big" data-sw-total>${(c.body + c.bridge + first.seconds).toFixed(1)}s</span><p data-sw-why>${esc(first.why)}</p></div>
  </div>
</section>
<section class="kit"><div class="wrap">
  <div class="kit__top">
    <div><h2 class="h3">${esc(k.heading)}</h2>${k.text.map((p) => `<p>${esc(p)}</p>`).join('')}${t(k.bodyCount, () => '')}</div>
    <div>${groups}</div>
  </div>
  <h3 class="h3 kit__mixh">Four ads, four different builds from the same kit</h3>
  ${builds}
  <div class="kit__key"><span><i class="k-body"></i>New edit</span><span><i class="k-br"></i>Bridge</span><span><i class="k-cta"></i>Call to action</span><span><i class="k-mech"></i>How it works</span><span><i class="k-proof"></i>Proof</span></div>
  ${loops}
  ${adsBlock}
  <p class="small">${esc(c.footnote)}</p>
</div></section>`;
}
