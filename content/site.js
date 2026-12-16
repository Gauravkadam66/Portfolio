// SITE CONTENT: headline, offer, steps, booking.
// Any value that starts with "TODO" is shown as a yellow TODO box on the dev server
// and left out of the production build, so nothing unconfirmed ever goes live.

export default {
  name: 'Gaurav Kadam',
  shortName: 'Gaurav',
  role: 'Video editor and motion designer',
  location: 'Nagpur, India',
  email: 'gauravkadamofficial37@gmail.com',
  whatsapp: '919890749952', // country code + number, digits only
  // Cal.com or Calendly link. When set, the booking section shows "Pick a time" above the form.
  bookingUrl: 'TODO: add the Cal.com or Calendly link',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/gaurav-kadam-82a393322/' },
    { label: 'Instagram', href: 'https://www.instagram.com/gauravv.co/' },
    { label: 'X', href: 'https://x.com/Gaurav_rewired' },
  ],

  hero: {
    eyebrow: 'Video editor and motion designer',
    h1: 'You film it. I make it worth watching.',
    sub: 'Monthly YouTube, shorts and VSL editing for coaches, traders and founders.',
    // Shown only while the case study it comes from is live (work/01-faazil.js).
    proof: { text: '247K+ views on one edit, for a channel with 118K subscribers.', asOf: 'as of December 2026', from: 'faazil' },
    video: '/assets/videos/hero_bg.mp4',
    poster: '/assets/videos/posters/hero_bg.jpg',
    primary: 'Book a call',
    secondary: 'See the work',
  },

  // Four lines, one thought each. `clip` puts a small video inside that sentence,
  // in place of the {clip} marker.
  argument: [
    { text: 'Your idea is good.' },
    { text: 'Your footage is fine.' },
    { text: 'People still leave in {clip} ten seconds.', clip: '/assets/clips/argument_clip.mp4', poster: '/assets/clips/argument_clip.jpg' },
    { text: 'That part is my job.' },
  ],

  steps: [
    { title: 'We talk.', text: 'You show me your channel and what you want it to do.' },
    { title: 'One video first.', text: 'You see how I work before committing to more.' },
    { title: 'Monthly rhythm.', text: 'You send footage, I send finished videos.' },
    { title: 'Two rounds of revisions.', text: 'You comment on the cut, I fix it.' },
  ],

  offer: {
    heading: 'Monthly editing, one person, start to finish.',
    includes: [
      'Long-form YouTube edits',
      'Short-form cuts for Reels, Shorts and TikTok',
      'Motion graphics built for your brand',
      'Sound design and captions',
      'One person from first call to final export',
    ],
    alsoAvailable: 'VSLs and podcast trailers are also available as single projects.',
    price: 'It depends on volume and how much motion design you need. You get a fixed quote after the call.',
  },

  who: {
    photo: '/assets/photos/about-main.jpg',
    alt: 'Gaurav at his desk at night, headphones on, a motion-design timeline open on the monitor',
    lines: [
      'I’m Gaurav, a video editor and motion designer based in Nagpur, India.',
      'I edit long-form YouTube, VSLs, podcast trailers and short-form, and I design the motion graphics myself.',
      'You deal with me directly, from the first call to the final export.',
    ],
  },

  book: {
    heading: 'Bring one video.',
    text: 'I’ll tell you what I’d change, whether or not we work together.',
    onCall: [
      'You show me your channel and one video you care about.',
      'I tell you what I’d change in it and why.',
      'If it’s a fit, you get a fixed quote after the call. If not, you keep the notes.',
    ],
    needs: ['YouTube', 'Shorts', 'VSL', 'Podcast', 'Ads'],
    volumes: ['1–2', '3–5', '6–10', '10+', 'Not sure yet'],
    // A budget question filters calls without putting a price on the page.
    budgets: ['Under $500', '$500 – $1,500', '$1,500 – $3,000', '$3,000+', 'Not sure yet'],
  },
};
