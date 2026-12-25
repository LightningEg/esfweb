// What the drawn scenes share: a screen to draw one shader on, and a way to turn a flat drawing into something with edges to carve.
const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
export const lin = (c) => c.map((v) => (v / 255) ** 2.2), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const program = (gl, vert, frag) => { const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, HEAD + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; }, p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, vert)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p); return { p, U: new Proxy({}, { get: (o, k) => (k in o ? o[k] : (o[k] = gl.getUniformLocation(p, k))) }) }; };
export const context = (canvas) => { const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 is not available'); gl.bindVertexArray(gl.createVertexArray()); return gl; };
export function screen_(canvas, frag) {
  const gl = context(canvas), { U } = program(gl, 'void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}', frag), tex = [];
  return { gl, U, load(i, d, w, h) { gl.activeTexture(gl.TEXTURE0 + i); if (!tex[i]) { tex[i] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[i]); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, w, h, 0, gl.RG, gl.FLOAT, d); } };
}
// How far each point is from the edge of what was drawn: more than 0 inside, less outside. Felzenszwalb and Huttenlocher, with the soft edge kept.
export function edges(alpha, w, h) {
  const far = 1e9, n = Math.max(w, h), all = w * h, inside = new Float32Array(all), out = new Float32Array(all), f = new Float64Array(n), z = new Float64Array(n + 1), v = new Int32Array(n);
  for (let i = 0; i < all; i++) { const a = alpha[i * 4 + 3] / 255; out[i] = a >= 1 ? 0 : a <= 0 ? far : Math.max(0, 0.5 - a) ** 2; inside[i] = a >= 1 ? far : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2; }
  const pass = (g, at, step, n) => { let k = 0; for (let q = 0; q < n; q++) f[q] = g[at + q * step]; v[0] = 0; z[0] = -far; z[1] = far; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = far; } for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; const r = q - v[j]; g[at + q * step] = f[v[j]] + r * r; } };
  for (const g of [inside, out]) { for (let x = 0; x < w; x++) pass(g, x, w, h); for (let y = 0; y < h; y++) pass(g, y * w, 1, w); }
  for (let i = 0; i < all; i++) inside[i] = Math.sqrt(inside[i]) - Math.sqrt(out[i]); return inside;
}
