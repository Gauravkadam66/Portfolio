/**
 * ABOUT PAGE — the personal side that moved off the sales page:
 * bio, three-photo gallery, osu! easter egg, music player, contact links.
 */
import { TimelineController } from './timeline-controller.js';
import { openWhenReady } from '../src/cut.js';
import { MusicSection } from './music-section.js';
import { PhotoFocus } from './photo-focus.js';
import { track } from '../src/track.js';
import { AboutSection } from './about.js';

document.addEventListener('DOMContentLoaded', () => {
  new TimelineController();
  new MusicSection();
  document.querySelectorAll('[data-photo-focus]').forEach((el) => new PhotoFocus(el));
  new AboutSection();
});

// Page transition: open once the fonts are in.
openWhenReady([], { maxWait: 1500 });

track('visit');
document.addEventListener('click', (e) => { const a = e.target.closest('a[href*="calendly"], a[href$="#book"]'); if (a) track(a.href.includes('calendly') ? 'click_calendly_direct' : 'click_book'); });
