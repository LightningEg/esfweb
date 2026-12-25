// The whole page is one cloth of small tiles. A tile nobody has reached is black; when something is solved, its tiles turn over to colour.
// The canvas lies on the page and scrolls with it, so what is woven stays exactly where the words beside it are.
const VERT = `#version 300 es
precision highp float;precision highp int;
uniform highp sampler2D A,B,T;uniform vec2 view;uniform vec4 ring[6];uniform vec3 hand;uniform float C,top,t,still;uniform int cols,row0;
out vec2 uv;out vec4 dye;out float light;flat out int way;
vec2 fold(vec2 p,vec2 d,float len,float speed,float high){return d*cos(dot(p,d)*6.28318/len+t*speed*still)*high;}
void main(){
ivec2 c=ivec2(gl_InstanceID%cols,row0+gl_InstanceID/cols);vec2 p=(vec2(c)+.5)*C;vec4 a=texelFetch(A,c,0),b=texelFetch(B,c,0);float k=clamp((t-texelFetch(T,c,0).r)/.6,0.,1.);
vec2 g=fold(p,vec2(.83,.55),690.,.33,.42)+fold(p,vec2(-.5,.86),470.,-.27,.34)+fold(p,vec2(.24,.97),1130.,.2,.4)+fold(p,vec2(.97,-.2),283.,.41,.13);
for(int i=0;i<6;i++){float age=t-ring[i].z;if(age<0.||age>2.6)continue;vec2 d=p-ring[i].xy;float r=length(d)+.01,q=(r-age*560.)/54.;g-=d/r*q*exp(-q*q)*exp(-age*1.5)*ring[i].w;}
vec2 e=p-hand.xy;g+=e*.011*exp(-dot(e,e)/9000.)*hand.z;
float turn=sin(k*3.14159),lit=mix(a.a,b.a,step(.5,k));dye=k<.5?a:b;light=1.+dot(g,vec2(-.52,-.74))*mix(.8,.24,lit)+turn*.7;
uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;way=(c.x+c.y)&1;vec2 half_=vec2(C*.462)*(1.+turn*.3);half_.y*=max(.06,abs(cos(k*3.14159)));
p+=uv*half_-g*C*.62;p.y-=top;gl_Position=vec4(p.x*2./view.x-1.,1.-p.y*2./view.y,turn*-.5,1.);}`;
const FRAG = `#version 300 es
precision mediump float;in vec2 uv;in vec4 dye;in float light;flat in int way;out vec4 o;
void main(){float across=way==0?uv.y:uv.x,yarn=1.1-.3*across*across,edge=smoothstep(.72,1.,max(-uv.x,-uv.y))*.16-smoothstep(.72,1.,max(uv.x,uv.y))*.2;
o=vec4(dye.rgb*light*mix(1.,yarn,mix(.75,1.,dye.a))*(1.+edge),1.);}`;
const noise = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function startCloth({ canvas, calm = false }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 is not available');
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  const U = Object.fromEntries(['A', 'B', 'T', 'view', 'ring', 'hand', 'C', 'top', 't', 'still', 'cols', 'row0'].map((k) => [k, gl.getUniformLocation(prog, k)])), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const tex = [0, 1, 2].map((i) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return x; });
  gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.T, 2); gl.uniform1f(U.still, calm ? 0 : 1); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const patches = [], rings = new Float32Array(24).fill(-99), hand = [0, 0, 0]; let W = 0, H = 0, C = 8, cols = 0, rows = 0, base = null, A = null, B = null, T = null, dirty = null, top = 0, ringN = 0, clock = 0, began = 0, dpr = 1, slow = 0, last = 0, tall = 0, asked = true;
  let stale = false; const watch = new ResizeObserver(() => { stale = true; }), scroll = () => window.scrollY, mark = (y) => { dirty = dirty ? [Math.min(dirty[0], y), Math.max(dirty[1], y)] : [y, y]; asked = true; };
  const put = (x, y, d, when) => {
    if (x < 0 || y < 0 || x >= cols || y >= rows) return; const i = y * cols + x, o = i * 4, r = d ? d[0] : base[i], g = d ? d[1] : base[i] * 0.97, b = d ? d[2] : base[i] * 0.94, a = d ? 255 : 0; if (when > 0 && Math.abs(B[o] - r) + Math.abs(B[o + 1] - g) + Math.abs(B[o + 2] - b) < 3) return;
    for (let k = 0; k < 4; k++) A[o + k] = B[o + k]; B[o] = r; B[o + 1] = g; B[o + 2] = b; B[o + 3] = a; T[i] = when; mark(y);
  };
  function lay(p, how) { // how: 'now' puts it there, otherwise its tiles turn over in order
    const { x, y, w, h } = p.at; if (!w || !h) return; const f = p.on ? p.paint(w, h, C) : () => null, flip = how !== 'now' && !calm; for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) put(x + u, y + v, f(u, v), flip ? clock + 0.02 + p.order(u, v, w, h) : -9);
  }
  function build() {
    stale = false;
    W = document.documentElement.clientWidth; H = innerHeight; tall = document.documentElement.scrollHeight; cols = Math.round(W / (W < 800 ? 5.4 + W / 1300 : Math.min(11, 7 + W / 640))); if (!(cols % 2)) cols++; C = W / cols; rows = Math.ceil(tall / C) + 1; const n = cols * rows;
    base = new Float32Array(n); for (let i = 0; i < n; i++) base[i] = 25 + noise(i) * 5 + (noise(i * 3.1) > 0.985 ? 9 : 0);
    const box = (e) => { const r = e.getBoundingClientRect(), y = r.top + scroll(); return { x: Math.round(r.left / C), y: Math.round(y / C), w: r.width ? Math.max(1, Math.round(r.width / C)) : 0, h: r.height ? Math.max(1, Math.round(r.height / C)) : 0 }; };
    for (const e of document.querySelectorAll('[data-quiet]')) { const b = box(e), f = 5; for (let y = b.y - f; y < b.y + b.h + f; y++) for (let x = b.x - f; x < b.x + b.w + f; x++) { if (x < 0 || y < 0 || x >= cols || y >= rows) continue; const d = Math.max(b.x - x, x - b.x - b.w + 1, b.y - y, y - b.y - b.h + 1, 0), i = y * cols + x; base[i] = Math.min(base[i], 30 * (0.42 + 0.58 * Math.min(1, d / f))); } }
    A = new Uint8Array(n * 4); B = new Uint8Array(n * 4); T = new Float32Array(n).fill(-9); for (let i = 0; i < n; i++) { B[i * 4] = base[i]; B[i * 4 + 1] = base[i] * 0.97; B[i * 4 + 2] = base[i] * 0.94; } A.set(B);
    for (const p of patches) { p.at = box(p.el); if (p.place && p.at.w) p.place(p.at, C); if (p.on) lay(p, clock - p.asked < 0.2 ? '' : 'now'); }
    [[A, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], [B, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], [T, gl.R32F, gl.RED, gl.FLOAT]].forEach(([d, inner, f, type], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, inner, cols, rows, 0, f, type, d); }); dirty = null; size(); asked = true;
  }
  const deep = () => Math.min(tall, Math.ceil(Math.max(H, screen.height > 1000 && W < 800 ? H : H) * 1.7));
  function size() { const h = deep(), w = Math.round(W * dpr), v = Math.round(h * dpr); canvas.style.height = h + 'px'; if (canvas.width !== w || canvas.height !== v) { canvas.width = w; canvas.height = v; } gl.viewport(0, 0, w, v); top = NaN; }
  function draw() {
    const h = deep(), want = Math.max(0, Math.min(tall - h, scroll() - (h - H) / 2)), lead = (h - H) / 2; if (!(Math.abs(top - want) < lead * 0.55) || (want !== top && (want === 0 || want === tall - h))) { top = Math.round(want); canvas.style.transform = `translateY(${top}px)`; asked = true; }
    if (dirty) { const [a, b] = dirty, n = b - a + 1; [[A, gl.RGBA, gl.UNSIGNED_BYTE, 4], [B, gl.RGBA, gl.UNSIGNED_BYTE, 4], [T, gl.RED, gl.FLOAT, 1]].forEach(([d, f, type, k], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, a, cols, n, f, type, d.subarray(a * cols * k, (b + 1) * cols * k)); }); dirty = null; }
    if (calm && !asked) return; asked = false; const row0 = Math.max(0, Math.floor(top / C) - 2), n = Math.min(rows, Math.ceil((top + h) / C) + 2) - row0; gl.clearColor(0.022, 0.021, 0.02, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(U.view, W, h); gl.uniform1f(U.C, C); gl.uniform1f(U.top, top); gl.uniform1f(U.t, clock); gl.uniform1i(U.cols, cols); gl.uniform1i(U.row0, row0); gl.uniform4fv(U.ring, rings); gl.uniform3fv(U.hand, hand); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, cols * n);
  }
  const ring = (x, y, power = 1) => { if (!calm) rings.set([x, y, clock, power], (ringN++ % 6) * 4); };
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) { last = 0; return; } if (!began) began = now; clock = (now - began) / 1000; const gap = last ? now - last : 16; last = now;
    if (stale || Math.abs(document.documentElement.scrollHeight - tall) > 1 || document.documentElement.clientWidth !== W) build(); else if (Math.abs(innerHeight - H) > 140) { H = innerHeight; size(); }
    for (const p of patches) if (!p.on && p.at.h && p.ready !== false && p.at.y * C < scroll() + H * 0.86 && (p.at.y + p.at.h) * C > scroll() + H * 0.08) { p.on = true; lay(p); if (p.shown) p.shown(clock); }
    slow = gap > 30 && gap < 200 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 24 && dpr > 1) { dpr = Math.max(1, dpr - 0.5); slow = 0; size(); }
    draw();
  }
  dpr = Math.min(devicePixelRatio || 1, 2); if (!canvas.isConnected) throw new Error('no canvas');
  addEventListener('pointerdown', (e) => ring(e.clientX, e.clientY + scroll(), 0.9), { passive: true }); addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { hand[0] = e.clientX; hand[1] = e.clientY + scroll(); hand[2] = calm ? 0 : 1; } }, { passive: true });
  return {
    start() { build(); requestAnimationFrame(frame); }, ring, put, get clock() { return clock; }, get tile() { return C; }, get cols() { return cols; }, get rows() { return rows; },
    // Weave something over an element. `paint(w, h)` gives, for each tile, its colour, or nothing where the cloth stays black.
    weave(el, paint, { order = (x, y, w, h) => Math.hypot(x - w / 2, y - h / 2) * 0.016, place, shown, ready } = {}) { const p = { el, paint, order, place, shown, ready, on: false, asked: -9, at: { x: 0, y: 0, w: 1, h: 1 }, again: (next) => { if (next) p.paint = next; p.asked = clock; if (p.on && B) lay(p); }, set: () => { if (p.on && B) lay(p, 'now'); } }; patches.push(p); watch.observe(el); return p; },
    rebuild: () => { if (W) build(); }
  };
}
