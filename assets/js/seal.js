// The seal: our emblem as a jewel. Its lines are metal, everything between them is polished stone, and whoever made something
// has their name cut into the back. It opens its wings, lifts the sun, and turns over. Scrolling turns it into cloth.
import { edges, screen_, lin } from './glass.js';
import { pair } from './colours.js';
import { rgb, mix } from './cloth.js';

// Everything is measured in the emblem's own units, 500 of them to one, so its cells stay exactly where they were drawn.
const FRAG = `uniform sampler2D body,wing,back;uniform vec2 size,at,grid;uniform vec4 stone[3];uniform vec3 metal,ink,ground;uniform float unit,fan,rise,glint,tile,torn,floor_,bare;uniform mat3 turn;
out vec4 o;
const float T=.052,W=10.,EYE=4.6;
const vec2 HUB=vec2(.214,.02);
vec2 cut(sampler2D s,vec2 p){return texture(s,vec2(p.x+1.024,1.024-p.y)/2.048).rg;}
float relief(float d){return d>0.?.012+.026*(1.-exp(-d/11.)):.034*sin(3.14159*clamp(-d/W,0.,1.))+.004;}
vec2 spread(vec2 p){p.x=abs(p.x);if(fan>.999)return p;vec2 q=p-HUB;float r=length(q),a=atan(q.y,q.x),z=-1.32;a=z+(a-z)/fan;return a>1.6||a<z?vec2(3.):HUB+r*vec2(cos(a),sin(a));}
vec2 sunAt(){return vec2(0.,mix(-.1,.669,rise));}
vec2 name(vec2 p){return cut(back,vec2(-p.x,p.y));}
// How high the front stands at a point, and what is there: 0 stone in the wing, 1 stone in the body, 2 metal, 3 the sun.
float front(vec2 p,out vec2 b,out vec2 w,out int what){
b=cut(body,p);w=cut(wing,spread(p));float h=-9.;what=2;vec2 s=(p-sunAt())/.3308;float l=dot(s,s);
if(l<1.){h=.012+.17*sqrt(1.-l*.985);what=3;}
if(w.x>-W){float v=.004+relief(w.x)+.02*smoothstep(1.,.3,abs(p.x));if(v>h){h=v;what=w.x>0.?0:2;}}
if(b.x>-W){vec2 e=(p-vec2(0.,-.27))/vec2(.42,.74);float v=.07+.13*sqrt(max(0.,1.-dot(e,e)))+relief(b.x);if(v>h){h=v;what=b.x>0.?1:2;}}
if(h<-1.&&name(p).y>.5)h=.003; // the plate with the name on it has no gaps
return h;}
float front(vec2 p){vec2 b,w;int k;return front(p,b,w,k);}
// The back is worked like the front: stone set in the body, every feather beaten round in gold, and a raised plate for the name.
float under(vec2 p){vec2 n=name(p);float w=cut(wing,spread(p)).x,b=cut(body,p).x,v=0.;if(b>-W)v=b>0.?.004+.022*(1.-exp(-b/12.)):.030*sin(3.14159*clamp(-b/W,0.,1.))+.004;else if(w>-W)v=.005+.030*(1.-exp(-max(0.,w+5.)/9.));return -T+.022*smoothstep(-1.,5.,n.x)-mix(v,.036,n.y);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// The room it hangs in: a tall window to the left, a long one overhead, a thin one to the right, and a light that passes by.
float pane(vec3 r,vec3 d,vec3 u,vec2 half_,float soft){float k=dot(r,d);if(k<=0.)return 0.;vec3 q=r/k;float x=abs(dot(q,u)),y=abs(dot(q,cross(d,u)));return smoothstep(half_.x+soft,half_.x-soft,x)*smoothstep(half_.y+soft,half_.y-soft,y);}
vec3 room(vec3 r,float soft){
vec3 c=vec3(.020,.019,.021)+vec3(.05,.045,.04)*smoothstep(-.4,1.,r.y);
c+=vec3(1.,.93,.82)*2.3*pane(r,normalize(vec3(-.95,.35,.75)),normalize(vec3(.62,0.,.78)),vec2(.22,.85),.05+soft);
c+=vec3(1.,.96,.9)*1.9*pane(r,normalize(vec3(.12,1.,.62)),vec3(1.,0.,0.),vec2(1.05,.16),.05+soft);
c+=vec3(.62,.74,1.)*1.0*pane(r,normalize(vec3(1.,-.05,.35)),normalize(vec3(-.33,0.,.94)),vec2(.07,.9),.04+soft);
c+=vec3(1.,.9,.74)*3.*pane(r,normalize(vec3(glint,.12,1.)),normalize(vec3(1.,0.,-glint)),vec2(.045,1.6),.03+soft)*smoothstep(2.6,1.4,abs(glint));
return c;}
vec3 colour(float t){return t<.34?stone[0].rgb:t<.67?stone[1].rgb:stone[2].rgb;}
// One ray, for one place on the screen. Its alpha says whether it met the jewel.
vec4 look(vec2 f){
vec2 s=(f-at)/unit;vec3 ro=turn*vec3(0.,0.,EYE),rd=normalize(turn*vec3(s,-EYE));
vec3 inv=1./rd,a=(vec3(-1.45,-1.03,-T-.046)-ro)*inv,b=(vec3(1.45,1.03,.262)-ro)*inv,lo=min(a,b),hi=max(a,b);float t=max(max(lo.x,lo.y),lo.z),far=min(min(hi.x,hi.y),hi.z);
vec2 d=s-vec2(0.,mix(-.1,.669,rise));vec3 night=ground*(1.+.9*exp(-dot(d,d)*1.1)*rise)+vec3(.046,.031,.016)*rise*exp(-dot(d,d)*2.2)*step(0.,turn[2].z);
if(t>far)return vec4(night,0.);
bool rear=rd.z>0.;float slope=length(rd.xy)/abs(rd.z);int n=int(clamp(9.+slope*46.,9.,54.));float dt=(far-t)/float(n),was=t;bool hit=false;vec3 q;
for(int i=0;i<=n;i++){q=ro+rd*t;if(q.z<front(q.xy)&&q.z>under(q.xy)){hit=true;break;}was=t;t+=dt;}
if(!hit)return vec4(night,0.);
float x0=was,x1=t;for(int i=0;i<7;i++){float m=(x0+x1)*.5;q=ro+rd*m;if(q.z<front(q.xy)&&q.z>under(q.xy))x1=m;else x0=m;}q=ro+rd*x1;
vec2 bd,wg;int what;float h=front(q.xy,bd,wg,what);const float e=.0034;vec3 N;float shade=1.;vec2 nm=vec2(0.);float sd=(1.-sqrt(dot(q.xy-sunAt(),q.xy-sunAt()))/.3308)*165.;bool side=false,behind=rear&&q.z<-T+.03;
vec2 gx=vec2(front(q.xy+vec2(e,0.)),front(q.xy-vec2(e,0.))),gy=vec2(front(q.xy+vec2(0.,e)),front(q.xy-vec2(0.,e)));
if(behind){nm=name(q.xy);N=normalize(vec3((under(q.xy+vec2(e,0.))-under(q.xy-vec2(e,0.)))/(2.*e),(under(q.xy+vec2(0.,e))-under(q.xy-vec2(0.,e)))/(2.*e),-1.)+vec3(q.x*.55,(q.y+.1)*.42,0.));}
else{side=h-q.z>.014;vec2 g=clamp(vec2(gx.x-gx.y,gy.x-gy.y)/(2.*e),-9.,9.);N=normalize(vec3(-g,side?0.02:1.));}
vec3 V=-rd,c;
// Its edge fades over the last pixel when it faces you, so the outline is as smooth as the drawing.
float rim=mix(1.,clamp((max(sd,max(bd.x,wg.x)+W))*unit/650.,0.,1.),smoothstep(.95,.985,abs(turn[2].z)));if(name(q.xy).y>.5)rim=1.;bool inlay=behind&&bd.x>0.&&nm.y<.5;
if(behind&&!inlay){ // the back: brushed metal, with the name cut into it and filled with their stone
float in_=smoothstep(-.5,1.5,nm.x),line=grain(vec2(q.x*9.,q.y*260.))-.5;vec3 M=normalize(N+vec3(0.,line*.06*(1.-in_),0.));vec3 R=(reflect(-V,M))*turn;R.z=R.z;float F=pow(1.-max(0.,dot(V,M)),5.);
vec3 plate=metal*(room(R,.30)*.50+.17+.07*nm.y)*(1.-.35*smoothstep(-9.,-1.,nm.x)*(1.-in_));vec3 fill=ink*(.6+.8*smoothstep(1.,9.,nm.x))+room(R,.05)*(.02+.4*F);c=mix(plate,fill,in_);}
else{
if(inlay){what=1;side=false;}
vec3 R=reflect(-V,N)*turn;float F=pow(1.-max(0.,dot(V,N)),5.),up=max(0.,dot(N*turn,normalize(vec3(-.5,.75,.8))));
if(side)what=2;
float cover=what==0||what==2&&bd.x<=-W?smoothstep(-W-46.,-W-1.,bd.x):0.;shade=1.-.62*cover*step(bd.x,-W); // the body throws a shadow on the wings
if(what==3){float ring=length(q.xy-sunAt())/.3308;c=metal*(room(R,.10)*.8+.30*up+.05)+vec3(1.,.92,.78)*(.10+.34*up)*(.86+.28*grain(q.xy*9.+vec2(grain(q.xy*4.)*3.,0.)));c*=1.-.5*smoothstep(.9,1.,ring);}
else if(what==2){c=metal*(room(R,.05)*1.15+.20*up+.05);}
else{vec2 k=what==1?bd:wg;vec3 base=colour(k.y);float deep=1.-exp(-k.x/9.),vein=grain(q.xy*7.+k.y*31.)*.6+grain(q.xy*23.+k.y*17.)*.4;
c=base*(.30+.95*up)*(.45+.55*deep)*(.74+.52*vein)+base*.5*pow(vein,3.)+room(R,.012)*(.045+.75*F)*(.55+.45*deep);c+=metal*.55*smoothstep(.985,.999,hash(floor(q.xy*420.)))*stone[0].a*up;}
c*=shade;}
return vec4(bare>.5?c:mix(night,c,rim),bare>.5?rim:1.);}
vec3 film(vec3 c){c=c*1.12;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
void main(){
vec2 f=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y),g=(f-grid)/tile,i=floor(g),u=(fract(g)-.5)*2.,c=(i+.5)*tile+grid;
// Scrolling: from the bottom up, the jewel falls into tiles of the cloth, and then each one turns over to black.
float line=mix(c.y/size.y,1.-length((c-vec2(at.x,size.y-at.y))/size.y)*.7,.25)*.62+hash(i)*.20,k=torn-(.86-line),foot=smoothstep(size.y-tile*floor_,size.y,c.y);
k=max(k,(foot-.25-hash(i+7.)*.7)*2.);
vec2 p=f;float cell=step(0.,k);if(cell>.5)p=c;
vec4 v=look(vec2(p.x,size.y-p.y));if(bare>.5&&v.a<(cell<.5?.01:.5)){o=vec4(0.);return;}vec3 rgb_=film(v.rgb);
if(cell<.5){o=bare>.5?vec4(rgb_*v.a,v.a):vec4(rgb_,1.);return;}
float turnd=clamp((k-.30)/.10,0.,1.),flat_=max(.05,abs(cos(turnd*3.14159)));if(turnd>=.5){o=vec4(0.);return;}
vec2 a=abs(u);float in_=step(a.x,.924)*step(a.y,.924*flat_),across=mod(i.x+i.y,2.)<.5?u.y:u.x;
o=vec4(mix(vec3(.022),rgb_*(1.1-.3*across*across)*(1.+turnd*.8),in_),1.);
if(turnd>0.&&in_<.5)o=vec4(0.);}`;

