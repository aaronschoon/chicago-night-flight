// The invaders: black organic ships, and the pale things they set down in the streets.
import * as T from 'three';
import {U,GLSL} from './city.js?v=4';
const rng=s=>()=>{s=s*16807%2147483647;return s/2147483647},V=(x,y,z)=>new T.Vector3(x,y,z);
class Shape{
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
 core(){return new Shape().ball(0,0,0,1,1,1).geo()}};
export const shipMat=(big)=>new T.ShaderMaterial({uniforms:{t:U.t,hit:{value:0},big:{value:big?1:0}},side:T.DoubleSide,vertexShader:`attribute float k;uniform float t,big;varying float K;varying vec3 p,w,n;void main(){K=k;p=position;vec3 q=p;float e=smoothstep(.45,1.6,length(p));if(k<.5)q+=vec3(sin(t*1.7+p.z*4.),cos(t*1.3+p.x*5.),sin(t*1.1+p.y*4.))*.06*e*(1.-.7*big);w=(modelMatrix*vec4(q,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:'uniform float t,hit,big;varying float K;varying vec3 p,w,n;'+GLSL+SKIN+`void main(){vec3 v=normalize(cameraPosition-w),N=normalize(n);if(dot(N,v)<0.)N=-N;float r=ridge(p*(big>.5?3.:1.)),nv=dot(N,v);vec3 h=normalize(v+normalize(vec3(.75,.35,.3)));
  vec3 c=vec3(.016,.015,.021)*(.5+2.*r)+vec3(.20,.22,.30)*pow(1.-nv,3.2)*(.5+r)+vec3(.35,.38,.48)*pow(max(0.,dot(N,h)),38.)*(.3+r);
  c+=vec3(.16,.08,.05)*max(0.,-N.y)*.35;float ve=smoothstep(.045,.0,abs(vn(p.xz*(big>.5?14.:6.)+p.y*4.)-.5))*(.35+.65*pow(.5+.5*sin(t*1.6-length(p)*5.),3.));c+=vec3(.55,.018,.01)*ve*.75;
  if(K>.5){float s=.55+.45*vn(p.xy*18.+t*.8);float bl=.75+.25*sin(t*2.3)+.0*nv;c=mix(vec3(.35,.0,.0),vec3(1.,.20,.06),pow(nv,1.5)*s)*bl*1.5;c+=vec3(1.,.55,.3)*pow(nv,9.)*.6;}
  c=mix(c,vec3(1.,.8,.7),hit);gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}`});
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
export function buildBeasts(scene,street,city,foes,H){
 const N=72,g=new T.InstancedBufferGeometry(),b=beastGeo();for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);g.setIndex(b.index);
 const P=new Float32Array(N*4),Q=new Float32Array(N*4);g.setAttribute('ip',new T.InstancedBufferAttribute(P,4));g.setAttribute('iq',new T.InstancedBufferAttribute(Q,4));g.instanceCount=0;
 const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:U.t},side:T.DoubleSide,vertexShader:`attribute vec4 ra,ip,iq;attribute vec2 rb;attribute float k;uniform float t;varying float K,H;varying vec3 p,w,n;
  void rot(inout vec3 q,inout vec3 m,vec2 c,float a){float C=cos(a),S=sin(a);q.yz-=c;q.yz=vec2(q.y*C-q.z*S,q.y*S+q.z*C)+c;m.yz=vec2(m.y*C-m.z*S,m.y*S+m.z*C);}
  void main(){K=k;p=position;H=iq.z;vec3 q=position,m=normal;float a=iq.y+rb.x,up=max(0.,cos(a));if(rb.y>1.5)rot(q,m,ra.zw,-.75*up+.12);if(rb.y>.5)rot(q,m,ra.xy,sin(a)*-.42);
   float tw=sin(t*9.+ip.x)*sin(t*2.3+ip.z);if(q.z>.55&&rb.y<.5){float hd=q.z-.55;q.x+=hd*.35*tw*.4;if(q.y<.86)q.y-=.10*(.5+.5*sin(t*3.+ip.x))*hd*2.;}
   q.y+=abs(sin(iq.y))*.07*(rb.y<.5?1.:.5);q.x+=sin(iq.y)*.03;float d=iq.w;if(d>0.){q.y*=1.-.72*d;q.xz*=1.+.35*d;q.x+=q.y*d*.7;}
   q*=iq.x;float C=cos(ip.w),S=sin(ip.w);q.xz=vec2(q.x*C+q.z*S,-q.x*S+q.z*C);m.xz=vec2(m.x*C+m.z*S,-m.x*S+m.z*C);w=ip.xyz+q;n=m;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:'uniform float t;varying float K,H;varying vec3 p,w,n;'+GLSL+SKIN+`void main(){vec3 v=normalize(cameraPosition-w),N=normalize(n);if(dot(N,v)<0.)N=-N;float nv=dot(N,v),r=ridge(p*1.6);vec3 h=normalize(v+normalize(vec3(.2,1.,.2)));
   vec3 b=mix(vec3(.86,.80,.74),vec3(.42,.29,.28),smoothstep(.15,.45,r));b=mix(b,vec3(.26,.12,.12),smoothstep(.7,.05,p.y)*.6);vec3 c=b*(.20+.42*max(0.,N.y)+.18*max(0.,dot(N,normalize(vec3(.75,.35,.3)))))*vec3(1.1,.98,.88);
   c+=vec3(.55,.52,.50)*pow(max(0.,dot(N,h)),26.)*(.25+r)+vec3(.16,.13,.14)*pow(1.-nv,3.);c+=vec3(.30,.02,.02)*smoothstep(.035,.0,abs(vn(p.xz*9.+p.y*6.)-.5))*.5;
   if(p.z>.7&&p.y<.86&&K<.5)c=mix(c,vec3(.14,.012,.012),.6);if(K>.5)c=vec3(1.,.30,.10)*(1.1+.4*sin(t*5.));c=mix(c,vec3(1.,.75,.6),clamp(H,0.,1.));gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}`}));mesh.frustumCulled=false;scene.add(mesh);
 const dying=[],R=(a,b)=>a+Math.random()*(b-a),TP=[[1550,60],[1000,110],[330,120],[288,-60],[290,-560],[288,-60],[286,520]];
 const len=TP.slice(1).map((p,i)=>Math.hypot(p[0]-TP[i][0],p[1]-TP[i][1]));
 function release(x,z,n,w){let c=street.turns(x,z);if(!c.length)return;for(let i=0;i<n&&foes.filter(f=>f.type==='beast').length<N-6;i++){const [st,s]=c[i%c.length];foes.push({type:'beast',p:V(x,3,z),v:V(0,0,0),r:3.6,hp:1+(w>3?1:0),pts:50,hit:0,st,s:s+R(-6,6),d:i%2?1:-1,o:R(-.42,.42),sp:R(7,12.5),sc:R(3.3,5),ph:R(0,6),yaw:0,cool:R(1,3),pause:0,born:0})}}
 function titan(){foes.push({type:'titan',p:V(TP[0][0],30,TP[0][1]),v:V(0,0,0),r:20,hp:46,pts:2500,hit:0,i:0,q:0,d:1,sc:36,ph:0,yaw:0,cool:3,y:-26,step:0});H.sfx.roar(H.head,1.6)}
 function die(f){dying.push({x:f.gx,y:f.gy,z:f.gz,yaw:f.yaw,sc:f.sc,ph:f.ph,t:0,l:f.type==='titan'?3.5:1.1})}
 function update(dt,S){let n=0;const put=(x,y,z,yaw,sc,ph,hit,d)=>{if(n>=N)return;P.set([x,y,z,yaw],n*4);Q.set([sc,ph,hit,d],n*4);n++},head=H.head;
  for(const f of foes){if(f.type==='beast'){f.hit=Math.max(0,f.hit-dt*5);f.born+=dt;const st=f.st,p=street.at(st,f.s);
    if((f.pause-=dt)<0){f.s+=f.sp*f.d*dt;f.ph+=dt*f.sp*4.4/f.sc;if(Math.random()<dt*.07){f.pause=R(.6,1.6);if(head.distanceTo(f.p)<200)H.sfx.screech(f.p)}}else f.ph+=dt*1.2;
    if(st.x.some(s=>Math.abs(s-f.s)<f.sp*dt*.6)&&Math.random()<.4){const o=street.turns(p[0],p[1]).filter(a=>a[0]!==st&&a[0].L>90);if(o.length){const a=o[Math.floor(Math.random()*o.length)];f.st=a[0];f.s=a[1];f.d=Math.random()<.5?1:-1}}
    if(f.s<4)f.d=1;if(f.s>f.st.L-4)f.d=-1;const q=street.at(f.st,f.s),of=f.o*f.st.w,tx=q[0]-q[3]*of,tz=q[1]+q[2]*of,k=Math.min(1,dt*3.5);if(f.gx===undefined){f.gx=f.p.x;f.gz=f.p.z}
    const ox=f.gx,oz=f.gz;f.gx+=(tx-f.gx)*k;f.gz+=(tz-f.gz)*k;f.gy=0;f.v.set((f.gx-ox)/dt,0,(f.gz-oz)/dt);if(f.v.lengthSq()>1){let w=Math.atan2(f.v.x,f.v.z),e=(w-f.yaw+9.4248)%6.2832-3.1416;f.yaw+=e*Math.min(1,dt*5)}
    // leap at a low-flying player
    f.cool-=dt;const dx=head.x-f.gx,dz=head.z-f.gz,dd=Math.hypot(dx,dz);if(f.leap>0){f.leap-=dt;const u=1-f.leap/.9;f.gy=Math.sin(u*3.1416)*Math.min(20,head.y);f.gx+=dx*dt*1.8;f.gz+=dz*dt*1.8;if(!f.bit&&Math.hypot(dx,dz)<5&&Math.abs(f.gy+3-head.y)<6){f.bit=true;H.hurt(12)}}
    else if(!S.over&&dd<26&&head.y<22&&f.cool<0){f.leap=.9;f.bit=false;f.cool=R(2.5,4.5);H.sfx.screech(f.p)}
    f.p.set(f.gx,f.gy+f.sc*.9,f.gz);if(!S.over)S.city-=dt*.022;put(f.gx,f.gy,f.gz,f.yaw,f.sc,f.ph,f.hit,0);
    if(Math.random()<dt*2.5)for(const c of street.cars)if(c.on&&c.st===f.st&&Math.abs(c.s-f.s)<7){c.on=false;H.wreck(V(f.gx,1.5,f.gz));break}}
   else if(f.type==='titan'){f.hit=Math.max(0,f.hit-dt*5);const a=TP[f.i],b=TP[f.i+1],sp=8.5;f.q+=sp*dt*f.d;if(f.q>len[f.i]){if(f.i<len.length-1){f.i++;f.q=0}else f.d=-1}if(f.q<0){if(f.i>3){f.i--;f.q=len[f.i]}else f.d=1}
    const A=TP[f.i],B=TP[f.i+1],u=Math.max(0,Math.min(1,f.q/len[f.i]));f.gx=A[0]+(B[0]-A[0])*u;f.gz=A[1]+(B[1]-A[1])*u;const wet=city.inWater(f.gx,f.gz);f.y+=((wet?-14:0)-f.y)*dt*.5;f.gy=f.y;let w=Math.atan2((B[0]-A[0])*f.d,(B[1]-A[1])*f.d),e=(w-f.yaw+9.4248)%6.2832-3.1416;f.yaw+=e*Math.min(1,dt*.8);
    f.ph+=dt*1.15;f.p.set(f.gx+Math.sin(f.yaw)*8,f.gy+f.sc*1.1,f.gz+Math.cos(f.yaw)*8);f.v.set(Math.sin(f.yaw)*sp,0,Math.cos(f.yaw)*sp);const stp=Math.floor(f.ph/3.1416);if(stp!==f.step){f.step=stp;H.sfx.boom(f.p,1.4);H.dust(V(f.gx+Math.sin(f.yaw)*36,wet?-3:1,f.gz+Math.cos(f.yaw)*36),wet)}
    if(!S.over)S.city-=dt*.3;if((f.cool-=dt)<0){f.cool=R(7,12);H.sfx.roar(f.p,1.5)}if(!S.over&&head.distanceTo(f.p)<46&&(f.sw=(f.sw||0)-dt)<0){f.sw=1.6;H.hurt(24)}put(f.gx,f.gy,f.gz,f.yaw,f.sc,f.ph,f.hit*.6,0)}}
  for(let i=dying.length-1;i>=0;i--){const d=dying[i];d.t+=dt/d.l;if(d.t>1.6){dying.splice(i,1);continue}const u=Math.min(1,d.t);put(d.x,d.y-(d.t>1?(d.t-1)*d.sc*.8:0),d.z,d.yaw,d.sc,d.ph,0,u*u)}
  g.instanceCount=n;g.attributes.ip.needsUpdate=g.attributes.iq.needsUpdate=true}
 return{release,titan,die,update,clear(){dying.length=0}};
}
