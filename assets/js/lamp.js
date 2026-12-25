// Draws lines of light, one short piece at a time. Align and Lightning are both drawn with it.
import { context, program } from './glass.js';
const VERT = `
layout(location=0) in vec4 seg;layout(location=1) in vec4 ca;layout(location=2) in vec4 cb;layout(location=3) in vec2 pen;
uniform vec2 view;uniform float reach;out vec2 p;flat out vec4 s,a,b;flat out vec2 w;
void main(){vec2 d=seg.zw-seg.xy;float l=length(d);d=l>.001?d/l:vec2(1.,0.);vec2 n=vec2(-d.y,d.x),u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.,r=vec2(reach*pen.x);
p=(seg.xy+seg.zw)*.5+d*u.x*(l*.5+r.x)+n*u.y*r.y;s=seg;a=ca;b=cb;w=pen;gl_Position=vec4(p.x*2./view.x-1.,1.-p.y*2./view.y,0.,1.);}`;
// Light adds nothing where there is none: past the last of the glow the cloth is left exactly as it was.
const FRAG = `
in vec2 p;flat in vec4 s,a,b;flat in vec2 w;uniform float reach;out vec4 o;
void main(){vec2 d=s.zw-s.xy,q=p-s.xy;float u=clamp(dot(q,d)/max(dot(d,d),1e-4),0.,1.),r=length(q-d*u)/w.x,end=clamp(1.-r*r/(reach*reach),0.,1.);vec4 c=mix(a,b,u);
float core=exp(-r*r*1.1),near=exp(-r*.62),wide=exp(-r*.15)*w.y;vec3 l=(c.rgb*(core*.95+near*.62+wide*.30)+vec3(1.,.97,.92)*core*.42)*c.a*end*end;l=1.-exp(-l*1.35);float m=max(l.r,max(l.g,l.b));o=vec4(l,m);}`;

export function lamp(canvas, most, reach = 26) {
  const gl = context(canvas), { U } = program(gl, VERT, FRAG), data = new Float32Array(most * 14); let n = 0; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  [[0, 4, 0], [1, 4, 4], [2, 4, 8], [3, 2, 12]].forEach(([i, k, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 56, o * 4); gl.vertexAttribDivisor(i, 1); }); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.clearColor(0, 0, 0, 0);
  return {
    begin() { n = 0; const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(2, Math.max(1.5, devicePixelRatio || 1)); if (!w || !h) return null; if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); } return { w, h }; },
    // From one point to the next, each with its colour and brightness. pen is how thick, halo how far the glow goes.
    add(x0, y0, x1, y1, c0, c1, on0, on1, pen, halo) { if (n >= most) return; const o = n++ * 14; data[o] = x0; data[o + 1] = y0; data[o + 2] = x1; data[o + 3] = y1; for (let q = 0; q < 3; q++) { data[o + 4 + q] = (c0[q] / 255) ** 1.25; data[o + 8 + q] = (c1[q] / 255) ** 1.25; } data[o + 7] = on0; data[o + 11] = on1; data[o + 12] = pen; data[o + 13] = halo; },
    end({ w, h }) { gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.view, w, h); gl.uniform1f(U.reach, reach); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 14); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
  };
}
