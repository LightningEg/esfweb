// The colours a weaver can pick for their block: a deep ground, and the light the letters give off.
export const COLOURS = {
  gold: { name: 'Gold', ground: '#5E3A02', thread: '#FFCB66' },
  apricot: { name: 'Apricot', ground: '#74300F', thread: '#FFB288' },
  carnelian: { name: 'Carnelian', ground: '#7E1E19', thread: '#FFA596' },
  rose: { name: 'Rose', ground: '#741D44', thread: '#FFA6C8' },
  amethyst: { name: 'Amethyst', ground: '#4C2268', thread: '#DAB0FF' },
  lapis: { name: 'Lapis', ground: '#1D2C86', thread: '#AEBFFF' },
  sky: { name: 'Sky', ground: '#12436A', thread: '#98D3FF' },
  faience: { name: 'Faience', ground: '#074F59', thread: '#7BE4DF' },
  malachite: { name: 'Malachite', ground: '#0A5233', thread: '#84E4B0' },
  papyrus: { name: 'Papyrus', ground: '#434812', thread: '#DEE57C' },
  sand: { name: 'Sand', ground: '#54412C', thread: '#F1DAB4' },
  moon: { name: 'Moon', ground: '#353D45', thread: '#DDE8F1' }
};
export const pair = (key) => COLOURS[key] || COLOURS.gold;
export const swatches = (name, on) => `<div class="swatches" role="group" aria-label="${name}">${Object.entries(COLOURS).map(([k, c]) => `<button type="button" data-colour="${k}" aria-pressed="${k === on}" aria-label="${c.name}" style="--g:${c.ground};--t:${c.thread}"></button>`).join('')}</div>`;
