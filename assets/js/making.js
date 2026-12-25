// How a tool gets made, bent out of one set of gold wires, the same metal as the seal. Every wire leaves its place in one picture
// and settles in the next, and then the picture holds still long enough to be read. The last one is the seal itself.
import { context, program, lin, clamp } from './glass.js';
const { sin, cos, PI, max, min, hypot, sqrt } = Math, TAU = PI * 2, S = 72, M = 64, ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const BONE = lin([250, 230, 196]), GOLD = lin([255, 190, 84]), DIM = lin([112, 100, 82]), WIRE = lin([255, 216, 156]), DEEP = lin([150, 82, 14]), ONYX = lin([46, 41, 36]);

/* ---------- the pen ---------- */
const even = (line, n = M) => { const far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); const all = far[far.length - 1] || 1; let j = 0; return Array.from({ length: n }, (_, i) => { const d = i / (n - 1) * all; while (j < line.length - 2 && far[j + 1] < d) j++; const k = clamp((d - far[j]) / (far[j + 1] - far[j] || 1)); return [line[j][0] + (line[j + 1][0] - line[j][0]) * k, line[j][1] + (line[j + 1][1] - line[j][1]) * k]; }); };
const arc = (x, y, r, a = -PI / 2, b = a + TAU, ry = r) => Array.from({ length: 40 }, (_, i) => { const t = a + (b - a) * i / 39; return [x + r * cos(t), y + ry * sin(t)]; });
const slab = (x, y, w, h, r) => { const p = [[x, y - h], ...arc(x + w - r, y - h + r, r, -PI / 2, 0), ...arc(x + w - r, y + h - r, r, 0, PI / 2), ...arc(x - w + r, y + h - r, r, PI / 2, PI), ...arc(x - w + r, y - h + r, r, PI, PI * 1.5), [x, y - h]]; return p; };
// A wire: where it runs, its metal, and the stone inside it, which is set `at` seconds after the wires arrive.
const wire = (p, o = {}) => ({ p: even(p), c: WIRE, fill: null, at: 0, ...o });
const bubble = (x, y, w, h, r, way) => [[x, y - h], ...arc(x + w - r, y - h + r, r, -PI / 2, 0), ...arc(x + w - r, y + h - r, r, 0, PI / 2), ...(way > 0 ? [[x + w * 0.62, y + h], [x + w * 0.74, y + h + 0.26], [x + w * 0.3, y + h]] : [[x - w * 0.3, y + h], [x - w * 0.74, y + h + 0.26], [x - w * 0.62, y + h]]), ...arc(x - w + r, y + h - r, r, PI / 2, PI), ...arc(x - w + r, y - h + r, r, PI, PI * 1.5), [x, y - h]];
const ask = (x, y, s, way) => [...arc(x, y - 0.42 * s, 0.34 * s, way > 0 ? PI * 1.02 : -PI * 0.02, way > 0 ? PI * 2.32 : -PI * 1.32), [x, y + 0.12 * s], [x, y + 0.36 * s]];
const bust = (x, y, s) => [[x - 0.2 * s, y + 0.5 * s], [x - 0.2 * s, y + 0.3 * s], ...arc(x, y + 0.24 * s, 0.2 * s, PI, TAU, 0.16 * s), [x + 0.2 * s, y + 0.3 * s], [x + 0.2 * s, y + 0.5 * s], [x - 0.2 * s, y + 0.5 * s]];

