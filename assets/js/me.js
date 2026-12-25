// The account page. Anyone signs in and is a member; the owner makes weavers; a weaver chooses whether to be shown.
// The rules live in the database (supabase/migrations); this page only asks, and nothing here can get around them.
import { portrait } from './portrait.js';
import { ME, TRY } from './people.js';
import { client, signIn, signOut, remember, forget, marks } from './door.js';
import { PAIRS, START, pair, isPair, hex, contrast, readable } from './colours.js';
import { FIRST } from './crafts.js';
import { TOOLS, logo } from './tools.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], main = $('.you'), form = $('#mine'), f = form.elements, listed = $('#listed'), code = $('#code'), search = $('#search');
const el = (n, p = {}, ...kids) => { const e = Object.assign(document.createElement(n), p); e.append(...kids); return e; };
const show = (id) => { $$('.state').forEach((s) => { s.hidden = s.id !== id; }); $('#first').hidden = id === 'owner'; $('#owner').hidden = id !== 'owner'; document.body.classList.toggle('own', id === 'owner'); };
const BOXES = ['#msg', '#said', '#told'], note = (t = '') => { const at = !$('#owner').hidden ? '#told' : !$('#in').hidden ? '#said' : '#msg'; for (const b of BOXES) { $(b).textContent = b === at ? t : ''; $(b).hidden = b !== at || !t; } };
const SAY = [[/name_check/, 'Your name needs 2 to 40 letters, without < > @ or |.'], [/add your name/, 'Add your name first.'], [/linkedin_check/, 'That LinkedIn link should look like linkedin.com/in/your-name'], [/colour_check/, 'A colour is a hex code, such as #14307F.'], [/what they did/, 'Keep what they did under 80 letters, without < or >.'], [/github_check/, 'GitHub: only your user name.'], [/background_check|words_check/, 'That’s a little too long.'], [/crafts_check/, 'Pick up to three.'], [/pick what you do/, 'Pick what you do first.'], [/list of categories/, 'The list of work has changed. Reload the page and pick again.'], [/weavers only/, 'Only weavers can do that. Reload the page.'], [/authenticator code only/, 'Unlock this page with your code again.'], [/invalid.*(totp|code)|challenge.*expired/i, 'That code isn’t right. Try the newest one.'], [/foreign key|jwt|session/i, 'Sign in again.'], [/fetch|network/i, 'No connection. Try again in a moment.']];
const plain = (e) => { const m = String((e && e.message) || e || ''), hit = SAY.find(([r]) => r.test(m)); console.warn(e); return hit ? hit[1] : 'Something went wrong. Try again.'; };
const busy = (fn) => async (e) => { e.preventDefault(); const b = e.submitter || e.currentTarget; if (b.disabled) return; b.disabled = true; note(); try { await fn(e); } catch (x) { note(plain(x)); } finally { b.disabled = false; } };
const cfg = await (await fetch(new URL('../../data/accounts.json', import.meta.url))).json();
let sb = null, me = null, scarab = null, kinds = null;
const ask = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data; };
const sign = (name, colour) => { const box = $('.names'), c = pair(colour); $('#sign').textContent = name; box.style.setProperty('--p', c.ground); box.style.setProperty('--q', c.thread); if (scarab) scarab(colour); };

