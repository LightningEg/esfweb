// The hall: three stone pillars, papyrus, lotus and palm, with what we promise cut into them.
// The words are carved in the same relief as everything else on the stone, and one low sun lights all of it.
import { edges, screen_, lin, clamp } from './glass.js';
const TW = 640;
const FRAG = `
uniform sampler2D cut0,cut1,cut2;uniform vec2 size,grid;uniform float d,tile,torn,sun,foot;uniform vec3 at,done;uniform vec4 col;
out vec4 o;
// col: radius of the shaft, top of the pillars, height of the capital, height of the whole pillar.
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float rock(vec2 p){return grain(p)*.5+grain(p*2.1+7.)*.25+grain(p*4.3+3.)*.15+grain(p*9.1)*.1;}
vec2 carved(int i,vec2 t){return i==0?texture(cut0,t).rg:i==1?texture(cut1,t).rg:texture(cut2,t).rg;}
float tri(float x){return abs(fract(x)-.5)*2.;}
// Half width of a pillar at a height, as a share of the shaft.
float wide(int i,float v){ // v: 0 at the top of the capital, 1 at the neck
if(i==0)return .94+.50*pow(1.-v,2.3)-.05*smoothstep(.03,0.,v);
if(i==1)return .90+.36*sin(3.14159*clamp(.16+v*.80,0.,1.));
return .92+.44*pow(1.-v,1.45);}
float crown(int i,float a,float v){ // petals, leaves and fronds, higher is nearer
if(i==0){float n=tri(a*2.546+.5),e=tri(a*1.273);float h=.55*sqrt(1.-n*n*.96);h=max(h,(.62+.4*sqrt(max(0.,1.-e*e)))*step(e,1.7*(v-.40)));h=max(h,.95*step(tri(a*2.546),1.5*(v-.70))*.9);return h;}
if(i==1){float n=tri(a*1.91+.5);float h=.75*sqrt(1.-n*n*.97);float m=tri(a*1.91);return max(h,(.92-.2*m)*step(m,1.5*(v-.45)));}
float n=(fract(a*1.432+.5)-.5)*2.,b=abs(n);return (.85-.35*b)*(.74+.26*smoothstep(.1,.45,tri(v*8.-b*1.5)))*smoothstep(1.,.93,b)+.25*smoothstep(.09,.05,b);}
float relief(int i,float a,float y,float yy,out vec2 k,out float part){
float cap=col.z,full=col.w;k=vec2(-40.,0.);part=0.;
if(y<cap){part=1.;return 5.*crown(i,a,y/cap);}
float neck=cap+col.x*.30;if(y<neck){part=2.;return 3.2*sqrt(max(0.,1.-pow(tri((y-cap)/(col.x*.075)+.5),2.)));}
float base=full-col.x*.17;if(y>base){part=4.;return 1.5;}
part=3.;float s=(y-neck)/(base-neck),W=3.14159*col.x;k=carved(i,vec2(a/3.14159+.5,s));k.x*=W/${TW}.;float on=smoothstep(0.,.10,done[i]*1.12-s-.06*(a/3.14159+.5));k.x=mix(-40.,k.x,step(.001,on));return -3.*smoothstep(-.7,1.1,k.x)*on;}
vec3 stone(vec2 f){
vec3 night=vec3(.0030,.0028,.0027);vec2 p=f/d;float shaft=0.;
{float x=(p.x-size.x/d*(.5+(sun-.5)*.55))+(p.y)*.52,w=size.x/d;for(int i=0;i<3;i++){float c=(float(i)-1.)*min(w,760.)*.42,s=min(w,760.)*(.07+.02*float(i));shaft+=smoothstep(s,s*.35,abs(x-c))*(.7+.3*grain(vec2(x*.02,p.y*.004+sun*3.)));}}
night+=vec3(.030,.022,.013)*shaft*smoothstep(1.05,.1,p.y/(size.y/d));
for(int i=0;i<3;i++){float x=p.x-at[i],y=p.y-col.y,cap=col.z,full=col.w,R=col.x,ab=R*.20;
if(y<-ab||y>full)continue;vec3 tint=i==1?vec3(1.,.96,.93):i==2?vec3(1.,.985,.93):vec3(1.);
if(y<0.){float hw=R*.98;if(abs(x)<hw){float n=rock(p*.06+float(i)*9.);float e=smoothstep(0.,2.,min(min(y+ab,-y),hw-abs(x)));float lit=.62-.55*smoothstep(-hw,hw,x)+.2*smoothstep(-ab*.7,-ab,y);return (vec3(.62,.46,.28)*tint*lit*(.8+.4*n)*(.4+.6*e)+.004)*1.;}continue;}
float v=y/cap,base=full-R*.17,neck=cap+R*.30,r;
if(y<cap){r=R*wide(i,v);if(i==2){float a0=asin(clamp(x/r,-1.,1.)),lobe=tri(a0*1.432);if(v<.11*pow(lobe,1.6))continue;}}
else if(y<neck)r=R*.965;else if(y<base){float s=(y-neck)/(base-neck);r=R*(.965+.05*sin(3.14159*min(1.,s*1.02)*.92)-.045*smoothstep(.90,1.,s));}else r=R*1.16;
float q=x/r;if(abs(q)>=1.)continue;float a=asin(q);vec2 k,kk;float part,pp;float h=relief(i,a,y,0.,k,part);const float e=.75;
float hx=(relief(i,a+e/r,y,0.,kk,pp)-relief(i,a-e/r,y,0.,kk,pp))/(2.*e),hy=(relief(i,a,y+e,0.,kk,pp)-relief(i,a,y-e,0.,kk,pp))/(2.*e);
float dr=y<cap?R*(wide(i,v+.01)-wide(i,v-.01))/(.02*cap):0.;float bump=(rock(vec2(a*R,y)*.35+float(i)*50.)-.5);hx+=(rock(vec2(a*R+1.5,y)*.35+float(i)*50.)-.5-bump)*.55;hy+=(rock(vec2(a*R,y+1.5)*.35+float(i)*50.)-.5-bump)*.55;
vec3 T=vec3(cos(a),0.,-sin(a)),O=vec3(sin(a),0.,cos(a)),N=normalize(O-T*clamp(hx,-2.2,2.2)+vec3(0.,1.,0.)*clamp(hy,-2.2,2.2)+vec3(0.,dr*.9,0.));
vec3 L=normalize(vec3(-.72+.62*sun,.42,.70));float lamb=max(0.,dot(N,L)),big=max(0.,dot(O,L)),wrap=.10*max(0.,dot(N,normalize(vec3(-.2,.2,1.))));
float shade=1.;if(y>=cap){float over=(y-cap)/(R*1.05);shade*=mix(.30,1.,smoothstep(.12,.85,over+.25*q));}if(y<cap)shade*=mix(.42,1.,smoothstep(-.02,.16,v));
shade*=mix(.45,1.,smoothstep(0.,.10,(full-y)/full));
float n=rock(vec2(a*R*.045,y*.030)+float(i)*13.),vein=smoothstep(.62,.72,grain(vec2(a*R*.012+grain(vec2(y*.03,1.))*1.2,y*.05)));
vec3 c=vec3(.80,.63,.42)*tint*(.72+.5*n)*(1.-.10*vein);float ink=0.,near=0.;
if(part==3.){near=smoothstep(-5.,0.,k.x);ink=smoothstep(-.55,.55,k.x);c=mix(c,mix(vec3(.030,.018,.012),c*.42,k.y),ink);}
vec3 light=vec3(1.,.90,.72)*1.02*(lamb*.62+big*lamb*.62)*shade+vec3(.30,.34,.46)*.10*(1.-lamb)+vec3(1.,.85,.66)*wrap*.55;
light+=vec3(.35,.42,.60)*.18*pow(max(0.,q),7.);
c=c*light*(1.-.25*near*(1.-ink));if(part==1.)c*=.22+.92*clamp(h/5.,0.,1.);
if(y>=base)c*=.6+.4*smoothstep(0.,3.,y-base);
return c*smoothstep(1.,.985,abs(q));}
return night;}
vec3 film(vec3 c){c*=1.25;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
void main(){vec2 f=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y),g=(f-grid)/tile,i=floor(g),u=(fract(g)-.5)*2.,c=(i+.5)*tile+grid;
// It comes out of the cloth: tiles first, from the top down, and then stone.
float rim=max(smoothstep(tile*14.,0.,c.y),smoothstep(size.y-tile*14.,size.y,c.y)),k=torn*1.45-(c.y/size.y)*.55-hash(i)*.28-rim*1.6;
if(k>.30){o=vec4(film(stone(f)),1.);return;}
if(k<-.12){o=vec4(0.);return;}
vec3 s=film(stone(c));float t=clamp((k+.12)/.08,0.,1.),h=max(.05,abs(cos((1.-t)*1.5708)));vec2 b=abs(u);if(b.x>.924||b.y>.924*h){o=t<1.?vec4(0.):vec4(vec3(.022),1.);return;}
float across=mod(i.x+i.y,2.)<.5?u.y:u.x;o=vec4(s*(1.1-.3*across*across),1.);}`;

