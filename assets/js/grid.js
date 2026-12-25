// The living grid: one cloth of flip tiles. The scarab is woven into it, every solved problem is a jigsaw
// piece of it, and on scroll the same tiles become the library. Raw WebGL2, four corners per tile.
import { weave, TOOLS } from './weave.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const rgb = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const BONE = rgb('#F2E9D8'), SIZE = 13, HALF = 6;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 home;layout(location=1) in vec3 to;layout(location=2) in vec3 c2;layout(location=3) in vec4 own;layout(location=4) in vec3 c0;layout(location=5) in vec3 c1;layout(location=6) in float t0;
uniform float t,P,amp,beat,beatT,D;uniform vec2 view,mid;uniform vec3 mouse,rings[4];
out vec3 vC,vN,vP;flat out vec3 vX,vY;out vec2 uv;out float vG,vQ;
float push(vec2 p,out float g){float h=0.;g=0.;for(int i=0;i<4;i++){float a=t-rings[i].z;if(a>0.&&a<2.6){float d=distance(p,rings[i].xy)-a*430.;if(abs(d)<150.){float w=exp(-d*d/2600.-a*1.5);h+=w*40.;g+=w;}}}return h;}
float height(vec2 p){float g,a=t-beatT,b=0.;if(a>0.&&a<3.){float d=distance(p,mid)-a*380.;b=exp(-d*d/5200.-a*1.7)*24.;}
return amp*(sin(p.x*.0082+t*.9+p.y*.004)*15.+sin(p.y*.0105-t*.72+p.x*.003)*12.+sin((p.x+p.y)*.0195+t*1.35)*4.)+push(p,g)+b-30.*mouse.z*exp(-dot(p-mouse.xy,p-mouse.xy)/9000.);}
void main(){
uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float logo=own.x,seed=own.z;
float q=clamp(P*1.75-seed*.75,0.,1.);q=q*q*(3.-2.*q);float k=clamp((t-t0)/.55,0.,1.);k=k*k*(3.-2.*k);
float ang=3.14159265*(k+q);if(cos(ang)<0.)ang-=3.14159265;
vec2 p=mix(home.xy,to.xy,q)+vec2(sin(seed*40.),cos(seed*31.))*sin(q*3.14159)*34.;float s=mix(home.z*mix(1.,.8,own.y),to.z,q)*.47*(1.+logo*beat*.16*(1.-q));
float ca=cos(own.w),sa=sin(own.w),c=cos(ang),n1=sin(ang),o=1.-c;vX=vec3(o*ca*ca+c,o*ca*sa,-sa*n1);vY=vec3(o*ca*sa,o*sa*sa+c,ca*n1);vec3 n=vec3(sa*n1,-ca*n1,c);
float h=height(p),still=1.-q*.85;vec2 g=vec2(height(p+vec2(3.,0.))-h,height(p+vec2(0.,3.))-h)/3.*still;
vec3 l=(vX*uv.x+vY*uv.y)*s;l.z+=dot(g,l.xy);vN=normalize(vec3(n.xy-n.z*g,n.z));
vec3 w=vec3(p+l.xy,h*still+l.z+sin(k*3.14159)*20.+sin(q*3.14159)*(80.+180.*seed)+logo*(5.+beat*20.)*(1.-q));
vC=q>.5?c2:(k<.5?c0:c1);float gl;push(p,gl);vG=(gl+logo*beat*.45)*(1.-q);vQ=q;vP=w;gl_Position=vec4(w.x*D*2./view.x,w.y*D*2./view.y,-w.z/1000.*(D-w.z),D-w.z);}`;
const FRAG = `#version 300 es
precision highp float;in vec3 vC,vN,vP;flat in vec3 vX,vY;in vec2 uv;in float vG,vQ;uniform float D;uniform vec2 dim;out vec4 o;
void main(){vec2 a=abs(uv);vec3 n=vN;if(max(a.x,a.y)>.74)n+=(a.x>a.y?vX*sign(uv.x):vY*sign(uv.y))*.75;n=normalize(n);
vec3 v=normalize(vec3(0.,0.,D)-vP),L=normalize(vec3(-.45,.62,.66)),h=normalize(L+v);float d=max(dot(n,L),0.),s=pow(max(dot(n,h),0.),26.),r=pow(1.-max(dot(n,v),0.),3.);
vec3 c=vC*(.34+.98*d)+vec3(1.,.95,.86)*(s*(.12+.1*dot(vC,vec3(.3,.6,.1)))+r*.05)+(vC*.6+vec3(.1,.09,.075))*vG;
c*=mix(1.,dim.y,(1.-vQ)*(1.-smoothstep(dim.x-50.,dim.x+70.,vP.y)));o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;

// Which jigsaw piece a cell belongs to. The left half mirrors the right, so the cloth stays in balance.
const tabbed = (away, along) => Math.hypot(away + 0.5 - 2, along) < 2.35;
const lean = (m, n, s) => rnd(m * 13.3 + n * 71.7 + s * 7.9) < 0.5;
export function pieceAt(i, j) {
  const m = Math.abs(i); let a = Math.round(m / SIZE), b = Math.round(j / SIZE); const u = m - a * SIZE, v = j - b * SIZE;
  if (a > 0 && tabbed(u + HALF, v) && lean(a, b, 1)) a--; else if (tabbed(HALF - u, v) && !lean(a + 1, b, 1)) a++;
  else if (tabbed(v + HALF, u) && lean(a, b, 2)) b--; else if (tabbed(HALF - v, u) && !lean(a, b + 1, 2)) b++;
  return [i < 0 ? -a : a, b];
}

export async function startGrid({ canvas, emblem, mark, header, say, library, slots, pieces: solved, calm, onSay, onHush, onShelf }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 is not available');
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog); gl.enable(gl.DEPTH_TEST); gl.clearColor(0.02, 0.02, 0.02, 1);
  const U = {}; for (const k of ['t', 'P', 'amp', 'beat', 'beatT', 'D', 'view', 'mid', 'mouse', 'rings', 'dim']) U[k] = gl.getUniformLocation(prog, k);
  const still = gl.createBuffer(), live = gl.createBuffer(); let A = null;
  gl.bindBuffer(gl.ARRAY_BUFFER, still); [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 4, 36]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 52, o); gl.vertexAttribDivisor(i, 1); });
  gl.bindBuffer(gl.ARRAY_BUFFER, live); [[4, 3, 0], [5, 3, 12], [6, 1, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o); gl.vertexAttribDivisor(i, 1); });
  const paper = document.createElement('canvas'), pen = paper.getContext('2d', { willReadFrequently: true }), read = (w, h, draw) => { paper.width = w; paper.height = h; draw(pen, w, h); return pen.getImageData(0, 0, w, h).data; };
  const rings = new Float32Array(12).fill(-9), mid = [0, 0], mouse = [9e3, 9e3, 0], dim = [0, 0.36]; let W = 0, H = 0, D = 1, C = 9, cells = [], byId = new Map(), free = [], shelf = 1, clock = 0, P = 0, ringN = 0, quality = Math.min(devicePixelRatio || 1, 2);

  // The labels on the shelf, drawn once and read back as tiles.
  const label = (kind, w, h) => {
    const px = read(w * 4, h * 4, (g, w, h) => {
      const c = Math.round(Math.min(w, h) * 0.13), s = Math.min(w, h) * 0.7; g.beginPath(); g.moveTo(c, 0); g.lineTo(w - c, 0); g.lineTo(w, c); g.lineTo(w, h); g.lineTo(0, h); g.lineTo(0, c); g.fillStyle = { lightning: '#0C6038', align: '#FFC9BE', next: '#4C463C' }[kind]; g.fill();
      if (kind === 'lightning') { const r = 208 / 288; g.fillStyle = '#E7F5EA'; g.fillRect(w / 2 - s * 0.56, h / 2 - s * 0.58, s * 1.12, s * 1.16); g.drawImage(mark, w / 2 - s * r / 2, h / 2 - s / 2, s * r, s); }
      if (kind === 'align') { g.strokeStyle = '#17131F'; g.lineWidth = s * 0.2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w / 2 - s * 0.4, h / 2 + s * 0.5); g.lineTo(w / 2, h / 2 - s * 0.42); g.lineTo(w / 2 + s * 0.4, h / 2 + s * 0.5); g.stroke(); }
      if (kind === 'next') { const u = s / 17, X = w / 2, Y = h / 2, hole = (e, op, col) => { g.globalCompositeOperation = op; g.fillStyle = col; g.fillRect(X - 7 * u - e, Y - 5 * u - e, 14 * u + 2 * e, 14 * u + 2 * e); g.beginPath(); g.arc(X, Y - 7 * u, 2.6 * u + e, 0, 7); g.fill(); g.beginPath(); g.arc(X + 9 * u, Y + 2 * u, 2.6 * u + e, 0, 7); g.fill(); }; hole(4.5, 'source-over', '#F2E9D8'); hole(0, 'destination-out', '#000'); }
    }), out = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0, n = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const o = ((j * 4 + y) * w * 4 + i * 4 + x) * 4; if (px[o + 3] > 127) { r += px[o]; g += px[o + 1]; b += px[o + 2]; n++; } } if (n > 7) out.push([i, j, [r, g, b].map((v) => Math.pow(v / n / 255, 2.2))]); }
    return out;
  };

  function build() {
    W = innerWidth; H = canvas.clientHeight; D = H / 2 / Math.tan(15 * Math.PI / 180); canvas.width = Math.round(W * quality); canvas.height = Math.round(H * quality); gl.viewport(0, 0, canvas.width, canvas.height);
    const phone = W < 800, base = library.getBoundingClientRect().top, sayTop = say.getBoundingClientRect().top - header.getBoundingClientRect().top, top = phone ? 60 : 64; C = phone ? W / 86 : clamp(W / 160, 8, 13);
    const room = sayTop - top - (phone ? 10 : 0), eh = Math.min(room * (phone ? 0.94 : 0.95), W * 0.74, 640), ew = eh * 0.966; mid[1] = Math.round((H / 2 - top - room / 2) / C) * C; dim[0] = H / 2 - sayTop + 6;
    const nx = Math.ceil(W / C / 2) + 4, ny = Math.ceil(H / C / 2) + 4, en = Math.round(ew / C / 2) * 2 + 1, em = Math.round(eh / C / 2) * 2 + 1, px = read(en * 6, em * 6, (g, w, h) => g.drawImage(emblem, 0, 0, w, h)), my = Math.round(mid[1] / C);
    const ink = (i, j) => { const x = i + (en - 1) / 2, y = my - j + (em - 1) / 2; if (x < 0 || y < 0 || x >= en || y >= em) return 0; let a = 0; for (let v = 0; v < 6; v++) for (let u = 0; u < 6; u++) a += px[((y * 6 + v) * en * 6 + x * 6 + u) * 4 + 3]; return a / 9180; };
    cells = []; byId = new Map();
    for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
      const [a, b] = pieceAt(i, j), id = a + ',' + b, r = pieceAt(i + 1, j), d = pieceAt(i, j - 1), seam = r[0] !== a || r[1] !== b || d[0] !== a || d[1] !== b ? 1 : 0, shade = 0.012 + rnd(a * 31 + b * 57) * 0.008 + rnd(i * 91 + j * 17) * 0.004, cov = ink(i, j), logo = cov > 0.3 ? 0.55 + 0.45 * clamp((cov - 0.3) / 0.3) : 0;
      const dark = [shade * 1.12, shade, shade * 0.84].map((v) => (seam ? v * 0.3 : v)), c = { x: i * C, y: j * C, i, j, u: i - a * SIZE, v: j - b * SIZE, id, seam, logo, dark, hush: logo ? 1 : [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([x, y]) => ink(i + x, j + y) > 0.3), col: logo ? blend(dark, BONE, logo) : dark, n: cells.length };
      cells.push(c); if (!byId.has(id)) byId.set(id, { id, a, b, x: a * SIZE * C, y: b * SIZE * C, list: [], state: 0 }); byId.get(id).list.push(c);
    }
    // Pieces open for solving: in view, clear of the words, and not over the body of the scarab. Nearest the wings first, both sides in turn.
    free = [...byId.values()].filter((p) => p.a !== 0 && Math.abs(p.x) < W / 2 + C * (phone ? 2 : 1) && p.y + C * (phone ? 1 : HALF) < H / 2 - (phone ? 44 : 58) && p.y - C * HALF > dim[0] && p.list.filter((c) => c.logo).length < p.list.length * (phone ? 0.4 : 0.3));
    free.sort((p, q) => Math.hypot(p.x, p.y - mid[1]) - Math.hypot(q.x, q.y - mid[1]) || p.a - q.a);
    // Where every tile goes on the shelf.
    shelf = base - header.getBoundingClientRect().top; const spots = [], rects = slots.map((e) => { const r = e.getBoundingClientRect(); return { kind: e.dataset.slot, x: r.left, y: r.top - base, w: r.width, h: r.height }; }), size = Math.sqrt(rects.reduce((s, r) => s + r.w * r.h, 0) / cells.length / 0.97);
    for (const r of rects) { const w = Math.floor(r.w / size), h = Math.floor(r.h / size), ox = r.x + (phone ? 0 : (r.w - w * size) / 2), oy = r.y + (r.h - h * size) / 2; for (const [i, j, col] of label(r.kind, w, h)) spots.push([ox + (i + 0.5) * size - W / 2, H / 2 - oy - (j + 0.5) * size, size, col]); }
    spots.sort((a, b) => a[0] - b[0]); const order = cells.map((c) => [c, c.x + (rnd(c.n) - 0.5) * W * 0.3]).sort((a, b) => a[1] - b[1]), S = new Float32Array(cells.length * 13); A = new Float32Array(cells.length * 7); let was = -1;
    order.forEach(([c], n) => { const k = Math.floor(n * spots.length / order.length), s = spots[k]; S.set([c.x, c.y, C, s[0], s[1], k === was ? 0 : s[2], ...s[3], c.logo, c.logo ? 0 : c.seam, rnd(c.n + 77), Math.floor(rnd(c.n + 5) * 2) * Math.PI / 2], c.n * 13); was = k; });
    for (const c of cells) A.set([...(c.logo && !calm && clock < 1 ? c.dark : c.col), ...c.col, c.logo && !calm && clock < 1 ? 0.3 + Math.hypot(c.x, c.y - mid[1]) / 420 : -9], c.n * 7);
    gl.bindBuffer(gl.ARRAY_BUFFER, still); gl.bufferData(gl.ARRAY_BUFFER, S, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferData(gl.ARRAY_BUFFER, A, gl.DYNAMIC_DRAW);
  }
  const flip = (c, col, when) => { const o = c.n * 7; A.copyWithin(o, o + 3, o + 6); A.set(col, o + 3); A[o + 6] = when; gl.bufferSubData(gl.ARRAY_BUFFER, o * 4, A, o, 7); };
  const ring = (x, y, t) => { rings.set([x, y, t], (ringN++ % 4) * 3); };

  // Beside the scarab the pattern goes quiet, so its lines stay clear.
  // A solved piece is woven row by row, the shuttle going left then right, in its weaver's own pattern.
  function weavePiece(p, item, t) {
    p.item = item; p.state = item.open ? 2 : 1; const draft = weave(item.by || item.text), tool = TOOLS[item.tool] || TOOLS.fabric, ground = rgb(tool.ground), thread = rgb(tool.thread);
    for (const c of p.list) { const row = HALF + 4 - c.v, along = row % 2 ? c.u : -c.u; let col;
      if (item.open) col = c.seam ? BONE : [0.004, 0.004, 0.0035]; else col = draft(c.u, c.v) ? (c.hush ? blend(ground, thread, 0.12) : thread) : ground; if (c.logo) col = blend(col, BONE, c.logo); else if (!item.open && c.seam) col = ground.map((v) => v * 0.35);
      flip(c, col, t + row * 0.055 + (along + 10) * 0.012); }
  }
  let turn = 0, next = 4.6, shown = null, mineItem = null, seeded = 0, twitch = 0, last = 0, held = false; const SEED = 4, most = () => Math.min(solved.length, Math.max(2, free.length - 1));
  const tell = (p, hold) => { onSay(p.item, { x: p.x + W / 2, y: H / 2 - p.y, half: C * (HALF + 3) }); shown = clock + hold; };
  const solve = (p, t, quiet) => { weavePiece(p, solved[turn++ % solved.length], t); if (!quiet) { ring(p.x, p.y, t); tell(p, 3.4); } };
  build();

  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const n = Math.floor((clock - 1.6) / 2.6), u = clock - 1.6 - n * 2.6, on = !calm && clock > 1.6;
    gl.uniform1f(U.t, clock); gl.uniform1f(U.P, calm ? (P > 0.5 ? 1 : 0) : P); gl.uniform1f(U.amp, calm ? 0.35 : 1); gl.uniform1f(U.beat, on ? Math.exp(-(((u - 0.12) / 0.09) ** 2)) + 0.55 * Math.exp(-(((u - 0.42) / 0.11) ** 2)) : 0); gl.uniform1f(U.beatT, on ? 1.7 + n * 2.6 : -9); gl.uniform1f(U.D, D); gl.uniform2f(U.view, W, H); gl.uniform2fv(U.mid, mid); gl.uniform3fv(U.mouse, mouse); gl.uniform3fv(U.rings, rings); gl.uniform2fv(U.dim, dim);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, cells.length);
  }
  function step(dt, t) {
    clock = t; const top = scrollY; shelf = library.offsetTop; if (top > shelf + H) return; const s = clamp(top / shelf); P += (s - P) * (calm ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(s - P) < 0.001) P = s;
    canvas.style.transform = top > shelf ? `translateY(${shelf - top}px)` : ''; say.style.opacity = calm ? '' : clamp(1.15 - P * 3.4); onShelf(P > 0.86);
    if (P < 0.04) {
      if (seeded < SEED && t > 2.2 + seeded * 0.35) { const p = free.find((p) => !p.state); seeded++; if (p) solve(p, t, true); }
      if (t > next && seeded >= SEED) { next = t + 4.6; const p = free.find((p) => !p.state), done = free.filter((p) => p.state === 1); if (p && done.length < most()) solve(p, t); else if (done.length) { const q = done[Math.floor(rnd(Math.floor(t)) * done.length)]; ring(q.x, q.y, t); tell(q, 3.4); } }
      if (!calm) { twitch += dt * 26; while (twitch > 1) { twitch--; const c = cells[Math.floor(Math.random() * cells.length)]; if (!c.logo && !c.seam && !byId.get(c.id).state) { const v = 0.011 + Math.random() * 0.028; flip(c, [v * 1.12, v, v * 0.84], t); } } }
    }
    if (shown && (t > shown || P > 0.04)) { shown = null; onHush(); } draw();
  }

  // Tap the cloth and you might hit one yourself.
  let from = null; const spot = (e) => [e.clientX - W / 2, H / 2 - e.clientY];
  header.addEventListener('click', (e) => { if (e.target.closest('a,button,input,p,h1')) return; const [x, y] = spot(e), [a, b] = pieceAt(Math.round(x / C), Math.round(y / C)), p = byId.get(a + ',' + b); ring(x, y, clock); if (!p) return; if (p.state) tell(p, 4); else if (free.includes(p)) solve(p, clock + 0.05); if (!calm) next = clock + 5; if (calm) step(1, clock + 2); });
  if (matchMedia('(hover:hover)').matches && !calm) { header.addEventListener('pointermove', (e) => { [mouse[0], mouse[1]] = spot(e); mouse[2] = 1; }); header.addEventListener('pointerleave', () => { mouse[2] = 0; }); }
  let size = [innerWidth, innerHeight], wait = 0; addEventListener('resize', () => { if (innerWidth === size[0] && Math.abs(innerHeight - size[1]) < 130) return; clearTimeout(wait); wait = setTimeout(() => { size = [innerWidth, innerHeight]; const n = Math.max(SEED, free.filter((p) => p.state === 1).length); build(); seeded = SEED; turn = 0; free.slice(0, Math.min(n, most())).forEach((p) => solve(p, clock - 9, true)); if (mineItem) weavePiece(free.find((p) => !p.state) || free[0], mineItem, clock - 9); step(1, clock); }, 180); });

  const api = {
    // The visitor's problem: an empty place everyone can see is missing.
    add(item) { mineItem = item; const p = free.find((p) => p.state === 2 && p.item.mine) || free.find((p) => !p.state) || free[free.length - 1]; weavePiece(p, { ...item, open: true, mine: true }, clock); ring(p.x, p.y, clock); tell(p, 8); if (!calm) next = clock + 8.6; if (calm) step(1, clock + 2); },
    // Problems other people sent in, once approved.
    open(items) { for (const item of items.slice(0, Math.floor(free.length * 0.2))) { const p = free.filter((p) => !p.state).at(solved.length - free.filter((p) => p.state === 1).length + 1) || free.findLast((p) => !p.state); if (p) weavePiece(p, { ...item, open: true }, clock); } if (calm) step(1, clock + 2); },
    seek(t, dt = 0.033) { held = true; step(dt, t); }, info: () => ({ tiles: cells.length, free: free.length, solved: free.filter((p) => p.state === 1).length, C, P, clock, quality })
  };
  if (calm) { seeded = SEED; next = Infinity; free.slice(0, most()).forEach((p) => solve(p, 0, true)); step(1, 3); addEventListener('scroll', () => step(1, clock), { passive: true }); return api; }
  let slow = 0, seen = 0; const loop = (n) => { if (held) return; const dt = last ? Math.min(0.05, (n - last) / 1000) : 0; last = n; if (!document.hidden) step(dt, clock + dt); if (dt && clock > 1 && scrollY < shelf) { seen++; if (dt > 0.024) slow++; if (seen > 60) { if (slow > 25 && quality > 1) { quality = Math.max(1, quality * 0.75); canvas.width = Math.round(W * quality); canvas.height = Math.round(H * quality); gl.viewport(0, 0, canvas.width, canvas.height); } seen = slow = 0; } } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  return api;
}