/* ---------- the six pictures ---------- */
const problem = () => [wire(bubble(-0.26, -0.22, 0.74, 0.62, 0.2, -1), { fill: ONYX }), wire(ask(-0.26, -0.13, 0.84, 1), { c: GOLD }), wire(arc(-0.26, 0.27, 0.052), { c: GOLD, fill: GOLD }), wire(bubble(0.66, 0.42, 0.42, 0.34, 0.14, 1), { fill: ONYX }), wire(ask(0.66, 0.46, 0.44, -1), {}), wire(arc(0.66, 0.67, 0.03), { fill: BONE })];
const five = () => [0, 1, 2, 3, 4].flatMap((i) => { const x = (i - 2) * 0.5, y = -0.16 + 0.09 * Math.abs(i - 2), at = 0.2 + i * 0.45; return [wire(arc(x, y - 0.3, 0.135), { fill: GOLD, at }), wire(bust(x, y - 0.05, 1.04), { fill: GOLD, at })]; }).concat(wire([[-1.24, 0.62], [1.24, 0.62]], { c: DIM }));
const table = () => { const n = 10, seats = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU - PI / 2; return [cos(a) * 1.0, sin(a) * 0.84]; }), k = seats[8]; return [wire(arc(0, 0, 0.66, -PI / 2, undefined, 0.55), { fill: ONYX }), wire(arc(0, 0, 0.60, -PI / 2, undefined, 0.49), { c: DIM }), ...seats.map(([x, y], i) => wire(arc(x, y, 0.125), i === 8 ? { fill: GOLD, at: 2.4 } : { c: i % 2 ? GOLD : WIRE, at: 0.15 + i * 0.13 })), wire(slab(0, 0, 0.15, 0.15, 0.04), { fill: GOLD, at: 1.9 }), wire([[k[0] * 0.87, k[1] * 0.86], [-0.17, -0.05]], { c: GOLD })]; };
const weeks = () => Array.from({ length: 28 }, (_, i) => wire(slab(((i % 7) - 3) * 0.355, (Math.floor(i / 7) - 1.5) * 0.42, 0.145, 0.165, 0.045), { fill: i === 27 ? GOLD : BONE, at: 0.2 + i * 0.1 + (i === 27 ? 0.35 : 0) }));
const live = () => [wire(slab(0, -0.32, 0.37, 0.62, 0.09), { fill: ONYX }), wire([[-0.07, -0.85], [0.07, -0.85]], { c: DIM }), wire([[-0.17, -0.34], [-0.04, -0.2], [0.2, -0.5]], { c: GOLD }), wire([[-0.2, 0.02], [0.2, 0.02]], { c: DIM }), ...[0, 1, 2, 3, 4].flatMap((i) => { const x = (i - 2) * 0.5, y = 0.72 - 0.06 * Math.abs(i - 2), at = 0.8 + Math.abs(i - 2) * 0.35; return [wire(arc(x, y - 0.16, 0.115), { fill: GOLD, at }), wire(bust(x, y - 0.05, 0.9), { fill: GOLD, at })]; })];
const kept = (cells) => cells.map(({ p, i, wing }) => { const x = p.reduce((s, v) => s + v[0], 0) / p.length, y = p.reduce((s, v) => s + v[1], 0) / p.length; return wire(p, { fill: i === 3 ? null : i === 0 ? BONE : wing ? (i % 2 ? GOLD : DEEP) : [72, 70, 73].includes(i) ? GOLD : DEEP, at: 0.2 + hypot(x, y + 0.62) * 1.3 }); });
export async function emblem() { const t = await (await fetch(new URL('../img/esf-emblem-white.svg', import.meta.url))).text(); return t.match(/ d="([^"]+)"/)[1].split('M').filter((s) => s.trim()).map((s, i) => { const n = s.match(/-?\d+\.?\d*/g).map(Number), p = []; for (let k = 0; k < n.length; k += 2) p.push([(n[k] - 483) / 500, (n[k + 1] - 500) / 500]); p.push(p[0]); return { p, i, wing: (i > 13 && i < 40 && i !== 17) || i > 43 && i < 69 }; }).filter((c) => c.i !== 1); }

