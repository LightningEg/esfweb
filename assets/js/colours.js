// A person's two colours: the main one fills their page, the accent writes their name on it. Kept as "#14307F #F3B43F".
export const PAIRS = [['Nile and gold', '#14307F #F3B43F'], ['Harbour and apricot', '#0B4F5C #FFB27A'], ['Malachite and sun', '#0A5233 #F6D365'], ['Amethyst and rose', '#4C2268 #FF9EBB'], ['Ink and faience', '#1A0F0C #3FD0BF'], ['Wine and peach', '#7A1B45 #FFC9A3'], ['Copper and apricot', '#74300F #FFB288'], ['Lapis and mint', '#1D2C86 #9BE7D8'], ['Sand and carnelian', '#F1DAB4 #7E1E19'], ['Lotus and plum', '#FFB8CB #4C1232'], ['Papyrus and reed', '#DEE57C #28350F'], ['Sky and midnight', '#98D3FF #12306A']];
export const START = PAIRS[1][1], isPair = (v) => /^#[0-9A-F]{6} #[0-9A-F]{6}$/.test(v || '');
export const pair = (v) => { const [ground, thread] = (isPair(v) ? v : PAIRS[0][1]).split(' '); return { ground, thread }; };
export const swatches = (name, on) => `<div class="pairs" role="group" aria-label="${name}">${PAIRS.map(([n, v]) => { const c = pair(v); return `<button type="button" data-colour="${v}" aria-pressed="${v === on}" aria-label="${n}" style="--a:${c.ground};--b:${c.thread}"></button>`; }).join('')}</div>`;
// What someone typed or pasted, as #RRGGBB, or '' while it isn't a colour yet.
export const hex = (v) => { const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim()); return m ? '#' + (m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]).toUpperCase() : ''; };
// How well two colours read together, from 1 to 21. Small words need 4.5.
const parts = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), light = (h) => { const [r, g, b] = parts(h).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// The accent itself if it reads on the main colour, or the nearest lighter or darker shade of it that does.
export function readable(main, accent) {
  for (let k = 0; k <= 50; k++) for (const end of [255, 0]) { const c = '#' + parts(accent).map((v) => Math.round(v + (end - v) * k / 50).toString(16).padStart(2, '0')).join('').toUpperCase(); if (contrast(main, c) >= 4.5) return c; }
  return light(main) > 0.18 ? '#000000' : '#FFFFFF';
}
