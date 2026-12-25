// Your own page. Someone signs in and asks, the owner opens them, and only then can they fill in what the cloth shows.
// The rules live in the database (supabase/weavers.sql); this page only asks.
import { portrait } from './portrait.js';
import { ME, TRY } from './people.js';
import { COLOURS } from './colours.js';
import { CRAFTS } from './crafts.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], states = $$('.state'), msg = $('#msg'), form = $('#mine');
const show = (id) => { states.forEach((s) => { s.hidden = s.id !== id; }); }, note = (t = '') => { msg.textContent = t; msg.hidden = !t; };
const picked = (r = form) => $$('[data-craft][aria-pressed=true]', r).map((b) => b.dataset.craft), key = (c) => c.toLowerCase(), hue = () => { const b = $('[data-colour][aria-pressed=true]', form); return b ? b.dataset.colour : 'gold'; }, paintHue = (k) => $$('[data-colour]', form).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.colour === k))), back = location.origin + location.pathname;
let shown = null, sb = null, mine = null, signUp = false, session = null;
const plain = (e) => { const m = String((e && e.message) || e || ''); return /not open yet/.test(m) ? 'We haven’t opened your page yet.' : /name_check/.test(m) ? 'Your name needs 2 to 40 letters, without < > @ or |.' : /linkedin_check/.test(m) ? 'That LinkedIn link should look like https://www.linkedin.com/in/your-name' : /github_check/.test(m) ? 'GitHub: only your user name.' : /background_check|words_check/.test(m) ? 'That’s a little too long.' : /crafts_check/.test(m) ? 'Pick up to three things you do.' : /pick what you do/.test(m) ? 'Pick what you do first.' : /Invalid login/i.test(m) ? 'That email or password isn’t right.' : /not confirmed/i.test(m) ? 'Open the link we emailed you first.' : /MFA/.test(m) ? 'Enter your authenticator code first.' : /fetch|network/i.test(m) ? 'No connection. Try again in a moment.' : m || 'Something went wrong. Try again.'; };
const ask = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data; };
const busy = (f) => async (e) => { e.preventDefault(); const b = e.submitter || e.currentTarget; b.disabled = true; note(); try { await f(e); } catch (x) { note(plain(x)); } finally { b.disabled = false; } };
const draw = () => { if (shown) shown.name({ name: form.elements.name.value.trim() || mine.name, colour: hue(), crafts: picked().map(key) }); };