/* ---------- what is cut into each pillar ---------- */
// Broken into even lines, so no word is left alone at the end.
const wrap = (g, text, width) => { let best = split(g, text, width); for (let w = width; w > width * 0.5; w -= width * 0.02) { const next = split(g, text, w); if (next.length > best.length) break; best = next; } return best; };
const split = (g, text, width) => { const out = ['']; for (const w of text.split(' ')) { const l = (out[out.length - 1] + ' ' + w).trim(); if (g.measureText(l).width <= width || !out[out.length - 1]) out[out.length - 1] = l; else out.push(w); } return out; };
// The stone is drawn unrolled: 640 across is halfway round. `s` turns the size it has on the screen into this one.
function draw(words, order, h, s, R) {
  const c = document.createElement('canvas'); c.width = TW; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), soft = document.createElement('canvas'); soft.width = TW; soft.height = h; const q = soft.getContext('2d', { willReadFrequently: true }), mid = TW / 2, both = (f) => { f(g); q.fillStyle = q.strokeStyle = '#fff'; f(q); }; q.lineCap = g.lineCap = 'round'; q.lineJoin = g.lineJoin = 'round';
  const line = (y, w) => both((p) => p.fillRect(0, y, TW, w)); line(8 * s, 2.4 * s); const band = 30 * s, by = 16 * s; // a frieze of the order's own flower
  both((p) => { p.lineWidth = 2.2 * s; for (let x = band * 0.5; x < TW + band; x += band) { p.beginPath(); if (order === 'papyrus') { p.moveTo(x, by + band * 0.86); p.lineTo(x, by + band * 0.5); p.moveTo(x - band * 0.3, by + band * 0.12); p.quadraticCurveTo(x - band * 0.2, by + band * 0.5, x, by + band * 0.52); p.quadraticCurveTo(x + band * 0.2, by + band * 0.5, x + band * 0.3, by + band * 0.12); p.closePath(); } else if (order === 'lotus') { for (const k of [-0.3, 0, 0.3]) { p.moveTo(x, by + band * 0.84); p.quadraticCurveTo(x + k * band * 1.3, by + band * 0.6, x + k * band, by + band * 0.14); } } else { p.moveTo(x, by + band * 0.86); p.lineTo(x, by + band * 0.12); for (const v of [0.24, 0.44, 0.64]) { p.moveTo(x - band * 0.26, by + band * (v - 0.12)); p.lineTo(x, by + band * (v + 0.08)); p.lineTo(x + band * 0.26, by + band * (v - 0.12)); } } p.stroke(); } }); line(by + band + 4 * s, 2.4 * s);
  const width = Math.min(TW * 0.56, (TW / Math.PI) * 2 * Math.asin(0.80)); let y = by + band + 10 * s; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = g.strokeStyle = '#000';
  const cut = (text, font, size, fat) => { g.font = font(size); const m = g.measureText(text).width; if (m > width) { size *= width / m; g.font = font(size); } g.lineWidth = fat * size; g.fillText(text, mid, y + size * 0.78); g.strokeText(text, mid, y + size * 0.78); return size; };
  y += 6 * s; g.direction = 'rtl'; y += cut(words.ar, (z) => `700 ${z}px "Reem Kufi",Alexandria,sans-serif`, Math.min(74, R * 0.56) * s, 0.012) * 1.22; g.direction = 'ltr'; y += cut(words.en, (z) => `400 ${z}px Marcellus,Georgia,serif`, Math.min(50, R * 0.38) * s, 0.03) * 1.12; y += 6 * s; both((p) => p.fillRect(mid - 24 * s, y - 5 * s, 48 * s, 2.2 * s)); y += 10 * s;
  const size = clamp(R * 0.148, 17.5, 21) * s; g.font = `400 ${size}px Marcellus,Georgia,serif`; g.lineWidth = size * 0.035; for (const l of wrap(g, words.say, width * 0.94)) { g.fillText(l, mid, y + size * 0.8); g.strokeText(l, mid, y + size * 0.8); y += size * 1.4; }
  // reeds rise from the foot, up to where the words end
  const top = Math.max(y + 16 * s, h - 210 * s); both((p) => { p.lineWidth = 2.4 * s; const n = 14, gap = TW / n; if (h - top < 34 * s) return; line(top, 2.4 * s); for (let i = 0; i <= n; i++) { const x = i * gap, t = top + (i % 2 ? 34 : 14) * s; if (h - t < 40 * s) continue; p.beginPath(); p.moveTo(x, h); p.lineTo(x, t + 20 * s); p.moveTo(x - 12 * s, t); p.quadraticCurveTo(x - 7 * s, t + 19 * s, x, t + 21 * s); p.quadraticCurveTo(x + 7 * s, t + 19 * s, x + 12 * s, t); p.closePath(); p.stroke(); } p.lineWidth = 2.6 * s; for (let i = 0; i < n / 2; i++) { const x = (i + 0.5) * gap * 2; p.beginPath(); p.moveTo(x - gap, h); const up = Math.min(74 * s, h - top - 10 * s); p.quadraticCurveTo(x - gap * 0.7, h - up * 0.6, x, h - up); p.quadraticCurveTo(x + gap * 0.7, h - up * 0.6, x + gap, h); p.stroke(); } });
  const a = g.getImageData(0, 0, TW, h).data, b = q.getImageData(0, 0, TW, h).data, e = edges(a, TW, h), out = new Float32Array(TW * h * 2); for (let i = 0; i < TW * h; i++) { out[i * 2] = e[i]; out[i * 2 + 1] = b[i * 4 + 3] / 255; } return out;
}

