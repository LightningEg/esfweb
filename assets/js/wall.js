// The wall: carved stone nobody has explored yet, and the names of the people who solved something, lit in the colour they picked.
// On the homepage the same tiles are the scarab, then Lightning's money, then sand that falls into line for Align, then the wall again. Raw WebGL2.
import { block, carving, layout, spells } from './letters.js';
import { pair } from './colours.js';
import { TONES, figure, skin } from './sand.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const rgb = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), BONE = rgb('#F2E9D8');
// What comes in, and where it goes. The last stream is what is really yours.
export const LANES = [['Rent', 0.3, '#5FC596'], ['Food', 0.22, '#7FDCAD'], ['Transport', 0.13, '#5FC596'], ['Family', 0.17, '#7FDCAD'], ['Yours', 0.18, '#E6F97A']];

// own.w says what a tile is: 0 the wall, .5 the scarab's finer inlay, 1 a loose tile that flies in for the scenes.
const VERT = `#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 home;layout(location=1) in vec4 own;layout(location=2) in vec3 s1;layout(location=3) in vec3 s2;layout(location=4) in vec3 s3;layout(location=5) in vec4 flow;layout(location=6) in vec4 man;
layout(location=7) in vec3 c0;layout(location=8) in vec3 c1;layout(location=9) in vec4 when;layout(location=10) in vec4 web;
uniform float t,P,amp,beat,beatT,D,C;uniform vec2 view,mid;uniform vec3 mouse,rings[4],fall,drum,hueA,hueB,fig;
out vec3 vC,vN,vP;flat out vec3 vX,vY;flat out int vM;out vec2 uv;out float vG,vR,vF;
float push(vec2 p,out float g){float h=0.;g=0.;for(int i=0;i<4;i++){float a=t-rings[i].z;if(a>0.&&a<2.6){float d=distance(p,rings[i].xy)-a*430.;if(abs(d)<150.){float w=exp(-d*d/2600.-a*1.5);h+=w*30.;g+=w;}}}return h;}
float height(vec2 p){float g,a=t-beatT,b=0.;if(a>0.&&a<3.){float d=distance(p,mid)-a*380.;b=exp(-d*d/5200.-a*1.7)*16.;}
return amp*(sin(p.x*.0062+t*.5+p.y*.004)*13.+sin(p.y*.0085-t*.42+p.x*.003)*10.)+push(p,g)+b-18.*mouse.z*exp(-dot(p-mouse.xy,p-mouse.xy)/14000.);}
vec2 rest(int i){return i==0?man.xy:i==1?man.zw:web.xy;}
struct S{vec3 p;float s;vec3 c;float r,w;};
S scene(int n,vec3 live,bool act,bool fine){S o;o.p=vec3(home.xy,fine?2.5:0.);o.s=home.z;o.r=0.;o.w=1.;
if(n==0){o.c=live;if(act)o.s=0.;return o;}if(fine){o.c=c1;o.s=0.;o.w=.7;return o;}
if(n==3){o.c=act?s2:s3;if(act)o.s=0.;o.w=.9;}
else if(n==1){o.c=s1;o.w=.7;if(act){float u=fract(flow.z+t*.05),e=smoothstep(.16+.05*flow.w,.68+.05*flow.w,u);o.p=vec3(mix(flow.x,flow.y,e)+sin(u*9.+flow.w*1.7+t*.7)*C*1.4*e,mix(fall.x,fall.y,u),26.+10.*sin(u*12.-t*2.+flow.w));o.s=flow.y>9e3?0.:C*1.0*smoothstep(0.,.05,u)*(1.-smoothstep(.86,1.,u));}else o.p.z=-24.;}
else{o.c=s2;o.w=.3;o.r=1.;if(!act){o.p.z=-50.;o.s=home.z*.22;}
else{float age=t-fig.z,rr=drum.z*sqrt(own.z),th=own.y*6.28318;vec2 loose=vec2(cos(th),sin(th))*rr,A=fig.x<-.5?loose:rest(int(fig.x+.5))*drum.z,B=fig.y<-.5?loose:rest(int(fig.y+.5))*drum.z;
float k=clamp((age-.1-own.y*.45-.35*length(B)/drum.z)/1.15,0.,1.),e=k*k*(3.-2.*k),hop=age>0.?exp(-age*2.1)*min(1.,age*14.):0.;vec2 q=mix(A,B,e),side=vec2(-(B-A).y,(B-A).x);
q+=side*sin(k*3.14159)*.22*(own.z-.5)+vec2(sin(t*43.+own.z*91.),cos(t*39.+own.y*77.))*hop*drum.z*(.03+.07*own.y);
float r=length(q)/drum.z,wave=exp(-pow((r-fract(t*.17)*1.7+.15)/.075,2.)),hit=exp(-pow((r-age*1.15)/.11,2.))*step(0.,age);q*=1.+.012*sin(t*1.7-r*5.)+.018*wave;
o.p=vec3(drum.xy+q,8.+hop*70.*own.z);o.s=web.z*(1.+.45*wave+.9*hit);vec3 hue=mix(hueA,hueB,smoothstep(0.,.5,k));o.c=mix(hue,vec3(1.,.97,.92),clamp(.12+.4*wave+.75*hit+(1.-r)*.22,0.,1.))*(fig.y<-.5?.45:mix(.72,1.,own.z))*(1.-.18*r*r);}}
return o;}
void main(){
bool act=own.w>.75,fine=own.w>.25&&!act;uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float seed=own.z,k=clamp((t-when.x)/.55,0.,1.);k=k*k*(3.-2.*k);
int n=int(min(floor(P),2.));float f=P-float(n),far=length(home.xy-mid)/length(view)*1.1;
float q=act?clamp(f*1.7-seed*.7,0.,1.):clamp(f*2.3-far*1.15-seed*.15,0.,1.);q=q*q*(3.-2.*q);
S a=scene(n,k<.5?c0:c1,act,fine),b=a;if(q>0.)b=scene(n+1,c1,act,fine);float lift=sin(q*3.14159),on=n==0?1.-q:0.,still=mix(a.w,b.w,q);
float ang=3.14159265*(k+q);if(cos(ang)<0.)ang-=3.14159265;
vec3 p3=mix(a.p,b.p,q);vec2 p=p3.xy+(act?vec2(sin(seed*40.),cos(seed*31.))*lift*70.:vec2(0.));float s=mix(a.s,b.s,q)*(act?.47:.505)*(1.+own.x*beat*.05*on);
float ax=step(.5,fract(seed*7.3))*1.5707963,ca=cos(ax),sa=sin(ax),c=cos(ang),n1=sin(ang),o=1.-c;vX=vec3(o*ca*ca+c,o*ca*sa,-sa*n1);vY=vec3(o*ca*sa,o*sa*sa+c,ca*n1);vec3 nn=vec3(sa*n1,-ca*n1,c);
vec3 l=(vX*uv.x+vY*uv.y)*s;vec2 at=act?p:p+l.xy;float h=height(at);vec2 g=vec2(height(at+vec2(3.,0.))-h,height(at+vec2(0.,3.))-h)/3.*still;
if(act)l.z+=dot(g,l.xy);vN=normalize(vec3(nn.xy-nn.z*g,nn.z));
vec3 w=vec3(p+l.xy,h*still+l.z+p3.z+sin(k*3.14159)*20.+lift*(act?150.*seed+30.:46.)+own.x*(3.+beat*12.)*on);
int hero=int((k<.5?when.z:when.w)+.5),last=int(own.y+.5);vM=act?-1:(n==2&&q>.5?last:hero);
vC=q>.5?b.c:a.c;vR=q>.5?b.r:a.r;float gl;push(p,gl);vG=gl+own.x*beat*.3*on+when.y*on*(.3+.3*sin(t*2.4-length(p-mid)*.012));vF=1.-on;vP=w;gl_Position=vec4(w.x*D*2./view.x,w.y*D*2./view.y,-w.z/1000.*(D-w.z),D-w.z);}`;
// vM carries the relief: which sides of a tile step down (1) or up (2), and what it is made of. 0 stone, 1 lit letter, 2 lit ground, 3 the scarab.
const FRAG = `#version 300 es
precision highp float;precision highp int;in vec3 vC,vN,vP;flat in vec3 vX,vY;flat in int vM;in vec2 uv;in float vG,vR,vF;uniform float D,t;uniform vec3 dim,lamp;uniform vec4 spot[4],spotC[4];out vec4 o;
void main(){vec3 n=vN;float e=1.;vec2 a=abs(uv);if(vR>.5){float d=length(uv);e=clamp((1.-d)/max(fwidth(d),.001)+.5,0.,1.);if(e<.02)discard;o=vec4(pow(clamp(vC,0.,1.),vec3(1./2.2)),e);return;}
vec3 v=normalize(vec3(0.,0.,D)-vP),L=normalize(vec3(-.5,.68,.54));vec3 c;
if(vM<0){if(max(a.x,a.y)>.74)n+=(a.x>a.y?vX*sign(uv.x):vY*sign(uv.y))*.75;n=normalize(n);vec3 h=normalize(L+v);float d=max(dot(n,L),0.),s=pow(max(dot(n,h),0.),26.);c=vC*(.34+.98*d)+vec3(1.,.95,.86)*s*(.12+.1*dot(vC,vec3(.3,.6,.1)));}
else{int kind=vM>>8;vec3 T=vec3(lamp.xy-vP.xy,85.);float reach=exp(-dot(T.xy,T.xy)/52000.)*lamp.z;T=normalize(T);vec2 cut=vec2(0.);float deep=0.,best=.0,shade=0.,glint=0.,w=fwidth(uv.x);
for(int i=0;i<4;i++){int m=(vM>>(i*2))&3;if(m==0)continue;vec2 dir=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);float q=dot(dir,uv);if(m==1){float g=clamp((q-.5)/max(w,.001)+.5,0.,1.);if(g>0.&&q>best){best=q;cut=dir*g;}}else{float g=smoothstep(-.7,1.,q);deep+=g*.3;shade+=g*max(dot(dir,L.xy),0.)*.95;glint+=g*max(dot(dir,T.xy),0.)*.95;}}
vec3 b=normalize(n+vec3(cut*1.05,0.));float ao=1.-min(deep,.6),d=max(dot(b,L),0.)*(1.-min(shade,.85)),tl=max(dot(b,T),0.)*(1.-min(glint,.85));
if(kind==0){vec3 light=vec3(.17,.17,.19)*ao+vec3(.60,.63,.72)*d*d+vec3(1.,.74,.46)*tl*tl*reach*5.2+vec3(1.,.9,.74)*vG*(.5+tl)*1.6;for(int i=0;i<4;i++){vec2 q=max(abs(vP.xy-spot[i].xy)-spot[i].zw,0.);float f=length(q);vec2 to=f>.01?normalize(sign(spot[i].xy-vP.xy)*q):vec2(0.);light+=spotC[i].rgb*spotC[i].w*exp(-f/62.)*(.55+1.5*max(dot(b.xy,to),0.))*3.2;}c=vC*light;}
else{vec3 h=normalize(L+v);float s=pow(max(dot(b,h),0.),30.),sweep=exp(-pow((fract(t*.055)*2.6-.8-(vP.x+vP.y*.55)*.00085)/.07,2.));c=vC*((kind==2?.5:.66)*ao+.5*d+reach*.25*tl)+vC*(vG*.55+sweep*(kind==1?.32:.12))+vec3(1.,.96,.9)*s*(kind==2?.02:.07);}}
c*=mix(1.,dim.y,(1.-vF)*(1.-smoothstep(dim.x-34.,dim.x+26.,vP.y)))*mix(1.,.2,(1.-vF)*smoothstep(dim.z-20.,dim.z+8.,vP.y));o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),e);}`;

