// Align as silk. Each habit is one point of white light. It splits into the colours of what it feeds, runs through how the day felt,
// and opens out into the values it adds up to. When a pulse arrives, that value rings. What no habit feeds stays faint.
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const VALUES = [['Health', '#FF7A60'], ['Ambition', '#8C9FFF'], ['Curiosity', '#FFCB4A']], VITALS = [['Stress', [0]], ['Energy', [0, 1]], ['Discipline', [1]], ['Focus', [1]], ['Growth', [1, 2]], ['Learning', [2]]], HABITS = [['Meditate', [0]], ['Exercise', [1]], ['Read', [0, 3, 5]]];
const STEPS = 72, RINGS = 11;
export function plan({ x, w, top, low, r, gap, strands, phone }) {
  const mid = top + (low - top) * 0.55, across = (i, n, wide) => x + ((i + 0.5) / n - 0.5) * wide, V = VALUES.map((_, i) => across(i, 3, w * (phone ? 0.98 : 1))), M = VITALS.map((_, i) => across(i, 6, w * 1.14)), B = HABITS.map((_, i) => across(i, 3, w * 0.8)), hue = VALUES.map(([, h]) => rgb(h)), out = [], roads = [], names = [];
  const fed = VITALS.map((_, v) => HABITS.map(([, f]) => (f.includes(v) ? 1 : 0))), add = (ends, s, belly, phase, kind, col, feeds) => out.push(...ends, s, belly, phase, kind, ...col, ...feeds);
  VALUES.forEach(([text], i) => { names.push({ text, x: V[i], y: top + r + gap * 0.5, kind: 'value' }); const feeds = [0, 1, 2].map((h) => (VITALS.some(([, ts], v) => ts.includes(i) && fed[v][h]) ? 1 : 0)); for (let k = 0; k < RINGS; k++) add([V[i], top, r * (0.12 + 0.88 * (k + 1) / RINGS), 0], k / RINGS, 0, i * 2.1 + k * 0.55, 2, hue[i], feeds); });
  VITALS.forEach(([text, ts], v) => {
    names.push({ text, x: M[v], y: mid, kind: 'vital' }); const half = Math.min(gap * 0.9, w * 0.075);
    ts.forEach((t, j) => { const mates = VITALS.map(([, q], k) => (q.includes(t) ? k : -1)).filter((k) => k >= 0), n = mates.indexOf(v), N = strands; for (let k = 0; k < N; k++) { const s = (k + 0.5) / N * 2 - 1, a = -1 + 2 * (n + (s * 0.96 + 1) / 2) / mates.length, X = a * r * 0.985, from = ts.length > 1 ? (j - 0.5) * half + s * half * 0.5 : s * half; add([M[v] + from, mid + gap * 0.52, V[t] + X, top - Math.sqrt(Math.max(0, r * r - X * X)) - 1], s, Math.min(r * 0.5, 20), v * 1.7 + t, 1, hue[t], fed[v]); } roads.push([M[v], mid + gap * 0.5, V[t], top - r * 0.7, hue[t], fed[v].some(Boolean) ? 1 : 0.2]); });
  });
  HABITS.forEach(([text, f], h) => {
    names.push({ text, x: B[h], y: low - gap * 0.35, kind: 'habit' }); const feeds = [0, 1, 2].map((k) => (k === h ? 1 : 0));
    f.forEach((v, j) => { const mates = HABITS.map(([, q], k) => (q.includes(v) ? k : -1)).filter((k) => k >= 0), n = mates.indexOf(h), half = Math.min(gap * 0.9, w * 0.075), col = hue[VITALS[v][1][0]], two = VITALS[v][1]; for (let k = 0; k < strands; k++) { const s = (k + 0.5) / strands * 2 - 1, a = -1 + 2 * (n + (s + 1) / 2) / mates.length; add([B[h] + (j - (f.length - 1) / 2) * 1.5 + s * 1.2, low, M[v] + a * half, mid - gap * 0.52], s, Math.min(r * 0.6, 24), h * 2.3 + j, 0, two.length > 1 && s > 0 ? hue[two[1]] : col, feeds); } roads.push([B[h], low, M[v], mid - gap * 0.5, col, 1.3]); });
  });
  return { strands: new Float32Array(out), roads, names };
}
const VERT = `#version 300 es
precision highp float;layout(location=0) in vec2 at;layout(location=1) in vec4 ends;layout(location=2) in vec4 how;layout(location=3) in vec3 col;layout(location=4) in vec3 feed;
uniform float t,P,px,still;uniform vec2 view;out float vS;out vec3 vC;
float when(int h){return mod(t-float(h)*2.1-1.2,6.3);}
vec2 road(float u){if(how.w>1.5){float a=u*6.28318,hit=0.;for(int h=0;h<3;h++)if(feed[h]>.5){float q=when(h)-2.75;if(q>0.)hit+=exp(-q*1.5)*min(1.,q*7.);}
float r=ends.z*(1.+.018*sin(t*1.5-how.x*5.+how.z)+hit*(.05+.07*sin(how.x*11.-t*9.)));r+=ends.z*hit*.045*sin(a*6.+t*2.+how.z);return ends.xy+r*vec2(cos(a),sin(a));}
float belly=sin(3.14159*u),e=mix(u*u*(3.-2.*u),u*u*u*(u*(u*6.-15.)+10.),.55),tw=how.z+u*3.6-t*.32;
float hot=0.;for(int h=0;h<3;h++)if(feed[h]>.5){float d=when(h)/1.35-(how.w>.5?1.05:0.)-u;hot+=exp(-d*d*22.);}
float x=mix(ends.x,ends.z,e)+belly*(how.x*how.y*cos(tw)+sin(u*4.2-t*.8+how.z)*how.y*.22)+belly*hot*sin(u*46.-t*24.+how.x*1.4)*(1.6+how.y*.07);return vec2(x,mix(ends.y,ends.w,u));}
void main(){float u=at.x,b;vec2 p=road(u),d=road(u+.004)-road(u-.004);float len=length(d);vec2 n=len>1e-4?vec2(-d.y,d.x)/len:vec2(1.,0.);
float a=0.,front=clamp((P-1.3)*3.4,0.,2.2),gone=1.-clamp((P-2.02)*3.2,0.,1.),any=feed.x+feed.y+feed.z;vec3 c=col;
if(how.w>1.5){a=mix(.3,.78,how.x)*clamp(front*3.-4.6-how.x*.5,0.,1.);float hit=0.;for(int h=0;h<3;h++)if(feed[h]>.5){float q=when(h)-2.75;if(q>0.)hit+=exp(-q*1.3);}a*=1.+hit*.9;c=mix(col,vec3(1.),.25*hit*(1.-how.x));}
else{float leg=how.w>.5?1.:0.,twist=abs(sin(how.z+u*3.6-t*.32+how.x*.9)),hot=0.;for(int h=0;h<3;h++)if(feed[h]>.5){float q=when(h)/1.35-leg*1.05-u;hot+=exp(-q*q*(q>0.?26.:150.));}
a=(any>.5?.34+.3*twist:.13+.06*twist)*smoothstep(0.,.09,u+(leg<.5?.09:0.))*(1.-smoothstep(.9,1.,u)*(leg>.5?.35:1.))*smoothstep(0.,.12,front-leg-u);a+=hot*.62*smoothstep(0.,.05,front-leg-u);if(leg<.5)c=mix(vec3(1.,.97,.9),col,smoothstep(.02,.55,u));c=mix(c,vec3(1.),hot*.35);}
vC=c*a*gone;vS=at.y;p+=n*at.y*px;gl_Position=vec4(p*2./view,0.,1.);}`;
const FRAG = `#version 300 es
precision highp float;in float vS;in vec3 vC;out vec4 o;void main(){o=vec4(vC*(1.-smoothstep(.3,1.,abs(vS))),1.);}`;
export function threads(gl, link) {
  const prog = link(VERT, FRAG), U = Object.fromEntries(['t', 'P', 'px', 'still', 'view'].map((k) => [k, gl.getUniformLocation(prog, k)])), vao = gl.createVertexArray(), strip = gl.createBuffer(), each = gl.createBuffer(); let n = 0;
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: (STEPS + 1) * 4 }, (_, i) => (i % 2 ? (i % 4 === 1 ? -1 : 1) : Math.floor(i / 4) / STEPS))), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, each); for (const [i, size, at] of [[1, 4, 0], [2, 4, 4], [3, 3, 8], [4, 3, 11]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 56, at * 4); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
  return {
    set(data) { n = data.length / 14; gl.bindBuffer(gl.ARRAY_BUFFER, each); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); },
    draw(t, P, W, H, px) { if (P < 1.4 || P > 2.4) return; gl.useProgram(prog); gl.bindVertexArray(vao); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(U.t, t); gl.uniform1f(U.P, P); gl.uniform1f(U.px, px); gl.uniform2f(U.view, W, H); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (STEPS + 1) * 2, n); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(null); }
  };
}
