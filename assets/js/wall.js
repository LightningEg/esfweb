// The wall: one cloth of flip tiles. Its blocks are names, each on a problem that person solved, fitted edge to edge like square Kufic.
// On the homepage the same tiles are the scarab, then Lightning's money, then what connects a day in Align, then everyone's names. Raw WebGL2.
import { block, layout, spells } from './letters.js';
import { CRAFTS } from './crafts.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const rgb = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), BONE = rgb('#F2E9D8');
// What comes in, and where it goes. The last stream is what is really yours.
export const LANES = [['Rent', 0.3, '#5FC596'], ['Food', 0.22, '#7FDCAD'], ['Transport', 0.13, '#5FC596'], ['Family', 0.17, '#7FDCAD'], ['Yours', 0.18, '#E6F97A']];

// A day in Align: habits feed how the day felt, and how it felt shows whether you are living what you stand for. Same example as its story.
const VALUES = [['Health', '#FF6A50'], ['Ambition', '#8FA4FF'], ['Curiosity', '#FFC93C']], VITALS = [['Stress', [0]], ['Energy', [0, 1]], ['Discipline', [1]], ['Focus', [1]], ['Growth', [1, 2]], ['Learning', [2]]], HABITS = [['Meditate', [0]], ['Exercise', [1]], ['Read', [0, 3, 5]]];
function day({ x, w, top, low, r, c }, count) {
  const mid = top + (low - top) * 0.52, across = (i, n, wide) => x + ((i + 0.5) / n - 0.5) * wide, V = VALUES.map((_, i) => across(i, 3, w)), M = VITALS.map((_, i) => across(i, 6, w * 1.12)), B = HABITS.map((_, i) => across(i, 3, w * 0.86)), hue = VALUES.map(([, h]) => rgb(h)), dots = [], rm = r * 0.5, names = [];
  const disc = (X, Y, R, col) => { const g = R / Math.max(2, Math.round(R / c / 0.92)); for (let j = -R; j <= R + 0.1; j += g * 0.9) for (let i = -R; i <= R + 0.1; i += g) { const u = i + (Math.round(j / g / 0.9) % 2 ? g / 2 : 0), q = Math.hypot(u, j); if (q <= R + 0.5) dots.push({ at: [X + u, Y + j, X, 0], web: [-1, q, g * 0.92], col: col(u) }); } };
  V.forEach((X, i) => { disc(X, top, r, () => hue[i]); names.push({ text: VALUES[i][0], x: X, y: top + r + 8, kind: 'value' }); }); M.forEach((X, i) => { const t = VITALS[i][1]; disc(X, mid, rm, (u) => hue[t[u > 0.1 && t[1] ? 1 : 0]]); names.push({ text: VITALS[i][0], x: X, y: mid, kind: 'vital', r: rm }); }); B.forEach((X, i) => { const t = [...new Set(HABITS[i][1].flatMap((v) => VITALS[v][1][0]))]; disc(X, low, r * 0.72, (u) => hue[t[Math.min(t.length - 1, Math.floor((u / r / 1.44 + 0.5) * t.length))]]); names.push({ text: HABITS[i][0], x: X, y: low - r * 0.72 - 6, kind: 'habit' }); });
  const lines = [...HABITS.flatMap(([, f], h) => f.map((v) => [B[h], low + r * 0.72, M[v], mid - rm, hue[VITALS[v][1][0]]])), ...VITALS.flatMap(([, ts], v) => ts.map((t) => [M[v] + (ts[1] ? (t === ts[0] ? -rm : rm) * 0.5 : 0), mid + rm, V[t], top - r, hue[t]]))], left = count - dots.length, strands = 5;
  for (let i = 0; i < left; i++) { const l = lines[i % lines.length], k = Math.floor(i / lines.length), s = k % strands, row = Math.floor(k / strands), rows = Math.ceil(left / lines.length / strands); dots.push({ at: l.slice(0, 4), web: [(row + (s % 2) * 0.5) / rows, (s - 2) * c * 1.15, c * 0.95], col: l[4] }); }
  return { dots, names };
}