export async function startWall({ canvas, host, emblem, say, stops = [], pieces, all = false, solo = false, floor = 150, aside = 0, calm, me = '', onSay = () => {}, onHush = () => {}, onScene = () => {}, onLanes = () => {}, onDrum = () => {}, onTone = () => {} }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 is not available');
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const link = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, vs)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const prog = link(VERT, FRAG), vao = gl.createVertexArray(); gl.useProgram(prog); gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.bindVertexArray(vao);
  const U = {}; for (const k of ['t', 'P', 'amp', 'beat', 'beatT', 'D', 'C', 'view', 'mid', 'mouse', 'rings', 'fall', 'dim', 'lamp', 'spot', 'spotC', 'drum', 'hueA', 'hueB', 'fig']) U[k] = gl.getUniformLocation(prog, k);
  const still = gl.createBuffer(), live = gl.createBuffer(), FS = 28, LS = 10, wire = (buf, stride, list) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const [i, n, o] of list) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, o * 4); gl.vertexAttribDivisor(i, 1); } };
  wire(still, FS, [[0, 3, 0], [1, 4, 3], [2, 3, 7], [3, 3, 10], [4, 3, 13], [5, 4, 16], [6, 4, 20], [10, 4, 24]]); wire(live, LS, [[7, 3, 0], [8, 3, 3], [9, 4, 6]]); gl.bindVertexArray(null);
  const paper = document.createElement('canvas'), pen = paper.getContext('2d', { willReadFrequently: true }), read = (w, h, draw) => { paper.width = w; paper.height = h; draw(pen, w, h); return pen.getImageData(0, 0, w, h).data; };
  // A name our letters cannot spell, such as one in Arabic, is drawn in the site's own typeface and read back as tiles.
  const raster = (name, w, h) => { const k = 4, d = read(w * k, h * k, (g) => { g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '700 100px Handjet, Alexandria, sans-serif'; const m = g.measureText(name), tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, z = Math.min(w * k / m.width, h * k / tall) * 0.98; g.font = `700 ${100 * z}px Handjet, Alexandria, sans-serif`; g.fillText(name, w * k / 2, h * k / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 * z); }); return (x, y) => { let a = 0; for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) a += d[((y * k + v) * w * k + x * k + u) * 4 + 3]; return a > 255 * k * k * 0.42; }; };
  const letters = (item, w, h) => block({ name: item.name || item.by, cut: item.cut, crafts: item.crafts || [] }, w, h, spells(item.name || item.by) ? null : raster);

  const rings = new Float32Array(12).fill(-9), mid = [0, 0], mouse = [9e3, 9e3, 0], lamp = [0, 0, 0], dim = [-9e3, 0.4, 9e3], fall = [0, 0, 0], drum = [0, 0, 1], tone = { from: -1, to: -1, at: -9, next: Infinity }, home = stops.length > 0; let W = 0, H = 0, D = 1, C = 9, nx = 0, ny = 0, cells = [], blocks = [], where = null, spots = [], shine = [], figures = null, glow = null, A = null, count = 0, tops = [], clock = 0, P = 0, ringN = 0, quality = Math.min(devicePixelRatio || 1, 2), scene = -1, filter = null, guest = null;
  // How high each kind of tile stands. Stone: seam, ground, pattern. Name: seam, ground, its own weave, letter, badge, the badge's drawing.
  const STONE = [-1, 0, 1, 1, 1, 0], NAME = [-1, 0, 0, 1, 1, 0], relief = (d, w, h, x, y, up, kind) => { const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? -1 : up[d[j * w + i]]), v = at(x, y), step = (o) => (o < v ? 1 : o > v ? 2 : 0); return kind * 256 + step(at(x + 1, y)) + step(at(x - 1, y)) * 4 + step(at(x, y - 1)) * 16 + step(at(x, y + 1)) * 64; };
  const rock = (code, n, k = 1) => { const v = [0.012, 0.05, 0.085, 0.13, 0.13, 0.05][code] * (0.88 + rnd(n) * 0.24) * k; return [v * 1.08, v, v * 0.9]; };
  const lit = (code, item) => { const c = pair(item.colour), g = rgb(c.ground), l = rgb(c.thread); return code === 0 ? g.map((v) => v * 0.12) : code === 2 ? blend(g, l, 0.055) : code === 1 || code === 5 ? g : l; };
  const dress = (b, code, i, state) => { const n = b.n * 977 + i; return state === 1 ? lit(code, b.item) : rock(code, n, state === 2 ? 2.6 : state === 3 ? 0.8 : 1); };

  function build() {
    W = innerWidth; H = canvas.clientHeight; D = H / 2 / Math.tan(15 * Math.PI / 180); canvas.width = Math.round(W * quality); canvas.height = Math.round(H * quality); gl.viewport(0, 0, canvas.width, canvas.height);
    const phone = W < 800, top = phone ? 58 : 62, low = say ? say.getBoundingClientRect().top - host.getBoundingClientRect().top : H * 0.8; C = phone ? W / 86 : clamp(W / 164, 8, 13); nx = Math.ceil(W / C / 2) + 2; ny = Math.ceil(H / C / 2) + 2; const cols = nx * 2 + 1, rows = ny * 2 + 1;
    dim[0] = say ? H / 2 - low + 6 : -9e3; dim[2] = H / 2 - (phone ? 46 : 50); tops = stops.map((e) => e.offsetTop); let niche = null; const inlay = [], room = low - top - (phone ? 6 : 0);
    if (emblem && room > 120) {
      const eh = Math.min(room * (phone ? 0.6 : 0.82), W * (phone ? 0.52 : 0.4), 640), en = Math.round(eh * 0.966 / C / 2) * 2 + 1, em = Math.round(eh / C / 2) * 2 + 1, my = Math.round((H / 2 - top - room / 2) / C), K = phone ? 2 : 3, px = read(en * K * 4, em * K * 4, (g, w, h) => g.drawImage(emblem, 0, 0, w, h)), pad = phone ? 1 : 2; mid[0] = 0; mid[1] = my * C;
      niche = { x: nx - (en - 1) / 2 - pad, y: ny - my - (em - 1) / 2 - pad, w: en + pad * 2 + 1, h: em + pad * 2 + 1 };
      for (let y = 0; y < em * K; y++) for (let x = 0; x < en * K; x++) { let a = 0; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) a += px[((y * 4 + v) * en * K * 4 + x * 4 + u) * 4 + 3]; a /= 4080; if (a > 0.06) inlay.push({ x: ((x + 0.5) / K - en / 2) * C, y: mid[1] + (em / 2 - (y + 0.5) / K) * C, s: C / K, a }); }
    }
    // More people than the wall can hold big enough to read: whoever solved most first. There is always stone left to explore.
    const area = cols * rows, list = pieces.slice(0, Math.max(1, Math.floor(area / (phone ? 640 : 900)))), some = phone ? 9 : 11, fill = (n, niche, items, view) => {
      const px = nx - Math.floor(W / C / 2) + 1, py = ny - Math.floor(H / C / 2) + (home ? 0 : 1), head = Math.floor(view.top / C), side = Math.ceil(aside / C), wide = cols - px * 2 - side, tall = rows - py * 2 - head, end = view.stop ? tall - Math.floor((H - view.low) / C) : tall; let out;
      if (niche) { // Whole blocks stand around the scarab; under the words the wall is only texture.
        const a = niche.x - px, e = niche.y - py - head, z = e + niche.h, b = a + niche.w, band = phone && e > 7, foot = phone && end - z > 7, y0 = band ? e : 0, y1 = foot ? z : end, least = phone ? -1.1 : 0, some = (x, y, w, h) => layout({ x, y, w, h }, Math.round(w * h / (phone ? 520 : 760)), least);
        out = [...(band ? some(0, 0, wide, e) : []), ...some(0, y0, a, y1 - y0), ...some(b, y0, wide - b, y1 - y0), ...(foot ? some(0, z, wide, end - z) : []), ...some(0, end, wide, tall - end)];
      } else out = layout({ x: 0, y: 0, w: wide, h: end }, n);
      out = out.map((r) => ({ ...r, x: r.x + px + side, y: r.y + py + head })).map((r) => ({ ...r, cx: (r.x + r.w / 2 - nx - 0.5) * C, cy: (ny + 0.5 - r.y - r.h / 2) * C, cells: [], state: 0, item: null })); out.forEach((b) => { b.seen = (Math.max(0, Math.min(b.cx + b.w * C / 2, W / 2) - Math.max(b.cx - b.w * C / 2, -W / 2)) * Math.max(0, Math.min(b.cy + b.h * C / 2, H / 2 - view.top) - Math.max(b.cy - b.h * C / 2, H / 2 - view.low))) / (b.w * b.h * C * C); });
      // The biggest whole blocks go to people; when there are few, they stand apart.
      const open = [...out].sort((a, b) => (b.seen > 0.93) - (a.seen > 0.93) || b.w * b.h * (1 - Math.max(0, b.w / b.h - 2.4) * 0.3) - a.w * a.h * (1 - Math.max(0, a.w / a.h - 2.4) * 0.3)); items.forEach((it, i) => { if (open[i]) open[i].item = it; }); out.forEach((b, n) => { b.n = n; b.stone = carving(b.w, b.h, b.x * 7 + b.y * 13 + b.w); b.code = b.item ? letters(b.item, b.w, b.h) : b.stone; }); return out;
    };
    blocks = solo ? fill(1, null, list, { top: 54, low: H - floor, stop: true }) : all ? fill(Math.max(some, list.length + 5), null, list, { top: 50, low: H - floor, stop: true }) : fill(3, niche, list, { top: phone ? 44 : 50, low: low - (phone ? 6 : 16), stop: true });
    where = new Int16Array(area).fill(-1); blocks.forEach((b, k) => { for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) where[(b.y + y) * cols + b.x + x] = k; });
    let names = null; shine = [];
    if (home) { const end = fill(Math.max(some, list.length + 5), null, list, { top: 0, low: phone ? stops[2].querySelector('.panel').getBoundingClientRect().top - stops[2].getBoundingClientRect().top : H, stop: phone }); names = new Array(area); shine = end.filter((b) => b.item); for (const b of end) for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = y * b.w + x, v = b.code[i], on = !!b.item; names[(b.y + y) * cols + b.x + x] = [dress(b, v, i, on ? 1 : 0), relief(b.code, b.w, b.h, x, y, on ? NAME : STONE, on ? (v === 3 || v === 4 ? 1 : 2) : 0)]; } }
    cells = []; const green = rgb('#0C6038'), night = rgb('#3A3268'), actors = home ? (phone ? 9000 : 14000) : 0; count = area + inlay.length + actors; const F = new Float32Array(count * FS); A = new Float32Array(count * LS);
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const n = r * cols + q, b = where[n] < 0 ? null : blocks[where[n]], i = b ? (r - b.y) * b.w + q - b.x : 0, v = b ? b.stone[i] : 0, dark = b ? dress(b, v, i, 0) : [0.012, 0.0112, 0.0102], rel = b ? relief(b.stone, b.w, b.h, q - b.x, r - b.y, STONE, 0) : 0, end = (names && names[n]) || [[0.012, 0.0112, 0.0102], 0]; const c = { n, i, x: (q - nx) * C, y: (ny - r) * C, now: dark }; cells.push(c); if (b) b.cells.push(c);
      F.set([c.x, c.y, C, 0, end[1], rnd(n + 77), 0, ...green.map((g) => g * (v === 2 ? 0.62 : v === 0 ? 0.3 : 0.46)), ...night, ...end[0]], n * FS); A.set([...dark, ...dark, -9, 0, rel, rel], n * LS);
    }
    inlay.forEach((g, j) => { const n = area + j, c = BONE.map((v) => v * g.a * g.a + 0.012 * (1 - g.a)), far = Math.hypot(g.x, g.y - mid[1]); F.set([g.x, g.y, g.s, 1, 0, rnd(n), 0.5, ...c, ...c, ...c], n * FS); A.set([0.012, 0.0112, 0.0102, ...c, calm || clock > 1 ? -9 : 0.3 + far / 420, 0, 768, 768], n * LS); });
    if (home) {
      const T = phone ? 40 : 52, d = phone ? C * 1.14 : C * 1.06, spread = phone ? W * 0.9 : Math.min(W * 0.52, 900), cx = phone ? 0 : W * 0.2, gap = (spread - T * d) / 4, textTop = (e) => { const s = e && e.querySelector('.words'); return s ? s.getBoundingClientRect().top - e.getBoundingClientRect().top : H * 0.6; }; fall[0] = H / 2 + 40; fall[1] = phone ? H / 2 - textTop(stops[0]) + 26 : -H / 2 + 60; const rowsN = Math.floor((fall[0] - fall[1]) / d);
      const lanes = []; let x = cx - spread / 2; const at = []; LANES.forEach(([, share, col], l) => { const n = l === 4 ? T - lanes.length : Math.round(share * T); at.push(x + (n - 1) * d / 2); for (let i = 0; i < n; i++) lanes.push({ l, x1: x + i * d, col: rgb(col) }); x += n * d + gap; }); onLanes(at.map((v) => v + W / 2), H / 2 - fall[1]);
      const foot = textTop(stops[1]), side = phone && W > H * 1.25, R = Math.max(60, side ? Math.min((H - 116) / 2, W * 0.22) : phone ? Math.min((foot - 122) / 2, W * 0.42) : Math.min((H - 196) / 2, W * 0.21)); drum[0] = side ? W * 0.24 : cx; drum[1] = H / 2 - (phone ? 48 + R : 84 + R); drum[2] = R; onDrum(drum[0] + W / 2, H / 2 - drum[1], R); if (!figures || figures[0].length < actors * 2) figures = TONES.map((o) => figure(actors, o)); if (!glow) glow = skin(gl, link);
      for (let i = 0; i < actors; i++) {
        const th = lanes[i % T], row = Math.floor(i / T), n = area + inlay.length + i, c = cells[Math.floor(rnd(i + 900) * cells.length)], [f0, f1, f2] = figures, j = i * 2;
        F.set([c.x, c.y, C, 0, rnd(i + 31), rnd(i + 57), 1, ...th.col, 0, 0, 0, 0, 0, 0, cx + (i % T - (T - 1) / 2) * d, row < rowsN ? th.x1 : 1e4, (row + (i % 2) * 0.5) / rowsN, th.l, f0[j], f0[j + 1], f1[j], f1[j + 1], f2[j], f2[j + 1], (phone ? 1.6 : 2.3) * (0.65 + rnd(i + 3) * 0.7), 0], n * FS);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, still); gl.bufferData(gl.ARRAY_BUFFER, F, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferData(gl.ARRAY_BUFFER, A, gl.DYNAMIC_DRAW);
    spots = blocks.filter((b) => b.item && (all || b.seen > 0.93));
  }
  const send = () => { gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A, 0, cells.length * LS); }, ring = (x, y, t) => { rings.set([x, y, t], (ringN++ % 4) * 3); };
  // Turn a block's tiles over from its middle. 0 unexplored stone, 1 lit, 2 someone is waiting here, 3 a name with its light off.
  function dyeBlock(b, state, t, quiet) {
    if (b.state !== state) b.since = quiet ? t - 9 : t; b.state = state; const it = b.item, on = state === 1, d = on || state === 3 ? b.code : b.stone, hot = on && it && me && it.slug === me ? 1 : 0;
    for (const c of b.cells) { const v = d[c.i], x = c.i % b.w, y = Math.floor(c.i / b.w), o = c.n * LS; A.copyWithin(o, o + 3, o + 6); A[o + 8] = A[o + 9]; A.set(dress(b, v, c.i, state), o + 3); A[o + 6] = quiet ? t : t + (Math.abs(x - b.w / 2) + Math.abs(y - b.h / 2)) * 0.012; A[o + 7] = hot; A[o + 9] = relief(d, b.w, b.h, x, y, on || state === 3 ? NAME : STONE, on ? (v === 3 || v === 4 ? 1 : 2) : 0); }
  }
  let next = 5, shown = null, asked = null, opened = null, waiting = [], turns = 0, seeded = 0, last = 0, held = false; const aim = { x: 0, y: 0, until: -9 };
  const tell = (b, hold, item) => { if (!item) { const i = b.item; item = i ? { ...i, text: i.says && i.says.length ? i.says[(b.said = (b.said === undefined ? 0 : b.said + 1)) % i.says.length] : i.text } : { empty: true }; } onSay(item, { x: b.cx + W / 2, y: H / 2 - b.cy, half: b.w * C / 2, tall: b.h * C / 2 }); shown = clock + hold; };
  const look = (x, y, s) => { aim.x = x; aim.y = y; aim.until = clock + s; };
  const solve = (b, t, quiet) => { dyeBlock(b, 1, t); ring(b.cx, b.cy, t); if (!quiet) tell(b, 3.8); }, match = (b) => !filter || (b.item && filter(b.item));
  const paint = (t, quiet) => { for (const b of blocks) if (b !== guest) dyeBlock(b, b.item ? (b.item.off || !match(b) ? 3 : 1) : 0, t, quiet); send(); };
  build(); if (all) paint(calm ? -9 : 0.5);

  function draw() {
    const back = [[0.02, 0.02, 0.02], [0.012, 0.07, 0.042], [0.05, 0.036, 0.115], [0.02, 0.02, 0.02]], n = Math.min(2, Math.floor(P)), g = blend(back[n], back[n + 1], clamp((P - n) * 1.6 - 0.3)); gl.clearColor(...g, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog); gl.bindVertexArray(vao);
    const m = Math.floor((clock - 1.6) / 3.2), u = clock - 1.6 - m * 3.2, on = !calm && emblem && clock > 1.6, spot = new Float32Array(16), hue = new Float32Array(16), near = P > 2 ? shine : blocks.filter((b) => b.state === 1), k0 = P > 2 ? clamp((P - 2.5) * 2) : 1 - clamp(P * 2.5);
    near.slice(0, 4).forEach((b, i) => { const c = rgb(pair(b.item.colour).thread), warm = P > 2 ? 1 : clamp((clock - (b.since || 0) - 0.3) / 1.6); spot.set([b.cx - C / 2, b.cy + C / 2, b.w * C / 2, b.h * C / 2], i * 4); hue.set([...c, warm * k0 * (b.item.slug === me && me ? 1.7 : 1)], i * 4); });
    gl.uniform1f(U.t, clock); gl.uniform1f(U.P, P); gl.uniform1f(U.amp, calm ? 0.35 : 1); gl.uniform1f(U.beat, on ? Math.exp(-(((u - 0.12) / 0.09) ** 2)) + 0.55 * Math.exp(-(((u - 0.42) / 0.11) ** 2)) : 0); gl.uniform1f(U.beatT, on ? 1.7 + m * 3.2 : -9); gl.uniform1f(U.D, D); gl.uniform1f(U.C, C); gl.uniform2f(U.view, W, H); gl.uniform2fv(U.mid, mid); gl.uniform3fv(U.mouse, mouse); gl.uniform3fv(U.rings, rings); gl.uniform3fv(U.fall, fall); gl.uniform3fv(U.dim, dim); gl.uniform3fv(U.lamp, lamp); gl.uniform3fv(U.drum, drum); gl.uniform3f(U.fig, tone.from, tone.to, tone.at); gl.uniform3fv(U.hueA, rgb(tone.from < 0 ? '#8F86C9' : TONES[tone.from].hue)); gl.uniform3fv(U.hueB, rgb(tone.to < 0 ? '#8F86C9' : TONES[tone.to].hue)); gl.uniform4fv(U.spot, spot); gl.uniform4fv(U.spotC, hue);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count); gl.bindVertexArray(null);
    if (glow) glow(clock, clamp((P - 1.7) * 4) * clamp((2.45 - P) * 3), W, H, drum, tone, ...[tone.from, tone.to].map((i) => rgb(i < 0 ? '#8F86C9' : TONES[i].hue)));
  }
  // A lamp wanders over the unexplored stone, and follows your hand when there is one.
  function light(dt, t) {
    const free = t > aim.until && !mouse[2], roomy = say ? 0.3 : 0.36, x = free ? Math.sin(t * 0.21 + 2.4) * W * 0.44 : mouse[2] ? mouse[0] : aim.x, y = free ? (say ? mid[1] : H * 0.08) + Math.sin(t * 0.33 + 0.6) * H * roomy : mouse[2] ? mouse[1] : aim.y, k = calm || !lamp[2] ? 1 : 1 - Math.exp(-dt * (free ? 1.4 : 7)); lamp[0] += (x - lamp[0]) * k; lamp[1] += (y - lamp[1]) * k; lamp[2] = calm ? 0.9 : clamp((t - 0.2) * 0.8, 0.001);
  }
  // Strike the drum with a habit. Left alone, it goes on to the next one.
  const strike = (i, hold = 6.5) => { tone.from = tone.to; tone.to = i; tone.at = calm ? clock - 9 : clock; tone.next = clock + hold; onTone(i); };
  function step(dt, t) {
    clock = t; const top = scrollY; tops = stops.map((e) => e.offsetTop); const end = home ? tops.at(-1) : canvas.dataset.fixed ? Infinity : 0; if (top > end + H) return; let s = 0; if (home) { const at = [0, ...tops]; let i = 0; while (i < tops.length - 1 && top >= at[i + 1]) i++; s = clamp(i + (top - at[i]) / (at[i + 1] - at[i]), 0, tops.length); }
    if (calm) s = Math.round(s); P += (s - P) * (calm ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(s - P) < 0.001) P = s; canvas.style.transform = top > end ? `translateY(${end - top}px)` : ''; if (say) say.style.opacity = calm ? '' : clamp(1.15 - P * 3.2); const now = Math.round(P); if (now !== scene) onScene(scene = now); light(dt, t); let busy = false;
    if (home) { if (P > 1.62 && P < 2.5) { if (tone.to < 0) strike(0); else if (t > tone.next && !calm) strike((tone.to + 1) % TONES.length); } else if (P < 1.1 && tone.to >= 0) { tone.from = tone.to = -1; tone.next = Infinity; } }
    if (P < 0.04) {
      if (!all && seeded < spots.length && t > 1.9 + seeded * 0.7) { const b = spots[seeded++]; if (!b.state) { solve(b, t, true); busy = true; } }
      if (!all && t > next && seeded >= spots.length) { next = t + 6; const on = opened ? [...spots, opened] : spots; if (on.length) { const q = on[Math.floor(t / 6) % on.length]; ring(q.cx, q.cy, t); tell(q, 4.2, q === opened ? turn() : null); } }
      if (all && t > next) { next = t + 5; const on = blocks.filter((b) => b.state === 1); if (on.length) { const q = on[Math.floor(rnd(Math.floor(t * 7)) * on.length)]; ring(q.cx, q.cy, t); } }
    }
    if (busy) send(); if (shown && (t > shown || P > 0.04)) { shown = null; onHush(); } draw();
  }
  const at = (e) => { const x = e.clientX - W / 2, y = H / 2 - e.clientY, k = where[(ny - Math.round(y / C)) * (nx * 2 + 1) + Math.round(x / C) + nx]; return [x, y, k >= 0 ? blocks[k] : null]; };
  host.addEventListener('click', (e) => { if (P > 0.3 || e.target.closest('a,button,input,label,p,h1,h2,.panel')) return; const [x, y, b] = at(e); ring(x, y, clock); look(x, y, 4); if (!b) return; if (b.item && !b.state) solve(b, clock + 0.05); else tell(b, 5, b === asked ? asked.ask : b === opened ? turn() : null); send(); if (!calm) next = clock + 6; if (calm) step(1, clock + 2); });
  if (matchMedia('(hover:hover)').matches && !calm) { host.addEventListener('pointermove', (e) => { mouse[0] = e.clientX - W / 2; mouse[1] = H / 2 - e.clientY; mouse[2] = 1; }); host.addEventListener('pointerleave', () => { mouse[2] = 0; }); }
  // Someone's problem takes a place in the stone and waits there for whoever solves it.
  const free = (not, foot = -1e4) => blocks.filter((b) => !b.item && !not.includes(b) && b.seen > 0.93 && b.cy - b.h * C / 2 > foot).sort((p, q) => q.w * q.h - p.w * p.h)[0], turn = () => ({ ...waiting[turns++ % waiting.length], open: true });
  const ask = (item) => { const b = asked || free([opened, guest]) || opened || free([]); if (!b) return null; if (b === opened) opened = null; asked = b; b.ask = { ...item, open: true, mine: true }; dyeBlock(b, 2, clock); return b; };
  const hang = () => { if (!waiting.length || opened) return; const b = free([asked, guest]); if (!b) return; opened = b; dyeBlock(b, 2, clock); };
  const rebuild = () => { const q = asked && asked.ask, g = guest && guest.item; asked = opened = guest = null; build(); if (all) paint(clock - 9, true); else { spots.slice(0, seeded).forEach((b) => dyeBlock(b, 1, clock - 9, true)); if (q) ask(q); hang(); send(); } if (g) api.guest(g.name, g.colour); step(1, clock); };
  let size = [innerWidth, innerHeight], wait = 0; addEventListener('resize', () => { if (innerWidth === size[0] && Math.abs(innerHeight - size[1]) < 130) return; clearTimeout(wait); wait = setTimeout(() => { size = [innerWidth, innerHeight]; rebuild(); }, 180); });

  const api = {
    strike(i) { strike(i, 14); if (calm) step(1, clock + 2); },
    // The visitor's problem: a place in the stone, waiting.
    add(item) { const b = ask(item); if (!b) return; send(); ring(b.cx, b.cy, clock); look(b.cx, b.cy, 8); tell(b, 8, b.ask); if (!calm) next = clock + 8.6; else step(1, clock + 2); },
    // Problems other people sent in, once approved.
    open(items) { waiting = items; hang(); send(); if (calm) step(1, clock + 2); },
    // Whose blocks to light: a test for each person, or nothing for everyone.
    find(test) { filter = test; paint(clock + 0.02); next = clock + 6; const b = test && spots.find(match); if (b) { ring(b.cx, b.cy, clock); look(b.cx, b.cy, 4); } if (calm) step(1, clock + 2); return spots.filter(match).length; },
    // Someone new trying their name on an unexplored block, in a colour they like. No name takes it off again.
    guest(name, colour) { if (!name) { if (guest) { const b = guest; guest = null; b.item = null; b.code = b.stone; dyeBlock(b, 0, clock); send(); } return; } const panel = host.querySelector('.panel'), foot = panel ? H / 2 - panel.getBoundingClientRect().top + host.getBoundingClientRect().top - C * 2 : -1e4, b = guest || free([asked, opened], foot) || free([asked, opened]) || blocks[0]; if (!b) return; const fresh = !guest; guest = b; b.item = { name, by: name, colour, crafts: [], says: [] }; b.code = letters(b.item, b.w, b.h); dyeBlock(b, 1, clock); send(); if (fresh) { ring(b.cx, b.cy, clock); look(b.cx, b.cy, 4); } if (calm) step(1, clock + 2); },
    // One person's page: the name, colour and badges as they change them.
    name(item) { const b = blocks[0]; b.item = { ...b.item, off: false, ...item }; b.code = letters(b.item, b.w, b.h); pieces = [b.item]; dyeBlock(b, item.off ? 3 : 1, clock); send(); if (calm) step(1, clock + 2); },
    // You: your block glows wherever it is on the site.
    me(slug) { me = slug; for (const b of blocks) if (b.state === 1) dyeBlock(b, 1, clock, !(b.item && b.item.slug === me)); send(); if (calm) step(1, clock + 2); },
    seek(t, dt = 0.033) { held = true; step(dt, t); }, info: () => ({ tiles: count, blocks: blocks.length, named: spots.length, lit: blocks.filter((b) => b.state === 1).length, C, P, clock, quality })
  };
  if (calm) { if (!all) { seeded = spots.length; next = Infinity; spots.forEach((b) => dyeBlock(b, 1, 0, true)); send(); } step(1, 3); addEventListener('scroll', () => step(1, clock), { passive: true }); return api; }
  let slow = 0, seen = 0; const loop = (n) => { if (held) return; const dt = last ? Math.min(0.05, (n - last) / 1000) : 0; last = n; if (!document.hidden && !canvas.dataset.rest) { step(dt, clock + dt); if (dt && clock > 1) { seen++; if (dt > 0.024) slow++; if (seen > 60) { if (slow > 25 && quality > 1) { quality = Math.max(1, quality * 0.75); canvas.width = Math.round(W * quality); canvas.height = Math.round(H * quality); gl.viewport(0, 0, canvas.width, canvas.height); } seen = slow = 0; } } } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  return api;
}
