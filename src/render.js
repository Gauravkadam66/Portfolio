/**
 * PAGE RENDERER (runs in Node, at dev-server request time and at build time).
 * Turns the files in content/ into the sales page's HTML, so the page is complete
 * with JavaScript turned off. src/main.js only adds behaviour on top.
 *
 * Rules:
 *  - status: 'draft' content renders on the dev server only.
 *  - A value that starts with "TODO" renders as a visible TODO box on the dev server
 *    and is left out of the production build.
 */

const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const isTodo = (v) => v == null || v === '' || (typeof v === 'string' && /^\s*TODO/i.test(v));

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function renderPage({ site, faq, testimonials, work, library, dev }) {
  // TODO helper: real value → render(value); TODO → dev box / nothing in production
  const t = (v, render = esc, inline = false) => {
    if (!isTodo(v)) return render(v);
    if (!dev) return '';
    const tag = inline ? 'span' : 'div';
    return `<${tag} class="todo" title="Hidden in production">${esc(v || 'TODO')}</${tag}>`;
  };

  const cases = work
    .filter((c) => dev || c.status === 'live')
    .sort((a, b) => a.order - b.order);
  const isLive = (id) => work.some((c) => c.id === id && c.status === 'live');

  const draftFlag = (c) => (c.status !== 'live' ? '<p class="todo">DRAFT: shown on the dev server only</p>' : '');

  const bookBtn = (label = 'Book a call', cls = '') =>
    `<a class="btn btn--book ${cls}" href="#book">${esc(label)}</a>`;

  /* ---------------------------------------------------------------- HERO */
  const h = site.hero;
  const proofLive = h.proof && (!h.proof.from || isLive(h.proof.from) || dev);
  const hero = `
<section class="hero" id="top" data-marker="HOOK" aria-labelledby="hero-title">
  <div class="hero__frame" data-hero-frame>
    <video class="hero__video" muted loop playsinline preload="metadata" poster="${h.poster}" data-hero-video data-src="${h.video}" aria-hidden="true"></video>
    <div class="hero__shade" aria-hidden="true"></div>
  </div>
  <div class="hero__content wrap">
    <p class="eyebrow"><span class="rec" aria-hidden="true"></span>${esc(h.eyebrow)}</p>
    <h1 class="hero__title" id="hero-title">${esc(h.h1)}</h1>
    <p class="hero__sub">${esc(h.sub)}</p>
    ${proofLive ? `<p class="hero__proof">${esc(h.proof.text)} <span class="as-of">${esc(h.proof.asOf)}</span>${h.proof.from && !isLive(h.proof.from) ? ' <span class="todo">depends on a draft case study</span>' : ''}</p>` : ''}
    <div class="hero__actions">
      ${bookBtn(h.primary, 'btn--lg')}
      <a class="btn btn--ghost btn--lg" href="#work">${esc(h.secondary)} <span aria-hidden="true">↓</span></a>
    </div>
  </div>
</section>`;

  /* ------------------------------------------------------------ ARGUMENT */
  const argLines = site.argument.map((line, i) => {
    let html = esc(line.text);
    if (line.clip) {
      html = html.replace('{clip}', `<span class="arg__clip" aria-hidden="true"><video muted loop playsinline preload="none" poster="${line.poster}" data-src="${line.clip}" data-arg-clip></video></span>`);
    }
    return `<p class="arg__line" data-arg-line="${i}">${html}</p>`;
  }).join('\n');
  const argument = `
<section class="arg" id="argument" data-arg aria-label="Why editing matters">
  <div class="arg__pin" data-arg-pin>
    <div class="arg__lines wrap">${argLines}</div>
    <div class="arg__progress" aria-hidden="true">${site.argument.map((_, i) => `<span data-arg-dot="${i}"></span>`).join('')}</div>
  </div>
</section>`;

  /* -------------------------------------------------------- CASE STUDIES */
  const caseLead = (c, n) => `
    <div class="wrap case__lead">
      <div>
        <p class="eyebrow">Case study ${String(n).padStart(2, '0')} · ${esc(c.type)}</p>
        ${draftFlag(c)}
        <h2 class="h2 h2--case" id="case-${c.id}-title">${t(c.title)}</h2>
      </div>
      <p class="lede">${t(c.oneLiner)}</p>
    </div>`;

  // faazil-style: stills + draggable playhead through marked moments
  const breakdownCase = (c, n) => {
    const start = c.startAt ?? 0;
    const m0 = c.breakdown[start];
    const yt = (s) => `${c.videoUrl}&t=${s}s`;
    const data = c.breakdown.map((m) => ({ time: m.time, fmt: fmtTime(m.time), still: m.still, alt: m.alt, title: m.title, why: m.why, href: yt(m.link ?? m.time) }));
    return `
<article class="case case--breakdown" id="case-${c.id}" aria-labelledby="case-${c.id}-title">
  ${caseLead(c, n)}
  ${dev && isTodo(c.permission) ? `<div class="wrap">${t(c.permission)}</div>` : ''}
  <div class="bd" data-breakdown data-length="${c.length}" data-start="${start}">
    <script type="application/json" data-bd-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
    <div class="bd__stage"><div class="wrap bd__grid">
      <div class="bd__frame"><img data-bd-shot src="${m0.still}" alt="${esc(m0.alt)}" width="800" height="450" decoding="async"></div>
      <div class="bd__note" aria-live="polite">
        <span class="bd__tc" data-bd-tc>${fmtTime(m0.time)}</span>
        <h3 class="h3" data-bd-title>${esc(m0.title)}</h3>
        <p data-bd-why>${esc(m0.why)}</p>
        <a class="link" data-bd-link href="${yt(m0.link ?? m0.time)}" target="_blank" rel="noopener">Watch this moment on YouTube ↗</a>
      </div>
    </div></div>
    <div class="bd__scrub"><div class="wrap">
      <div class="bd__rail" data-bd-rail role="group" aria-label="Moments in the edit. Drag, or use the buttons.">
        ${c.breakdown.map((m, i) => `<button type="button" style="left:${(m.time / c.length) * 100}%" aria-label="${fmtTime(m.time)}: ${esc(m.title)}" aria-pressed="${i === start}" data-bd-pin="${i}"></button>`).join('')}
      </div>
      <div class="bd__ends"><span>0:00</span><span>${fmtTime(c.length)}</span></div>
      <div class="bd__step"><button type="button" class="btn btn--ghost" data-bd-prev>Previous shot</button><button type="button" class="btn btn--ghost" data-bd-next>Next shot</button></div>
    </div></div>
  </div>
  <div class="wrap facts">
    ${c.facts.map((f) => `<div><span class="big">${esc(f.value)}</span><p>${esc(f.label)}</p></div>`).join('')}
    <div class="facts__wide">
      <h3 class="h3">${t(c.role)}</h3>
      <div>
        <p>${esc(c.roleDetail || '')}</p>
        <p class="small">For <a class="link" href="${c.clientUrl}" target="_blank" rel="noopener">${esc(c.client)}</a>. ${esc(c.factsNote || '')}</p>
        <p class="small"><a class="link" href="${c.videoUrl}" target="_blank" rel="noopener">Watch the full video on YouTube ↗</a></p>
      </div>
    </div>
  </div>
</article>`;
  };

  // Ad kit: offer × placement switcher, the kit, four builds, three loops
  const switcherCase = (c, n) => {
    const seg = (name, legend, items) => `
      <fieldset><legend>${legend}</legend><div class="pill">${items.map((it, i) => `<label><input type="radio" name="${name}" value="${it.id}" ${i === 0 ? 'checked' : ''} data-sw="${name}"><span>${esc(it.label)}</span></label>`).join('')}</div></fieldset>`;
    const k = c.kit;
    const groups = k.groups.map((g) => `<div class="kit__g"><span>${esc(g.label)}, ${g.clips.length}</span><div>${g.clips.map((s) => `<i class="k-${g.kind}" style="width:${(s / 170) * 100}%" title="${s}s"></i>`).join('')}</div></div>`).join('');
    const longest = Math.max(...k.builds.map((b) => b.parts.reduce((a, p) => a + p[1], 0)));
    const builds = k.builds.map((b) => {
      const tot = b.parts.reduce((a, p) => a + p[1], 0);
      return `<div class="kit__mr"><span>${esc(b.label)}, ${Math.round(tot)}s</span><div class="kit__m">${b.parts.map((p) => `<div class="k-${p[0]}" style="width:${(p[1] / longest) * 100}%"></div>`).join('')}</div></div>`;
    }).join('');
    const loops = (c.loopsCleared || dev) ? `
      ${c.loopsCleared ? '' : '<p class="todo">Loops hidden in production until the client work is cleared (loopsCleared in 02-modular-ads.js)</p>'}
      <div class="kit__loops" data-loops tabindex="0" role="group" aria-label="Motion graphics from the kit">
        ${c.loops.map((l) => `<figure><video src="${l.src}" poster="${l.poster}" muted playsinline preload="metadata"></video><figcaption>${esc(l.caption)}</figcaption></figure>`).join('')}
      </div>` : '';
    const first = c.endings[`${c.offers[0].id}-${c.placements[0].id}`];
    return `
<article class="case case--switcher" id="case-${c.id}" aria-labelledby="case-${c.id}-title">
  <div class="ads">
    ${caseLead(c, n)}
    <div class="wrap">
      <div class="ads__pick" data-switcher data-body="${c.body}" data-bridge="${c.bridge}">
        <script type="application/json" data-sw-data>${JSON.stringify(c.endings)}</script>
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
  </div>
  <div class="kit"><div class="wrap">
    <div class="kit__top">
      <div><h3 class="h3">${esc(k.heading)}</h3>${k.text.map((p) => `<p>${esc(p)}</p>`).join('')}${t(k.bodyCount, () => '')}</div>
      <div>${groups}</div>
    </div>
    <h3 class="h3 kit__mixh">Four ads, four different builds from the same kit</h3>
    ${builds}
    <div class="kit__key"><span><i class="k-body"></i>New edit</span><span><i class="k-br"></i>Bridge</span><span><i class="k-cta"></i>Call to action</span><span><i class="k-mech"></i>How it works</span><span><i class="k-proof"></i>Proof</span></div>
    ${loops}
    <p class="small">${esc(c.footnote)}</p>
  </div></div>
</article>`;
  };

  const genericCase = (c, n) => `
<article class="case" id="case-${c.id}">${caseLead(c, n)}<div class="wrap">${t(c.role, (r) => `<p>${esc(r)}</p>`)}${t(c.problem, (r) => `<p>${esc(r)}</p>`)}</div></article>`;

  const caseHtml = cases.map((c, i) =>
    c.layout === 'breakdown' ? breakdownCase(c, i + 1) : c.layout === 'switcher' ? switcherCase(c, i + 1) : genericCase(c, i + 1)).join('\n');

  const proof = `
<section class="section--proof" id="work" data-marker="PROOF" aria-label="Case studies">
  ${caseHtml}
</section>`;

  /* ------------------------------------------------------------ TRAILERS */
  const { trailers, beforeAfter, moreWork, filters } = library;
  const trailerTabs = trailers.map((tr, i) => `
    <button type="button" role="tab" class="tabs__tab" id="tab-${tr.id}" aria-controls="trailer-${tr.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${tr.id}">${esc(tr.name)}</button>`).join('');
  const trailerPanels = trailers.map((tr, i) => `
    <div class="twin" role="tabpanel" id="trailer-${tr.id}" aria-labelledby="tab-${tr.id}" data-twin data-focus="wide" ${i === 0 ? '' : 'hidden'}>
      <div class="twin__stage">
        <figure class="twin__cut twin__cut--wide" data-cut="wide">
          <div class="player" data-player>
            <video playsinline loop muted preload="none" poster="${tr.wide.poster}" data-src="${tr.wide.src}"></video>
            ${playerControls()}
          </div>
          <figcaption class="twin__cap"><span class="label">16:9</span> YouTube, website</figcaption>
          <button type="button" class="twin__swap" data-swap="wide" aria-label="Show the 16:9 cut">16:9</button>
        </figure>
        <figure class="twin__cut twin__cut--tall" data-cut="tall">
          <div class="player" data-player>
            <video playsinline loop muted preload="none" poster="${tr.tall.poster}" data-src="${tr.tall.src}"></video>
            ${playerControls()}
          </div>
          <figcaption class="twin__cap"><span class="label">9:16</span> Reels, Shorts, TikTok</figcaption>
          <button type="button" class="twin__swap" data-swap="tall" aria-label="Show the 9:16 cut of the same trailer"><span class="twin__swap-k">Same trailer</span> 9:16 cut <span aria-hidden="true">→</span></button>
        </figure>
      </div>
      <div class="twin__meta">
        <p class="twin__title"><strong>${esc(tr.name)}</strong> <span class="muted">${esc(tr.kind)} · ${esc(tr.duration)}</span></p>
        <p class="twin__note">${esc(tr.note)}</p>
        <div class="seg" role="group" aria-label="Choose a cut">
          <button type="button" class="seg__btn" aria-pressed="true" data-seg="wide">16:9 cut</button>
          <button type="button" class="seg__btn" aria-pressed="false" data-seg="tall">9:16 cut</button>
        </div>
      </div>
    </div>`).join('');
  const trailerSection = `
<section class="section section--trailers" id="trailers" aria-labelledby="trailers-title">
  <div class="wrap">
    <div class="section__intro section__intro--split">
      <div>
        <p class="eyebrow">Podcast trailers</p>
        <h2 class="h2" id="trailers-title">One episode. Two trailers.</h2>
      </div>
      <p class="lede">Every trailer is cut twice: 16:9 for YouTube and 9:16 for the feed. Same story, reframed shot by shot, not just cropped.</p>
    </div>
    <div class="tabs" role="tablist" aria-label="Trailers">${trailerTabs}</div>
    ${trailerPanels}
  </div>
</section>`;

  /* -------------------------------------------------------- BEFORE / AFTER */
  const baCards = beforeAfter.filter((b) => b.featured).map((b) => `
    <li class="ba__card">
      <div class="player player--tall" data-player data-autoplay>
        <video playsinline loop muted preload="none" poster="${b.poster}" data-src="${b.src}"></video>
        ${playerControls()}
      </div>
      <p class="ba__meta"><span class="label">${esc(b.kind)}</span> ${esc(b.title)} <span class="muted">${esc(b.duration)}</span></p>
    </li>`).join('');
  const baSection = `
<section class="section section--ba" id="before-after" aria-labelledby="ba-title">
  <div class="wrap section__intro section__intro--split">
    <div>
      <p class="eyebrow">Before / after</p>
      <h2 class="h2" id="ba-title">Same footage. Different video.</h2>
    </div>
    <p class="lede">Two posts from my own feed. The small grey frame is what came in, the big one is what went out, and the timeline underneath is the actual project.</p>
  </div>
  <div class="wrap"><ul class="ba">${baCards}</ul></div>
</section>`;

  /* ----------------------------------------------------------- MORE WORK */
  const card = (w) => `
    <li class="wcard wcard--${w.shape}" data-cat="${w.category}">
      <button type="button" class="wcard__btn" data-open="${w.full}" data-poster="${w.poster}" data-title="${esc(w.title)}" ${w.link ? `data-link="${w.link}"` : ''} aria-label="Play ${esc(w.title)}">
        <span class="wcard__media">
          <img src="${w.poster}" alt="" loading="lazy" decoding="async">
          <video muted loop playsinline preload="none" data-src="${w.preview}" aria-hidden="true"></video>
          <span class="wcard__play" aria-hidden="true">▶</span>
        </span>
        <span class="wcard__meta">
          <span class="label">${esc(filters.find((f) => f.id === w.category)?.label || '')}${w.badge ? ` · ${esc(w.badge)}` : ''}</span>
          <span class="wcard__title">${esc(w.title)}</span>
          <span class="wcard__dur muted">${esc(w.duration)}</span>
        </span>
      </button>
    </li>`;
  const filterBtns = filters.map((f, i) => `<button type="button" class="chip" aria-pressed="${i === 0}" data-filter="${f.id}">${esc(f.label)}</button>`).join('');
  const more = `
<section class="section section--more" id="more-work" aria-labelledby="more-title">
  <div class="wrap">
    <div class="section__intro section__intro--split">
      <div>
        <p class="eyebrow">More work</p>
        <h2 class="h2" id="more-title">Pick what you need.</h2>
      </div>
      <div class="chips" role="group" aria-label="Filter work">${filterBtns}</div>
    </div>
    <ul class="wgrid wgrid--wide" data-wgrid>${moreWork.filter((w) => w.shape === 'wide').map(card).join('')}</ul>
    <ul class="wgrid wgrid--tall" data-wgrid>${moreWork.filter((w) => w.shape === 'tall').map(card).join('')}</ul>
  </div>
</section>`;

  /* --------------------------------------------------------- HOW IT WORKS */
  const how = `
<section class="section section--calm" id="process" data-marker="PROCESS" aria-labelledby="how-title">
  <div class="wrap">
    <div class="section__intro"><p class="eyebrow">How it works</p><h2 class="h2" id="how-title">Four steps. No surprises.</h2></div>
    <ol class="steps">
      ${site.steps.map((s, i) => `<li class="step fade"><span class="step__n">0${i + 1}</span><h3 class="step__title">${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}
    </ol>
  </div>
</section>`;

  /* ----------------------------------------------------------- WHAT YOU GET */
  const o = site.offer;
  const offer = `
<section class="section section--calm" id="offer" aria-labelledby="offer-title">
  <div class="wrap offer">
    <div><p class="eyebrow">What you get</p><h2 class="h2" id="offer-title">${esc(o.heading)}</h2></div>
    <div>
      <ul class="ticks">${o.includes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="offer__also">${esc(o.alsoAvailable)}</p>
      <div class="offer__price"><h3 class="label">What it costs</h3><p>${esc(o.price)}</p></div>
      ${bookBtn('Book a call')}
    </div>
  </div>
</section>`;

  /* --------------------------------------------------------------- DOUBTS */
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

  /* ------------------------------------------------------------------ WHO */
  const w = site.who;
  const who = `
<section class="section section--calm" id="who" aria-labelledby="who-title">
  <div class="wrap who">
    <figure class="who__photo"><img src="${w.photo}" alt="${esc(w.alt)}" loading="lazy" decoding="async"></figure>
    <div>
      <p class="eyebrow">Who you work with</p>
      <h2 class="h2" id="who-title">${esc(site.name)}</h2>
      ${w.lines.map((l) => `<p class="who__line">${esc(l)}</p>`).join('')}
      <p><a class="link" href="/about">More about me, the music and the rest →</a></p>
    </div>
  </div>
</section>`;

  /* --------------------------------------------------------- TESTIMONIALS */
  const quotes = testimonials.length ? `
<section class="section section--calm" id="quotes" aria-label="What clients say">
  <div class="wrap quotes">
    ${testimonials.map((q) => `<blockquote class="quote"><p>“${esc(q.quote)}”</p><footer>${esc(q.name)}${q.role ? `, <span class="muted">${esc(q.role)}</span>` : ''}</footer></blockquote>`).join('')}
  </div>
</section>` : '';

  /* ----------------------------------------------------------------- BOOK */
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
      ${t(site.bookingUrl, (u) => `<p><a class="btn btn--book btn--lg" href="${esc(u)}" target="_blank" rel="noopener">Pick a time ↗</a></p><p class="muted">Or tell me about the project and I’ll send times.</p>`)}
      <p class="book__direct muted">Prefer to write? <a class="link" href="mailto:${site.email}">${esc(site.email)}</a> · <a class="link" href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></p>
    </div>
    <form class="form" data-book-form data-email="${site.email}" data-wa="${site.whatsapp}" novalidate>
      <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" required></div>
      <div class="field"><label for="f-link">Channel or website link</label><input id="f-link" name="link" type="url" inputmode="url" placeholder="https://" required></div>
      <fieldset class="field">
        <legend>What you need</legend>
        <div class="checks">${b.needs.map((n) => `<label class="check"><input type="checkbox" name="need" value="${esc(n)}"><span>${esc(n)}</span></label>`).join('')}</div>
      </fieldset>
      <div class="field-row">
        <div class="field"><label for="f-vol">Videos per month</label><select id="f-vol" name="volume"><option value="">Choose</option>${opts(b.volumes)}</select></div>
        <div class="field"><label for="f-budget">Monthly budget</label><select id="f-budget" name="budget"><option value="">Choose</option>${opts(b.budgets)}</select></div>
      </div>
      <div class="field"><label for="f-goal">What would make this a success?</label><textarea id="f-goal" name="goal" rows="3"></textarea></div>
      <button type="submit" class="btn btn--book btn--lg btn--block">Send and book a call</button>
      <p class="form__note muted" data-form-note>Opens your email app with this filled in. Nothing is stored on this site.</p>
    </form>
  </div>
</section>`;

  const footer = `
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

  const nav = `
<header class="nav" data-nav>
  <div class="nav__inner">
    <a class="nav__logo" href="#top">${esc(site.name.toUpperCase())}</a>
    <div class="playhead" data-playhead aria-hidden="true">
      <div class="playhead__track"><div class="playhead__fill" data-ph-fill></div><div class="playhead__head" data-ph-head></div><div class="playhead__marks" data-ph-marks></div></div>
      <p class="playhead__label"><span data-ph-label>HOOK</span> <span class="playhead__tc" data-ph-tc>00:00:00:00</span></p>
    </div>
    <nav class="nav__links" aria-label="Main">
      <a href="#work">Work</a><a href="#process">Process</a><a href="/about">About</a>
    </nav>
    ${bookBtn('Book a call', 'btn--nav')}
  </div>
</header>`;

  const lightbox = `
<dialog class="lightbox" data-lightbox aria-label="Video player">
  <div class="lightbox__inner">
    <video controls playsinline data-lb-video></video>
    <div class="lightbox__bar"><p class="lightbox__title" data-lb-title></p><a class="link" data-lb-link target="_blank" rel="noopener" hidden>See the channel ↗</a><button type="button" class="icon-btn" data-lb-close aria-label="Close">✕</button></div>
  </div>
</dialog>`;

  const devBanner = dev ? '<div class="dev-banner">DEV PREVIEW · TODO boxes and drafts are hidden in production</div>' : '';

  return [devBanner, nav, '<main id="main">', hero, argument, proof, trailerSection, baSection, more, how, offer, doubts, who, quotes, book, '</main>', footer, lightbox].join('\n');
}

function playerControls() {
  return `<div class="player__ui">
      <button type="button" class="player__btn" data-pl-play aria-label="Play">Play</button>
      <span class="player__tc" data-pl-tc>0:00</span>
      <button type="button" class="player__btn player__sound" data-pl-sound aria-pressed="false">Sound off</button>
      <button type="button" class="player__btn" data-pl-expand aria-label="Open full screen">⤢</button>
    </div>`;
}
