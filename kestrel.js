// The Kestrel: Division Nine's secret aircraft. One model seen from outside, one cockpit seen from the pilot's seat.
import * as T from 'three';
import {U,GLSL,SM} from './city.js?v=10';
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
  else if(K<5.5){float m=vn(p.xz*40.)*.5+vn(p.xy*60.)*.5;c=lit(vec3(.022,.024,.028)*(.7+.6*m),N,v,w,.55,.05,1.,S)+vec3(.004,.010,.014);}
  else{vec2 q=p.xz*vec2(14.,18.);float b=step(.75,fract(q.y))*step(h2(floor(vec2(q.y,t*2.))),fract(q.x*.37+.5)),l=smoothstep(.08,.0,abs(fract(q.x+sin(q.y+t))-.5));c=vec3(.01,.05,.07)+vec3(.15,.9,1.1)*(b*.35+l*.25)*(.85+.15*sin(p.x*900.));}
  gl_FragColor=vec4(outc(c,w),1.);}`});
export function exterior(){const h=new Hull();
 h.loft([[-10.5,.03,.03,.03,-.1],[-9,.42,.20,.16,-.08],[-7,.85,.42,.34,-.02],[-4.5,1.25,.62,.52,.06],[-1.5,1.75,.72,.62,.08],[2,2.3,.66,.58,.05],[5,2.2,.5,.46,.02],[7,1.7,.3,.3,0]],{e:1.35});
 h.loft([[-6.8,.05,.05,.02,.32],[-6,.42,.42,.05,.36],[-4.6,.62,.72,.05,.45],[-3,.60,.66,.05,.55],[-1.2,.35,.30,.05,.68],[-.2,.05,.05,.02,.72]],{k:1,e:1,n:20});
 h.both(s=>{h.loft([[-2.6,.62,.42,.40,-.18],[-1.8,.78,.56,.55,-.16],[2,.86,.66,.62,-.06],[6,.78,.6,.58,0],[8.2,.56,.44,.44,0]],{x:s*2.05,e:1,n:20});h.loft([[8.15,.50,.38,.38,0],[8.25,.3,.24,.24,0],[8.9,.02,.02,.02,0]],{x:s*2.05,e:1,k:2,n:20});h.loft([[-2.62,.5,.32,.3,-.18],[-2.3,.02,.02,.02,-.18]],{x:s*2.05,e:1,k:5,n:20});
  h.blade([[s*2.5,.02,-.6],[s*8.8,.35,-4.6],[s*9.1,.36,-3.2],[s*5.2,.14,3.4],[s*2.6,.02,5.4]],.13);h.blade([[s*8.75,.36,-4.75],[s*9.25,.37,-4.7],[s*9.3,.38,-2.9],[s*9.0,.37,-3.0]],.16,3);
  h.blade([[s*1.1,.22,-7.1],[s*2.9,.35,-6.3],[s*2.9,.35,-5.7],[s*1.25,.22,-5.2]],.06);h.blade([[s*2.2,.55,3.6],[s*3.7,3.1,7.3],[s*3.7,3.1,8.5],[s*2.3,.5,7.4]],.09,0);h.blade([[s*3.5,2.75,6.8],[s*3.75,3.18,7.4],[s*3.75,3.18,8.6],[s*3.5,2.75,8.3]],.11,3);h.box(s*9.2,.38,-3.8,.12,.12,.9,4);h.tube([[s*1.6,.5,-3.5],[s*2.0,.62,0],[s*2.1,.58,4]],.045,4,6)});
 const m=new T.Mesh(h.geo(),mat());return m}
// everything is measured from the pilot's eyes, looking along -z
export function cockpit(){const g=new T.Group(),h=new Hull(),A=[];for(let i=0;i<=14;i++)A.push(-1.05+i*.15);
 for(let i=0;i<14;i++){const at=(a,r,y)=>[Math.sin(a)*r,y,-Math.cos(a)*r],a=A[i],b=A[i+1];h.quad(at(a,.74,-.58),at(b,.74,-.58),at(b,1.12,-.60),at(a,1.12,-.60),5);h.quad(at(a,.74,-.58),at(b,.74,-.58),at(b,.69,-.66),at(a,.69,-.66),5);h.quad(at(a,.69,-.66),at(b,.69,-.66),at(b,.78,-1.3),at(a,.78,-1.3),5);h.quad(at(a,1.12,-.60),at(b,1.12,-.60),at(b,1.3,-1.0),at(a,1.3,-1.0),0)}
 h.both(s=>{h.tube([[s*.93,-.58,-.62],[s*.84,-.05,-.86],[s*.62,.42,-.74],[s*.42,.72,-.2],[s*.40,.78,.5]],.022,5);h.tube([[s*.86,-.58,-.55],[s*.80,-.60,0],[s*.78,-.60,.7]],.055,5);h.tube([[s*.80,-.545,-.45],[s*.75,-.54,0],[s*.73,-.54,.6]],.008,4,5);
  h.quad([s*.86,-.6,-.6],[s*.80,-.62,.8],[s*.72,-1.35,.8],[s*.76,-1.35,-.6],5);h.box(s*.55,-.585,-.72,.22,.012,.15,6);for(let i=0;i<4;i++)h.box(s*(.79-.004*i),-.535,-.3+i*.12,.05,.02,.05,i%2?3:4);
  h.blade([[s*1.5,-1.25,1.6],[s*7.6,-.95,-2.6],[s*7.9,-.94,-1.2],[s*4.6,-1.1,4.2],[s*1.6,-1.25,5]],.12);h.blade([[s*7.5,-.94,-2.75],[s*8.0,-.93,-2.7],[s*8.05,-.92,-.9],[s*7.75,-.93,-1]],.14,3);h.box(s*7.95,-.9,-1.8,.1,.1,.8,4)});
 h.tube([[-.62,.42,-.74],[0,.52,-.86],[.62,.42,-.74]],.018,5);h.loft([[-4.6,.03,.03,.03,-1.72],[-3.6,.32,.12,.2,-1.62],[-2.4,.62,.2,.3,-1.46],[-1.2,1.0,.22,.4,-1.3],[1.6,1.5,.1,.5,-1.45]],{e:1.3});h.box(0,-1.36,0,1.6,.04,1.7,5);
 h.box(0,-.42,.52,.46,.9,.12,5);h.box(0,.08,.50,.28,.2,.11,5);h.box(0,-.95,.25,.5,.12,.6,5);h.box(0,-.592,-1.04,.34,.008,.012,4);
 const m=new T.Mesh(h.geo(),mat());m.frustumCulled=false;g.add(m);return g}