export function hall({ canvas, pillars, calm = false, tiles }) {
  const { gl, U, load } = screen_(canvas, FRAG); let clock = 0, cut = [0, 0, 0], begun = [calm ? -99 : 0, calm ? -99 : 0, calm ? -99 : 0], made = '', scale = Math.min(2, Math.max(1.5, devicePixelRatio || 1)), slow = 0, sun = 0.3, was = ''; const ready = [0, 0, 0];
  for (let i = 0; i < 3; i++) gl.uniform1i(U['cut' + i], i); const flat = new Float32Array([-40, 0]); for (let i = 0; i < 3; i++) load(i, flat, 1, 1);
  return {
    draw(dt, { torn, light, seen }) {
      clock += dt; const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const box = canvas.getBoundingClientRect(), x = pillars.map((p) => { const r = p.el.getBoundingClientRect(); return r.left + r.width / 2 - box.left; }), pw = pillars[0].el.clientWidth, R = Math.min(pw * 0.345, 190), cap = R * 1.35, top = R * 0.20 + (w < 760 ? 30 : 44), full = h - top - (w < 760 ? 34 : 48), neck = cap + R * 0.30, tall = full - R * 0.17 - neck, as = [Math.round(R), Math.round(tall)].join();
      if (as !== made) { made = as; ready.fill(0); } const next = ready.indexOf(0); if (next >= 0) { const s = TW / (Math.PI * R), th = Math.min(2048, Math.round(tall * s)); load(next, draw(pillars[next].words, pillars[next].order, th, s, R), TW, th); ready[next] = 1; begun[next] = calm ? -99 : 0; was = ''; }
      const d = Math.min(scale, Math.sqrt(3.2e6 / (w * h))), cw = Math.round(w * d), ch = Math.round(h * d); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; was = ''; }
      x.forEach((v, i) => { if (!begun[i] && ready[i] && torn > 0.75 && seen > 0.35 && v > w * 0.1 && v < w * 0.9) begun[i] = clock + (w < 760 ? 0 : i * 0.7); cut[i] = begun[i] ? clamp((clock - begun[i]) / 2.6) : 0; if (calm) cut[i] = 1; });
      sun += (light - sun) * (calm ? 1 : 1 - Math.exp(-dt * 3)); const grid = tiles(), state = [cw, ch, ...x.map(Math.round), ...cut, torn.toFixed(3), sun.toFixed(4)].join(); if (state === was) return; was = state;
      gl.viewport(0, 0, cw, ch); gl.uniform2f(U.size, cw, ch); gl.uniform2f(U.grid, grid.x * d, grid.y * d); gl.uniform1f(U.tile, grid.size * d); gl.uniform1f(U.d, d); gl.uniform1f(U.torn, torn); gl.uniform1f(U.sun, sun); gl.uniform3f(U.at, ...x); gl.uniform3f(U.done, ...cut); gl.uniform4f(U.col, R, top, cap, full); gl.drawArrays(gl.TRIANGLES, 0, 3);
      slow = dt > 0.034 && dt < 0.2 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 20 && scale > 1) { scale -= 0.25; slow = 0; }
    }
  };
}