/* ---------- metal and stone ---------- */
const WIREV = `
layout(location=0) in vec4 seg;layout(location=1) in vec4 col;uniform vec2 view;uniform float r;out vec2 p;flat out vec4 s;flat out vec4 c;
void main(){vec2 d=seg.zw-seg.xy;float l=length(d);d=l>.001?d/l:vec2(1.,0.);vec2 n=vec2(-d.y,d.x),u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;p=(seg.xy+seg.zw)*.5+d*u.x*(l*.5+r+1.)+n*u.y*(r+1.);s=seg;c=col;gl_Position=vec4(p.x*2./view.x-1.,1.-p.y*2./view.y,0.,1.);}`;
const WIREF = `
in vec2 p;flat in vec4 s;flat in vec4 c;uniform float r,px,glint;uniform vec2 view;out vec4 o;
void main(){vec2 d=s.zw-s.xy,q=p-s.xy;q-=d*clamp(dot(q,d)/max(dot(d,d),1e-4),0.,1.);float l=length(q),k=l/r,a=clamp((r-l)*px+.5,0.,1.);if(a<=0.)discard;k=min(k,1.);float h=sqrt(1.-k*k);gl_FragDepth=.5-h*.4;
vec3 N=vec3(q/max(l,1e-4)*k,h);N.y=-N.y;float lit=max(0.,dot(N,normalize(vec3(-.55,.70,.55)))),spec=pow(max(0.,dot(N,normalize(vec3(-.36,.46,.86)))),18.),cool=pow(max(0.,dot(N,normalize(vec3(.8,-.35,.5)))),6.);
float pass=exp(-pow((p.x/view.x+p.y/view.y*.35-glint)*7.,2.));vec3 v=c.rgb*(.10+.62*lit+spec*1.5+pass*(.35+spec*2.2))+vec3(.5,.62,.9)*cool*.06;v=v*(2.51*v+.03)/(v*(2.43*v+.59)+.14);v=pow(clamp(v,0.,1.),vec3(1./2.2));a*=c.a;o=vec4(v*a,a);}`;
const FILLV = `
layout(location=0) in vec3 at;layout(location=1) in vec4 col;uniform vec2 view;out float e;out vec4 c;out vec2 p;void main(){e=at.z;c=col;p=at.xy;gl_Position=vec4(at.x*2./view.x-1.,1.-at.y*2./view.y,.6,1.);}`;
const FILLF = `
in float e;in vec4 c;in vec2 p;uniform float glint;uniform vec2 view;out vec4 o;
void main(){float b=abs(e),rim=smoothstep(.45,1.,b);float pass=exp(-pow((p.x/view.x+p.y/view.y*.35-glint)*6.,2.));vec3 v=c.rgb*.62*(1.-.62*rim*rim)+vec3(1.,.95,.85)*pass*.06;v=v*(2.51*v+.03)/(v*(2.43*v+.59)+.14);v=pow(clamp(v,0.,1.),vec3(1./2.2));o=vec4(v*c.a,c.a);}`;

