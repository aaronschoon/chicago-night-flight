// The invaders: black organic ships, and the pale things they set down in the streets.
import * as T from 'three';
import {U,GLSL,SM} from './city.js?v=13';
const rng=s=>()=>{s=s*16807%2147483647;return s/2147483647},V=(x,y,z)=>new T.Vector3(x,y,z);
export class Shape{
 constructor(){this.p=[];this.k=[];this.a=[];this.b=[];this.x=[]}
 // tapered, lumpy tube through some points. k: 0 hide, 1 glowing. rig: [pivotY,pivotZ,pivot2Y,pivot2Z],[phase,segment]
 limb(pts,rad,{n=7,seg=10,k=0,rig=[0,0,0,0],ph=[0,0],lump=.12,flat=1,seed=1}={}){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),base=this.p.length/3,t=V(),u=V(),v=V(),q=V();
  for(let i=0;i<=seg;i++){const f=i/seg,g=f*(rad.length-1),j=Math.min(rad.length-2,Math.floor(g)),r=rad[j]+(rad[j+1]-rad[j])*(g-j);c.getPoint(f,q);c.getTangent(f,t);u.set(0,1,0);if(Math.abs(t.y)>.9)u.set(0,0,1);u.cross(t).normalize();v.crossVectors(t,u).normalize();
   for(let s=0;s<n;s++){const a=s/n*6.2832,R=r*(1+lump*(Math.sin(a*3+f*19+seed*7)+Math.sin(f*47+seed*3)*.8));this.p.push(q.x+(u.x*Math.cos(a)+v.x*Math.sin(a)*flat)*R,q.y+(u.y*Math.cos(a)+v.y*Math.sin(a)*flat)*R,q.z+(u.z*Math.cos(a)+v.z*Math.sin(a)*flat)*R);this.k.push(k);this.a.push(...rig);this.b.push(...ph)}
   if(i)for(let s=0;s<n;s++){const A=base+(i-1)*n+s,B=base+(i-1)*n+(s+1)%n,C=A+n,D=B+n;this.x.push(A,C,B,B,C,D)}}return this}
 ball(x,y,z,rx,ry,rz,k=1,o={}){return this.limb([[x-rx,y,z],[x-rx*.5,y,z],[x+rx*.5,y,z],[x+rx,y,z]],[.02,.8,1,.8,.02].map(q=>q*ry),{k,seg:8,n:8,lump:0,flat:rz/ry,...o})}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('k',new T.Float32BufferAttribute(this.k,1));g.setAttribute('ra',new T.Float32BufferAttribute(this.a,4));g.setAttribute('rb',new T.Float32BufferAttribute(this.b,2));g.setIndex(this.x);g.computeVertexNormals();return g}}