/* ---------- reading the drawing ---------- */
const S = 1024, WINGS = [14, 15, 16, ...Array.from({ length: 22 }, (_, i) => i + 18)], LEFT = Array.from({ length: 25 }, (_, i) => i + 44);
// One pass of a small blur, so light runs along the metal without stepping.
const smooth = (d, n) => { const o = new Float32Array(d); for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; o[i] = (d[i] * 4 + (d[i - 1] + d[i + 1] + d[i - n] + d[i + n]) * 2 + d[i - n - 1] + d[i - n + 1] + d[i + n - 1] + d[i + n + 1]) / 16; } return o; };
const sheet = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(n / S, n / S); draw(g); return g.getImageData(0, 0, n, n).data; };
const SIZE = Math.min(screen.width, screen.height) < 600 ? 768 : 1024; let drawing = null;
const read = (n) => (drawing ||= {})[n] ||= (async () => {
  const text = await (await fetch(new URL('../img/esf-emblem-white.svg', import.meta.url))).text(), parts = text.match(/ d="([^"]+)"/)[1].split('M').filter((s) => s.trim()).map((s) => new Path2D('M' + s)), wing = new Set([...WINGS, ...LEFT]);
  const layer = (own) => { const list = parts.map((_, i) => i).filter((i) => i > 1 && wing.has(i) === own), data = sheet(n, (g) => { g.translate(29, 12); for (const i of list) { g.fillStyle = `rgb(${[...'012'].map(() => 0)})`; g.fill(parts[i]); } }), tones = sheet(n, (g) => { g.translate(29, 12); g.lineWidth = 6; for (const i of list) { const t = own ? (i % 2 ? 40 : 128) + (([15, 16, ...Array.from({ length: 8 }, (_, j) => j + 20), 44, 45, ...Array.from({ length: 8 }, (_, j) => j + 49)].includes(i)) ? 88 : 0) : [72, 5, 10].includes(i) ? 128 : [70, 73].includes(i) ? 230 : 40; g.fillStyle = g.strokeStyle = `rgb(${Math.min(t, 250)},0,0)`; g.fill(parts[i]); g.stroke(parts[i]); } }), d = smooth(edges(data, n, n), n), k = S / n, out = new Float32Array(n * n * 2); for (let i = 0; i < n * n; i++) { out[i * 2] = d[i] * k; out[i * 2 + 1] = tones[i * 4] / 255; } return out; };
  return { body: layer(false), wing: layer(true) };
})();
// The back: a name in a ring, cut the way names were cut into scarabs.
const BOX = { x: 236, y: 539, w: 552, h: 190 }, RING = [180, 517, 664, 234, 117];
// Where a name breaks: at the place its owner chose, at a space or a hyphen, or in the middle when it is one long word.
const lines = (name, cut) => { const up = (cut || name).toLocaleUpperCase('en').split(/[|\s_-]+/).filter(Boolean); if (up.length > 1) { if (up.length < 3) return up; let best = [up.join(' ')], w = 99; for (let i = 1; i < up.length; i++) { const two = [up.slice(0, i).join(' '), up.slice(i).join(' ')], v = Math.max(two[0].length, two[1].length); if (v < w) { w = v; best = two; } } return best; } const c = [...up[0]]; return c.length < 11 || /[\u0600-\u06ff]/.test(up[0]) ? up : [c.slice(0, Math.ceil(c.length / 2)).join(''), c.slice(Math.ceil(c.length / 2)).join('')]; };
function carve(item, n) {
  const name = (item.name || '').trim(), line = sheet(n, (g) => {
    g.lineWidth = 6; g.beginPath(); g.roundRect(...RING); g.stroke(); g.beginPath(); g.arc(512, 177, 118, 0, 7); g.stroke(); g.beginPath(); g.arc(512, 177, 62, 0, 7); g.fill(); for (const r of [84, 101]) { g.beginPath(); g.arc(512, 177, r, 0.12, Math.PI - 0.12); g.stroke(); } if (!name) return;
    // Each line is set as wide as the plate allows, so a short word stands taller than the long one it sits with.
    const arabic = /[\u0600-\u06ff]/.test(name), words = arabic && !item.cut && name.length < 13 ? [name] : lines(name, item.cut), AIR = arabic ? 0 : Math.max(...words.map((w) => w.length)) < 6 ? 0.15 : 0.055, face = (z) => { g.font = `600 ${z}px Marcellus,"Reem Kufi",serif`; }; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; face(100);
    const wide = words.map((w) => g.measureText(w).width / 100 + AIR * ([...w].length - 1)), fit = (W) => { const z = wide.map((k) => Math.min(W / k, arabic || words.length < 2 ? 182 : 150)), low = Math.min(...z); return z.map((v) => Math.min(v, low * 1.42)); }, tall = (z) => z.reduce((a, v) => a + v * 0.72, 0) + (z.length - 1) * 24; let W = BOX.w; while (tall(fit(W)) > BOX.h - 10 && W > 200) W -= 6;
    const size = fit(W), most = Math.max(...size.map((z, i) => z * wide[i])); let y = BOX.y + (BOX.h - tall(size)) / 2;
    words.forEach((w, i) => { const z = size[i], c = [...w]; face(z); g.lineWidth = z * 0.03; y += z * 0.72; const base = y + (arabic ? -z * 0.06 : 0); y += 24; if (arabic) { g.textAlign = 'center'; g.fillText(w, 512, base); g.strokeText(w, 512, base); return; }
      g.textAlign = 'left'; const more = c.length > 1 ? Math.min(z * 0.2, (most - z * wide[i]) / (c.length - 1)) : 0, gap = z * AIR + Math.max(0, more); let x = 512 - (c.reduce((a, l) => a + g.measureText(l).width, 0) + gap * (c.length - 1)) / 2; for (let k = 0; k < c.length; k++) { g.fillText(c[k], x, base); g.strokeText(c[k], x, base); x += g.measureText(c[k]).width + gap; } });
  }), field = sheet(n, (g) => { g.beginPath(); g.roundRect(...RING); g.fill(); }), d = edges(line, n, n), k = S / n, out = new Float32Array(n * n * 2);
  for (let i = 0; i < n * n; i++) { out[i * 2] = d[i] * k; out[i * 2 + 1] = field[i * 4 + 3] / 255; } return out;
}