export async function making(canvas, calm) {
  const cells = (await emblem()).slice(0, S), pics = [problem(), five(), table(), weeks(), live(), kept(cells)], gl = context(canvas), wires = program(gl, WIREV, WIREF), fills = program(gl, FILLV, FILLF);
  const segs = new Float32Array(S * (M - 1) * 8), tris = new Float32Array(S * (M / 2 - 1) * 12 * 7), vao = [gl.createVertexArray(), gl.createVertexArray()], buf = [gl.createBuffer(), gl.createBuffer()];
  gl.bindVertexArray(vao[0]); gl.bindBuffer(gl.ARRAY_BUFFER, buf[0]); gl.bufferData(gl.ARRAY_BUFFER, segs.byteLength, gl.DYNAMIC_DRAW); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); }
  gl.bindVertexArray(vao[1]); gl.bindBuffer(gl.ARRAY_BUFFER, buf[1]); gl.bufferData(gl.ARRAY_BUFFER, tris.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0);
  const home = (w) => w.p.reduce((s, v) => s + v[0] + v[1] * 0.35, 0) / M, lay = pics.map((pic) => { const order = pic.map((w, i) => i).sort((a, b) => home(pic[a]) - home(pic[b])); return Array.from({ length: S }, (_, i) => { const w = pic[order[Math.floor((i * order.length) / S)]]; return { ...w, only: i === 0 || Math.floor(((i - 1) * order.length) / S) !== Math.floor((i * order.length) / S) }; }); });
  const now = Array.from({ length: S }, (_, i) => ({ p: Array.from({ length: M }, (_, k) => [-1.5 + 3 * (k / (M - 1)), 0.0]), c: DIM, f: 0, tint: ONYX, from: null })); let step = 0, clock = 0, start = 0, glint = 9, still = 0, loose = 0; const TRIP = 1.5, WAIT = 0.55;
  const api = {
    steps: pics.length, lasts: (i) => TRIP + WAIT + max(0, ...pics[i].map((w) => (w.fill ? w.at : 0))) + 0.6,
    show(i) { step = i; start = clock; glint = clock + api.lasts(i) - 0.5; still = 0; now.forEach((w) => { w.from = { p: w.p.map((v) => [...v]), c: w.c, f: w.f, tint: w.tint }; }); if (calm) { start = clock - 99; api.draw(0); } },
    // Pulled out straight, from 0 to 1: every wire leaves its picture and hangs down, on its way into the first tool.
    pull(v) { if (Math.abs(v - loose) > 0.0005) { loose = v; still = 0; } },
    draw(dt) {
      clock += dt; const w = canvas.clientWidth, h = canvas.clientHeight, d = min(2, max(1.5, devicePixelRatio || 1)), age = clock - start; if (!w || !h) return; const fresh = canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d); if (fresh) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); } if (still && !fresh) return; if (age > api.lasts(step) + 3) still = 1;
      const size = min(w / 2.62, h / 2.12), mx = w / 2, my = h / 2, r = max(1.5, size * 0.0135); let n = 0, t = 0;
      now.forEach((o, i) => {
        const to = lay[step][i], q = clamp((age - (i / S) * WAIT) / TRIP), e = ease(q), arch = sin(e * PI), side = i % 2 ? 1 : -1, was = o.from || o; o.c = q < 0.5 ? was.c : to.c; const set = to.fill ? ease(clamp((age - TRIP - WAIT * 0.6 - to.at) / 0.55)) : 0; o.f = q < 0.35 ? was.f * (1 - q / 0.35) : set; o.tint = q < 0.35 ? was.tint : to.fill || ONYX;
        for (let k = 0; k < M; k++) { const a = was.p[k], b = to.p[k], u = k / (M - 1), bend = arch * 0.16 * side * sin(u * PI * 2 + i); o.p[k] = [a[0] + (b[0] - a[0]) * e + bend * (b[1] - a[1]), a[1] + (b[1] - a[1]) * e - bend * (b[0] - a[0]) - arch * 0.05 * side]; }
        const out = ease(clamp(loose * 1.5 - ((i * 29) % S) / S * 0.5)), P = out ? o.p.map(([x, y], k) => { const u = k / (M - 1); return [x + (((i + 0.5) / S - 0.5) * 2.2 - x) * out, y + (-1.06 + 2.2 * u - y) * out]; }) : o.p; if (loose) o.f *= clamp(1 - loose * 3.2); const on = q >= 1 && !to.only && !loose ? 0 : 1; if (!on) return; const c = q <= 0 || q >= 1 ? o.c : was.c.map((v, j) => v + (to.c[j] - v) * e);
        for (let k = 0; k < M - 1; k++, n++) segs.set([mx + P[k][0] * size, my + P[k][1] * size, mx + P[k + 1][0] * size, my + P[k + 1][1] * size, c[0], c[1], c[2], 1], n * 8);
        if (o.f > 0.01) { const col = [...o.tint, o.f]; let top = 0, best = -1; const gx = P.reduce((s, v) => s + v[0], 0) / M, gy = P.reduce((s, v) => s + v[1], 0) / M; for (let k = 0; k < M; k++) { const l = hypot(P[k][0] - gx, P[k][1] - gy); if (l > best) { best = l; top = k; } }
          const far = 1 / (best * size * 1.5), tone = (v) => 0.72 + 0.42 * clamp(0.5 - ((v[0] - mx) - gx * size + ((v[1] - my) - gy * size) * 1.3) * far * 0.55, 0, 1.2), m = M - 1, at = (k) => { const v = P[((top + k) % m + m) % m]; return [mx + v[0] * size, my + v[1] * size]; }, put = (v, z) => { const u = tone(v); tris.set([v[0], v[1], z, col[0] * u, col[1] * u, col[2] * u, col[3]], t * 7); t++; }, half = Math.floor(m / 2); let L = at(0), R = at(0), C = L, z0 = 1; for (let k = 1; k <= half; k++) { const l = at(k), v = at(-k), c2 = [(l[0] + v[0]) / 2, (l[1] + v[1]) / 2], z = k === half ? 1 : clamp(1 - Math.min(k, half - k) / 5); put(L, 1); put(C, z0); put(l, 1); put(l, 1); put(C, z0); put(c2, z); put(R, 1); put(C, z0); put(v, 1); put(v, 1); put(C, z0); put(c2, z); L = l; R = v; C = c2; z0 = z; } }
      });
      const shine = calm ? -9 : -0.4 + (clock - glint) / 1.5 * 1.9; gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
      if (t) { gl.useProgram(fills.p); gl.bindVertexArray(vao[1]); gl.bindBuffer(gl.ARRAY_BUFFER, buf[1]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, tris, 0, t * 7); gl.uniform2f(fills.U.view, w, h); gl.uniform1f(fills.U.glint, shine); gl.drawArrays(gl.TRIANGLES, 0, t); }
      gl.enable(gl.DEPTH_TEST); gl.useProgram(wires.p); gl.bindVertexArray(vao[0]); gl.bindBuffer(gl.ARRAY_BUFFER, buf[0]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, segs, 0, n * 8); gl.uniform2f(wires.U.view, w, h); gl.uniform1f(wires.U.r, step === 5 ? r * (1 - 0.25 * ease(clamp(age / TRIP))) : r); gl.uniform1f(wires.U.px, d); gl.uniform1f(wires.U.glint, shine); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    }
  };
  return api;
}
