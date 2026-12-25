// A cord of light that runs down the page from one drawing into the next: loose threads gather, twist together, and open again.
// `lay` is asked every frame where it runs. It only draws the part you have scrolled to.
import { lamp } from './lamp.js';
import { mix } from './cloth.js';
const { sin, cos, PI, max, min } = Math, TAU = PI * 2, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// n threads. Each stretch is { from: [x, y], to: [x, y], steps, way }, in the canvas's own pixels, with x and y a number or a function of the thread.
// `way` is 'cord' while they run twisted together, 'turn' when they leave level and end up going down, and 'corner' for the other way round.
export function cord(canvas, n, calm) {
  const light = lamp(canvas, n * 80, 11); let clock = 0, head = null, size = '';
  return {
    get head() { return head; },
    draw(dt, { box, stretches, reach, dyes, on = () => 1, thick = 6 }) {
      clock += dt; const now = box && box.map(Math.round).join(); if (now !== size) { size = now; canvas.hidden = !box; if (box) canvas.style.cssText = `left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`; } if (!box) return;
      const view = light.begin(); if (!view) return; head = calm ? 1e9 : head === null ? min(reach, 0) : head + (reach - head) * (1 - Math.exp(-dt * 4.5));
      const at = (v, i) => (typeof v === 'function' ? v(i) : v), last = stretches[stretches.length - 1], end = at(last.to[1], 0), start = at(stretches[0].from[1], 0);
      for (let i = 0; i < n; i++) {
        // Four plies, each a few threads lying side by side.
        const twist = (y) => { const a = (i % 4) / 4 * TAU + (i / n) * 1.1 + y * 0.042 - clock * 0.35; return [cos(a) * thick, sin(a)]; }; let p = null;
        for (const s of stretches) {
          const x0 = at(s.from[0], i), y0 = at(s.from[1], i), x1 = at(s.to[0], i), y1 = at(s.to[1], i), steps = max(2, s.steps || Math.ceil((y1 - y0) / 17)); if (s.way === 'cord' && i % max(1, Math.floor(n / 16))) { p = null; continue; }
          for (let k = p ? 1 : 0; k <= steps; k++) {
            const u = k / steps, e = ease(u); let x, y = y0 + (y1 - y0) * u, held = 1; if (s.way === 'turn') { x = x0 + (x1 - x0) * sin(u * PI / 2); y = y0 + (y1 - y0) * (1 - cos(u * PI / 2)); held = s.held ? s.held(u) : 1; } else if (s.way === 'corner') { x = x0 + (x1 - x0) * (1 - cos(u * PI / 2)); y = y0 + (y1 - y0) * sin(u * PI / 2); held = s.held(u); } else { x = x0 + (x1 - x0) * e; held = s.held ? s.held(e) : 1; }
            const [dx, deep] = twist(y), shown = clamp((head - y) / 70), tip = Math.exp(-(((head - y - 60) / 46) ** 2)), q = { x: x + dx * held, y, c: mix(dyes[0], dyes[1], clamp((y - start - (end - start) * dyes[2]) / ((end - start) * (dyes[3] - dyes[2])))), on: (at(s.on ?? 1, i) * (s.fade ? s.fade(u) : 1)) * (1 - held * (0.34 - 0.34 * deep)) * shown * (0.72 + tip * 0.7) * on(i, s) };
            if (p && (p.on > 0.02 || q.on > 0.02)) light.add(p.x, p.y, q.x, q.y, p.c, q.c, p.on, q.on, s.pen || 1.05, 0.3); p = q;
          }
        }
      }
      light.end(view);
    }
  };
}
