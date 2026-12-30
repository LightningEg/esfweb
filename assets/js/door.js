// The way in, on every page. The person in the bar opens it: sign in, make an account, or, once you're in, your page and sign out.
// Supabase is only fetched once someone opens it, so reading the site never waits for it, and the buttons answer at once.
import { TRY, ME, MINE } from './people.js';
import { START, pair, isPair } from './colours.js';
const root = document.documentElement, el = (n, p = {}, ...kids) => { const e = Object.assign(document.createElement(n), p); e.append(...kids); return e; };
const GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.8-2.1 5.1-4.4 6.7v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.2z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.6-3.9-12.3-9.1H4.3v5.7C7.9 41.1 15.4 46 24 46z"/><path fill="#FBBC05" d="M11.7 28.2c-.4-1.3-.7-2.7-.7-4.2s.2-2.9.7-4.2v-5.7H4.3C2.8 17.1 2 20.4 2 24s.8 6.9 2.3 9.9z"/><path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.1 29.9 2 24 2 15.4 2 7.9 6.9 4.3 14.1l7.4 5.7c1.7-5.2 6.6-9.1 12.3-9.1z"/></svg>';
const GITHUB = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';

/* ---------- signing in and out ---------- */
let ready = null;
const open = async () => {
  const cfg = await (await fetch(new URL('../../data/accounts.json', import.meta.url))).json(), s = el('script', { src: new URL('vendor/supabase-2.118.0.js', import.meta.url).href });
  await new Promise((ok, no) => { s.onload = ok; s.onerror = () => { s.remove(); no(new Error('network')); }; document.head.append(s); }); return window.supabase.createClient(cfg.url, cfg.key, { auth: { flowType: 'pkce' } });
};
// One client for the whole page. If it could not be fetched, the next press tries again.
export const client = () => (ready ||= open().catch((e) => { ready = null; throw e; }));
export async function signIn(provider) { const { error } = await (await client()).auth.signInWithOAuth({ provider, options: { redirectTo: new URL('../../me/', import.meta.url).href } }); if (error) throw error; }
export async function signOut() { const { error } = await (await client()).auth.signOut({ scope: 'local' }); if (error) throw error; forget(); }
// What this browser remembers, so the bar and the door know you before Supabase is asked: your name and your colour, nothing else.
export function remember(name, colour) { const c = pair(colour); MINE.set({ name, colour }, c.ground + ' ' + c.thread); root.classList.add('known'); root.style.setProperty('--mg', c.ground); root.style.setProperty('--mt', c.thread); }
export function forget() { MINE.set(null); ME.set(''); root.classList.remove('known'); }
// Google's and GitHub's marks on their buttons.
export const marks = (at) => { for (const b of at.querySelectorAll('[data-provider]')) b.insertAdjacentHTML('afterbegin', b.dataset.provider === 'google' ? GOOGLE : GITHUB); };

/* ---------- the door ---------- */
let door = null, frame = 0;
function build() {
  door = el('div', { id: 'door', className: 'door', popover: 'auto' }); door.setAttribute('role', 'dialog'); door.setAttribute('aria-labelledby', 'dh');
  door.innerHTML = `<canvas aria-hidden="true"></canvas><button type="button" class="shut" popovertarget="door" popovertargetaction="hide" aria-label="Close"></button><div class="in">
<h2 id="dh" tabindex="-1"></h2><p class="new">New here or coming back, you start the same way. Nothing about you is public.</p>
<div class="ways new"><button type="button" class="btn" data-provider="google">Continue with Google</button><button type="button" class="btn quiet" data-provider="github">Continue with GitHub</button></div>
<div class="ways mine"><a class="btn" href="${new URL('../../me/', import.meta.url).href}">Your page</a><button type="button" class="btn quiet" id="bye">Sign out</button></div>
<p class="agree new">By continuing, you agree to the <a href="${new URL('../../terms/', import.meta.url).href}">terms</a> and the <a href="${new URL('../../privacy/', import.meta.url).href}">privacy notice</a>.</p>
<p class="msg" role="status" hidden></p></div>`;
  marks(door); document.body.append(door); const msg = door.querySelector('.msg'), say = (t) => { msg.textContent = t; msg.hidden = !t; };
  const press = (b, fn) => b.addEventListener('click', async () => { say(''); b.disabled = true; try { await fn(); } catch (e) { console.warn(e); say('That didn’t work. Check your connection and try again.'); } finally { b.disabled = false; } });
  door.querySelectorAll('[data-provider]').forEach((b) => press(b, () => signIn(b.dataset.provider))); press(door.querySelector('#bye'), async () => { await signOut(); door.hidePopover(); });
  door.querySelector('.mine a').addEventListener('click', (e) => { if (document.querySelector('main.you')) { e.preventDefault(); door.hidePopover(); } });
  door.addEventListener('toggle', (e) => { cancelAnimationFrame(frame); if (e.newState === 'open') { say(''); door.querySelector('h2').focus({ preventScroll: true }); wings(); } });
}
// The scarab opens its wings over the door, holding your name, or the one you were trying on.
async function wings() {
  const [{ sheet, type }, { person, ripple }] = await Promise.all([import('./paint.js'), import('./wall.js')]); await type(); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, paper = sheet(door.querySelector('canvas')), who = root.classList.contains('known') ? MINE.get() : TRY.get(), name = who.name || 'Your name', colour = isPair(who.colour) ? who.colour : START; let t = 0, last = 0;
  const paint = (now) => { if (!door.matches(':popover-open')) return; t += last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; const [W, H] = paper.size(); paper.c.clearRect(0, 0, W, H); person(paper.c, { x: 20, y: 14, w: W - 40, h: H - 26 }, { name, colour, k: calm ? 1 : Math.min(1, t / 1.1), lift: calm || t < 1.1 ? null : ripple(t, 3, 6) }); if (!calm) frame = requestAnimationFrame(paint); }; cancelAnimationFrame(frame); paint(performance.now());
}
export function show() { if (!door) build(); const known = root.classList.contains('known'); door.querySelector('h2').textContent = known ? 'You’re in.' : 'Take your seat.'; door.showPopover(); client().catch(() => {}); }
// Every link that leads in opens the door here. Without scripts, or on an old browser, it goes to the account page instead.
if ('popover' in HTMLElement.prototype) document.addEventListener('click', (e) => { const a = e.target.closest('a.enter,a[data-door]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || (!a.matches('.enter') && root.classList.contains('known'))) return; e.preventDefault(); show(); });
if (/SamsungBrowser/.test(navigator.userAgent)) import('./samsung.js');