/* ---------- your own page ---------- */
let colour = PAIRS[0][1]; const own = [f.main, f.accent], draw = () => sign(f.name.value.trim() || 'Your name', colour);
// Any two colours are allowed. If they are hard to read together, the page says so and offers the nearest accent that isn't.
function dye(v, typing) {
  colour = isPair(v) ? v : PAIRS[0][1]; const c = pair(colour), both = [c.ground, c.thread], poor = contrast(...both) < 4.5, better = poor ? readable(...both) : '', warn = $('#warn'), use = $('button', warn);
  $$('[data-colour]', form).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.colour === colour))); own.forEach((x, i) => { if (x !== typing) x.value = both[i]; $(`#${x.name}-dot`).style.background = both[i]; });
  warn.hidden = !poor; if (poor) { $('p', warn).textContent = 'Hard to read together. This accent is close, and reads well.'; use.textContent = 'Use ' + better; use.style.background = c.ground; use.style.color = better; use.onclick = () => { dye(c.ground + ' ' + better); }; } draw();
}
own.forEach((x, i) => { x.addEventListener('input', () => { const v = hex(x.value); if (v) { const both = colour.split(' '); both[i] = v; dye(both.join(' '), x); } }); x.addEventListener('blur', () => { x.value = colour.split(' ')[i]; }); });
const left = () => { $('#left').textContent = `${160 - f.background.value.length} letters left`; }; f.background.addEventListener('input', left);
const picked = () => $$('[data-craft][aria-pressed=true]').map((b) => b.dataset.craft);
// The list comes from the database, so the owner can change it without touching the site. The first five show, and anything you picked.
function pickers(all, on) {
  const more = el('button', { type: 'button', className: 'more', textContent: 'More' }); more.setAttribute('aria-expanded', 'false');
  const each = all.map((c, i) => { const b = el('button', { type: 'button', textContent: c, hidden: i >= FIRST && !on.includes(c) }); b.dataset.craft = c; b.setAttribute('aria-pressed', String(on.includes(c))); b.onclick = () => { const now = b.getAttribute('aria-pressed') !== 'true'; if (now && picked().length > 2) return note('Pick up to three.'); note(); b.setAttribute('aria-pressed', String(now)); }; return b; });
  more.onclick = () => { const open = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', String(open)); more.textContent = open ? 'Fewer' : 'More'; each.forEach((b, i) => { b.hidden = !open && i >= FIRST && b.getAttribute('aria-pressed') !== 'true'; }); };
  $('#crafts').replaceChildren(...each, ...(all.length > FIRST ? [more] : []));
}
function fill() {
  const weaver = me.role === 'weaver', tried = TRY.get(), fresh = !me.name; main.classList.toggle('weaves', weaver);
  $('#role').textContent = weaver ? 'Weaver' : 'Member'; $('#public').textContent = !weaver ? 'Nothing here is public.' : me.listed ? 'People can see you on the Weavers page.' : 'You choose whether people can see you.'; listed.setAttribute('aria-checked', String(me.listed));
  f.name.value = me.name || tried.name || ''; for (const k of ['linkedin', 'background', 'github']) f[k].value = me[k]; left(); dye(fresh && isPair(tried.colour) ? tried.colour : me.colour); if (!PAIRS.some(([, v]) => v === colour)) $('.own').open = true;
  $('#given').hidden = !weaver || !me.tools.length; $('#given ul').replaceChildren(...me.tools.filter((t) => TOOLS[t.tool]).map((t) => el('li', {}, logo(t.tool), el('span', {}, el('b', { textContent: TOOLS[t.tool].name }), t.did)))); pickers(kinds, me.crafts.filter((c) => kinds.includes(c)));
  $('#gone').hidden = me.owner; $('#people').hidden = !me.owner; $('#sure').hidden = true; ME.set(me.listed ? me.slug : ''); show('in'); draw(); remember(me.name, me.colour);
}
// People paste whole addresses, with tracking on the end.
const linkedin = (v) => { const m = /linkedin\.com\/in\/([^/?#\s]+)/i.exec(v); return m ? 'https://www.linkedin.com/in/' + m[1] : v.trim(); }, github = (v) => v.trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '').replace(/^@|\/.*$/g, '');
const details = () => ({ p_name: f.name.value, p_colour: colour, p_crafts: picked(), ...(me.role === 'weaver' ? { p_linkedin: linkedin(f.linkedin.value), p_background: f.background.value, p_github: github(f.github.value) } : {}) });
form.addEventListener('submit', busy(async () => { me = await ask('save_profile', details()); fill(); note(me.listed ? 'Saved. People see it now.' : 'Saved. Only you can see it.'); }));
// Going on the site saves everything with it. Coming off never waits for the rest to be right.
listed.addEventListener('click', busy(async () => { const on = !me.listed; if (on && !form.reportValidity()) return; if (on) { me = await ask('save_profile', { ...details(), p_listed: true }); fill(); } else { me = await ask('save_profile', { p_listed: false }); listed.setAttribute('aria-checked', 'false'); $('#public').textContent = 'You choose whether people can see you.'; ME.set(''); } note(on ? 'You’re on the Weavers page.' : 'You’re off the site.'); }));
f.name.addEventListener('input', draw); $$('[data-colour]', form).forEach((b) => b.addEventListener('click', () => dye(b.dataset.colour)));
$('#gone').addEventListener('click', () => { note(); $('#sure').hidden = false; $('#no').focus(); }); $('#no').addEventListener('click', () => { $('#sure').hidden = true; $('#gone').focus(); });
$('#yes').addEventListener('click', busy(async () => { await ask('leave'); await signOut(); out(); note('Your account is gone.'); }));

/* ---------- the owner's page ---------- */
let factor = null, turn = 0;
async function owner() {
  show('owner'); const { data, error } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); if (error) throw error; const open = data.currentLevel === 'aal2'; code.hidden = open; $('#list').hidden = !open; if (open) return people();
  const got = await sb.auth.mfa.listFactors(); if (got.error) throw got.error; const ready = got.data.totp.find((x) => x.status === 'verified'); factor = ready && ready.id; $('#first-time').hidden = !!ready; if (ready) return code.elements.code.focus();
  // The first time: anything half set up before is thrown away and started again.
  for (const x of got.data.all.filter((x) => x.status !== 'verified')) await sb.auth.mfa.unenroll({ factorId: x.id });
  const made = await sb.auth.mfa.enroll({ factorType: 'totp', issuer: 'Egyptian Social Fabric', friendlyName: 'Authenticator' }); if (made.error) throw made.error; factor = made.data.id; $('#qr').src = made.data.totp.qr_code; $('#app').href = made.data.totp.uri; $('#secret').textContent = made.data.totp.secret;
}
code.addEventListener('submit', busy(async () => { const box = code.elements.code, { error } = await sb.auth.mfa.challengeAndVerify({ factorId: factor, code: box.value.trim() }); box.value = ''; if (error) throw error; await owner(); }));
async function people() {
  const mine = ++turn, q = search.value.trim(), all = await ask('people', { p_search: q }); if (mine !== turn) return;
  $('#ppl').replaceChildren(...all.map(card)); $('#few').textContent = !all.length ? (q ? 'No one by that name or email.' : 'No one has joined yet.') : all.length === 50 ? 'These are the newest 50. Search to find anyone else.' : '';
}
function card(p) {
  const li = el('li'), name = p.name || 'No name yet', set = (role) => busy(async () => { await ask('set_role', { p_user: p.id, p_role: role }); p.role = role; p.listed = false; const next = card(p); li.replaceWith(next); $('[aria-pressed=true]', next).focus(); note(role === 'weaver' ? `${name} is a weaver now. They choose whether to be shown.` : `${name} is a member again.`); });
  li.style.setProperty('--p', pair(p.colour).ground); li.style.setProperty('--q', pair(p.colour).thread);
  const weaver = p.role === 'weaver', side = (text, on, onclick) => { const b = el('button', { type: 'button', textContent: text, onclick }); b.setAttribute('aria-pressed', String(on)); return b; };
  const undo = el('div', { className: 'undo', hidden: true }, el('p', { textContent: `Make ${name} a member again? This takes them off the site.` }), el('div', { className: 'acts' }, el('button', { type: 'button', className: 'btn', textContent: 'Make a member', onclick: set('member') }), el('button', { type: 'button', className: 'btn quiet', textContent: 'Keep', onclick: () => { undo.hidden = true; } })));
  const both = el('div', { className: 'steps' }, side('Member', !weaver, () => { if (weaver) undo.hidden = false; }), side('Weaver', weaver, weaver ? null : set('weaver'))); both.setAttribute('role', 'group'); both.setAttribute('aria-label', name);
  li.append(el('div', {}, el('b', { textContent: name, dir: 'auto' }), el('span', { textContent: p.email || '' })), both, undo, ...(weaver ? [gives(p, name)] : [])); return li;
}
// The tools someone worked on, and one line on what they did. A tap or a finished line saves it.
function gives(p, name) {
  const rows = Object.keys(TOOLS).map((k) => {
    const had = (p.tools || []).find((t) => t.tool === k), b = el('button', { type: 'button' }, logo(k), TOOLS[k].name), did = el('input', { maxLength: 80, value: had ? had.did : '', placeholder: 'What they did, if you like', hidden: !had }); b.setAttribute('aria-pressed', String(!!had)); did.setAttribute('aria-label', `What ${name} did for ${TOOLS[k].name}`);
    b.onclick = busy(async () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); try { await save(); } catch (x) { b.setAttribute('aria-pressed', String(!on)); throw x; } did.hidden = !on; note(on ? `${TOOLS[k].name} is on ${name}’s page.` : `${TOOLS[k].name} is off ${name}’s page.`); }); did.oninput = () => { if (/[<>]/.test(did.value)) did.value = did.value.replace(/[<>]/g, ''); }; did.onchange = busy(async () => { await save(); note('Saved.'); });
    return { k, b, did, li: el('div', { className: 'give' }, b, did) };
  }), save = async () => { const tools = rows.filter((r) => r.b.getAttribute('aria-pressed') === 'true').map((r) => ({ tool: r.k, did: r.did.value.trim() })); await ask('set_tools', { p_user: p.id, p_tools: tools }); p.tools = tools; };
  const box = el('div', { className: 'gives' }, ...rows.map((r) => r.li)); box.setAttribute('role', 'group'); box.setAttribute('aria-label', `Tools ${name} worked on`); return box;
}
let wait = 0; search.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => people().catch((x) => note(plain(x))), 250); });
$('#self').addEventListener('click', () => { note(); fill(); scrollTo(0, 0); }); $('#people').addEventListener('click', busy(async () => { await owner(); scrollTo(0, 0); }));

