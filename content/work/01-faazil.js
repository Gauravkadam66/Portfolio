// CASE STUDY 1. One file per case study; `order` sets the position.
// status: 'live' shows it everywhere; 'draft' shows it on the dev server only.
// Fields that start with "TODO" are hidden in production.
// Source of truth for text and timestamps: case-studies/index.html (the prototype).

export default {
  id: 'faazil',
  status: 'live',
  order: 1,
  layout: 'breakdown',
  theme: 'paper', // page colours: see .theme--paper in src/styles/sales.css
  // Home-page card. `clip` = a short looping video of the intro (when there is one);
  // until then the stills in `slides` play as a slideshow.
  card: { clip: '/assets/cases/faazil_intro.mp4', poster: '/assets/cases/faazil_intro.jpg', slides: ['/assets/cases/cash.jpg', '/assets/cases/trap.jpg', '/assets/cases/dots.jpg'], stat: '247K+ views · 2.1x the channel’s typical video' },
  type: 'YouTube',
  client: 'faazil',
  clientUrl: 'https://www.youtube.com/@careerwithfaazil',
  permission: 'TODO: faazil’s OK to be featured (shown on the dev server as a reminder only)',
  title: 'Three salaries, one idea, eleven minutes.',
  oneLiner: 'A career creator wanted to explain why some people earn 100 times more than others. I turned one long talk into three people you can follow.',
  role: 'I did the whole edit, from raw files to final export.',
  roleDetail: 'Rough cut, motion graphics, music, colour and the full visual design. Black and white paper collage holds the film together, red is saved for money, and each of the three characters gets an introduction of their own.',
  youtubeId: 'pdHAse5FpPg',
  videoUrl: 'https://www.youtube.com/watch?v=pdHAse5FpPg',
  videoTitle: '₹5L vs ₹50L vs ₹5CR Jobs in India',
  length: 655, // 10:55
  // count/suffix/decimals drive the count-up animation; value is what shows without JS.
  facts: [
    { value: '247K+', count: 247, suffix: 'K+', label: 'views on YouTube' },
    { value: '73K', count: 73, suffix: 'K', label: 'subscribers when it went live' },
    { value: '2.1x', count: 2.1, decimals: 1, suffix: 'x', label: 'the channel’s typical video before it' },
  ],
  factsNote: 'Views: public YouTube figure, 16 December 2026. Subscribers: the channel’s count when the video was published (about 73K; it has 118K now). “Typical” is the median (118,885 views) of the 24 long videos the channel published before this one.',
  // Each moment's `clip` is a few seconds cut from the published video (1080p, no sound),
  // shown as a loop; `still` is its poster.
  // Eight moments. time = where the marker sits; link = second the YouTube link opens at.
  // Stills are 800 px grabs; replace with 1920x1080 exports of the same moments before launch
  // (same file names in public/assets/cases/).
  startAt: 1,
  breakdown: [
    { time: 2, link: 1, still: '/assets/cases/cash.jpg', clip: '/assets/cases/m_cash.mp4', alt: 'Rupee notes cutting through the figure 50,00,000', title: 'Money before the man', why: 'Salary figures fill the screen before the host appears. You know the stakes in the first second.' },
    { time: 33, link: 29, still: '/assets/cases/trap.jpg', clip: '/assets/cases/m_trap.mp4', alt: 'Title card reading The Money Trap', title: 'The film gets its own name', why: 'A title card turns a talking-head video into something that feels produced, before the first argument starts.' },
    { time: 193, link: 190, still: '/assets/cases/dots.jpg', clip: '/assets/cases/m_dots.mp4', alt: 'A grid of identical dots labelled 15 Lakhs', title: 'Replaceable, drawn as dots', why: 'The script says India trains 15 lakh engineers a year. A wall of identical dots makes you feel it.' },
    { time: 204, link: 202, still: '/assets/cases/month.jpg', clip: '/assets/cases/m_month.mp4', alt: 'Portrait with the eyes covered above the words one month', title: 'Forgotten in one month', why: 'Covering the eyes takes away his identity, which is exactly what the line is about.' },
    { time: 274, link: 270, still: '/assets/cases/room.jpg', clip: '/assets/cases/m_room.mp4', alt: 'A woman at a desk with four men in suits behind her', title: 'One person, a room of executives', why: 'The second character advises the people in charge. The layout shows her rank without a caption.' },
    { time: 328, link: 324, still: '/assets/cases/fan.jpg', clip: '/assets/cases/m_fan.mp4', alt: 'Profile of a woman against a fan of banknotes', title: 'Is it worth it?', why: 'The colour drops out and the pace slows. The money sits behind her like a halo, or a trap.' },
    { time: 424, link: 422, still: '/assets/cases/crore.jpg', clip: '/assets/cases/m_crore.mp4', alt: 'The words 10,000 crore behind the presenter', title: 'The number goes behind him', why: 'Placing type behind the speaker keeps his face in view while the scale sinks in.' },
    { time: 456, link: 453, still: '/assets/cases/rishi.jpg', clip: '/assets/cases/m_rishi.mp4', alt: 'Paper collage of a man at a desk holding a phone', title: 'A CEO built from paper', why: 'The third character gets the most playful design, right when an eleven-minute video needs new energy.' },
  ],
  testimonial: null,
};