const VERT = `#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 home;layout(location=1) in vec4 own;layout(location=2) in vec3 s1;layout(location=3) in vec3 s2;layout(location=4) in vec3 s3;layout(location=5) in vec4 flow;layout(location=6) in vec4 man;
layout(location=7) in vec3 c0;layout(location=8) in vec3 c1;layout(location=9) in vec2 when;layout(location=10) in vec3 web;
uniform float t,P,amp,beat,beatT,D,C;uniform vec2 view,mid;uniform vec3 mouse,rings[4],fall;
out vec3 vC,vN,vP;flat out vec3 vX,vY;out vec2 uv;out float vG,vR,vF;
float push(vec2 p,out float g){float h=0.;g=0.;for(int i=0;i<4;i++){float a=t-rings[i].z;if(a>0.&&a<2.6){float d=distance(p,rings[i].xy)-a*430.;if(abs(d)<150.){float w=exp(-d*d/2600.-a*1.5);h+=w*40.;g+=w;}}}return h;}
float height(vec2 p){float g,a=t-beatT,b=0.;if(a>0.&&a<3.){float d=distance(p,mid)-a*380.;b=exp(-d*d/5200.-a*1.7)*24.;}
return amp*(sin(p.x*.0082+t*.9+p.y*.004)*15.+sin(p.y*.0105-t*.72+p.x*.003)*12.+sin((p.x+p.y)*.0195+t*1.35)*4.)+push(p,g)+b-30.*mouse.z*exp(-dot(p-mouse.xy,p-mouse.xy)/9000.);}
struct S{vec3 p;float s;vec3 c;float r,w;};
S scene(int n,vec3 live){S o;bool act=own.w>.5;o.p=vec3(home.xy,0.);o.s=home.z*mix(1.,.8,own.y);o.r=0.;o.w=1.;
if(n==0){o.c=live;if(act)o.s=0.;}else if(n==3){o.c=act?s2:s3;if(act)o.s=0.;o.w=.8;}
else if(n==1){o.c=s1;o.w=.7;if(act){float u=fract(flow.z+t*.05),e=smoothstep(.16+.05*flow.w,.68+.05*flow.w,u);o.p=vec3(mix(flow.x,flow.y,e)+sin(u*9.+flow.w*1.7+t*.7)*C*1.4*e,mix(fall.x,fall.y,u),26.+10.*sin(u*12.-t*2.+flow.w));o.s=flow.y>9e3?0.:C*1.06*smoothstep(0.,.05,u)*(1.-smoothstep(.86,1.,u));}else o.p.z=-24.;}
else{o.c=s2;o.w=.3;o.r=1.;if(!act){o.p.z=-50.;o.s=home.z*.3;}
else if(web.x<0.){float b=sin(t*2.6-web.y*.16+man.z);o.p=vec3(man.xy,24.+b*5.);o.s=web.z*(.86+.2*b);}
else{float u=fract(web.x+t*.055),e=u*u*(3.-2.*u),belly=sin(u*3.14159),ring=belly*sin(u*12.566-t*3.4+man.x*.05)*C*1.5*(.6+.4*sin(t*.8+man.z*.03)),hot=exp(-pow((fract(t*.22+man.x*.013+man.z*.007)*1.4-.2-u)/.07,2.));
o.p=vec3(mix(man.x,man.z,e)+web.y*(.35+.65*belly)+ring,mix(man.y,man.w,u),12.+hot*14.);o.s=web.z*(.72+1.1*hot)*smoothstep(0.,.04,u)*(1.-smoothstep(.96,1.,u));o.c=mix(s2,vec3(1.),hot*.55);}}
return o;}
void main(){
uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float logo=own.x,seed=own.z,k=clamp((t-when.x)/.55,0.,1.);k=k*k*(3.-2.*k);
int n=int(min(floor(P),2.));float f=P-float(n),far=length(home.xy-mid)/length(view)*1.1;
float q=own.w>.5?clamp(f*1.7-seed*.7,0.,1.):clamp(f*2.3-far*1.15-seed*.15,0.,1.);q=q*q*(3.-2.*q);
S a=scene(n,k<.5?c0:c1),b=a;if(q>0.)b=scene(n+1,c1);float lift=sin(q*3.14159),on=n==0?1.-q:0.,still=mix(a.w,b.w,q);
float ang=3.14159265*(k+q);if(cos(ang)<0.)ang-=3.14159265;
vec3 p3=mix(a.p,b.p,q);vec2 p=p3.xy+(own.w>.5?vec2(sin(seed*40.),cos(seed*31.))*lift*70.:vec2(0.));float s=mix(a.s,b.s,q)*.47*(1.+logo*beat*.16*on);
float ax=step(.5,fract(seed*7.3))*1.5707963,ca=cos(ax),sa=sin(ax),c=cos(ang),n1=sin(ang),o=1.-c;vX=vec3(o*ca*ca+c,o*ca*sa,-sa*n1);vY=vec3(o*ca*sa,o*sa*sa+c,ca*n1);vec3 nn=vec3(sa*n1,-ca*n1,c);
float h=height(p);vec2 g=vec2(height(p+vec2(3.,0.))-h,height(p+vec2(0.,3.))-h)/3.*still;
vec3 l=(vX*uv.x+vY*uv.y)*s;l.z+=dot(g,l.xy);vN=normalize(vec3(nn.xy-nn.z*g,nn.z));
vec3 w=vec3(p+l.xy,h*still+l.z+p3.z+sin(k*3.14159)*20.+lift*(own.w>.5?150.*seed+30.:46.)+logo*(5.+beat*20.)*on);
vC=q>.5?b.c:a.c;vR=q>.5?b.r:a.r;float gl;push(p,gl);vG=gl+logo*beat*.45*on+when.y*on*(.34+.3*sin(t*2.4-length(p-mid)*.012));vF=(1.-on)*(n==0?1.:(n==2&&q>.5?1.:1.));vP=w;gl_Position=vec4(w.x*D*2./view.x,w.y*D*2./view.y,-w.z/1000.*(D-w.z),D-w.z);}`;
const FRAG = `#version 300 es
precision highp float;in vec3 vC,vN,vP;flat in vec3 vX,vY;in vec2 uv;in float vG,vR,vF;uniform float D;uniform vec3 dim;out vec4 o;
void main(){vec2 a=abs(uv);vec3 n=vN;float e=1.;if(vR>.5){float d=length(uv);e=clamp((1.-d)/max(fwidth(d),.001)+.5,0.,1.);if(e<.02)discard;}else if(max(a.x,a.y)>.74)n+=(a.x>a.y?vX*sign(uv.x):vY*sign(uv.y))*.75;n=normalize(n);
vec3 v=normalize(vec3(0.,0.,D)-vP),L=normalize(vec3(-.45,.62,.66)),h=normalize(L+v);float d=max(dot(n,L),0.),s=pow(max(dot(n,h),0.),26.),r=pow(1.-max(dot(n,v),0.),3.);
vec3 c=vR>.5?vC:vC*(.34+.98*d)+vec3(1.,.95,.86)*(s*(.12+.1*dot(vC,vec3(.3,.6,.1)))+r*.05);c+=(vC*.6+vec3(.1,.09,.075)*(.3+dot(vC,vec3(1.))))*vG;
c*=mix(1.,dim.y,(1.-vF)*(1.-smoothstep(dim.x-50.,dim.x+70.,vP.y)))*mix(1.,.2,(1.-vF)*smoothstep(dim.z-34.,dim.z,vP.y));o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),e);}`;

