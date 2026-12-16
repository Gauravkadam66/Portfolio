// CASE STUDY 1. One file per case study; `order` sets the position.
// status: 'live' shows it everywhere; 'draft' shows it on the dev server only.
// Fields that start with "TODO" are hidden in production.
// Source of truth for text and timestamps: case-studies/index.html (the prototype).

export default {
  id: 'faazil',
  status: 'live',
  order: 1,
  layout: 'breakdown',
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
  facts: [
    { value: '247K+', label: 'views on YouTube' },
    { value: '118K', label: 'subscribers on the channel' },
    { value: '2.5x', label: 'the channel’s typical video' },
  ],
  factsNote: 'Public YouTube figures, 16 December 2026. “Typical” is the median of the 44 long videos on the channel.',
  // Eight moments. time = where the marker sits; link = second the YouTube link opens at.
  // Stills are 800 px grabs; replace with 1920x1080 exports of the same moments before launch
  // (same file names in public/assets/cases/).
  startAt: 1,
  breakdown: [
    { time: 2, link: 1, still: '/assets/cases/cash.jpg', alt: 'Rupee notes cutting through the figure 50,00,000', title: 'Money before the man', why: 'Salary figures fill the screen before the host appears. You know the stakes in the first second.' },
    { time: 33, link: 29, still: '/assets/cases/trap.jpg', alt: 'Title card reading The Money Trap', title: 'The film gets its own name', why: 'A title card turns a talking-head video into something that feels produced, before the first argument starts.' },
    { time: 193, link: 190, still: '/assets/cases/dots.jpg', alt: 'A grid of identical dots labelled 15 Lakhs', title: 'Replaceable, drawn as dots', why: 'The script says India trains 15 lakh engineers a year. A wall of identical dots makes you feel it.' },
    { time: 204, link: 202, still: '/assets/cases/month.jpg', alt: 'Portrait with the eyes covered above the words one month', title: 'Forgotten in one month', why: 'Covering the eyes takes away his identity, which is exactly what the line is about.' },
    { time: 274, link: 270, still: '/assets/cases/room.jpg', alt: 'A woman at a desk with four men in suits behind her', title: 'One person, a room of executives', why: 'The second character advises the people in charge. The layout shows her rank without a caption.' },
    { time: 328, link: 324, still: '/assets/cases/fan.jpg', alt: 'Profile of a woman against a fan of banknotes', title: 'Is it worth it?', why: 'The colour drops out and the pace slows. The money sits behind her like a halo, or a trap.' },
    { time: 424, link: 422, still: '/assets/cases/crore.jpg', alt: 'The words 10,000 crore behind the presenter', title: 'The number goes behind him', why: 'Placing type behind the speaker keeps his face in view while the scale sinks in.' },
    { time: 456, link: 453, still: '/assets/cases/rishi.jpg', alt: 'Paper collage of a man at a desk holding a phone', title: 'A CEO built from paper', why: 'The third character gets the most playful design, right when an eleven-minute video needs new energy.' },
  ],
  testimonial: null,
};