/* ---------- its colours ---------- */
const GOLD = lin([255, 216, 156]);
const ONYX = { stone: [[13, 12, 13], [22, 20, 20], [58, 52, 46]].map((c) => lin(c)), fleck: 0, ink: lin([20, 14, 8]) };
const dyed = (key) => { const c = pair(key), g = rgb(c.ground), t = rgb(c.thread); return { stone: [g, mix(g, t, 0.34), mix(g, t, 0.86)].map(lin), fleck: key === 'lapis' || key === 'gold' ? 1 : 0.35, ink: lin(mix(g, [0, 0, 0], 0.35)) }; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// Puts a seal on a canvas. place(w, h) says where it hangs and how large; it turns, opens and changes colour when asked.
export async function seal({ canvas, calm = false, place, ground = [10, 10, 10], floor = 0, bare = false, res = 0, item = {}, face = 0, open = 1, dye = null, zoom = 1.24, tiles = () => ({ size: 8, x: 0, y: 0 }) }) {
  const n = res || SIZE, data = await read(n), { gl, U, load: put } = screen_(canvas, FRAG), load = (i, d) => put(i, d, n, n);
  load(0, data.body); load(1, data.wing); load(2, carve(item, n)); gl.uniform1i(U.body, 0); gl.uniform1i(U.wing, 1); gl.uniform1i(U.back, 2); gl.uniform3fv(U.metal, GOLD); gl.uniform3fv(U.ground, lin(ground)); gl.uniform1f(U.floor_, floor); gl.uniform1f(U.bare, bare ? 1 : 0);
  let look = dye ? dyed(dye) : ONYX, from = look, dyeAt = -9, clock = 0, half = face, goal = face, turnAt = -9, turnFrom = face, wings = calm ? 1 : open, wingsFrom = wings, wingsTo = wings, wingsAt = -9, wingsFor = 1.8, passing = -9, torn = 0, drawnAs = '', scale = Math.min(2, Math.max(1.5, devicePixelRatio || 1)), slow = 0;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 }, spin = { a: 0, v: 0, held: false };
  const api = {
    get clock() { return clock; }, get back() { return Math.round(goal) % 2 !== 0; },
    // Turn to the next side. Resolves once it has come to rest.
    turn(to) { const next = to === undefined ? goal + 1 : goal + (Math.abs(Math.round(goal)) % 2 === to ? 0 : 1); if (next === goal) return; turnFrom = half; goal = next; turnAt = clock; if (calm) half = goal; },
    wings(to, secs = 1.9) { if (calm) return; wingsFrom = wings; wingsTo = to; wingsAt = clock; wingsFor = secs; },
    pass() { passing = clock; }, name(next) { load(2, carve(next, n)); drawnAs = ''; }, dye(key) { from = look; look = key ? dyed(key) : ONYX; dyeAt = clock; drawnAs = ''; }, tear(v) { torn = v; }, lean(x, y) { lean.tx = x; lean.ty = y; },
    hold(on) { spin.held = on; if (!on) { spin.v = clamp(spin.v, -9, 9); } }, drag(dx) { spin.a += dx; spin.v = spin.v * 0.6 + dx * 24; },
    draw(dt) {
      clock += dt; const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const room = Math.min(scale, Math.sqrt(3.4e6 / (w * h))), pw = Math.round(w * room), ph = Math.round(h * room); if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; drawnAs = ''; }
      const k = clamp((clock - turnAt) / 1.7); if (!calm) half = turnFrom + (goal - turnFrom) * ease(k); const q = clamp((clock - wingsAt) / wingsFor); if (!calm) wings = wingsFrom + (wingsTo - wingsFrom) * (1 - (1 - q) ** 3);
      const slack = 1 - Math.exp(-dt * 5); lean.x += (lean.tx - lean.x) * slack; lean.y += (lean.ty - lean.y) * slack; if (!spin.held) { spin.a += spin.v * dt; spin.v *= Math.exp(-dt * 2.4); if (Math.abs(spin.v) < 1.2) { const rest = Math.round(spin.a / Math.PI) * Math.PI; if (rest) { goal += rest / Math.PI; half += rest / Math.PI; turnFrom += rest / Math.PI; spin.a -= rest; } spin.a += (0 - spin.a) * (1 - Math.exp(-dt * 3.2)); } }
      const drift = calm ? 0 : 1, yaw = half * Math.PI + spin.a + lean.x * 0.42 + drift * 0.13 * Math.sin(clock * 0.42), pitch = lean.y * 0.3 + drift * 0.05 * Math.sin(clock * 0.31 + 1) - 0.03, cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), p = place(w, h), near = 1 + (zoom - 1) * clamp(0.5 - Math.cos(half * Math.PI + spin.a) * 0.5), grid = tiles(), d = clamp((clock - dyeAt) / 0.6), blend = (a, b) => a.map((v, i) => v + (b[i] - v) * (calm ? 1 : d));
      const as = [pw, ph, yaw, pitch, wings, torn, near, p.x, p.y, p.r, d, clock - passing < 3 ? clock : 0].map((v) => +v.toFixed(4)).join(); if (as === drawnAs) return; drawnAs = as; gl.viewport(0, 0, pw, ph);
      gl.uniform2f(U.size, pw, ph); gl.uniform2f(U.at, p.x * room, ph - (p.y - p.r * 0.5 * (near - 1)) * room); gl.uniform1f(U.unit, p.r * room * near); gl.uniformMatrix3fv(U.turn, false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy].map((v) => v)); gl.uniform1f(U.fan, 0.16 + 0.84 * wings); gl.uniform1f(U.rise, clamp(wings * 1.1)); gl.uniform1f(U.glint, -2.6 + clamp((clock - passing) / 2.2) * 5.2); gl.uniform1f(U.tile, grid.size * room); gl.uniform2f(U.grid, grid.x * room, grid.y * room); gl.uniform1f(U.torn, torn);
      gl.uniform4fv(U.stone, look.stone.flatMap((c, i) => [...blend(from.stone[i], c), from.fleck + (look.fleck - from.fleck) * d])); gl.uniform3fv(U.ink, blend(from.ink, look.ink)); gl.drawArrays(gl.TRIANGLES, 0, 3);
      slow = dt > 0.034 && dt < 0.2 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 20 && scale > 1) { scale -= 0.25; slow = 0; }
    }
  };
  return api;
}
