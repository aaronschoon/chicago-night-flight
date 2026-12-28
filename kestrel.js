// The Kestrel: Division Nine's secret aircraft. One model seen from outside, one cockpit seen from the pilot's seat.
import * as T from 'three';
import {U,GLSL,SM} from './city.js?v=11';
export class Hull{constructor(){this.p=[];this.k=[]}
 tri(a,b,c,k){this.p.push(...a,...b,...c);this.k.push(k,k,k)}
 quad(a,b,c,d,k){this.tri(a,b,c,k);this.tri(a,c,d,k)}
 // body from cross-sections [z, half width, height above, depth below, centre y], with a sharp edge along the sides
 loft(S,{n=24,k=0,x=0,e=1.5,cap=false}={}){const ring=([z,w,u,d,y=0])=>Array.from({length:n},(_,i)=>{const a=i/n*6.28318,c=Math.cos(a),s=Math.sin(a);return[x+w*Math.sign(c)*Math.abs(c)**(e>1?1:e),y+(s>0?u:d)*Math.sign(s)*Math.abs(s)**e,z]});let A=ring(S[0]);
  for(let i=1;i<S.length;i++){const B=ring(S[i]);for(let j=0;j<n;j++)this.quad(A[j],A[(j+1)%n],B[(j+1)%n],B[j],typeof k==='function'?k(j/n,i,S[i][0]):k);A=B}
  if(cap){const l=S[S.length-1],c=[x,l[4]||0,l[0]];for(let j=0;j<n;j++)this.tri(c,A[j],A[(j+1)%n],k)}return this}
 // flat blade with bevelled edges, from an outline
 blade(o,t,k=0,edge=k){const c=[0,1,2].map(i=>o.reduce((a,p)=>a+p[i],0)/o.length),V=p=>new T.Vector3(...p),N=V(o[1]).sub(V(o[0])).cross(V(o[2]).sub(V(o[0]))).normalize(),In=s=>o.map(p=>p.map((v,i)=>v+(c[i]-v)*.22+N.getComponent(i)*t*s)),a=In(1),b=In(-1),n=o.length;
  for(let i=1;i<n-1;i++){this.tri(a[0],a[i],a[i+1],k);this.tri(b[0],b[i+1],b[i],k)}for(let i=0;i<n;i++){const j=(i+1)%n;this.quad(o[i],o[j],a[j],a[i],edge);this.quad(o[j],o[i],b[i],b[j],edge)}return this}
 both(f){for(const s of[-1,1])f(s);return this}
 box(x,y,z,w,h,d,k=0){const q=(a,b,c)=>[x+a*w/2,y+b*h/2,z+c*d/2];for(const s of[-1,1]){this.quad(q(-1,-1,s),q(1,-1,s),q(1,1,s),q(-1,1,s),k);this.quad(q(s,-1,-1),q(s,1,-1),q(s,1,1),q(s,-1,1),k);this.quad(q(-1,s,-1),q(-1,s,1),q(1,s,1),q(1,s,-1),k)}return this}
 tube(pts,r,k=0,n=8){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(c,pts.length*6,r,n).toNonIndexed(),a=g.attributes.position.array;for(const v of a)this.p.push(v);for(let i=0;i<a.length/3;i++)this.k.push(k);return this}
 geo(crease=.75){const g=new T.BufferGeometry(),n=this.p.length/3,P=this.p,N=new Float32Array(n*3),F=[],at=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<n;i+=3){a.fromArray(P,i*3);b.fromArray(P,i*3+3).sub(a);c.fromArray(P,i*3+6).sub(a);const f=b.clone().cross(c);F.push(f);for(let j=0;j<3;j++){const q=[0,1,2].map(d=>Math.round(P[(i+j)*3+d]*500)).join();at.has(q)||at.set(q,[]);at.get(q).push(i/3)}}
  const U1=F.map(f=>f.clone().normalize());for(let i=0;i<n;i++){const t=Math.floor(i/3),q=[0,1,2].map(d=>Math.round(P[i*3+d]*500)).join();a.set(0,0,0);for(const o of at.get(q))if(U1[o].dot(U1[t])>crease)a.add(F[o]);a.normalize().toArray(N,i*3)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('k',new T.Float32BufferAttribute(this.k,1));return g}}
