/**
 * ABOUT PAGE — the personal side that moved off the sales page:
 * bio, three-photo gallery, osu! easter egg, music player, contact links.
 */
import { TimelineController } from './timeline-controller.js';
import { MusicSection } from './music-section.js';
import { PhotoFocus } from './photo-focus.js';
import { AboutSection } from './about.js';

document.addEventListener('DOMContentLoaded', () => {
  new TimelineController();
  new MusicSection();
  document.querySelectorAll('[data-photo-focus]').forEach((el) => new PhotoFocus(el));
  new AboutSection();
});