export async function startWall({ canvas, host, emblem, say, stops = [], pieces, all = false, solo = false, floor = 150, aside = 0, calm, me = '', onSay = () => {}, onHush = () => {}, onScene = () => {}, onLanes = () => {}, onWeb = () => {} }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 is not available');
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog); gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  const U = {}; for (const k of ['t', 'P', 'amp', 'beat', 'beatT', 'D', 'C', 'view', 'mid', 'mouse', 'rings', 'fall', 'dim']) U[k] = gl.getUniformLocation(prog, k);
  const still = gl.createBuffer(), live = gl.createBuffer(), FS = 27, LS = 8, wire = (buf, stride, list) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const [i, n, o] of list) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, o * 4); gl.vertexAttribDivisor(i, 1); } };
  wire(still, FS, [[0, 3, 0], [1, 4, 3], [2, 3, 7], [3, 3, 10], [4, 3, 13], [5, 4, 16], [6, 4, 20], [10, 3, 24]]); wire(live, LS, [[7, 3, 0], [8, 3, 3], [9, 2, 6]]);
  const paper = document.createElement('canvas'), pen = paper.getContext('2d', { willReadFrequently: true }), read = (w, h, draw) => { paper.width = w; paper.height = h; draw(pen, w, h); return pen.getImageData(0, 0, w, h).data; };
  // A name our letters cannot spell, such as one in Arabic, is drawn in the site's own typeface and read back as tiles.
  const raster = (name, w, h) => { const k = 4, d = read(w * k, h * k, (g) => { g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '700 100px Handjet, Alexandria, sans-serif'; const m = g.measureText(name), tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, z = Math.min(w * k / m.width, h * k / tall) * 0.98; g.font = `700 ${100 * z}px Handjet, Alexandria, sans-serif`; g.fillText(name, w * k / 2, h * k / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 * z); }); return (x, y) => { let a = 0; for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) a += d[((y * k + v) * w * k + x * k + u) * 4 + 3]; return a > 255 * k * k * 0.42; }; };
  const letters = (item, w, h) => item ? block({ name: item.name || item.by, cut: item.cut, crafts: item.crafts || (item.craft ? [item.craft] : []) }, w, h, spells(item.name || item.by) ? null : raster) : block({ name: 'open ' + w + h, crafts: [] }, w, h, () => null).map((v) => (v === 3 ? 1 : v));

  const rings = new Float32Array(12).fill(-9), mid = [0, 0], mouse = [9e3, 9e3, 0], dim = [-9e3, 0.4, 9e3], fall = [0, 0, 0], home = stops.length > 0; let W = 0, H = 0, D = 1, C = 9, nx = 0, ny = 0, cells = [], blocks = [], where = null, spots = [], A = null, count = 0, tops = [], clock = 0, P = 0, ringN = 0, quality = Math.min(devicePixelRatio || 1, 2), scene = -1, filter = null, yours = { name: 'Your name', yours: true };
  // How a tile of each kind looks: quiet stone until its problem is solved, then dyed in the colour of the craft.
  const dye = (item) => { const c = CRAFTS[item.craft]; return c ? [rgb(c.ground), rgb(c.thread)] : [rgb('#1C1A16'), BONE]; };
  const stone = (code, n, k = 1) => { const v = ([0.0025, 0.0105, 0.0145, 0.05, 0.05, 0.0105][code] + rnd(n) * (code === 3 ? 0.012 : 0.004)) * k; return [v * 1.12, v, v * 0.84]; };
  const lit = (code, item, n) => { const [g, t] = dye(item), v = 0.92 + rnd(n) * 0.16; return (code === 0 ? g.map((v) => v * 0.16) : code === 1 || code === 5 ? g : code === 2 ? blend(g, t, 0.1) : t).map((x) => x * v); };

  function build() {
    W = innerWidth; H = canvas.clientHeight; D = H / 2 / Math.tan(15 * Math.PI / 180); canvas.width = Math.round(W * quality); canvas.height = Math.round(H * quality); gl.viewport(0, 0, canvas.width, canvas.height);
    const phone = W < 800, top = phone ? 58 : 62, low = say ? say.getBoundingClientRect().top - host.getBoundingClientRect().top : H * 0.8; C = phone ? W / 86 : clamp(W / 164, 8, 13); nx = Math.ceil(W / C / 2) + 2; ny = Math.ceil(H / C / 2) + 2; const cols = nx * 2 + 1, rows = ny * 2 + 1;
    dim[0] = say ? H / 2 - low + 6 : -9e3; dim[2] = H / 2 - (phone ? 52 : 50); tops = stops.map((e) => e.offsetTop); let niche = null, ink = () => 0;
    const room = low - top - (phone ? 6 : 0); if (emblem && room > 120) {
      const eh = Math.min(room * (phone ? 0.58 : 0.8), W * (phone ? 0.52 : 0.4), 620), en = Math.round(eh * 0.966 / C / 2) * 2 + 1, em = Math.round(eh / C / 2) * 2 + 1, my = Math.round((H / 2 - top - room / 2) / C), px = read(en * 6, em * 6, (g, w, h) => g.drawImage(emblem, 0, 0, w, h)), pad = phone ? 1 : 3; mid[1] = my * C;
      niche = { x: nx - (en - 1) / 2 - pad, y: ny - my - (em - 1) / 2 - pad, w: en + pad * 2 + 1, h: em + pad * 2 + 1 };
      ink = (q, r) => { const x = q - niche.x - pad, y = r - niche.y - pad; if (x < 0 || y < 0 || x >= en || y >= em) return 0; let a = 0; for (let v = 0; v < 6; v++) for (let u = 0; u < 6; u++) a += px[((y * 6 + v) * en * 6 + x * 6 + u) * 4 + 3]; return a / 9180; };
    }
    // More people than the wall can hold big enough to read: one block each instead of one for each problem.
    const most = Math.floor(cols * rows / 520), seen = new Set(), list = pieces.length <= most ? pieces : pieces.filter((p) => !seen.has(p.slug) && seen.add(p.slug)).slice(0, most), fill = (n, niche, items, view) => {
      const px = nx - Math.floor(W / C / 2) + 1, py = ny - Math.floor(H / C / 2) + (home ? 0 : 1), head = Math.floor(view.top / C), side = Math.ceil(aside / C), wide = cols - px * 2 - side, tall = rows - py * 2 - head, end = view.stop ? tall - Math.floor((H - view.low) / C) : tall; let out;
      if (niche) { // Names stand around the scarab, whole; under the words the wall is only texture.
        const a = niche.x - px, e = niche.y - py - head, z = e + niche.h, b = a + niche.w, band = phone && e > 7, foot = phone && end - z > 7, y0 = band ? e : 0, y1 = foot ? z : end, least = phone ? -1.1 : 0, some = (x, y, w, h) => layout({ x, y, w, h }, Math.round(w * h / (phone ? 520 : 760)), least);
        out = [...(band ? some(0, 0, wide, e) : []), ...some(0, y0, a, y1 - y0), ...some(b, y0, wide - b, y1 - y0), ...(foot ? some(0, z, wide, end - z) : []), ...some(0, end, wide, tall - end)];
      } else out = layout({ x: 0, y: 0, w: wide, h: end }, n);
      out = out.map((r) => ({ ...r, x: r.x + px + side, y: r.y + py + head })).map((r) => ({ ...r, cx: (r.x + r.w / 2 - nx - 0.5) * C, cy: (ny + 0.5 - r.y - r.h / 2) * C, cells: [], state: 0, item: null })); out.forEach((b) => { b.seen = (Math.max(0, Math.min(b.cx + b.w * C / 2, W / 2) - Math.max(b.cx - b.w * C / 2, -W / 2)) * Math.max(0, Math.min(b.cy + b.h * C / 2, H / 2 - view.top) - Math.max(b.cy - b.h * C / 2, H / 2 - view.low))) / (b.w * b.h * C * C); });
      const order = [...out].sort((a, b) => (b.seen > 0.7) - (a.seen > 0.7) || (b.seen > 0.7 ? Math.hypot(a.cx, a.cy - mid[1]) - Math.hypot(b.cx, b.cy - mid[1]) : b.seen - a.seen)); if (items.some((i) => i.yours)) order.unshift(...order.splice(order.reduce((m, b, i) => (b.seen > 0.8 && b.w * b.h > order[m].w * order[m].h ? i : m), 0), 1)); items.forEach((it, i) => { if (order[i]) order[i].item = it; }); return out;
    };
    blocks = solo ? fill(1, null, list, { top: 54, low: H - floor, stop: true }) : all ? fill(list.length + 1, null, [yours, ...list], { top: 50, low: H - floor, stop: true }) : fill(3, niche, list, { top: phone ? 44 : 50, low: low - (phone ? 6 : 16), stop: true });
    where = new Int16Array(cols * rows).fill(-1); const code = new Uint8Array(cols * rows); blocks.forEach((b, k) => { b.n = k; const d = letters(b.item, b.w, b.h); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const o = (b.y + y) * cols + b.x + x; where[o] = k; code[o] = d[y * b.w + x]; } });
    let names = null; if (home) { const names2 = fill(list.length + 1, null, [yours, ...list], { top: 0, low: phone ? stops[2].querySelector('.panel').getBoundingClientRect().top - stops[2].getBoundingClientRect().top : H * 0.62, stop: phone }); names = new Array(cols * rows); for (const b of names2) { const d = letters(b.item, b.w, b.h), it = b.item || yours; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const o = (b.y + y) * cols + b.x + x, v = d[y * b.w + x]; names[o] = it.yours ? (v === 3 ? BONE : stone(v, o)) : lit(v, it, o); } } }
    cells = []; const green = rgb('#0C6038'), night = rgb('#4A3F78'), actors = home ? 5400 : 0; count = cols * rows + actors; const F = new Float32Array(count * FS); A = new Float32Array(count * LS);
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const n = r * cols + q, cov = ink(q, r), logo = cov > 0.3 ? 0.55 + 0.45 * clamp((cov - 0.3) / 0.3) : 0, v = code[n], dark = where[n] < 0 ? stone(logo ? 1 : 0, n, 1) : stone(v, n), c = { n, x: (q - nx) * C, y: (ny - r) * C, code: v, logo, dark, now: logo ? blend(dark, BONE, logo) : dark }; cells.push(c); if (where[n] >= 0) blocks[where[n]].cells.push(c);
      F.set([c.x, c.y, C, logo, v === 0 && !logo && where[n] >= 0 ? 1 : 0, rnd(n + 77), 0, ...green.map((g) => g * (v === 3 ? 0.82 : v === 0 ? 0.3 : 0.5) * (0.9 + rnd(n) * 0.2)), ...night, ...((names && names[n]) || dark)], n * FS);
      A.set([...(logo && !calm && clock < 1 ? dark : c.now), ...c.now, logo && !calm && clock < 1 ? 0.3 + Math.hypot(c.x, c.y - mid[1]) / 420 : -9, 0], n * LS);
    }
    if (home) {
      const T = phone ? 40 : 52, d = phone ? C * 1.14 : C * 1.06, spread = phone ? W * 0.9 : Math.min(W * 0.52, 900), cx = phone ? 0 : W * 0.2, gap = (spread - T * d) / 4, textTop = (e) => { const s = e && e.querySelector('.words'); return s ? s.getBoundingClientRect().top - e.getBoundingClientRect().top : H * 0.6; }; fall[0] = H / 2 + 40; fall[1] = phone ? H / 2 - textTop(stops[0]) + 26 : -H / 2 + 60; const rowsN = Math.floor((fall[0] - fall[1]) / d);
      const threads = []; let x = cx - spread / 2; const at = []; LANES.forEach(([, share, col], l) => { const n = l === 4 ? T - threads.length : Math.round(share * T); at.push(x + (n - 1) * d / 2); for (let i = 0; i < n; i++) threads.push({ l, x1: x + i * d, col: rgb(col) }); x += n * d + gap; }); onLanes(at.map((v) => v + W / 2), H / 2 - fall[1]);
      const web = day(phone ? { x: 0, w: W * 0.8, top: H / 2 - 74, low: H / 2 - textTop(stops[1]) + 58, r: 27, c: 5 } : { x: W * 0.2, w: Math.min(W * 0.46, 760), top: H / 2 - 104, low: -H / 2 + 96, r: 46, c: 7.2 }, actors); onWeb(web.names.map((n) => ({ ...n, x: n.x + W / 2, y: H / 2 - n.y })));
      for (let i = 0; i < actors; i++) {
        const th = threads[i % T], row = Math.floor(i / T), n = cols * rows + i, k = web.dots[(i * 7919) % actors], c = cells[Math.floor(rnd(i + 900) * cells.length)];
        F.set([c.x, c.y, C, 0, rnd(i + 31), rnd(i + 57), 1, ...th.col, ...k.col, 0, 0, 0, cx + (i % T - (T - 1) / 2) * d, row < rowsN ? th.x1 : 1e4, (row + (i % 2) * 0.5) / rowsN, th.l, ...k.at, ...k.web], n * FS);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, still); gl.bufferData(gl.ARRAY_BUFFER, F, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferData(gl.ARRAY_BUFFER, A, gl.DYNAMIC_DRAW);
    spots = blocks.filter((b) => b.item && !b.item.yours && (all || b.seen > 0.93)).sort((a, b) => Math.hypot(a.cx, a.cy - mid[1]) - Math.hypot(b.cx, b.cy - mid[1]));
  }
  const flip = (c, col, when, hot = 0) => { const o = c.n * LS; A.copyWithin(o, o + 3, o + 6); A.set(c.logo ? blend(col, BONE, c.logo) : col, o + 3); A[o + 6] = when; A[o + 7] = hot; }, send = () => { gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A, 0, cells.length * LS); };
  const ring = (x, y, t) => { rings.set([x, y, t], (ringN++ % 4) * 3); };
  // Dye a block in from the right, the way the names were laid: 0 stone, 1 lit, 2 still open, 3 stepped back.
  function dyeBlock(b, state, t, quiet) {
    b.state = state; const it = b.item, hot = it && me && it.slug === me && state === 1 ? 1 : 0; for (const c of b.cells) { const x = (c.x - b.cx) / C, y = (b.cy - c.y) / C, when = quiet ? t : t + (Math.abs(x) + Math.abs(y)) * 0.011; flip(c, state === 1 ? (it.yours ? (c.code === 3 ? BONE : stone(c.code, c.n, 1.6)) : lit(c.code, it, c.n)) : state === 2 ? (c.code === 3 ? BONE : edge(b, c) ? BONE : [0.004, 0.004, 0.0035]) : state === 3 ? stone(c.code, c.n, 0.8) : c.dark, when, hot); }
  }
  const edge = (b, c) => { const x = Math.round(c.x / C) + nx - b.x, y = ny - Math.round(c.y / C) - b.y; return x < 1 || y < 1 || x > b.w - 3 || y > b.h - 3; };
  let next = 4.4, shown = null, asked = null, opened = null, waiting = [], turns = 0, seeded = 0, twitch = 0, last = 0, held = false; const SEED = 3;
  const tell = (b, hold, item = b.item) => { onSay(item || { empty: true }, { x: b.cx + W / 2, y: H / 2 - b.cy, half: b.w * C / 2, tall: b.h * C / 2 }); shown = clock + hold; };
  const solve = (b, t, quiet) => { dyeBlock(b, 1, t); if (!quiet) { ring(b.cx, b.cy, t); tell(b, 3.4); } };
  const match = (b) => !filter || (b.item && !b.item.yours && filter(b.item)), paint = (t, quiet) => { for (const b of blocks) dyeBlock(b, !b.item ? 0 : b.item.yours ? (yours.name === 'Your name' ? 1 : filter && spots.some(match) ? 3 : 1) : match(b) ? 1 : 3, t, quiet); send(); };
  build(); if (all) paint(calm ? -9 : 0.25);

  function draw() {
    const back = [[0.02, 0.02, 0.02], [0.012, 0.07, 0.042], [0.075, 0.052, 0.16], [0.02, 0.02, 0.02]], n = Math.min(2, Math.floor(P)), g = blend(back[n], back[n + 1], clamp((P - n) * 1.6 - 0.3)); gl.clearColor(...g, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const m = Math.floor((clock - 1.6) / 2.6), u = clock - 1.6 - m * 2.6, on = !calm && emblem && clock > 1.6;
    gl.uniform1f(U.t, clock); gl.uniform1f(U.P, P); gl.uniform1f(U.amp, calm ? 0.35 : 1); gl.uniform1f(U.beat, on ? Math.exp(-(((u - 0.12) / 0.09) ** 2)) + 0.55 * Math.exp(-(((u - 0.42) / 0.11) ** 2)) : 0); gl.uniform1f(U.beatT, on ? 1.7 + m * 2.6 : -9); gl.uniform1f(U.D, D); gl.uniform1f(U.C, C); gl.uniform2f(U.view, W, H); gl.uniform2fv(U.mid, mid); gl.uniform3fv(U.mouse, mouse); gl.uniform3fv(U.rings, rings); gl.uniform3fv(U.fall, fall); gl.uniform3fv(U.dim, dim);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }
  function step(dt, t) {
    clock = t; const top = scrollY; tops = stops.map((e) => e.offsetTop); const end = home ? tops.at(-1) : canvas.dataset.fixed ? Infinity : 0; if (top > end + H) return; let s = 0; if (home) { const at = [0, ...tops]; let i = 0; while (i < tops.length - 1 && top >= at[i + 1]) i++; s = clamp(i + (top - at[i]) / (at[i + 1] - at[i]), 0, tops.length); }
    if (calm) s = Math.round(s); P += (s - P) * (calm ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(s - P) < 0.001) P = s; canvas.style.transform = top > end ? `translateY(${end - top}px)` : ''; if (say) say.style.opacity = calm ? '' : clamp(1.15 - P * 3.2); const now = Math.round(P); if (now !== scene) onScene(scene = now); let busy = false;
    if (P < 0.04) {
      if (!all && seeded < SEED && t > 2 + seeded * 0.35) { const b = spots.find((b) => !b.state); seeded++; if (b) { solve(b, t, true); busy = true; } }
      if (!all && t > next && seeded >= SEED) { next = t + 4.6; const b = spots.find((b) => !b.state); if (b) { solve(b, t); busy = true; } else if (spots.length) { const on = opened ? [...spots, opened] : spots, q = on[Math.floor(rnd(Math.floor(t)) * on.length)]; ring(q.cx, q.cy, t); tell(q, 3.4, q === opened ? turn() : q.item); } }
      if (all && t > next) { next = t + 3.8; const on = blocks.filter((b) => b.state === 1); if (on.length) { const q = on[Math.floor(rnd(Math.floor(t * 7)) * on.length)]; dyeBlock(q, 1, t); ring(q.cx, q.cy, t); busy = true; } }
      if (!calm && !all && blocks.length) { twitch += dt * 22; while (twitch > 1) { twitch--; const b = blocks[Math.floor(Math.random() * blocks.length)], c = b.cells[Math.floor(Math.random() * b.cells.length)]; if (c && !b.state && c.code !== 3 && c.code) { const v = 0.011 + Math.random() * 0.026; flip(c, [v * 1.12, v, v * 0.84], t); busy = true; } } }
    }
    if (busy) send(); if (shown && (t > shown || P > 0.04)) { shown = null; onHush(); } draw();
  }
  const at = (e) => { const x = e.clientX - W / 2, y = H / 2 - e.clientY, k = where[(ny - Math.round(y / C)) * (nx * 2 + 1) + Math.round(x / C) + nx]; return [x, y, k >= 0 ? blocks[k] : null]; };
  host.addEventListener('click', (e) => { if (P > 0.3 || e.target.closest('a,button,input,label,p,h1,h2,.panel')) return; const [x, y, b] = at(e); ring(x, y, clock); if (!b) return; if (b.item && !b.state) solve(b, clock + 0.05); else { if (b.state === 1) dyeBlock(b, 1, clock); tell(b, 5, b === asked ? asked.ask : b === opened ? turn() : b.item); } send(); if (!calm) next = clock + 5; if (calm) step(1, clock + 2); });
  if (matchMedia('(hover:hover)').matches && !calm) { host.addEventListener('pointermove', (e) => { mouse[0] = e.clientX - W / 2; mouse[1] = H / 2 - e.clientY; mouse[2] = 1; }); host.addEventListener('pointerleave', () => { mouse[2] = 0; }); }
  // An empty place: the words cut out of the stone, waiting for whoever solves it.
  const carve = (b, name) => { const d = block({ name, crafts: [] }, b.w, b.h); b.cells.forEach((c) => { c.code = d[(ny - Math.round(c.y / C) - b.y) * b.w + Math.round(c.x / C) + nx - b.x]; }); b.item = null; spots = spots.filter((s) => s !== b); dyeBlock(b, 2, clock); };
  const free = (not) => blocks.filter((b) => !b.item && b !== not && b.seen > 0.93).sort((p, q) => q.w * q.h - p.w * p.h)[0] || [...spots].reverse().sort((p, q) => !!p.state - !!q.state || (p.w > 2.4 * p.h) - (q.w > 2.4 * q.h))[0];
  const ask = (item) => { const b = asked || free(opened) || opened; if (!b) return null; if (b === opened) opened = null; asked = b; b.ask = { ...item, open: true, mine: true }; carve(b, 'Your piece'); return b; };
  const hang = () => { if (!waiting.length || opened || spots.length < 2) return; const b = free(asked); if (!b) return; opened = b; carve(b, 'Your name'); }, turn = () => ({ ...waiting[turns++ % waiting.length], open: true });
  const rebuild = () => { const lit = blocks.filter((b) => b.state === 1).length, q = asked && asked.ask; asked = opened = null; build(); if (all) paint(clock - 9, true); else { seeded = SEED; spots.slice(0, Math.max(SEED, lit)).forEach((b) => dyeBlock(b, 1, clock - 9, true)); if (q) ask(q); hang(); send(); } step(1, clock); };
  let size = [innerWidth, innerHeight], wait = 0; addEventListener('resize', () => { if (innerWidth === size[0] && Math.abs(innerHeight - size[1]) < 130) return; clearTimeout(wait); wait = setTimeout(() => { size = [innerWidth, innerHeight]; rebuild(); }, 180); });

  const api = {
    // The visitor's problem: an empty place everyone can see is missing.
    add(item) { const b = ask(item); if (!b) return; send(); ring(b.cx, b.cy, clock); tell(b, 8, b.ask); if (!calm) next = clock + 8.6; else step(1, clock + 2); },
    // Problems other people sent in, once approved.
open(items) { waiting = items; hang(); send(); if (calm) step(1, clock + 2); },
    // Whose blocks to light: a test for each piece, or nothing for everyone. A name nobody has yet takes the empty block.
    find(test, name = '') { filter = test; const was = yours.name; yours.name = name || 'Your name'; if (yours.name !== was) { const b = blocks.find((b) => b.item && b.item.yours); if (b) { const d = letters(yours, b.w, b.h); b.cells.forEach((c) => { c.code = d[(ny - Math.round(c.y / C) - b.y) * b.w + Math.round(c.x / C) + nx - b.x]; }); } } paint(clock + 0.02); next = clock + 6; const b = test && spots.find(match) || (name && blocks.find((b) => b.item && b.item.yours)); if (b) ring(b.cx, b.cy, clock); if (calm) step(1, clock + 2); return spots.filter(match).length; },
    // One person's page: the name as they type it.
    name(item) { const b = blocks[0]; b.item = { ...b.item, ...item }; const d = letters(b.item, b.w, b.h); b.cells.forEach((c) => { c.code = d[(ny - Math.round(c.y / C) - b.y) * b.w + Math.round(c.x / C) + nx - b.x]; }); pieces = [b.item]; paint(clock + 0.02); next = clock + 6; if (calm) step(1, clock + 2); },
    // You: your blocks glow wherever they are on the site.
    me(slug) { me = slug; for (const b of blocks) if (b.item && b.item.slug === me && me) dyeBlock(b, 1, clock); else if (b.state === 1) dyeBlock(b, 1, clock, true); send(); if (calm) step(1, clock + 2); },
    seek(t, dt = 0.033) { held = true; step(dt, t); }, info: () => ({ tiles: count, blocks: blocks.length, named: spots.length, lit: blocks.filter((b) => b.state === 1).length, C, P, clock, quality })
  };
  if (calm) { if (!all) { seeded = SEED; next = Infinity; spots.forEach((b) => dyeBlock(b, 1, 0, true)); send(); } step(1, 3); addEventListener('scroll', () => step(1, clock), { passive: true }); return api; }
  let slow = 0, seen = 0; const loop = (n) => { if (held) return; const dt = last ? Math.min(0.05, (n - last) / 1000) : 0; last = n; if (!document.hidden && !canvas.dataset.rest) { step(dt, clock + dt); if (dt && clock > 1) { seen++; if (dt > 0.024) slow++; if (seen > 60) { if (slow > 25 && quality > 1) { quality = Math.max(1, quality * 0.75); canvas.width = Math.round(W * quality); canvas.height = Math.round(H * quality); gl.viewport(0, 0, canvas.width, canvas.height); } seen = slow = 0; } } } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  return api;
}
