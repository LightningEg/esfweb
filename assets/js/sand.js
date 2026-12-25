// Align as sand on a drum. Strike it with a habit and the grains jump, then slide to the lines that stay still. Each value has its own figure.
const J = (n, x) => { let s = 0; for (let i = 0; i < 48; i++) { const a = ((i + 0.5) * Math.PI) / 48; s += Math.cos(n * a - x * Math.sin(a)); } return s / 48; };
const table = (n, k) => { const T = Float64Array.from({ length: 1300 }, (_, i) => J(n, (k * i) / 1000)); return (r) => { const q = r * 1000, i = Math.min(1298, q | 0); return T[i] + (T[i + 1] - T[i]) * (q - i); }; };
// Two ways a plate can move. Round: the real modes of a drum, rings and petals added up. Star: waves crossing from n sides.
const round = (parts) => { const all = parts.map(([m, k, a]) => [m, table(m, k), a]); return (x, y) => { const r = Math.hypot(x, y), t = Math.atan2(y, x) + Math.PI / 2; let s = 0; for (const [m, f, a] of all) s += a * f(r) * Math.cos(m * t); return s; }; };
const star = (n, k, lift) => (x, y) => { let s = lift; for (let j = 0; j < n; j++) { const t = (j * Math.PI) / n; s += Math.cos(k * (x * Math.cos(t) + y * Math.sin(t))) / n; } return s; };
export const TONES = [
  { habit: 'Meditate', vital: 'Calm', value: 'Health', hue: '#FF7F66', sides: 6, plate: () => round([[0, 26, 1], [6, 26, 1.4], [12, 26, 1.6]]) },
  { habit: 'Exercise', vital: 'Energy', value: 'Ambition', hue: '#93A6FF', sides: 8, plate: () => star(4, 30, 0.05) },
  { habit: 'Read', vital: 'Focus', value: 'Curiosity', hue: '#FFCD57', sides: 12, plate: () => star(6, 34, 0.03) }
];
export const HEART = 0.25; // the still middle, where the word goes
const random = (seed) => () => { seed = (seed + 0x9e3779b9) | 0; let h = seed; h = Math.imul(h ^ (h >>> 16), 0x21f0aaad); h = Math.imul(h ^ (h >>> 15), 0x735a2d97); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
// Where n grains come to rest, on a plate of radius one: where it doesn't move. One side is worked out and turned round the rest.
export function figure(n, tone) {
  const out = new Float32Array(n * 2), next = random(tone.sides * 977), f = tone.plate(), e = 1e-3, one = []; let tries = 0;
  while (one.length < Math.ceil(n / tone.sides) && tries++ < n) {
    let r = Math.sqrt(HEART * HEART + next() * (1 - HEART * HEART)), t = next() * 6.28318, x = r * Math.cos(t), y = r * Math.sin(t);
    for (let q = 0; q < 9; q++) { const v = f(x, y), a = (f(x + e, y) - v) / e, b = (f(x, y + e) - v) / e, m = v / (a * a + b * b + 1.5), z = Math.min(1, 0.04 / (Math.hypot(a, b) * Math.abs(m) + 1e-9)); x -= m * a * z; y -= m * b * z; }
    r = Math.hypot(x, y); if (r < 1 && r > HEART && Math.abs(f(x, y)) < 0.05) one.push([x, y]);
  }
  for (let i = 0; i < n; i++) {
    if (next() < 0.04) { const t = next() * 6.28318; out[i * 2] = Math.cos(t) * 1.03; out[i * 2 + 1] = Math.sin(t) * 1.03; continue; } // the rim
    const [x, y] = one[Math.floor(i / tone.sides) % one.length], t = ((i % tone.sides) * 6.28318) / tone.sides, c = Math.cos(t), s = Math.sin(t), loose = next() < 0.3 ? 0.028 : 0.009;
    out[i * 2] = x * c - y * s + (next() + next() - 1) * loose; out[i * 2 + 1] = x * s + y * c + (next() + next() - 1) * loose;
  }
  return out;
}
// The skin of the drum, glowing under the sand: it swells between the lines and shines along them.
const VERT = `#version 300 es
uniform vec2 view;uniform vec3 drum;out vec2 at;
void main(){at=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*1.25;gl_Position=vec4((drum.xy+at*drum.z)*2./view,0.,1.);}`;
const FRAG = `#version 300 es
precision highp float;uniform sampler2D plates;uniform float t,show;uniform vec3 fig,hueA,hueB;in vec2 at;out vec4 o;
float bell(float x){return exp(-x*x);}
vec4 skin(float f,vec3 hue,float r,float lines){if(f<-.5)return vec4(hue*.05,1.);int i=int(f+.5);vec3 s=texture(plates,at*.5+.5).rgb*2.-1.;float v=i==0?s.r:i==1?s.g:s.b,mid=smoothstep(.2,.29,r);
return vec4(hue*(.045+.17*mid*max(0.,v*sin(t*1.5-r*2.))+.34*lines*mid*exp(-abs(v)*11.)+.1*lines*exp(-abs(v)*3.5)),1.);}
void main(){float r=length(at),age=t-fig.z,inside=1.-smoothstep(1.,1.03,r),front=smoothstep(-.12,.12,age*1.15-r);
vec3 c=mix(skin(fig.x,hueA,r,1.-smoothstep(0.,.25,age)).rgb,skin(fig.y,hueB,r,smoothstep(.9,2.2,age)).rgb,front)*inside*(1.-.35*r*r);
c+=hueB*(bell((r-age*1.15)/.07)*.5*exp(-age*.9)*step(0.,age)+bell((r-1.03)/.018)*.32+bell((r-1.03)/.1)*.07+bell(r/.42)*.05);
o=vec4(c*show*(1.-smoothstep(1.06,1.22,r)),0.);}`;
export function skin(gl, link) {
  const N = 192, px = new Uint8Array(N * N * 4), prog = link(VERT, FRAG), U = Object.fromEntries(['view', 'drum', 't', 'show', 'fig', 'hueA', 'hueB'].map((k) => [k, gl.getUniformLocation(prog, k)])), vao = gl.createVertexArray(), tex = gl.createTexture();
  TONES.forEach((o, c) => { const f = o.plate(), v = new Float32Array(N * N); let top = 0; for (let i = 0; i < N * N; i++) { v[i] = f(((i % N) + 0.5) / N * 2 - 1, (Math.floor(i / N) + 0.5) / N * 2 - 1); const r = Math.hypot((i % N) / N * 2 - 1, Math.floor(i / N) / N * 2 - 1); if (r > HEART && r < 1) top = Math.max(top, Math.abs(v[i])); } for (let i = 0; i < N * N; i++) px[i * 4 + c] = Math.max(0, Math.min(255, Math.round((v[i] / top) * 127.5 + 127.5))); });
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return (t, show, W, H, drum, tone, a, b) => {
    if (show <= 0) return; gl.useProgram(prog); gl.bindVertexArray(vao); gl.bindTexture(gl.TEXTURE_2D, tex); gl.disable(gl.DEPTH_TEST); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform2f(U.view, W, H); gl.uniform3fv(U.drum, drum); gl.uniform1f(U.t, t); gl.uniform1f(U.show, show); gl.uniform3f(U.fig, tone.from, tone.to, tone.at); gl.uniform3fv(U.hueA, a); gl.uniform3fv(U.hueB, b); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(null);
  };
}
