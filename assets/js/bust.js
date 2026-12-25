// The person at the end of Align's story: a bust carved from simple solids, lit, and turned into dots. g is how far apart they are.
// It yields after every row, so whoever asks can carve a little at a time.
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},len3=(x,y,z)=>Math.sqrt(x*x+y*y+z*z);
export function* carve(g=.0212){
  const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
  const ell=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const k0=len3(x/a,y/b,z/c),k1=len3(x/a/a,y/b/b,z/c/c);return k1?k0*(k0-1)/k1:-a};
  const cap=(x,y,z,A,B,r)=>{const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],h=cl(((x-A[0])*d[0]+(y-A[1])*d[1]+(z-A[2])*d[2])/(d[0]**2+d[1]**2+d[2]**2));return len3(x-A[0]-d[0]*h,y-A[1]-d[1]*h,z-A[2]-d[2]*h)-r};
  const f=(x,y,z)=>{const m=Math.abs(x);
    let d=ell(x,y,z,0,.66,-.05,.29,.34,.36);
    d=smin(d,ell(x,y,z,0,.47,.09,.205,.27,.22),.12);
    d=smin(d,ell(x,y,z,0,.27,.2,.09,.07,.09),.1);
    d=smin(d,cap(x,y,z,[0,.62,.27],[0,.49,.365],.034),.06);
    d=smin(d,ell(x,y,z,0,.475,.35,.055,.035,.05),.04);
    d=smin(d,ell(x,y,z,0,.385,.29,.075,.022,.04),.03);
    d=smin(d,ell(x,y,z,0,.345,.28,.06,.022,.04),.03);
    d=-smin(-d,ell(m,y,z,.115,.585,.33,.068,.042,.05),.07);
    d=smin(d,ell(m,y,z,.285,.53,-.03,.03,.085,.055),.03);
    d=smin(d,cap(x,y,z,[0,.35,-.08],[0,-.05,-.12],.145),.12);
    d=smin(d,cap(m,y,z,[.05,-.13,-.12],[.52,-.27,-.12],.13),.16);
    return smin(d,ell(x,y,z,0,-.55,-.06,.55,.45,.25),.18)};
  const yaw=-.62,pit=-.1,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
  const un=(x,y,z)=>{const y1=y*cp-z*sp,z1=y*sp+z*cp;return[x*cy+z1*sy,y1,-x*sy+z1*cy]};
  const o=[];let row=0;
  for(let y=1.06;y>-.74;y-=g*.866,row++){yield;for(let x=-.86+(row&1?g/2:0);x<.86;x+=g){
    let z=1.4,hit=0;for(let i=0;i<56&&z>-1;i++){const d=f(...un(x,y,z));if(d<.0025){hit=1;break}z-=d*.9}
    if(!hit)continue;
    const F=(a,b,c)=>f(...un(a,b,c)),e=.004;let n=[F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)];
    const l=len3(...n)||1;n=n.map(v=>v/l);
    const key=Math.max(0,n[0]*.62+n[1]*.5+n[2]*.6),rim=Math.max(0,-n[0]*.85+n[1]*.1-n[2]*.1),top=Math.max(0,n[1]*.9+n[2]*.1);
    let b=.05+key**1.5*.95+rim*.6;b*=sm(-.74,-.38,y);
    if(b<.045)continue;
    o.push({x,y:y-.16,z,r:g*.56*Math.sqrt(cl(b)),c:rim>.28?1:top>.62?2:0})}}
  return o}
