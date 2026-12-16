// CASE STUDY 3: a YouTube video for a 2.5M-subscriber creator, not uploaded yet.
// PARKED: status 'hidden' keeps it off the site everywhere (home and dev server), so the
// home page shows two case studies side by side.
// To bring it back: fill in the fields below (copy the shape of 01-faazil.js for a
// breakdown page), then set status to 'draft' to preview it on the dev server, and to
// 'live' once the video is out and the creator agrees. The home grid adapts by itself.
// Don't tease the name or show frames before then.
// Log views at 24 hours, 7 days and 30 days after upload, with screenshots.

export default {
  id: 'upcoming',
  status: 'hidden',
  order: 3,
  type: 'youtube',
  client: 'TODO: creator name (only after they agree)',
  title: 'TODO: title',
  oneLiner: 'TODO: one-liner',
  role: 'TODO: role',
  problem: 'TODO',
  idea: 'TODO',
  result: { value: 'TODO: views at 24h / 7d / 30d', label: 'views' },
  testimonial: null,
};