/* ---------- signing in ---------- */
marks(main);
const out = () => { main.classList.remove('weaves'); show('out'); const t = TRY.get(); sign(t.name || 'Your name', isPair(t.colour) ? t.colour : START); };
async function load(session) { if (!session) { forget(); me = null; return out(); } kinds ||= await ask('categories'); me = await ask('me'); if (me.owner) { remember(me.name, me.colour); await owner(); } else fill(); }
$$('[data-provider]').forEach((b) => b.addEventListener('click', busy(() => signIn(b.dataset.provider))));
$$('.leave').forEach((b) => b.addEventListener('click', busy(signOut)));

try { scarab = portrait($('.names canvas'), START); } catch (e) { console.warn('The scarab could not be drawn.', e); }
// While accounts are closed, /me/?try opens this page in that one tab, to test a real sign-in.
let trying = location.search === '?try'; try { if (trying) sessionStorage.setItem('esf-trying', '1'); trying ||= !!sessionStorage.getItem('esf-trying'); } catch { /* private window */ }
if (!cfg.open && !trying) show('soon'); else {
  const failed = /[?#&]error=/.test(location.search + location.hash); if (failed) history.replaceState(null, '', location.pathname);
  try {
    sb = await client(); let who;
    // Supabase waits for this to return, so the work starts just after it.
    sb.auth.onAuthStateChange((_, now) => { const id = now ? now.user.id : ''; if (id === who) return; who = id; setTimeout(() => load(now).then(() => { if (failed && !now) note('That sign-in didn’t finish. Try again.'); }).catch((e) => { if (!me) show(''); note(plain(e)); }), 0); });
  } catch (e) { note(plain(e)); }
}
