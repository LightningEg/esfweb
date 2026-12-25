// One weaver's page: their scarab, turning between its face and the name cut into its back. It is made to be shared.
import { portrait, calm } from './portrait.js';
import { ME } from './people.js';
const $ = (s) => document.querySelector(s), one = $('.one'), { slug, name, cut, colour } = one.dataset, mine = ME.get() === slug, share = $('#share'), keep = $('#keep');
if (mine) document.body.classList.add('mine');
try {
  const { jewel, rest } = await portrait({ item: { name, cut }, colour }); one.classList.add('live');
  if (!calm) (async () => { for (;;) { await rest(6.5); jewel.turn(0); jewel.wings(1, 1.6); await rest(5); jewel.turn(1); await rest(1.4); jewel.pass(); } })();
} catch (e) { console.warn('The scarab could not be drawn, showing the picture.', e); document.body.classList.add('still-page'); }
// Phones can hand the picture straight to LinkedIn, WhatsApp or anywhere else.
try {
  const story = await (await fetch(keep.href)).blob(), file = new File([story], keep.download, { type: story.type }), data = { files: [file], text: 'Here is my piece of the Egyptian Social Fabric. ' + location.href };
  if (navigator.canShare && navigator.canShare(data)) { share.hidden = false; share.textContent = mine ? 'Share my piece' : 'Share this piece'; keep.hidden = true; $('#post').classList.add('quiet'); share.onclick = () => navigator.share(data).catch(() => {}); }
} catch { /* the buttons beside it still work */ }