const SKIN=`float ridge(vec3 p){return abs(vn(p.xz*5.+p.y*3.)-.5)+.5*abs(vn(p.zy*11.+p.x*7.)-.5);}`;
// ---------- ships. Front is +z.
export const SHIPS={
 scout(){const s=new Shape(),r=rng(31);s.limb([[0,.05,-.75],[0,.12,-.3],[0,.08,.2],[0,-.02,.62]],[.03,.2,.29,.22,.05],{seg:14,n:9,lump:.16});
  const A=[.35,1.15,2.1,2.85,3.75,4.6,5.6];A.forEach((a,i)=>{const c=Math.cos(a),d=Math.sin(a),l=.8+r()*.45,w=.7+r()*.4;s.limb([[c*.1,d*.1,-.1],[c*.5*w,d*.42*w+.08,-.38],[c*.98*w,d*.62*w,.05],[c*.55*w,d*.3*w-.06,l]],[.11,.085,.05,.008],{seg:11,n:6,lump:.2,seed:i})});
  for(let i=0;i<5;i++){const x=(i-2)*.12;s.limb([[x,.05,-.5],[x*2.2,.12+r()*.1,-1],[x*3,-.1+r()*.2,-1.5],[x*3.6,r()*.4-.2,-2.1]],[.05,.03,.018,.004],{seg:9,n:5,seed:i+9})}
  return s.ball(0,.03,.56,.2,.045,.07).geo()},
 bomber(){const s=new Shape(),r=rng(77);s.limb([[0,.62,-.1],[0,.45,0],[0,.12,.05],[0,-.18,0]],[.08,.62,.72,.3,.1],{seg:14,n:13,lump:.13});
  for(let i=0;i<14;i++){const a=i/14*6.283+r()*.3,c=Math.cos(a),d=Math.sin(a),l=1+r()*1.2;s.limb([[c*.5,.1,d*.5],[c*.95,-.05-r()*.2,d*.95],[c*(.8+r()*.3),-.6*l,d*.85],[c*(.3+r()*.5),-1.3*l,d*.5]],[.12,.075,.045,.006],{seg:11,n:6,lump:.22,seed:i})}
  for(let i=0;i<6;i++){const a=i/6*6.283+.4;s.limb([[Math.cos(a)*.3,.6,Math.sin(a)*.3],[Math.cos(a)*.55,.95,Math.sin(a)*.55],[Math.cos(a)*.6,1.4+r()*.4,Math.sin(a)*.5]],[.1,.05,.005],{seg:6,n:5,seed:i})}
  s.ball(0,-.2,0,.26,.09,.26);for(const [x,y,z] of[[-.32,.22,.6],[.05,.33,.66],[.36,.16,.58],[.18,.05,.68],[-.1,.08,.7]])s.ball(x,y,z,.075,.04,.05);return s.geo()},
 drop(){const s=new Shape(),r=rng(5);s.limb([[0,.2,-1.25],[0,.42,-.6],[0,.42,.3],[0,.1,1.15]],[.05,.42,.52,.42,.07],{seg:16,n:11,lump:.14});
  for(let i=0;i<8;i++)for(const q of[-1,1]){const z=-.85+i*.25,l=.8+r()*.3;s.limb([[q*.3,.4,z],[q*.85,.35,z+.05],[q*.95*l,-.25,z+.1],[q*.35,-.85*l,z+.2]],[.1,.075,.05,.008],{seg:9,n:6,lump:.2,seed:i})}
  for(let i=0;i<5;i++)s.limb([[0,.7,-.8+i*.4],[0,1.05+r()*.3,-1+i*.4],[0,1.2+r()*.4,-1.4+i*.4]],[.09,.04,.004],{seg:5,n:5,seed:i});
  s.ball(0,.02,-.1,.14,.1,.7);return s.ball(0,.14,1.02,.16,.035,.06).geo()},
 mother(){const s=new Shape(),r=rng(19);s.limb([[0,.34,0],[0,.2,.02],[0,.06,0],[0,-.1,0]],[.06,.36,.5,.34,.12],{seg:12,n:22,lump:.12});
  for(let i=0;i<23;i++){const a=i/23*6.283+r()*.2,c=Math.cos(a),d=Math.sin(a),l=.62+r()*.5,h=r()*.12;s.limb([[c*.25,.1,d*.25],[c*.5,.12+h,d*.5],[c*.8*l,.02+h,d*.8*l],[c*1.05*l+d*.12,-.12-r()*.16,d*1.05*l-c*.12]],[.1,.07,.045,.004],{seg:11,n:6,lump:.25,seed:i})}
  for(let i=0;i<14;i++){const a=i/14*6.283,b=a+.42+r()*.15,R=.6+(i%3)*.07;s.limb([[Math.cos(a)*R,.03,Math.sin(a)*R],[Math.cos((a+b)/2)*R*1.04,.06,Math.sin((a+b)/2)*R*1.04],[Math.cos(b)*R,0,Math.sin(b)*R]],[.02,.04,.012],{seg:7,n:6,lump:.3,seed:i})}
  for(let i=0;i<26;i++){const a=r()*6.283,q=.12+r()*.5,l=.12+r()*.34;s.limb([[Math.cos(a)*q,0,Math.sin(a)*q],[Math.cos(a)*q*1.02,-l*.6,Math.sin(a)*q],[Math.cos(a)*q*.94,-l-.08,Math.sin(a)*q*.94]],[.035,.018,.002],{seg:5,n:5,lump:.25,seed:i})}
  for(let i=0;i<9;i++){const a=i/9*6.283;s.limb([[Math.cos(a)*.2,.28,Math.sin(a)*.2],[Math.cos(a)*.27,.48,Math.sin(a)*.27],[Math.cos(a)*.22,.62+r()*.3,Math.sin(a)*.22]],[.05,.025,.002],{seg:5,n:5,seed:i})}
  return s.ball(0,-.13,0,.15,.05,.15).geo()},
 core(){return new Shape().ball(0,0,0,1,1,1).geo()},
 // wide-winged hunter that gets on your tail
 manta(){const s=new Shape(),r=rng(41);s.limb([[0,.02,-.9],[0,.14,-.35],[0,.13,.2],[0,.0,.85]],[.04,.17,.21,.05],{seg:16,n:10,lump:.1});
  for(const q of[-1,1]){for(let i=0;i<9;i++){const f=i/8;s.limb([[q*.1,.06,.45-f*.8],[q*(.55),.14-.05*f,.42-f*.85],[q*(1.05-.12*f),.02,.12-f*.75],[q*(1.5-.35*f),-.22,-.25-f*.62]],[.12,.10,.06,.004],{seg:12,n:7,lump:.12,flat:.42,seed:i})}s.limb([[q*.16,0,.5],[q*.34,-.1,.9],[q*.12,-.16,1.3]],[.06,.045,.003],{seg:8,n:6});s.ball(q*.13,.10,.62,.07,.03,.05);s.ball(q*.42,.04,-.42,.07,.05,.13)}
  for(let i=0;i<3;i++)s.limb([[(i-1)*.1,.05,-.8],[(i-1)*.2,.1,-1.4],[(i-1)*.12,-.05+r()*.2,-2.2]],[.05,.03,.003],{seg:10,n:5,seed:i});return s.geo()},
 // a living lance: it holds still, charges, then burns a line across the sky
 lancer(){const s=new Shape(),r=rng(59);s.limb([[0,0,-1.1],[0,.08,-.6],[0,.06,.1],[0,0,1.5]],[.03,.24,.17,.02],{seg:20,n:10,lump:.12});
  for(let i=0;i<4;i++){const a=i*1.571+.785,c=Math.cos(a),d=Math.sin(a);s.limb([[c*.1,d*.1,-.7],[c*.62,d*.62,-.35],[c*.42,d*.42,.7],[c*.10,d*.10,1.55]],[.10,.09,.055,.006],{seg:16,n:7,lump:.18,seed:i});s.limb([[c*.3,d*.3,-.6],[c*.9,d*.9,-.9],[c*1.05,d*1.05,-1.5]],[.07,.04,.003],{seg:8,n:6,seed:i+5});s.ball(c*.44,d*.44,.35,.04,.04,.22)}
  s.ball(0,0,1.35,.10,.10,.16);return s.ball(0,.2,-.35,.10,.05,.22).geo()},
 // armoured eye: shut it is untouchable, open it spits a ring of fire
 sentry(){const s=new Shape(),r=rng(67);s.ball(0,0,0,.42,.42,.42,0);for(let i=0;i<10;i++){const a=i/10*6.283,c=Math.cos(a),d=Math.sin(a);s.limb([[c*.2,d*.2,-.5],[c*.66,d*.66,-.3],[c*.74,d*.74,.2],[c*.40,d*.40,.62]],[.09,.14,.11,.01],{seg:12,n:7,lump:.16,flat:.55,seed:i});if(i%2)s.limb([[c*.7,d*.7,-.2],[c*1.15,d*1.15,-.35],[c*1.5,d*1.5,-.9]],[.06,.035,.003],{seg:7,n:5,seed:i})}
  return s.ball(0,0,.36,.24,.24,.12).geo()},
 // half-seen thing that blinks away when you line it up
 wraith(){const s=new Shape(),r=rng(83);s.limb([[0,.5,.1],[0,.42,.05],[0,.15,0],[0,-.05,0]],[.05,.36,.46,.2],{seg:12,n:12,lump:.14});for(let i=0;i<12;i++){const a=i/12*6.283,c=Math.cos(a),d=Math.sin(a),l=1.1+r()*1.1;s.limb([[c*.3,.05,d*.3],[c*.5,-.4,d*.5],[c*.32,-.9*l,d*.32-.2],[c*.5,-1.4*l,d*.4-.5]],[.075,.05,.028,.003],{seg:13,n:5,lump:.25,seed:i})}
  for(const q of[-1,1]){s.ball(q*.17,.24,.36,.09,.05,.05);s.limb([[q*.3,.35,.1],[q*.75,.7,-.1],[q*1.1,.55,-.5]],[.09,.05,.003],{seg:9,n:6})}return s.geo()}};
