// CASE STUDY 2: modular ad endings for a sales software company.
// The client is never named: not in text, file names, alt text, comments or commits.
// No revenue figures. Source of truth: case-studies/index.html (the prototype).

export default {
  id: 'modular-ads',
  status: 'live',
  order: 2,
  layout: 'switcher',
  theme: 'kit', // page colours: see .theme--kit in src/styles/sales.css
  card: { stat: '18 clips · 32 ads became 128', bars: [['body', 42.5], ['br', 5.7], ['cta', 24.7], ['mech', 28.1], ['proof', 14.2], ['cta', 6.7]] },
  type: 'Ads',
  title: 'Edit once. Run it four ways.',
  oneLiner: 'A sales software company needed the same ad to push two different offers, in two different places. So I built the endings as separate, reusable clips.',

  // The switcher: one ad body + bridge stay the same; the ending changes.
  body: 42.5,
  bridge: 5.7,
  offers: [{ id: 'trial', label: 'Free trial' }, { id: 'workshop', label: 'Workshop' }],
  placements: [{ id: 'organic', label: 'Organic post' }, { id: 'paid', label: 'Paid ad' }],
  endings: {
    'trial-organic': { seconds: 3.6, why: 'Asks viewers to comment a keyword, then sends them free trial access.' },
    'trial-paid': { seconds: 24.7, why: 'Paid viewers are colder, so this ending explains the offer, shows proof, then points to the link.' },
    'workshop-organic': { seconds: 4.4, why: 'Same keyword comment, but it sends a free workshop ticket instead.' },
    'workshop-paid': { seconds: 23.6, why: 'Opens with what is costing them deals, shows proof, then sends them to the workshop link.' },
  },

  kit: {
    heading: '18 support clips turned 32 short ads into 128.',
    text: [
      'The ads themselves were short, 10 to 15 seconds. The support clips (a bridge, how it works, proof and an ending) sit after any of them and turn it into a full 1 to 1.5 minute ad that still feels like one take.',
      'Swap the ending and the same ad sells a different offer in a different place, so every ad became four. 32 ads, four versions each: 128 finished ads.',
      'I edited all 18 support clips and four of the full ads. Other editors cut the rest of the short ads.',
    ],
    // Clip lengths in seconds, measured from the final folder.
    groups: [
      { label: 'Short endings', kind: 'cta', clips: [3.6, 24.7, 4.4, 23.6] },
      { label: 'Long endings', kind: 'cta', clips: [6.7, 13.1, 6.7, 12.2] },
      { label: 'How it works', kind: 'mech', clips: [84.3, 33.4, 28.1, 16.6] },
      { label: 'Proof', kind: 'proof', clips: [34.5, 21.8, 14.2] },
      { label: 'Bridges', kind: 'br', clips: [5.7, 3.4, 5.0] },
    ],
    // Four real ads, built from the kit. kinds: body (new edit), br, cta, mech, proof.
    builds: [
      { label: 'True or false', parts: [['body', 42.5], ['br', 5.7], ['cta', 3.6]] },
      { label: 'Tier list', parts: [['body', 70.6], ['br', 5.7], ['cta', 3.6]] },
      { label: 'The switch', parts: [['body', 13.3], ['cta', 3.6], ['mech', 28.1], ['proof', 14.2], ['cta', 6.7]] },
      { label: 'One login', parts: [['body', 38], ['br', 5.7], ['cta', 3.6], ['mech', 33.4], ['proof', 14.2], ['cta', 6.7]] },
    ],
  },

  // Three motion loops from the kit. They come from client work, so they stay hidden in
  // production until whoever hired Gaurav says OK (or neutral versions replace them).
  // When cleared, set loopsCleared: true.
  loopsCleared: true,
  loops: [
    { src: '/assets/cases/notes.mp4', poster: '/assets/cases/notes.jpg', caption: 'The buyer’s problems, as a note' },
    { src: '/assets/cases/metrics.mp4', poster: '/assets/cases/metrics.jpg', caption: 'A dashboard that builds itself' },
    { src: '/assets/cases/balance.mp4', poster: '/assets/cases/balance.jpg', caption: 'A claim you can watch climb' },
  ],
  // The four finished ads (one of each ad's four versions). Same order as `builds`.
  // They show the presenter and the product on screen; the client approved showing them (Dec 2026).
  adsCleared: true,
  adsHeading: 'Four finished ads, start to end.',
  adsNote: 'Each of these ran in four versions: two offers, two placements. You’re seeing one version of each.',
  ads: [
    { label: 'True or false', note: 'Version 1 of 4', src: '/assets/videos/ad_full_04.mp4', poster: '/assets/videos/posters/ad_full_04.jpg' },
    { label: 'Tier list', note: 'Version 1 of 4', src: '/assets/videos/ad_full_03.mp4', poster: '/assets/videos/posters/ad_full_03.jpg' },
    { label: 'The switch', note: 'Version 1 of 4', src: '/assets/videos/ad_full_01.mp4', poster: '/assets/videos/posters/ad_full_01.jpg' },
    { label: 'One login', note: 'Version 1 of 4', src: '/assets/videos/ad_full_02.mp4', poster: '/assets/videos/posters/ad_full_02.jpg' },
  ],
  footnote: 'Numbers inside the graphics are ad content, not campaign results. Client name withheld.',
  testimonial: null,
};
