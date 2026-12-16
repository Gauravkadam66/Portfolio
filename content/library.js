// VIDEO LIBRARY: podcast trailers, before/after posts and the "More work" grid.
// Videos live in public/assets/videos/ (run `npm run videos` after adding one).
// Posters are made automatically as public/assets/videos/posters/<name>.jpg.

const v = (name) => `/assets/videos/${name}.mp4`;
const preview = (name) => `/assets/videos/previews/${name}.mp4`;
const poster = (name) => `/assets/videos/posters/${name}.jpg`;

// Each trailer is one edit cut twice: 16:9 for YouTube and 9:16 for Reels / Shorts / TikTok.
export const trailers = [
  {
    id: 'cluti',
    name: 'Cluti',
    kind: 'Podcast trailer',
    duration: '2:25',
    note: 'Opens on the money, then cuts between the hosts with kinetic captions and a blueprint breakdown of the numbers.',
    wide: { src: v('trailer_cluti_wide'), poster: poster('trailer_cluti_wide') },
    tall: { src: v('trailer_cluti_tall'), poster: poster('trailer_cluti_tall') },
  },
  {
    id: 'austin',
    name: 'Austin Alhajj',
    kind: 'Podcast trailer',
    duration: '2:05',
    note: 'A guest intro card, captions that land on the key word, and cutaways that turn “automated systems” into a picture.',
    wide: { src: v('trailer_austin_wide'), poster: poster('trailer_austin_wide') },
    tall: { src: v('trailer_austin_tall'), poster: poster('trailer_austin_tall') },
  },
];

// Posts from Gaurav's own feed: raw clip at the top, the edit below it.
// The handoff keeps before/after to one or two clips: only `featured: true` ones show.
export const beforeAfter = [
  { name: 'ba_01', kind: 'VSL', title: 'Talking head to VSL', duration: '0:31', featured: true },
  { name: 'ba_03', kind: 'Podcast', title: 'Podcast intro', duration: '1:21', featured: true },
  { name: 'ba_02', kind: 'VSL', title: 'Coach VSL, part one', duration: '0:30' },
  { name: 'ba_04', kind: 'VSL', title: 'Coach VSL, part two', duration: '0:22' },
  { name: 'ba_05', kind: 'VSL', title: 'Motion-graphics VSL', duration: '0:21' },
].map((x) => ({ ...x, src: v(x.name), poster: poster(x.name) }));

export const filters = [
  { id: 'all', label: 'All' },
  { id: 'vsl', label: 'VSL' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'podcast', label: 'Podcasts' },
  { id: 'shorts', label: 'Shorts' },
];

// shape: 'wide' (16:9) or 'tall' (9:16). link: optional public page for the video.
const item = (name, category, title, duration, extra = {}) => ({
  name, category, title, duration,
  shape: category === 'shorts' ? 'tall' : 'wide',
  preview: extra.single ? v(name) : preview(name),
  full: v(name),
  poster: poster(name),
  ...extra,
});

export const moreWork = [
  item('flagship_01', 'youtube', 'Rareliquid: how to break into investment banking', '1:05', { link: 'https://www.youtube.com/@rareliquid/videos' }),
  item('vsl_01', 'vsl', 'VSL 01', '1:10'),
  item('vsl_02', 'vsl', 'VSL 02', '1:25'),
  item('vsl_03', 'vsl', 'VSL 03', '0:55'),
  item('vsl_04', 'vsl', 'VSL 04', '1:18'),
  item('explainer_01', 'youtube', 'Explainer 01', '0:29'),
  item('explainer_02', 'youtube', 'Explainer 02', '0:27'),
  item('explainer_03', 'youtube', 'Explainer 03', '0:32'),
  item('explainer_04', 'youtube', 'Explainer 04', '0:27'),
  item('vlog_01', 'youtube', 'Vlog edit', '1:07', { single: true }),
  item('podcast_01', 'podcast', 'Podcast edit 01', '1:03'),
  item('podcast_02', 'podcast', 'Podcast edit 02', '1:23'),
  item('ad_tradezella', 'shorts', 'SaaS ad: Black Friday', '0:25', { single: true, badge: 'Ad' }),
  item('reel_01', 'shorts', 'Short 01', '1:42'),
  item('reel_02', 'shorts', 'Short 02', '0:53'),
  item('reel_03', 'shorts', 'Short 03', '1:39'),
];
