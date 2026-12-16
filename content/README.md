# Content: edit these files, not the page code

The sales page (`index.html`) is rendered from these files by `src/render.js`.

| File | What it holds |
|---|---|
| `site.js` | Headline, proof line, argument lines, steps, offer, "who", booking copy, email, booking link |
| `faq.js` | The Doubts section |
| `testimonials.js` | Client quotes. Section stays hidden while empty |
| `library.js` | Podcast trailers (16:9 + 9:16 pairs), before/after posts, the "More work" grid |
| `work/*.js` | One file per case study. `status: 'live'` publishes it, `'draft'` keeps it on the dev server only |

Rules
- Any value starting with `TODO` shows as a yellow box on `npm run dev` and is left out of `npm run build`.
- A third case study: fill `work/03-upcoming.js`, then set `status: 'live'`. No code changes.
- Ad case study: the client is never named anywhere (text, file names, alt text, comments, commits).
- To show the three ad-kit loops publicly: get the OK, set `loopsCleared: true` in
  `work/02-modular-ads.js`, and remove the `public/assets/cases/...` lines from `.gitignore`.
- New videos: drop into `public/assets/videos/`, run `npm run videos`, then add an entry to `library.js`.
  Names starting with `trailer_`, `ba_`, `ad_` or `vlog_` get one light 720p file (no separate preview).
- Testing motion on a PC with "reduce motion" switched on: add `?motion` to the URL.