// a practice target from Division Nine
export function droneMesh(U){const g=new T.Group(),m=(ge,c)=>{const q=new T.Mesh(ge,new SM({uniforms:{c:{value:new T.Vector3(...c)},hit:{value:0}},vertexShader:'varying vec3 w,n;void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec3 w,n;uniform vec3 c;uniform float hit;'+GLSL+'void main(){vec3 v=normalize(cameraPosition-w),N=normalize(n);gl_FragColor=vec4(outc(c.r>1.4?c:lit(c,N,v,w,.35,.08,1.,shad(w,N))+c*.12+hit*vec3(2.),w),1.);}'}));g.add(q);return q};m(new T.SphereGeometry(.55,24,16),[.75,.20,.02]);m(new T.TorusGeometry(.9,.10,10,36).rotateX(Math.PI/2),[.7,.7,.72]);m(new T.TorusGeometry(.58,.05,8,30),[.02,.02,.02]);for(let i=0;i<4;i++){const a=i*1.571+.785,x=Math.cos(a)*.9,z=Math.sin(a)*.9;m(new T.CylinderGeometry(.24,.24,.09,16).translate(x,.05,z),[.03,.03,.035]);m(new T.SphereGeometry(.05,8,6).translate(x*1.25,0,z*1.25),[2.5,.3,.1])}m(new T.CircleGeometry(.24,20).translate(0,0,.56),[2,1.6,1]);return g}
export const HUE={scout:[1,.16,.05],bomber:[1,.35,.04],core:[1,.12,.05],mother:[1,.12,.05],drop:[.15,.9,1],manta:[.25,1,.22],lancer:[.75,.2,1],sentry:[1,.62,.08],wraith:[.2,.75,1],tower:[.9,.2,1.3],drone:[1,.5,.05]};
export const shipMat=(big,type='scout')=>new SM({uniforms:{t:U.t,hit:{value:0},big:{value:big?1:0},gc:{value:new T.Vector3(...HUE[type])},cl:{value:0},pw:{value:1}},side:T.DoubleSide,vertexShader:`attribute float k;uniform float t,big;varying float K;varying vec3 p,w,n;void main(){K=k;p=position;vec3 q=p;float e=smoothstep(.45,1.6,length(p));if(k<.5)q+=vec3(sin(t*1.7+p.z*4.),cos(t*1.3+p.x*5.),sin(t*1.1+p.y*4.))*.06*e*(1.-.7*big);w=(modelMatrix*vec4(q,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:'uniform float t,hit,big,cl,pw;uniform vec3 gc;varying float K;varying vec3 p,w,n;'+GLSL+SKIN+`void main(){vec3 v=normalize(cameraPosition-w),N=normalize(n);if(dot(N,v)<0.)N=-N;float nv=dot(N,v);
  if(cl>.01&&h2(gl_FragCoord.xy)+.5*pow(1.-nv,2.)<cl*.97)discard;
  float s=big>.5?5.:1.4;vec3 m=abs(p);vec2 q=(m.y>m.x&&m.y>m.z?p.xz:p.zy+p.x*.4)*s;vec3 tc=tx(q,6.);vec4 b=tn(q,6.);vec3 T3=normalize(cross(N,vec3(.31,.9,.2))),B3=cross(N,T3);N=normalize(N+(T3*b.x+B3*b.y)*.9);nv=max(0.,dot(N,v));
  vec3 film=.5+.5*cos(6.28*(nv*1.3+vec3(.0,.33,.62)+vn(p.xz*3.)*.4));vec3 a=vec3(.030,.028,.036)*(.5+tc.g*7.);vec3 c=lit(a,N,v,w,.20+.35*tc.r,.16,.8,1.);c+=env(reflect(-v,N),.18,w.y)*film*gc.brg*.0+film*pow(1.-nv,2.)*irr(N)*.55;
  float ve=smoothstep(.05,.0,abs(vn(p.xz*(big>.5?14.:6.)+p.y*4.)-.5))*(.35+.65*pow(.5+.5*sin(t*1.6-length(p)*5.),3.));c+=gc*ve*1.6*pw;
  if(K>.5){float s2=.6+.4*vn(p.xy*18.+t*.8);c=gc*(1.2+3.*pow(nv,2.)*s2)*(.8+.2*sin(t*2.3))*pw+vec3(1.)*pow(nv,8.)*1.6*pw;}
  c=mix(c,vec3(3.,2.4,2.),hit*.7);gl_FragColor=vec4(outc(c,w),1.);}`});
// ---------- the things on the ground
function beastGeo(){const s=new Shape(),r=rng(13);
 // hunched spine, ribs, hanging head with a split jaw
 s.limb([[0,.86,-.62],[0,1.12,-.25],[0,1.2,.2],[0,1.04,.55]],[.07,.17,.25,.23,.12],{seg:14,n:9,lump:.16});
 for(let i=0;i<7;i++)s.limb([[0,1.2+(i>1&&i<5?.12:0),-.45+i*.15],[0,1.42+(i%2)*.06,-.52+i*.15],[0,1.55+r()*.12,-.68+i*.15]],[.045,.022,.003],{seg:4,n:5,seed:i});
 for(let i=0;i<5;i++)for(const q of[-1,1])s.limb([[q*.12,1.25,-.12+i*.11],[q*.3,1.1,-.1+i*.11],[q*.16,.86,-.06+i*.11]],[.03,.03,.012],{seg:6,n:5,seed:i});
 s.limb([[0,1.05,.5],[0,1.02,.72],[0,.93,.98],[0,.84,1.12]],[.12,.17,.13,.03],{seg:10,n:8,lump:.12});
 for(const q of[-1,1]){s.limb([[q*.07,.92,.74],[q*.12,.74,.92],[q*.05,.66,1.16]],[.06,.045,.008],{seg:7,n:6});s.ball(q*.115,1.02,.86,.03,.022,.035);s.ball(q*.09,1.06,.96,.018,.014,.02);for(let i=0;i<4;i++)s.limb([[q*(.1-.012*i),.88-.02*i,.86+i*.075],[q*(.09-.012*i),.79-.02*i,.88+i*.075]],[.014,.001],{seg:2,n:4,lump:0})}
 // far-too-long front arms, back legs, small grasping arms
 const leg=(q,y,z,ky,kz,kx,fz,fx,r0,ph,sd)=>{const A=[y,z,ky,kz];s.limb([[q*.14,y,z],[q*kx*.65,(y+ky)/2+.08,(z+kz)/2],[q*kx,ky,kz]],[r0,r0*.8,r0*.55],{seg:7,n:7,rig:A,ph:[ph,1],seed:sd});
  s.limb([[q*kx,ky,kz],[q*(kx+fx)/2*1.05,ky*.5,(kz+fz)/2+.03],[q*fx,.06,fz]],[r0*.62,r0*.42,r0*.3],{seg:8,n:6,rig:A,ph:[ph,2],seed:sd+1});for(let i=-1;i<2;i++)s.limb([[q*fx,.07,fz],[q*(fx+i*.06),.07,fz+.1],[q*(fx+i*.11),.005,fz+.22]],[r0*.24,r0*.18,.003],{seg:4,n:4,rig:A,ph:[ph,2]})};
 leg(-1,1.12,.4,1.42,.75,.62,1.12,.6,.105,0,1);leg(1,1.12,.4,1.36,.72,.66,1.05,.64,.105,3.14,2);leg(-1,.95,-.48,.98,-.2,.42,-.62,.4,.115,3.5,3);leg(1,.95,-.48,.98,-.2,.42,-.62,.4,.115,.4,4);
 for(const q of[-1,1]){s.limb([[q*.12,.98,.45],[q*.28,.78,.6],[q*.16,.66,.86]],[.04,.028,.014],{seg:7,n:5});s.limb([[q*.05,.86,-.6],[q*.1,.9,-1],[q*.02,1.05,-1.45]],[.05,.025,.003],{seg:7,n:5})}
 return s.geo()}
const MON=`attribute vec4 ra,ip,iq;attribute vec2 rb,rw;attribute float k;uniform float t;varying float K,H,Id;varying vec3 p,w,n;varying vec2 uq;
  void rot(inout vec3 q,inout vec3 m,vec2 c,float a){float C=cos(a),S=sin(a);q.yz-=c;q.yz=vec2(q.y*C-q.z*S,q.y*S+q.z*C)+c;m.yz=vec2(m.y*C-m.z*S,m.y*S+m.z*C);}
  void main(){K=k;p=position;H=iq.z;Id=fract(ip.w*0.+iq.x*7.31);vec3 q=position,m=normal;float a=iq.y+rb.x,up=max(0.,cos(a));
  #ifdef KJ
   uq=uv;if(rw.y>.001)rot(q,m,ra.zw,(-.85*up+.10)*rw.y);if(rw.x>.001)rot(q,m,ra.xy,sin(a)*-.55*rw.x);float tl=max(0.,-q.z-1.),hd=max(0.,q.z-1.2);q.x+=sin(t*1.5+q.z*.55+iq.x*9.)*.13*tl+sin(t*.9+iq.x*5.)*.16*hd;q.y+=sin(t*1.3+iq.x*7.)*.05*hd+abs(sin(iq.y))*.12*(1.-rw.x);
  #else
   uq=vec2(0.);if(rw.y>.5)rot(q,m,ra.zw,-.75*up+.12);if(rw.x>.5)rot(q,m,ra.xy,sin(a)*-.42);
   float tw=sin(t*5.+iq.x*9.)*sin(t*1.7+iq.x*3.);if(q.z>.55&&rw.x<.5){float hd=q.z-.55;q.x+=hd*.35*tw*.4;if(q.y<.86)q.y-=.10*(.5+.5*sin(t*3.+iq.x))*hd*2.;}
   q.y+=abs(sin(iq.y))*.07*(rw.x<.5?1.:.5);q.x+=sin(iq.y)*.03;
  #endif
   float d=iq.w;if(d>0.){q.y*=1.-.72*d;q.xz*=1.+.35*d;q.x+=q.y*d*.7;}
   q*=iq.x;float C=cos(ip.w),S=sin(ip.w);q.xz=vec2(q.x*C+q.z*S,-q.x*S+q.z*C);m.xz=vec2(m.x*C+m.z*S,-m.x*S+m.z*C);w=ip.xyz+q;n=m;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const MONF='uniform float t;uniform sampler2D map,nm;varying float K,H,Id;varying vec3 p,w,n;varying vec2 uq;'+GLSL+SKIN+`void main(){vec3 v=normalize(cameraPosition-w),N=normalize(n);if(dot(N,v)<0.)N=-N;vec3 a,em=vec3(0.);float ro=.42,KJF=0.;
  #ifdef KJ
   KJF=1.;
  #endif
  #ifdef KJ
   if(K>.4&&K<.52){a=vec3(0.);em=mix(vec3(1.,.5,.02),vec3(3.,2.,.6),pow(max(0.,dot(N,v)),2.));}
   else if(K>.5)a=mix(vec3(.02,.015,.012),vec3(.42,.34,.20),smoothstep(-.1,.75,(K-.55)/.45));
   else{vec3 d1=dFdx(w),d2=dFdy(w);vec2 u1=dFdx(uq),u2=dFdy(uq);vec3 x=cross(d2,N),y=cross(N,d1),Tn=x*u1.x+y*u2.x,Bn=x*u1.y+y*u2.y;float im=inversesqrt(max(dot(Tn,Tn),dot(Bn,Bn))+1e-12);vec3 m=texture2D(nm,uq).xyz*2.-1.;N=normalize(Tn*im*m.x*1.4+Bn*im*m.y*1.4+N*max(m.z,.2));
    vec3 c=texture2D(map,uq).rgb;float l=dot(c,vec3(.3,.6,.1)),tooth=smoothstep(.50,.68,l)*smoothstep(.0,.12,c.r-c.b);vec2 q=(abs(n.y)>.7?p.xz:p.zy+p.x*.5);vec3 b=tx(q*.9,6.);vec4 z=tn(q*.9,6.);N=normalize(N+vec3(z.x,0.,z.y)*.45);
    vec3 tn_=Id<.34?vec3(.26,.29,.33):Id<.67?vec3(.42,.24,.18):vec3(.30,.33,.22);a=tn_*(.15+1.5*l)*(.45+b.g*2.6);a=mix(a,vec3(.60,.52,.32),tooth);if(p.z>2.75&&c.b>c.g*.95)a=vec3(.20,.015,.012);ro=.36+.3*b.r;
    float r=abs(vn(p.xy*2.2+p.z*1.7)-.5)+.35*abs(vn(p.zy*6.+p.x*4.)-.5);em=vec3(.35,1.,.25)*smoothstep(.05,.0,r)*(1.-tooth)*(.35+.65*sin(t*2.-p.z)*sin(t*2.-p.z))*1.3;}
  #else
   vec2 q=(abs(n.y)>.7?p.xz:p.zy+p.x*.5)*2.2;vec3 b=tx(q,6.);vec4 z=tn(q,6.);N=normalize(N+vec3(z.x,z.y*.5,z.y)*.8);
   a=mix(vec3(.78,.62,.52),vec3(.30,.13,.11),smoothstep(.02,.16,b.g*vn(p.xz*4.+p.y*3.)*2.));a=mix(a,vec3(.07,.018,.018),smoothstep(.75,.05,p.y)*.75);a*=.55+b.g*2.6;ro=.30+.35*b.r;em=vec3(.9,.05,.02)*smoothstep(.04,.0,abs(vn(p.xz*7.+p.y*6.)-.5))*(.5+.5*sin(t*3.+p.y*4.));if(p.z>.7&&p.y<.86&&K<.5)a=vec3(.09,.008,.008);if(K>.5)em=vec3(3.,.9,.15)*(1.1+.4*sin(t*5.));
  #endif
   vec3 c=lit(a,N,v,w,ro,.05,.5+.5*smoothstep(-.6,.6,N.y),shad(w,N))+em;c+=vec3(3.,1.6,1.)*clamp(H,0.,1.)*.45;c+=mix(vec3(.9,.10,.05),vec3(.25,.75,.18),step(.5,KJF))*pow(1.-max(0.,dot(N,v)),2.5)*.55;if(H<0.)c=mix(c,vec3(.5,1.8,2.6)*(.6+.8*pow(1.-max(0.,dot(N,v)),1.5)+.5*sin(w.y*1.6-t*22.)),min(1.,-H));gl_FragColor=vec4(outc(c,w),1.);}`;
export function buildBeasts(scene,street,city,foes,H,kd){
 const N=40;function herd(b,KJ){const g=new T.InstancedBufferGeometry();for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);g.setIndex(b.index);const P=new Float32Array(N*4),Q=new Float32Array(N*4);g.setAttribute('ip',new T.InstancedBufferAttribute(P,4));g.setAttribute('iq',new T.InstancedBufferAttribute(Q,4));g.instanceCount=0;
  const m=new T.Mesh(g,new SM({uniforms:{t:U.t,map:{value:kd.c},nm:{value:kd.n}},defines:KJ?{KJ:1}:{},side:T.DoubleSide,vertexShader:MON,fragmentShader:MONF}));m.frustumCulled=false;scene.add(m);return{g,P,Q,n:0,m}}
 const bg=beastGeo();{const s=bg.attributes.rb,o=new Float32Array(s.count*2);for(let i=0;i<s.count;i++){const v=s.getY(i);o[i*2]=v>.5?1:0;o[i*2+1]=v>1.5?1:0}bg.setAttribute('rw',new T.BufferAttribute(o,2))}
 // the giant's body, re-rigged as something half a block long
 const kg=new T.BufferGeometry();{const G=kd.g,n=G.attributes.position.count,nm=kd.bones.map(b=>b[0]),bp=Object.fromEntries(kd.bones.map(b=>[b[0],b[1]])),si=G.attributes.skinIndex,sw=G.attributes.skinWeight,ra=new Float32Array(n*4),rb=new Float32Array(n*2),rw=new Float32Array(n*2);
  for(let i=0;i<n;i++){const w={};for(let j=0;j<4;j++){const k=nm[si.getComponent(i,j)];w[k]=(w[k]||0)+sw.getComponent(i,j)}for(const s of'LR'){const a=(w['th'+s]||0)+(w['sh'+s]||0)+(w['ft'+s]||0),b=(w['ua'+s]||0)+(w['fa'+s]||0)+(w['ha'+s]||0);if(a>.05){ra.set([bp['th'+s][1],bp['th'+s][2],bp['sh'+s][1],bp['sh'+s][2]],i*4);rb[i*2]=s==='L'?0:Math.PI;rw[i*2]=a;rw[i*2+1]=(w['sh'+s]||0)*.9+(w['ft'+s]||0)}else if(b>.05){ra.set([bp['ua'+s][1],bp['ua'+s][2],bp['fa'+s][1],bp['fa'+s][2]],i*4);rb[i*2]=s==='L'?Math.PI:0;rw[i*2]=b*.6;rw[i*2+1]=((w['fa'+s]||0)+(w['ha'+s]||0))*.35}}}
  for(const k of['position','normal','uv'])kg.setAttribute(k,G.attributes[k]);kg.setAttribute('k',G.attributes.fl);kg.setAttribute('ra',new T.BufferAttribute(ra,4));kg.setAttribute('rb',new T.BufferAttribute(rb,2));kg.setAttribute('rw',new T.BufferAttribute(rw,2));kg.setIndex(G.index)}
 const A=herd(bg,false),K=herd(kg,true);
 const dying=[],R=(a,b)=>a+Math.random()*(b-a),TP=[[1550,60],[1000,110],[330,120],[288,-60],[290,-560],[288,-60],[286,520]];
 const len=TP.slice(1).map((p,i)=>Math.hypot(p[0]-TP[i][0],p[1]-TP[i][1]));
 // one monster steps out of the beam at (x,z). kind: 'beast' spindly climber, 'rav' heavy brute
 function release(x,z,kind,w,y0){const c=street.turns(x,z);if(!c.length)return null;const [st,s]=c[Math.floor(Math.random()*c.length)],rav=kind==='rav',sc=rav?R(6.2,7.6):R(18,23),hp=(rav?20:8)+w*2;
  const f={type:'beast',rav,p:V(x,y0,z),v:V(0,0,0),r:rav?19:17,hp,max:hp,pts:rav?600:250,hit:0,st,s,d:Math.random()<.5?1:-1,o:R(-.12,.12),sp:rav?9:R(11,15),sc,ph:R(0,6),yaw:R(0,6),cool:R(2,4),pause:0,fall:y0,gx:x,gz:z,step:0,spit:R(3,6)};foes.push(f);return f}
 function titan(){const f={type:'titan',rav:true,p:V(TP[0][0],30,TP[0][1]),v:V(0,0,0),r:30,hp:60,max:60,pts:2500,hit:0,i:0,q:0,d:1,sc:14.5,ph:0,yaw:0,cool:3,y:-60,step:0,spit:6};foes.push(f);H.sfx.roar(f.p,2.2)}
 function die(f){dying.push({x:f.gx,y:f.gy||0,z:f.gz,yaw:f.yaw,sc:f.sc,ph:f.ph,rav:f.rav,t:0,l:f.type==='titan'?3.5:1.6})}
 function spit(f,dt,range){if((f.spit-=dt)>0)return;const h=H.head,y=f.sc*(f.rav?4.4:1.1),fx=Math.sin(f.yaw),fz=Math.cos(f.yaw),o=V(f.gx+fx*f.sc*(f.rav?3.2:1),(f.gy||0)+y,f.gz+fz*f.sc*(f.rav?3.2:1)),d=o.distanceTo(h);f.spit=R(3,5.5);if(d<range&&d>25){H.spit(o,d);H.sfx.screech(f.p)}}
 function update(dt,S){A.n=K.n=0;const put=(f,x,y,z,hit,d)=>{const h=f.rav?K:A,n=h.n;if(n>=N)return;h.P.set([x,y,z,f.yaw],n*4);h.Q.set([f.sc,f.ph,hit,d],n*4);h.n++},head=H.head;
  for(const f of foes){if(f.type==='beast'){f.hit=Math.max(0,f.hit-dt*5);
    if(f.fall>0){f.fall=Math.max(0,f.fall-dt*(28+f.fall*.35));f.gy=f.fall;f.yaw+=dt*.5;f.p.set(f.gx,f.fall+f.r,f.gz);f.v.set(0,-40,0);if(f.fall===0){f.pause=1.4;H.sfx.boom(f.p,2.4);H.sfx.roar(f.p,1);H.rubble(f.gx,f.gz,3,20);for(let i=0;i<4;i++)H.dust(V(f.gx+R(-14,14),2,f.gz+R(-14,14)));H.rumble(Math.min(.8,120/(head.distanceTo(f.p)+1)))}put(f,f.gx,f.gy,f.gz,-1,0);continue}
    const st=f.st,p=street.at(st,f.s),gait=f.rav?2.1:4.4;
    if((f.pause-=dt)<0){f.s+=f.sp*f.d*dt;f.ph+=dt*f.sp*gait/f.sc;if(Math.random()<dt*.05){f.pause=R(.8,2);if(head.distanceTo(f.p)<400)H.sfx.screech(f.p)}}else f.ph+=dt*.5;
    if(f.pause<0&&st.x.some(s=>Math.abs(s-f.s)<f.sp*dt*.6)&&Math.random()<.35){const o=street.turns(p[0],p[1]).filter(a=>a[0]!==st&&a[0].L>90&&a[0].w>=(f.rav?14:9));if(o.length){const a=o[Math.floor(Math.random()*o.length)];f.st=a[0];f.s=a[1];f.d=Math.random()<.5?1:-1}}
    if(f.s<4)f.d=1;if(f.s>f.st.L-4)f.d=-1;const q=street.at(f.st,f.s),of=f.o*f.st.w,tx=q[0]-q[3]*of,tz=q[1]+q[2]*of,k=Math.min(1,dt*2.5),ox=f.gx,oz=f.gz;f.gx+=(tx-f.gx)*k;f.gz+=(tz-f.gz)*k;f.gy=0;f.v.set((f.gx-ox)/dt,0,(f.gz-oz)/dt);if(f.v.lengthSq()>1){let w=Math.atan2(f.v.x,f.v.z),e=(w-f.yaw+9.4248)%6.2832-3.1416;f.yaw+=e*Math.min(1,dt*(f.rav?1.6:3))}
    const stp=Math.floor(f.ph/3.1416);if(stp!==f.step){f.step=stp;const d=head.distanceTo(f.p);if(d<350){H.sfx.boom(f.p,f.rav?.9:.4);if(f.rav)H.dust(V(f.gx+Math.sin(f.yaw)*6,1,f.gz+Math.cos(f.yaw)*6),false,.4)}}
    f.cool-=dt;const dx=head.x-f.gx,dz=head.z-f.gz,dd=Math.hypot(dx,dz);if(f.leap>0){f.leap-=dt;const u=1-f.leap/1.1;f.gy=Math.sin(u*3.1416)*Math.min(52,Math.max(8,head.y-8));f.gx+=dx*dt*1.7;f.gz+=dz*dt*1.7;if(!f.bit&&Math.hypot(dx,dz)<15&&Math.abs(f.gy+10-head.y)<16){f.bit=true;H.hurt(16)}}
    else if(!f.rav&&!S.over&&dd<75&&head.y<60&&f.cool<0){f.leap=1.1;f.bit=false;f.cool=R(3,5);H.sfx.screech(f.p)}
    if(!S.over&&S.mode==='war')spit(f,dt,f.rav?430:260);
    f.p.set(f.gx,f.gy+f.sc*(f.rav?3:1),f.gz);if(!S.over)S.city-=dt*(f.rav?.16:.07);put(f,f.gx,f.gy,f.gz,f.hit,0);
    if(Math.random()<dt*4)for(const c of street.cars)if(c.on&&c.st===f.st&&Math.abs(c.s-f.s)<12){c.on=false;H.wreck(V(f.gx+Math.sin(f.yaw)*8,2,f.gz+Math.cos(f.yaw)*8));break}}
   else if(f.type==='titan'){f.hit=Math.max(0,f.hit-dt*5);const a=TP[f.i],b=TP[f.i+1],sp=11;f.q+=sp*dt*f.d;if(f.q>len[f.i]){if(f.i<len.length-1){f.i++;f.q=0}else f.d=-1}if(f.q<0){if(f.i>3){f.i--;f.q=len[f.i]}else f.d=1}
    const A0=TP[f.i],B0=TP[f.i+1],u=Math.max(0,Math.min(1,f.q/len[f.i]));f.gx=A0[0]+(B0[0]-A0[0])*u;f.gz=A0[1]+(B0[1]-A0[1])*u;const wet=city.inWater(f.gx,f.gz);f.y+=((wet?-26:0)-f.y)*dt*.5;f.gy=f.y;let w=Math.atan2((B0[0]-A0[0])*f.d,(B0[1]-A0[1])*f.d),e=(w-f.yaw+9.4248)%6.2832-3.1416;f.yaw+=e*Math.min(1,dt*.8);
    f.ph+=dt*sp*2.1/f.sc;f.p.set(f.gx+Math.sin(f.yaw)*8,f.gy+f.sc*3.1,f.gz+Math.cos(f.yaw)*8);f.v.set(Math.sin(f.yaw)*sp,0,Math.cos(f.yaw)*sp);const stp=Math.floor(f.ph/3.1416);if(stp!==f.step){f.step=stp;H.sfx.boom(f.p,1.4);H.dust(V(f.gx+Math.sin(f.yaw)*16,wet?-3:1,f.gz+Math.cos(f.yaw)*16),wet)}
    if(!S.over)S.city-=dt*.3;if((f.cool-=dt)<0){f.cool=R(7,12);H.sfx.roar(f.p,1.5)}if(!S.over&&S.mode==='war')spit(f,dt,650);if(!S.over&&head.distanceTo(f.p)<52&&(f.sw=(f.sw||0)-dt)<0){f.sw=1.6;H.hurt(24)}put(f,f.gx,f.gy,f.gz,f.hit*.6,0)}}
  for(let i=dying.length-1;i>=0;i--){const d=dying[i];d.t+=dt/d.l;if(d.t>1.6){dying.splice(i,1);continue}const u=Math.min(1,d.t);put(d,d.x,d.y*(1-u)-(d.t>1?(d.t-1)*d.sc*(d.rav?3:.8):0),d.z,0,u*u)}
  for(const h of[A,K]){h.g.instanceCount=h.n;h.m.visible=h.n>0;h.g.attributes.ip.needsUpdate=h.g.attributes.iq.needsUpdate=true}}
 return{release,titan,die,update,clear(){dying.length=0}};
}