async function load() {
  if (!session) { ME.set(''); $('#owner').hidden = true; return show('out'); }
  const got = await ask('esf_me'); mine = got.me; if (got.owner) await owner();
  if (!mine) { if (got.owner) { ME.set(cfg.owner); return show('boss'); } $('#ask').elements.name.value = TRY.get().name || ''; return show('new'); } ME.set(mine.status === 'open' && mine.shown && mine.made.length ? mine.slug : '');
  if (mine.status !== 'open') { $('#wait h1').textContent = mine.status === 'waiting' ? 'We’ve got your name' : 'This page is closed'; $('#wait p').textContent = mine.status === 'waiting' ? 'We’ll open your page once we’ve had a look. Come back here to fill it in.' : 'Talk to us on Discord if that looks wrong.'; if (shown) shown.name({ name: mine.name, colour: mine.colour, crafts: [], off: true }); return show('wait'); }
  const f = form.elements; for (const k of ['name', 'background', 'words', 'linkedin', 'github']) f[k].value = mine[k]; f.work.checked = mine.open_to_work; f.shown.checked = mine.shown; $$('[data-craft]', form).forEach((b) => b.setAttribute('aria-pressed', String(mine.crafts.includes(b.dataset.craft)))); paintHue(mine.colour); $('#pieces').textContent = mine.made.length ? `${mine.made.length} ${mine.made.length === 1 ? 'piece' : 'pieces'}: ${mine.made.map((m) => m.what).join(', ')}.` : 'No pieces yet. We add one when something you made goes in, and then your name joins the cloth.'; show('edit'); draw();
}
// The owner's part: who is asking, and what they made. The database checks the authenticator code again for every one of these.
async function owner() {
  const { data } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); $('#owner').hidden = false; const ok = data && data.currentLevel === 'aal2'; $('#code').hidden = ok; if (!ok) return;
  const el = (n, p = {}, ...kids) => { const e = Object.assign(document.createElement(n), p); e.append(...kids); return e; }, people = await ask('esf_people'), again = async () => { await owner(); };
  $('#asks').replaceChildren(...(people.length ? people.map((p) => {
    const act = (text, status, quiet) => el('button', { type: 'button', className: quiet ? 'btn quiet' : 'btn', textContent: text, onclick: busy(async () => { await ask('esf_decide', { p_user: p.user_id, p_status: status }); await again(); }) });
    const pick = (label, list) => { const s = el('select', { ariaLabel: label }, ...list.map(([v, t]) => el('option', { value: v, textContent: t }))); return s; }, problem = el('input', { placeholder: 'The problem it solves', ariaLabel: 'The problem it solves', maxLength: 80, required: true }), what = el('input', { placeholder: 'What they made', ariaLabel: 'What they made', maxLength: 80, required: true }), tool = pick('In which tool', [['lightning', 'Lightning'], ['align', 'Align']]), craft = pick('What kind of work', Object.values(CRAFTS).map((c) => [c.name, c.name]));
    const add = el('form', { onsubmit: busy(async () => { await ask('esf_add_piece', { p_user: p.user_id, p_tool: tool.value, p_craft: craft.value, p_what: what.value, p_problem: problem.value }); await again(); }) }, problem, what, tool, craft, el('button', { className: 'btn quiet', textContent: 'Add this piece' }));
    return el('li', {}, el('h3', { textContent: p.name }), el('p', { textContent: `${p.email}. ${{ waiting: 'Waiting for you', open: p.shown ? 'Open, and wants to be on the cloth' : 'Open, not showing', closed: 'Closed' }[p.status]}. ${p.made.length} ${p.made.length === 1 ? 'piece' : 'pieces'}.` }), ...(p.note ? [el('p', { textContent: '“' + p.note + '”' })] : []), el('div', { className: 'acts' }, ...(p.status === 'open' ? [act('Close', 'closed', true)] : [act('Open their page', 'open'), ...(p.status === 'waiting' ? [act('Not this one', 'closed', true)] : [])])), ...(p.status === 'open' ? [add] : []));
  }) : [el('li', { textContent: 'No one is asking yet.' })]));
}
$$('[data-provider]').forEach((b) => b.addEventListener('click', busy(async () => { const { error } = await sb.auth.signInWithOAuth({ provider: b.dataset.provider, options: { redirectTo: back } }); if (error) throw error; })));
$('#email').addEventListener('submit', busy(async (e) => { const f = e.target.elements, who = { email: f.email.value.trim(), password: f.password.value }, { data, error } = signUp ? await sb.auth.signUp({ ...who, options: { emailRedirectTo: back } }) : await sb.auth.signInWithPassword(who); if (error) throw error; if (signUp && !data.session) note('Open the link we just emailed you, then sign in here.'); }));
$('#swap').addEventListener('click', () => { signUp = !signUp; $('#go').textContent = signUp ? 'Make my account' : 'Sign in'; $('#swap').textContent = signUp ? 'I already have one' : 'I need an account'; $('#email').elements.password.autocomplete = signUp ? 'new-password' : 'current-password'; });
$('#ask').addEventListener('submit', busy(async (e) => { const f = e.target.elements; await ask('esf_ask', { p_name: f.name.value, p_note: f.note.value, p_colour: COLOURS[TRY.get().colour] ? TRY.get().colour : 'gold' }); await load(); }));
$$('[data-craft]', form).forEach((b) => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; if (on && picked().length > 2) return note('Pick up to three.'); note(); b.setAttribute('aria-pressed', String(on)); draw(); }));
$$('[data-colour]', form).forEach((b) => b.addEventListener('click', () => { paintHue(b.dataset.colour); draw(); }));
form.elements.name.addEventListener('input', draw);
form.addEventListener('submit', busy(async () => { const f = form.elements; await ask('esf_save', { p_name: f.name.value, p_colour: hue(), p_crafts: picked(), p_background: f.background.value, p_words: f.words.value, p_linkedin: f.linkedin.value, p_github: f.github.value, p_open_to_work: f.work.checked, p_shown: f.shown.checked }); await load(); note(!f.shown.checked ? 'Saved. Only you can see it.' : mine.made.length ? 'Saved. The cloth picks it up within the hour.' : 'Saved. You join the cloth with your first piece.'); }));
$('#code').addEventListener('submit', busy(async (e) => { const { data, error } = await sb.auth.mfa.listFactors(); if (error) throw error; const f = data.totp.find((x) => x.status === 'verified'); if (!f) throw new Error('Set up your authenticator on Lightning’s owner page first.'); const r = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code: e.target.elements.code.value.trim() }); if (r.error) throw r.error; await owner(); }));
$$('.leave').forEach((b) => b.addEventListener('click', busy(async () => { await sb.auth.signOut(); })));

const cfg = await (await fetch(new URL('../../data/accounts.json', import.meta.url))).json();
const paint = (async () => { try { const { jewel } = await portrait({ item: {}, face: 0 }); let last = ''; $('.names').parentElement.classList.add('live'); shown = { name: ({ name, colour }) => { if (last === name + colour) return; last = name + colour; jewel.dye(colour); jewel.name({ name }); jewel.turn(name ? 1 : 0); } }; } catch (e) { console.warn('The scarab could not be drawn.', e); document.body.classList.add('still-page'); } })();
if (!cfg.open) show('soon'); else {
  const s = Object.assign(document.createElement('script'), { src: new URL('vendor/supabase-2.118.0.js', import.meta.url).href }); await new Promise((ok, no) => { s.onload = ok; s.onerror = no; document.head.append(s); }); await paint;
  sb = window.supabase.createClient(cfg.url, cfg.key); let who;
  sb.auth.onAuthStateChange((_, now) => { session = now; const id = now ? now.user.id : ''; if (id === who) return; who = id; setTimeout(() => load().catch((e) => { note(plain(e)); show(''); }), 0); });
}
