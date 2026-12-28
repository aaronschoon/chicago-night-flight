// The final monster: a skyscraper-sized beast that wades in from the lake, tears down towers and swings at you.
// Body adapted from the CC0 "dinosaur" model by damik (opengameart.org/content/dinosaur-1), re-shaped and rigged here.
import * as T from 'three';
import {U,GLSL} from './city.js?v=5';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a),K=56,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ez=u=>u*u*(3-2*u);
export async function loadKaiju(){
 const tx=async(u)=>{const t=await new T.TextureLoader().loadAsync(u);t.anisotropy=4;return t},[r,c,n]=await Promise.all([fetch('kaiju.bin?v=5').then(r=>{if(!r.ok)throw Error('kaiju.bin '+r.status);return r.arrayBuffer()}),tx('kaiju_c.jpg?v=5'),tx('kaiju_n.jpg?v=5')]);
 const hl=new DataView(r).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(r,4,hl))),g=new T.BufferGeometry();let o=4+hl;const take=(A,k)=>{const a=new A(r.slice(o,o+k*A.BYTES_PER_ELEMENT));o+=k*A.BYTES_PER_ELEMENT;return a};
 const p=take(Int16Array,h.n*4),P=new Float32Array(h.n*3);for(let i=0;i<h.n;i++)for(let j=0;j<3;j++)P[i*3+j]=p[i*4+j]/32767*h.s;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(take(Uint16Array,h.n*2),2,true));
 const q=take(Int8Array,h.n*4),Nn=new Int8Array(h.n*3),F=new Float32Array(h.n);for(let i=0;i<h.n;i++){for(let j=0;j<3;j++)Nn[i*3+j]=q[i*4+j];F[i]=q[i*4+3]/127}g.setAttribute('normal',new T.BufferAttribute(Nn,3,true));g.setAttribute('fl',new T.BufferAttribute(F,1));
 g.setAttribute('skinIndex',new T.BufferAttribute(take(Uint8Array,h.n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(take(Uint8Array,h.n*4),4,true));g.setIndex(new T.BufferAttribute(take(Uint16Array,h.m),1));return{g,c,n,bones:h.bones}}
const SKIN=GLSL+`
vec2 cells(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),q=i+o;vec2 r=o+vec2(h2(q),h2(q+17.3))*.8-f+.1;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b)-sqrt(a));}`;
export function buildKaiju(scene,data,city,ruin,foes,H){
 const root=new T.Group(),B={},rest={},end={},list=[];root.scale.setScalar(K);root.rotation.order='YXZ';root.visible=false;scene.add(root);
 for(const [k,a,b] of data.bones){const o=new T.Bone();B[k]=o;rest[k]=V(...a);end[k]=V(...b);list.push(o)}
 const PAR={chest:'pelvis',neck1:'chest',neck2:'neck1',head:'neck2',jaw:'head',tail1:'pelvis',tail2:'tail1',tail3:'tail2',tail4:'tail3'};
 for(const k in B){const p=PAR[k];(p?B[p]:root).add(B[k]);B[k].position.copy(rest[k]);if(p)B[k].position.sub(rest[p])}
 const inv=list.map((b,i)=>new T.Matrix4().makeTranslation(...data.bones[i][1].map(v=>-v))),len=k=>rest[k].distanceTo(end[k]),dir=k=>end[k].clone().sub(rest[k]).normalize(),rd={},rl={};for(const k in B){rd[k]=dir(k);rl[k]=len(k)}
 const uni={t:U.t,map:{value:data.c},nm:{value:data.n},hot:{value:0},hit:{value:0},fz:U.fz};
 const mesh=new T.SkinnedMesh(data.g,new T.ShaderMaterial({uniforms:uni,side:T.DoubleSide,vertexShader:`#include <skinning_pars_vertex>
  attribute float fl;varying float F;varying vec2 q;varying vec3 p,w,n;
  void main(){F=fl;q=uv;p=position;vec3 transformed=position,objectNormal=normal;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  w=(modelMatrix*vec4(transformed,1.)).xyz;n=normalize(mat3(modelMatrix)*objectNormal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:'uniform float t,hot,hit,fz;uniform sampler2D map,nm;varying float F;varying vec2 q;varying vec3 p,w,n;'+SKIN+`
  void main(){vec3 v=normalize(cameraPosition-w),N=normalize(n);if(dot(N,v)<0.)N=-N;float cd=distance(cameraPosition,w);vec3 c;float gloss=.25,nv;
   vec3 L1=normalize(vec3(.75,.45,.3)),L2=normalize(vec3(-.6,-.35,.45));
   if(F>.4&&F<.52){float s=pow(max(0.,dot(N,v)),1.5);c=mix(vec3(.7,.05,.0),vec3(1.5,.85,.25),s)*(1.+.3*sin(t*3.));gl_FragColor=vec4(fog(c,w,cameraPosition),1.);return;}
   if(F>.5){float k=(F-.55)/.45;float st=.75+.25*vn(vec2(k*24.,p.x*9.));c=mix(vec3(.13,.09,.07),vec3(.78,.70,.52),smoothstep(-.1,.75,k))*st;gloss=.6;c*=.30+.75*max(0.,dot(N,L1))+.35*max(0.,dot(N,L2));}
   else{vec3 dp1=dFdx(w),dp2=dFdy(w);vec2 du1=dFdx(q),du2=dFdy(q);vec3 a=cross(dp2,N),b=cross(N,dp1),Tn=a*du1.x+b*du2.x,Bn=a*du1.y+b*du2.y;float im=inversesqrt(max(dot(Tn,Tn),dot(Bn,Bn))+1e-12);vec3 m=texture2D(nm,q).xyz*2.-1.;N=normalize(Tn*im*m.x*1.5+Bn*im*m.y*1.5+N*max(m.z,.2));
    vec3 tx=texture2D(map,q).rgb;float l=dot(tx,vec3(.3,.6,.1)),tooth=smoothstep(.50,.68,l)*smoothstep(.0,.12,tx.r-tx.b);
    vec2 pl=abs(n.y)>.75?p.xz:vec2(p.z+p.x*.6,p.y);pl+=.05*vec2(vn(pl*5.),vn(pl*5.+9.));vec2 ce=cells(pl*15.),cf=cells(pl*46.);float nr=1.-smoothstep(260.,900.,cd),n2=1.-smoothstep(70.,260.,cd);
    float sc=mix(1.,(.42+.58*smoothstep(.0,.30,ce.y))*(1.25-.6*ce.x),nr)*mix(1.,smoothstep(.0,.25,cf.y)*.45+.6,n2);
    float bl=vn(pl*2.3)*.6+vn(pl*6.)*.4;c=mix(vec3(.105,.10,.105),vec3(.30,.235,.21),bl)*(.45+1.7*l);c=mix(c,vec3(.34,.17,.15),smoothstep(.55,.8,vn(pl*3.1+4.))*.55);c*=.30+.85*sc;c=mix(c,vec3(.75,.68,.5),tooth);
    if(p.z>2.75&&tx.b>tx.g*.95)c=vec3(.30,.05,.05)*(.6+sc);
    gloss=.30+.5*sc*(1.-bl);c*=.26+.95*max(0.,dot(N,L1))+.5*max(0.,dot(N,L2))*vec3(1.5,.9,.6)+.25*max(0.,N.y);
    float r=abs(vn(p.xy*2.2+p.z*1.7)-.5)+.35*abs(vn(p.zy*6.+p.x*4.)-.5);float cr=smoothstep(.055,.0,r)*(1.-tooth);float pu=.5+.5*sin(t*1.7-p.z*1.3-p.y);c+=vec3(1.7,.40,.05)*cr*(.45+.6*pu+hot*1.3);}
   nv=max(0.,dot(N,v));vec3 h=normalize(v+L1);c+=vec3(.50,.55,.68)*pow(max(0.,dot(N,h)),34.)*gloss+vec3(.17,.15,.20)*pow(1.-nv,3.)+vec3(.34,.16,.06)*pow(1.-nv,2.5)*exp(-w.y/150.);c+=vec3(1.,.4,.15)*hit*.35+vec3(.75,.85,1.1)*fz*(.12+.5*pow(1.-nv,2.));
   gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}`}));
 mesh.frustumCulled=false;root.add(mesh);mesh.bind(new T.Skeleton(list,inv),new T.Matrix4());
 // ---------- weak spots
 const wm=()=>new T.ShaderMaterial({uniforms:{t:U.t,k:{value:1},hit:{value:0}},vertexShader:`uniform float t;varying vec3 n,w,p;void main(){p=position;vec3 q=position*(1.+.06*sin(t*4.)+.10*sin(position.x*5.+t*2.)*sin(position.y*6.));w=(modelMatrix*vec4(q,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:'uniform float t,k,hit;varying vec3 n,w,p;'+SKIN+`void main(){float f=max(0.,dot(normalize(n),normalize(cameraPosition-w)));vec2 c=cells(p.xy*3.+p.z*2.);float e=smoothstep(.0,.25,c.y);vec3 o=mix(vec3(.22,.02,.0),mix(vec3(1.,.22,.02),vec3(1.7,1.1,.35),f*f),e)*(1.+.35*sin(t*5.));o+=vec3(1.)*hit;o=mix(vec3(.03,.02,.02)+vec3(.8,.16,.02)*(1.-e)*.6,o,k);gl_FragColor=vec4(fog(o,w,cameraPosition),1.);}`});
 const WK=[['chest',V(0,2.28,.62),V(0,-1,.3),.40],['pelvis',V(0,3.72,-.62),V(0,1,-.35),.40],['chest',V(1.02,3.22,.62),V(1,.8,0),.36],['thR',V(-1.42,2.25,.15),V(-1,0,.3),.36]];
 const weak=WK.map(([b,p,n,r])=>{const m=new T.Mesh(new T.IcosahedronGeometry(1,3),wm());m.scale.setScalar(r);m.position.copy(p).sub(rest[b]);B[b].add(m);return{b,m,n:n.normalize(),r,f:null}});
 // ---------- movement
 const S={active:false,lift:0,dying:0,act:'walk',t:0,cd:6,ph:0,y:-330,sp:0,p:V(),yaw:0,tgt:null,side:1,lean:0,jaw:.3,look:[0,0],ang:0},hand={L:V(1.5,1.6,1.6),R:V(-1.5,1.6,1.6)},from={L:V(),R:V()},_a=V(),_b=V(),_c=V(),_d=V(),q=new T.Quaternion(),W={},caps=[],rocks=[];
 const LIM=[['pelvis','chest',.95],['chest','neck1',.95],['neck1','neck2',.6],['neck2','head',.55],['head','snout',.6],['uaL','faL',.36],['faL','haL',.32],['haL','tipL',.4],['uaR','faR',.36],['faR','haR',.32],['haR','tipR',.4],['thL','shL',.6],['shL','ftL',.45],['ftL','toeL',.45],['thR','shR',.6],['shR','ftR',.45],['ftR','toeR',.45],['tail1','tail2',.45],['tail2','tail3',.35],['tail3','tail4',.28],['tail4','tailx',.22]];
 for(const k in B)W[k]=V();for(const k of['snout','tipL','tipR','toeL','toeR','tailx'])W[k]=V();for(const [a,b,r] of LIM)caps.push({a:W[a],b:W[b],r:r*K,arm:/^(fa|ha)/.test(a)?a.slice(-1):'',tail:/^tail[234]/.test(a)});
 const AS=1.8,LS=1.22;for(const s of'LR'){B['ua'+s].scale.setScalar(AS);B['fa'+s].scale.setScalar(AS);B['ha'+s].scale.setScalar(AS*1.1);for(const k of['th','sh','ft'])B[k+s].scale.setScalar(LS)}
 const point=(k,d)=>B[k].quaternion.setFromUnitVectors(rd[k],d);
 function ik(k1,k2,s,S0,T0,pole,sc){const l1=rl[k1]*sc,l2=rl[k2]*sc;_a.subVectors(T0,S0);const d=cl(_a.length(),Math.abs(l1-l2)+.05,(l1+l2)*.995);_a.normalize();const ca=cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),sa=Math.sqrt(1-ca*ca);_b.copy(pole).addScaledVector(_a,-pole.dot(_a)).normalize();
  _c.copy(_a).multiplyScalar(ca).addScaledVector(_b,sa).normalize();B[k1].position.copy(S0);point(k1,_c);_d.copy(S0).addScaledVector(_c,l1);B[k2].position.copy(_d);_c.copy(S0).addScaledVector(_a,d).sub(_d).normalize();point(k2,_c);return _d.addScaledVector(_c,l2)}
 const toL=(w,o)=>{o.copy(w).sub(root.position);const c=Math.cos(S.yaw),s=Math.sin(S.yaw),x=o.x*c-o.z*s,z=o.x*s+o.z*c;return o.set(x/K,o.y/K,z/K)};
 const HOLD={L:V(1.75,2.2,1.7),R:V(-1.75,2.2,1.7)},M=new T.Matrix4(),sh=V(),ft=V(),po=V();
 function pose(dt){const walk=cl(S.sp/30,0,1),sw=Math.sin(S.ph);B.pelvis.position.set(sw*.10*walk,3.45+Math.abs(Math.cos(S.ph))*.10*walk+Math.sin(U.t.value*.9)*.03,-.35);B.pelvis.rotation.set(-.80+S.lean*.5+Math.sin(U.t.value*.9)*.015,S.twist*.35,sw*.05*walk);B.chest.rotation.set(-.10+S.lean*.5,S.twist*.5+sw*.06*walk,-sw*.04*walk);
  const lk=S.look;B.neck1.rotation.set(.22+lk[1]*.25,lk[0]*.3,0);B.neck2.rotation.set(.25+lk[1]*.3,lk[0]*.3,0);B.head.rotation.set(.40+lk[1]*.35-S.jaw*.12,lk[0]*.4,sw*.03*walk);B.jaw.rotation.x=.10+S.jaw*.62;
  const wg=U.t.value*.8;for(let i=1;i<5;i++){B['tail'+i].rotation.set([0,.62,.18,-.22,-.24][i]+S.lift*[0,.75,.25,.2,.1][i],Math.sin(wg-i*.8)*.16+S.tail*[0,.35,.55,.6,.6][i],0)}
  root.position.copy(S.p);root.position.y=S.y+S.p.y;root.rotation.set(S.fall,S.yaw,0);root.updateMatrixWorld(true);M.copy(root.matrixWorld).invert();
  for(const s of'LR'){const x=s==='L'?1:-1,k=s==='L'?0:Math.PI,c=((S.ph+k)/6.2832%1+1)%1;let z,y=0;if(c<.5)z=1-4*c;else{const u=(c-.5)*2;z=-1+2*ez(u);y=Math.sin(u*3.1416)*.55}ft.set(x*1.2,.15+y*walk,z*.85*walk+.1+(1-walk)*x*.3);
   const hk=_d.set(0,1.05*LS*1.0,-.55*LS).add(ft).clone(),hp=V(x*.95,3.05,-.15).add(_a.set(sw*.1*walk,0,0));po.set(x*.25,.15,1);ik('th'+s,'sh'+s,s,hp,hk,po,LS);B['ft'+s].position.copy(hk);point('ft'+s,_c.subVectors(ft,hk).normalize());
   sh.copy(rest['ua'+s]).sub(rest.chest).applyMatrix4(B.chest.matrixWorld).applyMatrix4(M);po.set(x*1,-.35,-.9);const e=ik('ua'+s,'fa'+s,s,sh,hand[s],po,AS).clone();B['ha'+s].position.copy(e);_c.copy(rd['fa'+s]).applyQuaternion(B['fa'+s].quaternion).lerp(_a.set(-x*.15,-.75,.35),S.grab===s?.1:.35).normalize();point('ha'+s,_c)}
  root.updateMatrixWorld(true);for(const k in B)W[k].setFromMatrixPosition(B[k].matrixWorld);const tip=(o,b,e)=>W[o].copy(e).sub(rest[b]).applyMatrix4(B[b].matrixWorld);tip('snout','head',end.head);tip('tipL','haL',end.haL);tip('tipR','haR',end.haR);tip('toeL','ftL',end.ftL);tip('toeR','ftR',end.ftR);tip('tailx','tail4',end.tail4);
  for(const k of weak){const f=k.f;k.m.material.uniforms.hit.value=f?f.hit*.6:0;if(f){f.hit=Math.max(0,f.hit-dt*5);_a.copy(f.p);f.p.setFromMatrixPosition(k.m.matrixWorld);f.v.subVectors(f.p,_a).multiplyScalar(1/Math.max(dt,.005));if(f.v.length()>200)f.v.set(0,0,0);f.n.copy(k.n).transformDirection(B[k.b].matrixWorld)}}}
 const near=(p,a,b)=>{_a.subVectors(b,a);const l=_a.lengthSq()||1,k=cl(_b.subVectors(p,a).dot(_a)/l,0,1);return _b.copy(a).addScaledVector(_a,k).distanceTo(p)};
 function blocks(p,d){if(!S.active)return false;_c.copy(p);for(let i=0;i<3;i++){for(const c of caps)if(near(_c,c.a,c.b)<c.r*.86)return true;_c.addScaledVector(d,1/3)}return false}
 const rg=new T.IcosahedronGeometry(1,1);{const a=rg.attributes.position;for(let i=0;i<a.count;i++){const k=.75+.5*Math.abs(Math.sin(a.getX(i)*9+a.getY(i)*5+a.getZ(i)*7));a.setXYZ(i,a.getX(i)*k,a.getY(i)*k*1.3,a.getZ(i)*k)}}const rmat=new T.ShaderMaterial({uniforms:{t:U.t},vertexShader:'varying vec3 p,w;void main(){p=position;w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'uniform float t;varying vec3 p,w;'+GLSL+'void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));float k=vn(p.xy*3.+p.z*4.+t*.3);vec3 c=vec3(.10,.09,.09)*(.5+.6*abs(n.y))+vec3(1.6,.5,.08)*smoothstep(.5,.75,k);gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}'});
 const rock=()=>{let r=rocks.find(r=>!r.on);if(!r){r={m:new T.Mesh(rg,rmat),v:V(),on:false};scene.add(r.m);rocks.push(r)}r.on=r.m.visible=true;r.held=null;r.m.scale.setScalar(13);r.l=9;return r};
 const act=(a,s)=>{S.act=a;S.t=0;S.did=false;if(s)S.grab=s;for(const k of'LR')from[k].copy(hand[k])},live=()=>weak.filter(k=>k.f);
 function start(){S.active=true;root.visible=true;Object.assign(S,{dying:0,cd:5,ph:0,y:-340,sp:0,yaw:-Math.PI/2,tgt:null,twist:0,lean:0,jaw:1,tail:0,fall:0,grab:'',look:[0,0],step:0,chk:0,hurt:0});S.p.set(1330,0,170);act('rise');
  for(const k of weak){k.m.material.uniforms.k.value=1;k.f={type:'weak',p:V(),v:V(),n:V(),r:k.r*K,hp:26,pts:1500,hit:0,k};foes.push(k.f)}for(const s of'LR')hand[s].copy(HOLD[s]);H.sfx.roar(H.head,2.4)}
 function clear(){S.active=false;root.visible=false;for(const r of rocks)r.on=r.m.visible=false;for(const k of weak)k.f=null}
 function lose(f){const k=f.k;k.f=null;k.m.material.uniforms.k.value=0;for(let i=0;i<4;i++)H.blast(_a.copy(f.p).add(_b.randomDirection().multiplyScalar(22)),1.6);H.sfx.boom(f.p,4);H.sfx.roar(H.head,1.8);for(const r of rocks)if(r.held)r.on=r.m.visible=false;S.grab='';if(live().length)act('hurt');else{act('die');S.dying=.01}return live().length}
 const reach=(s,to,u)=>hand[s].lerpVectors(from[s],to,u),TT=V(),P2=V();
 function update(dt,war){if(!S.active)return;const h=H.head,rage=1+.22*(4-live().length);S.t+=dt;const t=S.t;let sp=0,jaw=.45+.15*Math.sin(U.t.value*1.1),tw=0,ln=0,tl=0,hot=0;
  const wet=city.inWater(S.p.x,S.p.z);S.y+=cl((wet?-62:0)-S.y,-24*dt,(S.act==='rise'?75:30)*dt);toL(h,P2);const pd=Math.hypot(h.x-S.p.x,h.z-S.p.z),pa=Math.atan2(P2.x,P2.z);
  const turn=(x,z,rate)=>{const e=((Math.atan2(x-S.p.x,z-S.p.z)-S.yaw)%6.2832+9.4248)%6.2832-3.1416;S.yaw+=cl(e,-rate*dt,rate*dt);return Math.abs(e)};
  if(!S.dying){S.look[0]+=(cl(pa,-1.1,1.1)-S.look[0])*Math.min(1,dt*2);S.look[1]+=(cl((5.6-P2.y)*.22,-.5,.7)-S.look[1])*Math.min(1,dt*2)}
  const relax=k=>{for(const s of'LR'){TT.copy(HOLD[s]);TT.z+=Math.sin(S.ph+(s==='L'?3.14:0))*.45;TT.y+=Math.sin(U.t.value*.9+(s==='L'?1:0))*.12;hand[s].lerp(TT,Math.min(1,dt*k))}};
  if(S.act==='rise'){jaw=1;relax(1);if(Math.random()<dt*9)H.splash(_a.set(S.p.x+R(-70,70),-3,S.p.z+R(-70,70)));if(S.y>-64||t>6)act('walk')}
  else if(S.act==='walk'){relax(1.6);let gx=560,gz=150;if(S.p.x<720||S.went){S.went=true;if(!S.tgt||S.tgt.down){let b=null,bd=1e9;for(const q of ruin.towers()){if(q.down||q.h<105||q.x>1000||q.z<-1500||q.z>1200)continue;const d=Math.hypot(q.x-S.p.x,q.z-S.p.z)*R(.8,1.25)-q.h*.5;if(d<bd){bd=d;b=q}}S.tgt=b}if(S.tgt){gx=S.tgt.x;gz=S.tgt.z}}
   const e=turn(gx,gz,.45*rage),d=Math.hypot(gx-S.p.x,gz-S.p.z);if(S.tgt&&d<135+S.tgt.w*.5){if(e<.35)act('smash',S.side>0?'L':'R')}else sp=30*rage*cl(1.3-e,.15,1);
   if(war&&(S.cd-=dt)<0&&S.act==='walk'){const behind=Math.abs(pa)>1.9;if(pd<330&&h.y<430){behind?act('tail'):act('swipe',P2.x>0?'L':'R');S.cd=R(2.6,4)/rage}else if(pd<1300&&!behind){act('throw',P2.x>0?'L':'R');S.cd=R(4,6)/rage}else S.cd=1}}
  else if(S.act==='smash'){const s=S.grab,x=s==='L'?1:-1,q=S.tgt;turn(q.x,q.z,.4);if(t<1.05){reach(s,TT.set(x*2.6,6.2,-.2),ez(t/1.05));tw=x*.9*ez(t/1.05);jaw=.9;ln=-.12}else if(t<1.45){const u=(t-1.05)/.4;
     TT.set(-x*1.3,cl(q.h*.45/K,1.6,4.2),3.4);hand[s].lerpVectors(V(x*2.6,6.2,-.2),TT,u*u);tw=x*(.9-1.7*u);ln=.35*u;jaw=1;if(!S.did&&u>.55){S.did=true;const c=Math.cos(S.yaw),n=Math.sin(S.yaw);ruin.fell(q,n*.8-c*x*.9,c*.8+n*x*.9);H.city(3.2);H.sfx.roar(W.head,1.3)}}
    else if(t<2.4){from[s].copy(hand[s]);relax(2);tw=-x*.8*(1-(t-1.45)/.95);ln=.3*(1-(t-1.45)/.95)}else{S.side*=-1;S.tgt=null;act('walk')}}
  else if(S.act==='swipe'){const s=S.grab,x=s==='L'?1:-1,w=1.05/rage;turn(h.x,h.z,.7);if(t<w){const u=ez(t/w);reach(s,TT.set(x*3.2,cl(P2.y+1.2,3,6.8),.3),u);tw=x*.8*u;hot=u;jaw=1;if(!S.did){S.did=true;H.sfx.roar(h,1.1);H.warn()}S.aim=(S.aim||V()).copy(P2);S.wind=(S.wind||V()).copy(hand[s])}
    else if(t<w+.5){const u=(t-w)/.5;TT.copy(S.aim);TT.x-=x*2.2*u;const v=Math.sin(u*3.1416)*.6;hand[s].lerpVectors(S.wind,TT,Math.min(1,u*1.35)).z+=v;tw=x*(.8-1.8*u);ln=.25*u;hot=1;jaw=1;lash(c=>c.arm===s,h,34)}else if(t<w+1.2){relax(2.2);tw=-x*.9*(1-(t-w-.5)/.7)}else act('walk')}
  else if(S.act==='tail'){relax(2);const w=.8/rage,x=P2.x>0?1:-1;if(t<w){tl=-x*1.0*ez(t/w);if(!S.did){S.did=true;S.sd=x;H.sfx.roar(h,.9);H.warn()}}else if(t<w+.7){tl=S.sd*(-1+2.4*(t-w)/.7);lash(c=>c.tail,h,28,22)}else if(t>w+1.3)act('walk')}
  else if(S.act==='throw'){const s=S.grab,x=s==='L'?1:-1;turn(h.x,h.z,.8);if(t<.9){reach(s,TT.set(x*1.3,.9,2.2),ez(t/.9));ln=.55*ez(t/.9);if(t>.8&&!S.rk){S.rk=rock();S.rk.held=s;H.sfx.boom(W['tip'+s],1.5);H.dust(W['tip'+s])}for(const k of'LR')if(k!==s)hand[k].lerp(HOLD[k],dt*2)}else if(t<1.9){const u=ez((t-.9));hand[s].lerpVectors(V(x*1.3,.9,2.2),V(x*2.2,6.6,-1.2),u);tw=x*.7*u;ln=.55-.75*u;hot=u;jaw=1;if(!S.did){S.did=true;H.warn();H.sfx.roar(h,.8)}}
    else if(t<2.2){const u=(t-1.9)/.3;hand[s].lerpVectors(V(x*2.2,6.6,-1.2),V(-x*.3,5.6,3.6),u);tw=x*(.7-1.4*u);ln=-.2+.5*u;jaw=1;if(S.rk&&u>.6){const r=S.rk;S.rk=null;if(r.on){r.held=null;const d=r.m.position.distanceTo(h),v=190+20*rage,f=d/v;r.v.copy(h).addScaledVector(H.vel,f*.75).sub(r.m.position).divideScalar(f);r.v.y+=9*f;H.sfx.missile(h)}}}else if(t<3){relax(2)}else{S.rk=null;act('walk')}}
  else if(S.act==='hurt'){S.rk=null;const u=Math.sin(Math.min(1,t/2.2)*3.1416);jaw=1;ln=-.45*u;tw=Math.sin(t*9)*.15*u;for(const s of'LR'){const x=s==='L'?1:-1;hand[s].lerp(TT.set(x*1.1,5.6,1.4),dt*4)}if(t>2.3){S.cd=1.2;act('walk')}}
  else if(S.act==='die'){S.dying+=dt;jaw=1;hot=1.5;for(const s of'LR'){const x=s==='L'?1:-1;hand[s].lerp(TT.set(x*1.8,t<3?6.2:2.5,1+Math.sin(t*7+x)*.4),dt*3)}ln=t<3?-.45:.2;tw=Math.sin(t*5)*.2;if(Math.random()<dt*7){const c=caps[Math.floor(R(0,14))];H.blast(_a.lerpVectors(c.a,c.b,Math.random()),1.5);H.sfx.boom(_a,2.5)}
    if(t>3){S.om=(S.om||0)+dt*.55*(.15+Math.sin(Math.min(1.5,S.fall)));S.fall=Math.min(1.5,S.fall+S.om*dt);if(S.fall>=1.5&&!S.did){S.did=true;S.t2=t;H.sfx.boom(h,5);const c=Math.cos(S.yaw),n=Math.sin(S.yaw);for(let i=0;i<9;i++){H.blast(_a.set(S.p.x+n*i*38,10,S.p.z+c*i*38),3);H.dust(_a)}for(const q of ruin.towers()){const x=q.x-S.p.x,z=q.z-S.p.z,k=x*n+z*c;if(!q.down&&k>0&&k<330&&Math.abs(x*c-z*n)<70)ruin.fell(q,x*c-z*n>0?c:-c,x*c-z*n>0?-n:n,false)}}if(S.did){S.p.y-=dt*14;if(t>S.t2+6.5){clear();H.won()}}}else S.om=0}
  S.sp+=(sp-S.sp)*Math.min(1,dt*1.5);S.ph+=dt*S.sp/(4*.85*K)*6.2832;S.p.x+=Math.sin(S.yaw)*S.sp*dt;S.p.z+=Math.cos(S.yaw)*S.sp*dt;const st=Math.floor(S.ph/3.1416);if(st!==S.step){S.step=st;_c.copy(W[st%2?'toeL':'toeR']);H.sfx.boom(_c,3);wet?H.splash(_c):H.dust(_c);H.rumble(cl(500/(pd+1),0,.6))}
  if((S.chk-=dt)<0&&S.y>-70&&!S.dying){S.chk=.25;for(const q of ruin.towers())if(!q.down&&Math.hypot(q.x-S.p.x,q.z-S.p.z)<62+q.w*.45){ruin.fell(q,q.x-S.p.x,q.z-S.p.z,false,R(6,14));H.city(.7);break}}
  const f=Math.min(1,dt*(S.act==='swipe'||S.act==='smash'||S.act==='tail'?14:5));S.jaw+=(jaw-S.jaw)*Math.min(1,dt*6);S.twist+=(tw-S.twist)*f;S.lean+=(ln-S.lean)*f;S.tail+=(tl-S.tail)*f;S.lift=S.act==='tail'&&t<1.6?cl(S.lift+cl((h.y-(W.tail3.y+W.tail4.y)/2)/110,-1,1)*dt*3.2,-1.7,1.2):S.lift*Math.max(0,1-dt*3);uni.hot.value+=(hot+.15*(rage-1)-uni.hot.value)*Math.min(1,dt*4);pose(dt);
  S.hurt-=dt;if(war&&S.hurt<0&&!S.dying)for(const c of caps)if(near(h,c.a,c.b)<c.r*.9+2){S.hurt=1;H.hurt(18);H.push(_a.copy(h).sub(_b).normalize().multiplyScalar(120));break}
  for(const r of rocks){if(!r.on)continue;const m=r.m;m.rotation.x+=dt*2;m.rotation.z+=dt*1.4;if(r.held){m.position.copy(W['tip'+r.held]);continue}r.v.y-=18*dt;_c.copy(r.v).multiplyScalar(dt);H.trail(m.position);const hit=near(h,m.position,_d.copy(m.position).add(_c))<17;m.position.add(_c);r.l-=dt;if(hit&&war)H.hurt(30);if(hit||r.l<0||m.position.y<0||city.solidAt(m.position.x,m.position.y,m.position.z)){r.on=m.visible=false;H.blast(m.position,2);H.sfx.boom(m.position,2.5)}}}
 function lash(pick,h,n,m=13){if(S.lh>U.t.value)return;for(const c of caps)if(pick(c)&&near(h,c.a,c.b)<c.r+m){S.lh=U.t.value+1.2;H.hurt(n);H.push(_a.copy(h).sub(_b).normalize().multiplyScalar(170));return}}
 return{S,start,clear,lose,update,blocks,root,weak,act,get left(){return live().length},pos:S.p,W,hand}}
