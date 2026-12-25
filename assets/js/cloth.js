// The cloth. One WebGL fragment shader draws real warp and weft: for every crossing,
// the picture decides which thread lies on top. Nothing here is an image of cloth.
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 uRes;uniform float uDpr,uTime,uCell,uAng,uWave,uProg,uA,uB,uTug;uniform vec4 uRect;uniform vec2 uPivot,uCenter;
uniform vec3 uPtr;uniform vec4 uRip[4];uniform sampler2D uTex;uniform vec3 uLight,uDark;
const float G=128.,NP=7.;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bayer(vec2 c){vec2 q=mod(c,4.);float x=q.x,y=q.y;
 vec4 r=y<.5?vec4(0.,8.,2.,10.):y<1.5?vec4(12.,4.,14.,6.):y<2.5?vec4(3.,11.,1.,9.):vec4(15.,7.,13.,5.);
 return x<.5?r.x:x<1.5?r.y:x<2.5?r.z:r.w;}
// khayamiya rosettes woven around the picture
float motif(vec2 c){vec2 q=abs(mod(c+16.,32.)-16.);float a=q.x,b=q.y,s=a+b,m=max(a,b),n=min(a,b);
 bool on=s<.5||(s<9.5&&s>1.5&&(n<.5||abs(a-b)<.5))||abs(s-11.)<.5||(abs(s-14.)<.5&&n>1.5)||(abs(m-14.)<.5&&mod(n,3.)<.5);return on?.34:0.;}
float tone(vec2 c,float i){if(i<-.5)return 0.;if(c.x<0.||c.y<0.||c.x>=G||c.y>=G)return motif(c-G*.5);
 return texture2D(uTex,vec2((c.x+.5+i*G)/(G*NP),(c.y+.5)/G)).r;}
float fold(vec2 p){float t=uTime,h=sin(p.x*.0052+p.y*.0021+t*.55)*.5+sin(p.x*-.0031+p.y*.0068-t*.42)*.34+sin(p.x*.0112+p.y*.0047+t*.8)*.16;h*=uWave;
 vec2 d=p-uPtr.xy;h-=uPtr.z*1.15*exp(-dot(d,d)/21000.);
 for(int i=0;i<4;i++){vec4 r=uRip[i];float a=uTime-r.z;if(r.w>0.&&a>0.&&a<3.){float q=length(p-r.xy)-a*620.;h+=r.w*sin(q*.035)*exp(-q*q/9000.)*exp(-a*1.5);}}
 return h;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
 if(p.x<uRect.x||p.y<uRect.y||p.x>uRect.x+uRect.z||p.y>uRect.y+uRect.w)discard;
 float h=fold(p),e=6.;vec2 n=vec2(fold(p+vec2(e,0.))-h,fold(p+vec2(0.,e))-h)/e;
 vec2 q=p+n*1500.*min(1.,.35+uCell*.02)-uPivot;float ca=cos(uAng),sa=sin(uAng);q=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y);
 vec2 c=q/uCell+uCenter,id=floor(c),f=c-id;
 float edge=uProg*(G+24.)-12.,j=id.y;bool woven=j<edge;float ix=woven?uB:uA;
 float a=tone(id,ix);bool on=a>.1+(bayer(id)+.5)/16.*.72;
 float bare=(!woven&&uA<-.5)?1.:0.;
 float near=1.-smoothstep(0.,3.,abs(j-edge));
 float s=uCell,det=smoothstep(2.6,5.5,s),fine=smoothstep(22.,46.,s);
 float dy=abs(f.y-.5)*2.,dx=abs(f.x-.5)*2.;
 float weft=1.-smoothstep(.84,.84+2.4/s,dy),warp=1.-smoothstep(.62,.62+2.4/s,dx);
 float tw=sin((f.y*2.4+c.x*1.7)*6.283)*.5+.5,tv=sin((f.x*2.4+c.y*1.7)*6.283)*.5+.5;
 float grain=hash(floor(c*vec2(9.,26.)));
 float lw=(.5+.5*sqrt(max(0.,1.-dy*dy)))*(.78+.22*sin(3.14159*f.x));
 float ld=(.45+.55*sqrt(max(0.,1.-dx*dx)))*(.7+.3*sin(3.14159*f.y));
 lw*=1.-fine*(.16*tw+.10*grain);ld*=1.-fine*(.3*tv+.15*grain);
 vec3 L=uLight*(.94+.09*hash(vec2(j,3.))),D=uDark*(.8+.5*hash(vec2(id.x,9.)));
 vec3 col=vec3(.022,.021,.019);
 col=mix(col,D*ld*1.25,warp);
 if(on)col=mix(col,L*lw,weft);else if(bare<.5)col=mix(col,L*.16*lw,weft*(1.-warp)*.8);
 vec3 flat_=on?L*.8:D*.45;col=mix(flat_,col,det);
 col=mix(col,L*(.8+.2*lw),near*step(uA,uB+99.)*step(.001,uProg)*step(uProg,.999)*(near>.72?1.:.0));
 float li=1.+dot(n,normalize(vec2(-.6,-.8)))*230.*(.55+uWave*.45);col*=clamp(li,.46,1.5);
 col+=uLight*pow(clamp((li-1.12)*1.6,0.,1.),3.)*.16*(on?1.:.35);
 gl_FragColor=vec4(col,1.);
}`;

export class Cloth {
  constructor(canvas, atlas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no webgl');
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {}; const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name.replace('[0]', ''); this.u[name] = gl.getUniformLocation(pr, name); }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.quality = Math.min(devicePixelRatio || 1, 2); this.ripples = new Float32Array(16); this.ri = 0;
  }
  ripple(x, y, t, power) { this.ripples.set([x, y, t, power], this.ri * 4); this.ri = (this.ri + 1) % 4; }
  size() {
    const w = innerWidth, h = this.canvas.clientHeight || innerHeight, d = this.quality;
    if (this.canvas.width !== Math.round(w * d) || this.canvas.height !== Math.round(h * d)) { this.canvas.width = Math.round(w * d); this.canvas.height = Math.round(h * d); }
  }
  clear() { this.gl.clearColor(0, 0, 0, 0); this.gl.clear(this.gl.COLOR_BUFFER_BIT); }
  draw(s) {
    const { gl, u, canvas } = this; this.size(); gl.viewport(0, 0, canvas.width, canvas.height); this.clear();
    gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uDpr, this.quality); gl.uniform1f(u.uTime, s.time);
    gl.uniform1f(u.uCell, s.cell); gl.uniform1f(u.uAng, s.angle); gl.uniform1f(u.uWave, s.wave); gl.uniform1f(u.uProg, s.prog);
    gl.uniform1f(u.uA, s.from); gl.uniform1f(u.uB, s.to); gl.uniform4f(u.uRect, ...s.rect); gl.uniform2f(u.uPivot, ...s.pivot); gl.uniform2f(u.uCenter, ...s.center);
    gl.uniform3f(u.uPtr, ...s.pointer); gl.uniform4fv(u.uRip, this.ripples); gl.uniform3f(u.uLight, .949, .914, .847); gl.uniform3f(u.uDark, .17, .16, .14);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
