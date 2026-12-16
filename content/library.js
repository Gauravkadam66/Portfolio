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

// shape: 'wide' (16:9) or 'tall' (9:16). link: optional public page for the video.
// single: true = the clip has one light file (trailer_/ba_/ad_/vlog_), no separate preview.
const item = (name, title, duration, extra = {}) => ({
  name, title, duration,
  shape: 'wide',
  preview: extra.single ? v(name) : preview(name),
  full: v(name),
  poster: poster(name),
  ...extra,
});

// THE WORK GRID (top of the page, right after the argument). The podcast trailers
// (above) sit after the VSL group. Every video plays muted;
// pressing "Sound on" restarts that one with sound, mutes the rest and brings it forward.
export const workGroups = [
  {
    id: 'youtube',
    label: 'Long-form YouTube',
    line: 'Making complex ideas easy to follow without making them feel boring.',
    feature: item('flagship_01', 'Rareliquid: how to break into investment banking', '1:05', { single: true, link: 'https://www.youtube.com/@rareliquid/videos' }),
    items: [
      item('explainer_01', 'Explainer', '0:29'),
      item('explainer_02', 'Explainer', '0:27'),
      item('explainer_03', 'Explainer', '0:32'),
      item('explainer_04', 'Explainer', '0:27'),
    ],
  },
  {
    id: 'vsl',
    label: 'VSL',
    line: 'When the message matters, every second has a job.',
    items: [
      item('vsl_01', 'VSL', '1:10'),
      item('vsl_02', 'VSL', '1:25'),
      item('vsl_03', 'VSL', '0:55'),
      item('vsl_04', 'VSL', '1:18'),
    ],
  },
];

// THE VLOG: one big player of its own. Pressing play starts it from the beginning with
// sound, and the rest of the page dims and blurs until it's paused.
export const vlog = {
  label: 'Vlogs',
  heading: 'Worth watching from the first second.',
  line: 'A day, cut down to the moments that carry it.',
  video: item('vlog_01', 'Vlog edit', '1:07', { single: true }),
};

// THE HORIZONTAL STRIP: vertical videos that slide sideways as you scroll.
export const shortForm = {
  label: 'Short-form',
  heading: 'Less time to say it. More intention behind every frame.',
  items: [
    item('reel_01', 'Short', '1:42', { shape: 'tall' }),
    item('ad_tradezella', 'SaaS ad: Black Friday', '0:25', { shape: 'tall', single: true, badge: 'Ad' }),
    item('reel_02', 'Short', '0:53', { shape: 'tall' }),
    item('ba_01', 'Before / after: talking head to VSL', '0:31', { shape: 'tall', single: true, badge: 'Before / after' }),
    item('reel_03', 'Short', '1:39', { shape: 'tall' }),
    item('ba_03', 'Before / after: podcast intro', '1:21', { shape: 'tall', single: true, badge: 'Before / after' }),
  ],
};
