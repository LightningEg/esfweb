// One weaver's page: their name fills the cloth, and it is made to be shared.
import { startCloth } from './cloth.js';
import { name as nameOf } from './woven.js';
import { ME } from './people.js';
const $ = (s) => document.querySelector(s), one = $('.one'), { slug, name, cut } = one.dataset, crafts = one.dataset.crafts.split(' '), colour = one.dataset.colour, mine = ME.get() === slug, share = $('#share');
if (mine) document.body.classList.add('mine');
try {
  await Promise.race([document.fonts.load('700 60px Handjet'), new Promise((r) => setTimeout(r, 1500))]);
  const cloth = startCloth({ canvas: $('#cloth'), calm: matchMedia('(prefers-reduced-motion: reduce)').matches }); cloth.weave($('.names'), (w, h) => nameOf({ name, cut, colour, crafts }, w, h), { order: (x, y) => Math.hypot(x, y) * 0.013 }); cloth.start(); window.esf = cloth; one.classList.add('live');
} catch (e) { console.warn('The cloth could not be drawn, showing the picture.', e); $('.cloth').hidden = true; }
// Phones can hand the picture straight to LinkedIn, WhatsApp or anywhere else.
try {
  const file = new File([await (await fetch('story.png')).blob()], slug + '.png', { type: 'image/png' }), data = { files: [file], text: 'Here is my piece of the Egyptian Social Fabric. ' + location.href };
  if (navigator.canShare && navigator.canShare(data)) { share.hidden = false; share.textContent = mine ? 'Share my piece' : 'Share this piece'; $('#keep').hidden = true; $('#post').classList.add('quiet'); share.onclick = () => navigator.share(data).catch(() => {}); }
} catch { /* the buttons beside it still work */ }
