// One weaver's page: their name fills the wall, and it is made to be shared.
import { startWall } from './wall.js';
import { ME } from './people.js';
const $ = (s) => document.querySelector(s), one = $('.one'), { slug, name, cut } = one.dataset, crafts = one.dataset.crafts.split(' '), colour = one.dataset.colour, mine = ME.get() === slug, share = $('#share');
if (mine) document.body.classList.add('mine');
try {
  await Promise.race([document.fonts.load('700 60px Handjet'), new Promise((r) => setTimeout(r, 1500))]);
  window.esf = await startWall({ canvas: $('#wall'), host: $('#first'), pieces: [{ name, by: name, cut, slug, colour, crafts, says: [] }], all: true, solo: true, floor: $('.panel').offsetHeight, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, me: ME.get() }); one.classList.add('live');
} catch (e) { console.warn('The wall could not be drawn, showing the picture.', e); $('#wall').hidden = true; }
// Phones can hand the picture straight to LinkedIn, WhatsApp or anywhere else.
try {
  const file = new File([await (await fetch('story.png')).blob()], slug + '.png', { type: 'image/png' }), data = { files: [file], text: 'Here is my piece of the Egyptian Social Fabric. ' + location.href };
  if (navigator.canShare && navigator.canShare(data)) { share.hidden = false; share.textContent = mine ? 'Share my piece' : 'Share this piece'; $('#keep').hidden = true; $('#post').classList.add('quiet'); share.onclick = () => navigator.share(data).catch(() => {}); }
} catch { /* the buttons beside it still work */ }
