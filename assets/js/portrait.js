// The scarab on a person's page: it lies on the cloth in their colour, with their name cut into the back.
import { startCloth } from './cloth.js';
import { seal } from './seal.js';
import { stage, handle, pauses } from './stage.js';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export async function portrait({ item, colour = null, face = 1, tap }) {
  try { const cloth = startCloth({ canvas: document.querySelector('#cloth'), calm }); cloth.start(); window.esf = cloth; } catch (e) { console.warn('The cloth could not be drawn.', e); document.querySelector('.cloth').hidden = true; }
  await Promise.race([Promise.all([document.fonts.load('60px Marcellus'), document.fonts.load('60px "Reem Kufi"', 'ا')]), new Promise((r) => setTimeout(r, 1500))]);
  const canvas = document.querySelector('.names canvas'), clock = pauses(); let idle = 0, turn = 0;
  const jewel = await seal({ canvas, calm, bare: true, res: 900, item, face, dye: colour, zoom: 1, place: (w, h) => { const bar = innerWidth < 900 ? 0 : 58; return { x: w / 2, y: (h + bar) / 2, r: Math.min(w * 0.45, (h - bar) * 0.455) }; } });
  stage(canvas, (dt) => { idle = Math.max(0, idle - dt); clock.pass(dt); jewel.draw(dt); });
  handle(canvas, jewel, { used: () => { idle = 9; }, tap });
  const rest = async (s) => { await clock.wait(s); while (idle) await clock.wait(idle); };
  return { jewel, rest,
    // Only the newest plan carries on; anything still waiting from an older one stops.
    plan: () => { const mine = ++turn; return () => mine === turn; },
    // Lay the scarab on its front, change who it belongs to while nobody can see the name, and turn it back.
    async sign(next, dye, live) { if (jewel.back && !calm) { jewel.turn(0); await clock.wait(1); if (!live()) return; } jewel.dye(dye); jewel.name(next); if (!calm) await clock.wait(0.5); if (live()) jewel.turn(1); } };
}