// k: 0 painted hull, 1 glass, 2 engine glow, 3 red, 4 cyan lamp, 5 black trim, 6 instrument screen
export const throttle={value:.3};
// paint jobs: two hull tones, trim, lamps, shine, and whether the wings carry the city flag's stripes. m: medals needed, w: endless wave needed
export const PAINTS=[{n:'Midnight',m:0,a:[.050,.058,.072],b:[.085,.095,.115],c:[.55,.03,.03],l:[.25,1.5,2],s:.22},{n:'Arctic',m:1,a:[.50,.53,.57],b:[.62,.65,.69],c:[.95,.30,.02],l:[.25,1.5,2],s:.12},{n:'Crimson',m:2,a:[.26,.012,.016],b:[.36,.022,.024],c:[.70,.66,.60],l:[2,1.1,.3],s:.2},{n:'Chicago',m:4,a:[.60,.62,.65],b:[.68,.70,.73],c:[.70,.015,.03],l:[.5,1.5,2.2],s:.1,f:1},{n:'Solid gold',m:6,a:[.62,.36,.07],b:[.72,.44,.10],c:[.05,.05,.06],l:[2.2,1.5,.4],s:.6,f:2},{n:'Alien hide',w:10,m:0,a:[.030,.075,.030],b:[.075,.025,.10],c:[.30,.90,.08],l:[.5,2.4,.35],s:.4}];
const PU={pa:{value:new T.Vector3()},pb:{value:new T.Vector3()},pc:{value:new T.Vector3()},pl:{value:new T.Vector3()},ps:{value:.22},pf:{value:0}};
export function paint(i){const p=PAINTS[i]||PAINTS[0];PU.pa.value.set(...p.a);PU.pb.value.set(...p.b);PU.pc.value.set(...p.c);PU.pl.value.set(...p.l);PU.ps.value=p.s;PU.pf.value=p.f||0}paint(0);
const mat=()=>new SM({uniforms:{t:U.t,th:throttle,...PU},side:T.DoubleSide,vertexShader:'attribute float k;varying float K;varying vec3 w,n,p;void main(){K=k;p=position;w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:'uniform float t,th,ps,pf;uniform vec3 pa,pb,pc,pl;varying float K;varying vec3 w,n,p;'+GLSL+`void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w);if(dot(N,v)<0.)N=-N;float S=shad(w,N);vec3 c;
  if(K<.5){vec2 q=abs(n.y)>.6?p.xz:p.zy;vec2 g=abs(fract(q*vec2(1.1,.7)+.03)-.5);float ln=smoothstep(.47,.495,max(g.x,g.y)),m=vn(q*3.)*.5+vn(q*17.)*.5;vec3 a=mix(pa,pb,step(.5,h2(floor(q*vec2(1.1,.7)+.53))))*(.75+.5*m)*(1.-.6*ln);float sx=abs(p.x);a=mix(a,vec3(.10,.38,.62),step(.5,pf)*step(pf,1.5)*max(step(abs(sx-4.),.42),step(abs(sx-6.4),.42)));c=lit(a,N,v,w,.26+.22*m,ps,1.,S);if(pf>1.5)c*=vec3(1.3,.80,.26);}
  else if(K<1.5){c=lit(vec3(.03,.018,.006),N,v,w,.04,.45,1.,S)+vec3(.02,.05,.07);}
  else if(K<2.5){float r=.7+.3*sin(t*70.);c=mix(vec3(.1,.5,1.6),vec3(1.6,2.2,3.),th)*(.8+2.2*th*r);}
  else if(K<3.5)c=lit(pc,N,v,w,.35,.05,1.,S);
  else if(K<4.5)c=pl*(.8+.3*sin(t*3.+p.z*9.));
  else if(K>6.5){float r=length(p.xz),g=atan(p.x,-p.z),s=smoothstep(.012,.004,abs(fract(g*3.333+.5)-.5)*.3);vec2 cf=floor(vec2(g*150.,p.y*160.+r*160.));float tw=mod(cf.x+cf.y,2.);c=lit(vec3(.012,.013,.016)*(.6+.8*tw),N,v,w,mix(.66,.80,tw),.03,1.-.7*s,S*.6)*(1.-.75*s)*vec3(.34,.38,.45);c+=vec3(.05,.5,.7)*smoothstep(.007,.002,abs(r-1.10));}
  else if(K<5.5){float m=vn(p.xz*40.)*.5+vn(p.xy*60.)*.5;c=lit(vec3(.022,.024,.028)*(.7+.6*m),N,v,w,.55,.05,1.,S)+vec3(.004,.010,.014);}
  else{vec2 q=p.xz*vec2(14.,18.);float b=step(.75,fract(q.y))*step(h2(floor(vec2(q.y,t*2.))),fract(q.x*.37+.5)),l=smoothstep(.08,.0,abs(fract(q.x+sin(q.y+t))-.5));c=vec3(.01,.05,.07)+vec3(.15,.9,1.1)*(b*.35+l*.25)*(.85+.15*sin(p.x*900.));}
  gl_FragColor=vec4(outc(c,w),1.);}`});
// ---------- the airframe: "Sci-Fi Aircraft | Spaceship Fighter" by valterjherson1 (CC BY 4.0), repacked by tools/build_jet.py
const JT={jc:{value:null},jr:{value:null},je:{value:null},jn:{value:null}};export const key={value:0},burn={value:.3};let jg=null;
export async function loadJet(){const L=new T.TextureLoader(),t=async n=>{const x=await L.loadAsync('tex/jet_'+n+'.webp?v=11');x.flipY=false;x.anisotropy=8;return x};const[b,c,r,e,n]=await Promise.all([fetch('tex/jet.bin?v=11').then(r=>{if(!r.ok)throw Error('jet '+r.status);return r.arrayBuffer()}),t('c'),t('r'),t('e'),t('n')]);JT.jc.value=c;JT.jr.value=r;JT.je.value=e;JT.jn.value=n;
 const[nv,ni]=new Uint32Array(b,0,2),M=new Float32Array(b,8,3),q=new Int16Array(b,20,nv*4),P=new Float32Array(nv*3);for(let i=0;i<nv;i++)for(let a=0;a<3;a++)P[i*3+a]=q[i*4+a]/32767*M[a];let o=20+nv*8;jg=new T.BufferGeometry();jg.setAttribute('position',new T.BufferAttribute(P,3));jg.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,o,nv*2),2,true));o+=nv*4;jg.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,o,nv*4),4,true));o+=nv*4;jg.setAttribute('tangent',new T.BufferAttribute(new Int8Array(b,o,nv*4),4,true));o+=nv*4;jg.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(o,o+ni*2)),1));jg.boundingSphere=new T.Sphere(new T.Vector3(),14)}
// inside: drop the glass and whatever would sit in the pilot's lap, and see only nose, shoulders and wings
export function airframe(inside){const m=new T.Mesh(jg,new SM({uniforms:{t:U.t,th:throttle,key,burn,...PU,...JT},defines:inside?{INSIDE:1}:{},side:T.DoubleSide,vertexShader:'attribute vec4 tangent;varying vec2 q;varying vec3 w,n,tg,p;varying float hd;void main(){q=uv;p=position;w=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;tg=mat3(modelMatrix)*tangent.xyz;hd=tangent.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:'uniform float t,th,ps,pf,key,burn;uniform vec3 pa,pb,pc,pl;uniform sampler2D jc,jr,je,jn;varying vec2 q;varying vec3 w,n,tg,p;varying float hd;'+GLSL+`void main(){vec3 C=texture(jc,q).rgb;float gl=step(.12,C.b-C.r);
  #ifdef INSIDE
  if(gl>.5&&p.y>.2||p.z>-3.3&&p.z<3.9&&abs(p.x)<1.15&&p.y>-.55)discard;
  #endif
  vec3 R=texture(jr,q).rgb,v=normalize(cameraPosition-w),N0=normalize(n),T0=normalize(tg),nm=texture(jn,q).xyz*2.-1.;nm.xy*=1.25;vec3 N=normalize(T0*nm.x+cross(N0,T0)*sign(hd)*nm.y+N0*nm.z);if(dot(N0,v)<0.)N=-N;
  float S=shad(w,N),l=dot(C,vec3(.33)),dk=1.-smoothstep(.36,.50,l),sx=abs(p.x),ro=clamp(R.g*.85+.10,.26,1.),me=R.b;
  #ifdef INSIDE
  ro=max(ro,.62);
  #endif
  float wear=vn(p.xz*3.)*.5+vn(p.zy*19.)*.5;vec3 a=lin(C),pt=mix(pa,pb,smoothstep(2.6,3.,sx))*(l/.25)*(.86+.28*wear);
  pt=mix(pt,vec3(.10,.38,.62),step(.5,pf)*step(pf,1.5)*max(step(abs(sx-4.),.42),step(abs(sx-6.4),.42)));a=mix(a*vec3(.9,.95,1.05),pt,dk*(1.-gl));a=mix(a,mix(a,pc,.75),(1.-dk)*(1.-gl)*step(.0301,pc.r)*step(pc.g,.7)*step(.5,pf+step(.06,pa.r)+step(pa.r,.04)));
  vec3 c;if(gl>.5){c=lit(vec3(.004,.022,.040),N,v,w,.05,.34,1.,S);c=c*vec3(.62,.92,1.12)+vec3(.0,.012,.022)*(1.+2.*pow(1.-max(0.,dot(N,v)),2.));}
  else{c=lit(a*(1.-.35*me)*mix(1.,.62,step(pa.r,.0501)*step(pf,.5)*dk),N,v,w,ro,mix(.04,ps*.55+.02,me),mix(.45,1.,R.r),S);if(pf>1.5)c*=vec3(1.3,.80,.26);
  #ifdef INSIDE
  c*=mix(vec3(.80),vec3(.30,.36,.44),step(pa.r,.0501)*step(pf,.5));c+=vec3(.10,.16,.24)*(1.-smoothstep(.0,.35,abs(nm.x)+abs(nm.y)<.12?1.:.0))*.35;
  #endif
  }
  // studio lights for the hero shot: two long soft boxes and a rim
  if(key>.001){vec3 r=reflect(-v,N);float bx=smoothstep(.10,.30,r.y)*smoothstep(.78,.55,r.y)+.9*smoothstep(.86,.95,r.y),f=max(0.,dot(N,normalize(v+vec3(0.,.6,0.))));c+=key*(vec3(1.,.93,.84)*bx*(gl>.5?.07:.05+.16*(1.-ro)*me)*(.35+1.6*a/(a+.12))+a*f*.7+vec3(.25,.5,1.)*pow(1.-max(0.,dot(N,v)),4.)*.30);}
  if(p.z>9.35&&N0.z>.55&&dot(N0,v)>0.&&abs(p.x)<.58){float r=length(vec2((abs(p.x)-.34)/.27,(p.y+.30)/.32));c=mix(c*.35,mix(vec3(.15,.55,1.7),vec3(1.9,2.1,2.5),smoothstep(.9,.1,r))*(.45+1.5*burn),smoothstep(1.05,.85,r));}
  if(p.z<-9.7&&N0.z<-.6)c=mix(vec3(.01,.02,.03),pl*1.3,smoothstep(.30,.05,length(vec2(p.x,p.y+.33))));
  float em=texture(je,q).b;c+=pl*em*(1.5+.45*sin(t*2.6+p.z*.7));
  gl_FragColor=vec4(outc(c,w),1.);}`}));return m}
// two main engines in the tail, two small ones behind the canopy
const PLUME=[[-.34,-.30,9.75,.27,1],[.34,-.30,9.75,.27,1],[-.51,.69,5.3,.13,.42],[.51,.69,5.3,.13,.42]];
function plumes(){const g=new T.Group(),geo=new T.CylinderGeometry(1,.12,1,20,12,true).rotateX(-Math.PI/2).translate(0,0,.5),mt=new T.ShaderMaterial({uniforms:{t:U.t,b:burn},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'uniform float b,t;varying float z;varying vec3 n,e;void main(){vec3 p=position;z=p.z;p.xy*=1.+.18*sin(z*26.-t*30.)*(1.-z);p.z*=.10+.62*b;vec4 q=modelViewMatrix*vec4(p,1.);n=normalMatrix*vec3(normal.xy,0.);e=q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float t,b;varying float z;varying vec3 n,e;void main(){float f=abs(dot(normalize(n),normalize(e))),d=pow(.5+.5*cos(z*(30.-10.*b)),3.)*exp(-z*3.),k=pow(f,1.6)*exp(-z*3.2)*(.9+.1*sin(t*70.+z*30.));gl_FragColor=vec4((mix(vec3(.12,.42,1.5),vec3(1.5,1.7,2.2),exp(-z*7.)*b)+vec3(.8,.9,1.4)*d*b)*k*(.5+1.6*b)*smoothstep(1.,.75,z),1.);}'});
 for(const[x,y,z,r,l]of PLUME){const m=new T.Mesh(geo,mt);m.position.set(x,y,z);m.scale.set(r*.9,r*.9,l*8);m.renderOrder=7.7;m.frustumCulled=false;g.add(m)}return g}
export function exterior(){const g=new T.Group();g.add(airframe(false),plumes());return g}
// everything is measured from the pilot's eyes, looking along -z
export function cockpit(){const g=new T.Group(),h=new Hull(),A=[];for(let i=0;i<=14;i++)A.push(-1.05+i*.15);
 for(let i=0;i<14;i++){const at=(a,r,y)=>[Math.sin(a)*r,y,-Math.cos(a)*r],a=A[i],b=A[i+1];h.quad(at(a,.74,-.58),at(b,.74,-.58),at(b,1.12,-.60),at(a,1.12,-.60),7);h.quad(at(a,.74,-.58),at(b,.74,-.58),at(b,.69,-.66),at(a,.69,-.66),5);h.quad(at(a,.69,-.66),at(b,.69,-.66),at(b,.78,-1.3),at(a,.78,-1.3),5);h.quad(at(a,1.12,-.60),at(b,1.12,-.60),at(b,1.16,-.615),at(a,1.16,-.615),7);h.quad(at(a,1.16,-.615),at(b,1.16,-.615),at(b,1.3,-1.0),at(a,1.3,-1.0),7)}
 h.both(s=>{h.tube([[s*.93,-.58,-.62],[s*.84,-.05,-.86],[s*.62,.42,-.74],[s*.42,.72,-.2],[s*.40,.78,.5]],.022,5);h.tube([[s*.86,-.58,-.55],[s*.80,-.60,0],[s*.78,-.60,.7]],.055,5);h.tube([[s*.80,-.545,-.45],[s*.75,-.54,0],[s*.73,-.54,.6]],.008,4,5);
  h.quad([s*.86,-.6,-.6],[s*.80,-.62,.8],[s*.72,-1.35,.8],[s*.76,-1.35,-.6],5);h.box(s*.55,-.585,-.72,.22,.012,.15,6);for(let i=0;i<4;i++)h.box(s*(.79-.004*i),-.535,-.3+i*.12,.05,.02,.05,i%2?3:4);
  });
 h.tube([[-.62,.42,-.74],[0,.52,-.86],[.62,.42,-.74]],.018,5);h.box(0,-1.36,0,1.6,.04,1.7,5);
 h.box(0,-.42,.52,.46,.9,.12,5);h.box(0,.08,.50,.28,.2,.11,5);h.box(0,-.95,.25,.5,.12,.6,5);h.box(0,-.592,-1.04,.34,.008,.012,4);
 const m=new T.Mesh(h.geo(),mat());m.frustumCulled=false;g.add(m);return g}
