// Street life: people, cars that obey signals, cafes, vendors, trees, and boats on the river.
// Everything is instanced and only the few blocks around the player are filled in.
import * as T from 'three';
import {U,GLSL,SM} from './city.js?v=13';
const rng=s=>()=>{s=s*16807%2147483647;return s/2147483647};
const C=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
// merge simple shapes into one mesh. kind: 0 plain, 1 takes the instance colour, 2 glows, 3/4 legs, 5/6 arms, 7 trousers colour, 8 brake light
function model(list){const p=[],n=[],c=[],ix=[];for(const [g,col,kind=0,x=0,y=0,z=0,rx=0,ry=0,rz=0] of list){g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));g.translate(x,y,z);const b=p.length/3,P=g.attributes.position,N=g.attributes.normal,q=C(col);for(let i=0;i<P.count;i++){p.push(P.getX(i),P.getY(i),P.getZ(i));n.push(N.getX(i),N.getY(i),N.getZ(i));c.push(...(kind===12?[g.attributes.uv.getX(i),g.attributes.uv.getY(i),g.sh||1]:q),kind)}const I=g.index?g.index.array:Array.from({length:P.count},(_,i)=>i);for(const i of I)ix.push(b+i)}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('col',new T.Float32BufferAttribute(c,4));o.setIndex(ix);return o}
const B=(x,y,z)=>new T.BoxGeometry(x,y,z),Cy=(a,b,h,s=8,open=false)=>new T.CylinderGeometry(a,b,h,s,1,open),Sp=(r,a=7,b=5)=>new T.SphereGeometry(r,a,b),Co=(r,h,s=8)=>new T.ConeGeometry(r,h,s);
const FS='varying vec3 w,n;varying vec4 c;varying vec3 tc;'+GLSL+`void main(){vec3 N=normalize(n);float k=floor(c.a+.5);vec3 b=k==1.||k==5.||k==6.?tc*c.rgb:c.rgb;vec3 o;
 if(k==12.){vec2 u=c.rg*2.-1.,g=c.rg*5.+c.b*9.;float al=0.;for(int j=0;j<2;j++){vec2 i=floor(g),f=fract(g)-.5;float a=h2(i+c.b*7.)*6.28;f=mat2(cos(a),sin(a),-sin(a),cos(a))*(f+.18*(vec2(h2(i+3.),h2(i+8.))-.5));al=max(al,1.-length(f*vec2(1.5,2.9)));g=g*1.13+vec2(.5,.37);}if(al<.12*(1.-smoothstep(60.,160.,distance(cameraPosition,w)))+.02||dot(u,u)>1.-.35*vn(u*4.+c.b*20.))discard;b=tc*(.55+.75*fract(c.b*5.7))*(.75+.5*al);}
 vec3 v=normalize(cameraPosition-w);if(dot(N,v)<0.)N=-N;float S=w.y>-4.?shad(w,N):1.;vec3 a=lin(b);
 if(k==2.||k==8.)o=a*2.2;else if(k==10.)o=lit(lin(tc*c.rgb)*.85,N,v,w,.16,.06,.7,S);else if(k==11.)o=lit(vec3(.006,.008,.010),N,v,w,.04,.09,.8,S);
 else o=lit(a*(k==12.?1.25:1.1),N,v,w,k==12.?.95:.7,.03,k==12.?.5+.5*max(0.,N.y):.65,S);
 gl_FragColor=vec4(outc(o,w),1.);}`;
const propMat=new SM({uniforms:{t:U.t},vertexShader:`attribute vec4 col;varying vec3 w,n;varying vec4 c;varying vec3 tc;void main(){mat4 M=modelMatrix*instanceMatrix;c=col;tc=vec3(1.);
 #ifdef USE_INSTANCING_COLOR
 tc=instanceColor;
 #endif
 w=(M*vec4(position,1.)).xyz;n=mat3(M)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:FS,side:T.DoubleSide});
const person=(seat=false,x=0,y=0,z=0,ry=0,shirt='#ffffff')=>{const L=seat?[[B(.15,.14,.46),'#22283a',7,-.1,.5,.2],[B(.15,.14,.46),'#22283a',7,.1,.5,.2],[B(.13,.46,.13),'#22283a',7,-.1,.24,.4],[B(.13,.46,.13),'#22283a',7,.1,.24,.4]]:[[Cy(.10,.065,.86,6,true),'#ffffff',3,-.1,.45],[Cy(.10,.065,.86,6,true),'#ffffff',4,.1,.45],[B(.1,.07,.27),'#15161a',3,-.1,.035,-.05],[B(.1,.07,.27),'#15161a',4,.1,.035,-.05]],h=seat?-.38:0;
 L.push([loft([[-.62,.155,-.11,.11],[-.42,.17,-.12,.12],[-.16,.225,-.13,.12],[-.03,.20,-.10,.09],[.05,.075,-.06,.05]],8,.8).rotateX(-Math.PI/2).scale(1,1,1),shirt,1,0,1.47+h],[Sp(.125,7,6),'#c98f6b',9,0,1.62+h],[Sp(.135,7,4),'#2a1c14',0,0,1.665+h,-.02],[Cy(.06,.04,.6,5,true),shirt,5,-.25,1.13+h],[Cy(.06,.04,.6,5,true),shirt,6,.25,1.13+h]);
 if(seat){const m=new T.Matrix4().makeRotationY(ry);m.setPosition(x,y,z);L.forEach(l=>{l[0].applyMatrix4(new T.Matrix4().makeTranslation(l[3]||0,l[4]||0,l[5]||0));l[0].applyMatrix4(m);l[3]=l[4]=l[5]=0})}return L};
const wheel=(x,z,r=.34)=>[Cy(r,r,.24,10),'#0c0c10',0,x,r,z,0,0,Math.PI/2];
// smooth body: rounded cross-sections joined front to back. s:[z,half width,bottom,top]
const loft=(s,n=12,pw=.5)=>{const p=[],ix=[];for(const [z,w,a,b] of s)for(let i=0;i<n;i++){const t=(i+.5)/n*6.2832,c=Math.cos(t),d=Math.sin(t);p.push(Math.sign(c)*Math.abs(c)**pw*w*(d>0?1-.10*d:1),(a+b)/2+Math.sign(d)*Math.abs(d)**pw*(b-a)/2,z)}
 for(let k=1;k<s.length;k++)for(let i=0;i<n;i++){const A=(k-1)*n+i,B=(k-1)*n+(i+1)%n;ix.push(A,B,A+n,B,B+n,A+n)}for(const k of[0,s.length-1])for(let i=1;i<n-1;i++)ix.push(k*n,k*n+i,k*n+i+1);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
const car=(L,W,H,roofY,o={})=>{const w=W/2,l=L/2,t=.32+H,cz=o.cz||.15,rt=t+roofY,su=roofY>.62;return model([[loft([[-l,w*.70,.34,t*.74],[-l+.12,w*.90,.26,t*.84],[-l+.6,w,.22,t*.92],[-l*.42,w,.20,t],[0,w,.20,t+.03],[l*.5,w,.20,t+.03],[l-.5,w*.99,.24,su?t+.04:t-.02],[l-.1,w*.92,.30,su?t:t-.08],[l,w*.78,.38,t*.80]]),'#ffffff',10],
 [loft([[cz-L*.30,w*.80,t-.14,t-.04],[cz-L*.13,w*.80,t-.1,rt-.04],[cz+L*(su?.26:.14),w*.78,t-.1,rt-.03],[cz+L*(su?.36:.31),w*.74,t-.14,t+(su?.25:.02)]],10,.42),'#ffffff',11],
 [loft([[cz-L*.14,w*.66,rt-.07,rt-.01],[cz-L*.05,w*.70,rt-.05,rt+.035],[cz+L*(su?.24:.10),w*.69,rt-.05,rt+.03],[cz+L*(su?.28:.16),w*.62,rt-.08,rt-.02]],8),'#ffffff',10],
 [B(.36,.16,.05),'#fff3d0',2,-W*.34,.32+H*.62,-L/2-.02],[B(.36,.16,.05),'#fff3d0',2,W*.34,.32+H*.62,-L/2-.02],[B(.34,.15,.05),'#ff2418',8,-W*.34,.32+H*.66,L/2+.02],[B(.34,.15,.05),'#ff2418',8,W*.34,.32+H*.66,L/2+.02],
 wheel(-W/2+.06,-L*.31),wheel(W/2-.06,-L*.31),wheel(-W/2+.06,L*.31),wheel(W/2-.06,L*.31),...[-1,1].flatMap(a=>[-1,1].map(b=>[Cy(.2,.2,.26,8),'#8b9199',0,a*(W/2-.06),.34,b*L*.31,0,0,Math.PI/2])),...(o.extra||[])])};
const umb=(r,h,y,stripe)=>{const L=[[Cy(.03,.03,y,5),'#8d8d8d',0,0,y/2]];for(let i=0;i<8;i++){const g=new T.ConeGeometry(r,h,1,1,true,i*Math.PI/4,Math.PI/4+.01);L.push([g,i%2&&stripe?stripe:'#ffffff',i%2&&stripe?0:1,0,y+h/2-.1])}return L};
const lump=(r,s)=>{const g=new T.IcosahedronGeometry(r,1),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.20*Math.sin(x*4.1+s*9)*Math.sin(y*3.7+s*5+z*3);a.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g};
const table=()=>{const L=[[Cy(.42,.42,.04,10),'#d8c7a8',0,0,.74],[Cy(.03,.03,.72,5),'#555',0,0,.37],[Sp(.05,6,4),'#ffcf70',2,.12,.82],[Cy(.03,.03,.1,5),'#e8f4ff',0,-.15,.81,.1]];for(const s of[-1,1])L.push([B(.42,.04,.42),'#6b4a2f',0,s*.8,.45],[B(.04,.5,.42),'#6b4a2f',0,s*1,.7],[B(.04,.45,.4),'#3a2a1e',0,s*.8,.22]);return L};
const MODELS={
 lamp:()=>model([[Cy(.06,.11,5.4,6),'#1c2622',0,0,2.7],[B(.09,.09,1.3),'#1c2622',0,0,5.35],[Sp(.24,8,6),'#ffdca0',2,0,5.2,-.62],[Sp(.24,8,6),'#ffdca0',2,0,5.2,.62],[Cy(.2,.24,.5,8),'#1c2622',0,0,.25],[B(.02,1.3,.6),'#8fd0ee',0,0,4.1,.36],[B(.024,.16,.6),'#d8303c',0,0,4.1,.36]]),
 tree:()=>{const L=[[Cy(.10,.17,2.6,6),'#3b2a1d',0,0,1.3],[B(1.5,.16,1.5),'#2b2320',0,0,.05]],r=rng(77);for(let i=0;i<46;i++){const a=i*2.4,h=1-2*(i+.5)/46,q=Math.sqrt(1-h*h),R=.72+.28*r(),x=Math.cos(a)*q*1.35*R,y=3.75+h*1.45*R,z=Math.sin(a)*q*1.35*R,g=new T.PlaneGeometry(1.75,1.75).rotateX(r()*6.3).rotateY(r()*6.3),n=g.attributes.normal;for(let j=0;j<4;j++)n.setXYZ(j,x*.6,h*.9+.25,z*.6);g.computeBoundingBox();g.translate(x,y,z);g.sh=r();L.push([g,'#ffffff',12])}for(let i=0;i<14;i++){const a=r()*6.28,e=r()*2.4-.9;L.push([new T.TetrahedronGeometry(.055),'#ffd890',2,Math.cos(a)*1.42*Math.cos(e*.6),3.7+Math.sin(e*.6)*1.4,Math.sin(a)*1.42*Math.cos(e*.6)])}return model(L)},
 cafe:()=>model([...umb(1.5,.55,2.45),...table(),...person(true,-.82,0,0,Math.PI/2,'#d9b26a'),...person(true,.82,0,0,-Math.PI/2,'#7fa8d8')]),
 cafe2:()=>model([...umb(1.5,.55,2.45),...table(),...person(true,.82,0,0,-Math.PI/2,'#c86a72')]),
 cart:()=>model([...umb(1.35,.6,2.5,'#f4d23a'),[B(1.9,.75,.9),'#d63a30',0,0,.85],[B(1.95,.08,.95),'#d8dde2',0,0,1.26],[B(1.7,.3,.04),'#fff0b8',2,0,.9,-.47],[Cy(.28,.28,.1,10),'#1a1a1a',0,-.8,.28,.4,0,0,Math.PI/2],[Cy(.28,.28,.1,10),'#1a1a1a',0,.8,.28,.4,0,0,Math.PI/2],[Cy(.07,.07,.5,8),'#c8792e',0,-.4,1.38,0,0,0,Math.PI/2],[Cy(.045,.045,.6,8),'#a8321f',0,-.4,1.44,0,0,0,Math.PI/2],[B(.5,.2,.4),'#eef2f4',0,.5,1.38],...person(false,0,0,0,0,'#ffffff').map(l=>{l=[...l];l[2]=l[2]===3||l[2]===4?0:l[2]===1||l[2]>4&&l[2]<7?0:l[2];l[1]=l[2]===0&&l[1]==='#ffffff'?'#e9e9ec':l[1];l[5]=(l[5]||0)+.95;return l})]),
 truck:()=>model([[B(2.2,2.3,4.6),'#ffffff',1,0,1.65,.5],[B(2.1,1.5,1.5),'#ffffff',1,0,1.2,-2.5],[B(1.9,.6,.05),'#0e131c',0,0,1.6,-3.26],[B(.05,1,2.4),'#ffe2a0',2,1.11,2.05,.6],[B(.9,.06,2.6),'#f0f0f0',0,1.5,2.7,.6,0,0,-.25],[B(.4,.06,2.4),'#d8dde2',0,1.28,1.5,.6],[B(.06,.35,2.2),'#ff5a4a',2,1.12,3.02,.6],wheel(-1,-2.1,.42),wheel(1,-2.1,.42),wheel(-1,1.8,.42),wheel(1,1.8,.42),[Cy(.17,.21,.62,7),'#e9e9ec',0,.8,2,.4],[Sp(.125,7,6),'#a86f4c',0,.8,2.45,.4]]),
 light:()=>model([[Cy(.07,.09,5.6,6),'#2a2d30',0,0,2.8],[B(.07,.07,3),'#2a2d30',0,0,5.5,-1.5],[B(.34,.95,.3),'#16181a',0,0,5.3,-2.8]]),
 sedan:()=>car(4.5,1.85,.62,.56),suv:()=>car(4.8,1.95,.8,.7,{cz:.35}),
 cab:()=>car(4.6,1.85,.62,.58,{extra:[[B(.7,.2,.25),'#fff6c8',2,0,1.66,.15]]}),
 bus:()=>model([[B(2.55,2.5,12),'#e8edf2',0,0,1.7],[B(2.58,.5,12.02),'#2563b0',0,0,.85],[B(2.6,.9,10.6),'#ffe9b8',2,0,2.05,.2],...Array.from({length:8},(_,i)=>[B(2.63,.95,.14),'#1b2430',0,0,2.05,-4.9+i*1.45]),[B(2.2,1.2,.05),'#141b26',0,0,1.9,-6.02],[B(1.6,.28,.06),'#ffa21a',2,0,2.75,-6.03],[B(.35,.18,.05),'#fff3d0',2,-.95,.8,-6.03],[B(.35,.18,.05),'#fff3d0',2,.95,.8,-6.03],[B(.3,.3,.05),'#ff2418',8,-1,1,6.03],[B(.3,.3,.05),'#ff2418',8,1,1,6.03],wheel(-1.2,-3.6,.48),wheel(1.2,-3.6,.48),wheel(-1.2,3.4,.48),wheel(1.2,3.4,.48)]),
 tour:()=>{const L=[[B(7,1.5,24),'#e8ecf0',0,0,.6],[new T.ConeGeometry(3.5,6,4,1).rotateY(Math.PI/4).rotateX(-Math.PI/2).scale(1.41,.21,1),'#e8ecf0',0,0,.6,-15],[B(7.05,.3,24.1),'#1d4f9c',0,0,.35],[B(5.8,2.2,17),'#ffe3a8',2,0,2.4,1.5],...Array.from({length:12},(_,i)=>[B(5.95,2.25,.3),'#dfe5ea',0,0,2.4,-6.6+i*1.5]),[B(6.4,.2,18.5),'#f4f6f8',0,0,3.6,1.5],[B(.06,.9,18),'#c8ced4',0,-3.1,4.1,1.5],[B(.06,.9,18),'#c8ced4',0,3.1,4.1,1.5]],r=rng(9),S=['#c8443c','#e8c84a','#4a86c8','#e8e8e8','#5aa86a','#a85ab0'];for(let i=0;i<34;i++){const x=(i%4-1.5)*1.3,z=-5.5+Math.floor(i/4)*1.7;if(r()<.12)continue;L.push([Cy(.18,.22,.65,6),S[Math.floor(r()*6)],0,x,4.3,z],[Sp(.13,6,5),'#c08a68',0,x,4.78,z])}return model(L)},
 taxi:()=>model([[B(3.8,1.2,12),'#f2c21c',0,0,.5],[new T.ConeGeometry(1.9,3.4,4,1).rotateY(Math.PI/4).rotateX(-Math.PI/2).scale(1.41,.31,1),'#f2c21c',0,0,.5,-7.7],[B(3.3,1.5,7.5),'#fff0c4',2,0,1.85,.8],...Array.from({length:6},(_,i)=>[B(3.4,1.55,.2),'#1c1c1c',0,0,1.85,-2.9+i*1.48]),[B(3.7,.15,8.4),'#f2c21c',0,0,2.7,.8],[B(3.85,.2,12.05),'#1c1c1c',0,0,.2]]),
 sail:()=>model([[B(2.4,.9,7.5),'#f2f4f6',0,0,.35],[new T.ConeGeometry(1.2,3,4,1).rotateY(Math.PI/4).rotateX(-Math.PI/2).scale(1.41,.37,1),'#f2f4f6',0,0,.35,-5.2],[B(1.5,.6,2.6),'#ffd99a',2,0,1,.4],[B(1.6,.12,2.8),'#fff',0,0,1.35,.4],[Cy(.06,.08,11,5),'#cfd4d8',0,0,6,-1],[new T.BufferGeometry().setFromPoints([[0,1.7,-.9],[0,11,-.9],[0,1.7,3.6]].map(a=>new T.Vector3(...a))),'#ffffff',1,0,0,0],[Sp(.12,6,4),'#ffffff',2,0,11.6,-1]].map(l=>{if(!l[0].attributes.normal)l[0].computeVertexNormals();return l}))};
export function buildStreet(scene,data,city,lite){
 const R=lite?210:300,WR=lite?105:150,rand=rng(4242),root=new T.Group();scene.add(root);
 const m4=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),v=new T.Vector3(),one=new T.Vector3(1,1,1),col=new T.Color();
 const inst=(k,n,mat=propMat)=>{const g=MODELS[k](),i=new T.InstancedMesh(g,mat,n);i.setColorAt(0,col.set('#fff'));i.count=0;i.frustumCulled=false;root.add(i);return i};
 const put=(im,x,y,z,ry,c,s=1)=>{if(im.count>=im.instanceMatrix.count)return;m4.compose(v.set(x,y,z),q.setFromAxisAngle(Y,ry),one.setScalar(s));im.setMatrixAt(im.count,m4);im.setColorAt(im.count++,col.set(c))};
 const flush=im=>{im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true};
 // ---- lay out the streets
 const CS=100,cells=new Map(),cell=(x,z)=>{const k=Math.floor(x/CS)*4096+Math.floor(z/CS);return cells.get(k)||cells.set(k,{props:[],walks:[],roads:[]}).get(k)};
 const AW=['#d8433b','#2f7d4f','#2b5fa8','#e8e0cc','#c98a2b','#7a2f52'],LEAF=['#2f4a2c','#3a5530','#54582c','#6b4a26'],CARC=['#d9dde2','#1c1f26','#7d858f','#8c1f22','#1f3b6b','#efe9dd','#30483a','#4b4f57'],SHIRT=['#c8443c','#e4e4e8','#2f4c86','#262a33','#d6a53a','#4f8a5e','#8a4f86','#b9774a','#6d7886','#e08aa0'];
 const pick=a=>a[Math.floor(rand()*a.length)],streets=[];
 // fine grid of roadway points, so nothing is ever placed in another street's lanes
 const RG=new Map();data.roads.forEach((r,ci)=>{for(let i=3;i+3<r.length;i+=2){const x0=r[i]/10,z0=r[i+1]/10,dx=r[i+2]/10-x0,dz=r[i+3]/10-z0,l=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(l/4));for(let k=0;k<=n;k++){const x=x0+dx*k/n,z=z0+dz*k/n,q=Math.floor(x/20)*4096+Math.floor(z/20);(RG.get(q)||RG.set(q,[]).get(q)).push([x,z,r[1]/2,ci])}}});
 const inRoad=(x,z,own,m=.8)=>{const a=Math.floor(x/20),b=Math.floor(z/20);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of RG.get((a+i)*4096+b+j)||[])if(p[3]!==own&&Math.hypot(p[0]-x,p[1]-z)<p[2]+m)return true;return false};
 data.roads.forEach((r,ci)=>{if(r[0]<1||r[1]<=7)return;const P=[],S=[0];for(let i=3;i<r.length;i+=2)P.push([r[i]/10,r[i+1]/10]);for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const st={P,S,L:S[S.length-1],ci,w:r[1],ow:r[2],cl:r[0],x:data.cross[ci].map(a=>a/10)};if(st.L<25)return;streets.push(st);
  for(let s=0;s<st.L;s+=40){const[a,b]=at(st,s);if(Math.abs(a)<3300&&Math.abs(b)<4300)cell(a,b).roads.push([st,s])}
  const cuts=[-2,...st.x,st.L+2];
  for(let i=1;i<cuts.length;i++){const s0=cuts[i-1]+10.5,s1=cuts[i]-10.5;if(s1-s0<9)continue;
   for(const side of[-1,1])for(let a=s0;a<s1-5;){let j=0;while(S[j+1]<=a+.01&&j<S.length-2)j++;const e=Math.min(s1,S[j+1],a+120);if(e-a>6)strip(st,a,e,side);a=Math.max(e,a+.5)}
   const n=at(st,cuts[i]-9);if(i<cuts.length-1&&st.cl===1){const o=st.w/2+1,h=Math.atan2(-n[2],-n[3]);cell(n[0],n[1]).props.push(['light',n[0]-n[3]*o,n[1]+n[2]*o,h+Math.PI/2,'#fff',Math.abs(n[2])>Math.abs(n[3])?1:0])}}
 });
 function at(st,s){const{P,S}=st;let lo=0,hi=S.length-2;s=Math.max(0,Math.min(st.L,s));while(lo<hi){const m=(lo+hi+1)>>1;S[m]<=s?lo=m:hi=m-1}const a=P[lo],b=P[lo+1],l=S[lo+1]-S[lo]||1,f=(s-S[lo])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;return[a[0]+dx*(s-S[lo]),a[1]+dz*(s-S[lo]),dx,dz]}
 function strip(st,a,e,side){const A=at(st,a+.1),E=at(st,e-.1),dx=A[2],dz=A[3],nx=-dz*side,nz=dx*side,L=e-a,off=st.w/2+2.6;if(Math.abs(A[0])>2700||A[1]<-3300||A[1]>2800)return;
  const pt=(s,o)=>[A[0]+dx*s+nx*o,A[1]+dz*s+nz*o],mid=pt(L/2,off),clear=(s,o)=>{const p=pt(s,o);return!city.solidAt(p[0],1.6,p[1],.3)&&!inRoad(p[0],p[1],st.ci)};
  if(!clear(L/2,off)||!clear(L*.15,off)||!clear(L*.85,off))return;const wet=city.inWater(...mid),core=Math.hypot((mid[0]-150)/1000,(mid[1]+500)/1700)<1,c=cell(...mid),face=Math.atan2(nx,nz);
  c.walks.push({a:pt(.5,0),b:pt(L-.5,0),nx,nz,off,L,n:Math.max(1,Math.round(L/(core?4.6:14)))});if(wet)return;
  const prop=(k,s,o,ry,cc,ex)=>{const p=pt(s,o);if(city.inWater(p[0],p[1])||ex!=='p'&&inRoad(p[0],p[1],st.ci,.2))return;cell(p[0],p[1]).props.push([k,p[0],p[1],ry,cc,ex])};
  for(let s=4;s<L-3;s+=28)prop('lamp',s,st.w/2+.7,face,'#fff');for(let s=13;s<L-5;s+=14)if(rand()<.6&&Math.abs(s%28-4)>3)prop('tree',s,st.w/2+1.1,rand()*6,pick(LEAF),.8+rand()*.4);
  const u=rand();if(core&&L>26&&u<.34){const n=3+Math.floor(rand()*4),cc=pick(AW),s0=5+rand()*(L-n*3.4-8);if(s0>0)for(let i=0;i<n;i++)if(clear(s0+i*3.4,st.w/2+5))prop(rand()<.75?'cafe':'cafe2',s0+i*3.4,st.w/2+4.35,face+rand()*.3,cc)}
  else if(L>16&&u<(core?.56:.38)){const s=5+rand()*(L-10);prop('cart',s,st.w/2+1.5,face+Math.PI,pick(['#e4483c','#2f6fc0','#3a9a5a']));for(let i=0;i<3;i++)if(rand()<.75){const p=pt(s-.3+i*.75,st.w/2+2.9+rand()*.2);c.walks.push({stand:1,a:p,b:[p[0]-nx,p[1]-nz]})}}
  if(st.cl===2||!st.ow){for(let s=3;s<L-3;s+=6.4)if(st.cl===2&&rand()<.55)prop(rand()<.6?'sedan':'suv',s,st.w/2-1.05,Math.atan2(-dx,-dz)+(side<0&&!st.ow?Math.PI:0),pick(CARC),'p')}
  if(core&&rand()<.06&&L>24){const s=L*.5;prop('truck',s,st.w/2-1.2,Math.atan2(nx,nz)-Math.PI/2,pick(['#e9b23a','#3a9a8a','#d0523a','#6a55b0']));for(let i=0;i<4;i++){const p=pt(s-1.5+i*.8,st.w/2+1.6+rand()*.4);c.walks.push({stand:1,a:p,b:[p[0]-nx,p[1]-nz]})}}}
 // visitors at the Bean and the fountain
 for(const [x,z,r0,n] of[[373,-73,13,46],[734,690,46,60]])for(let i=0;i<n;i++){const a=rand()*6.28,r=r0+rand()*14,p=[x+Math.cos(a)*r,z+Math.sin(a)*r],b=[x+Math.cos(a+.3)*r,z+Math.sin(a+.3)*r],L=Math.hypot(b[0]-p[0],b[1]-p[1]);cell(...p).walks.push(rand()<.55?{stand:1,a:p,b:[x,z]}:{a:p,b,nx:0,nz:0,off:0,L,n:1})}
 // ---- instanced sets
 const PK={lamp:260,tree:260,cafe:90,cafe2:40,cart:40,truck:14,light:90,sedan:260,suv:190},P={};for(const k in PK)P[k]=inst(k,PK[k]);
 const M={sedan:inst('sedan',70),suv:inst('suv',45),cab:inst('cab',30),bus:inst('bus',10)};
 // light on the ground: headlight beams, tail lights and lamp pools; and soft halos around the lamps
 const glow=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new SM({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec2 q;varying float k;varying vec3 w;void main(){q=uv*2.-1.;k=instanceColor.r;w=(instanceMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:'varying vec2 q;varying float k;varying vec3 w;'+GLSL+`void main(){vec3 o;float g=.7+.5*vn(w.xz*2.5);if(k>.5){float d=dot(q,q);o=vec3(1.,.70,.38)*.22*(.6+ng)*max(0.,1.-d)*max(0.,1.-d);}else{float z=q.y*13.;float f=z-2.3,x=q.x*3.2;float s=.55+max(f,0.)*.16;float b=smoothstep(0.,1.5,f)*exp(-f*.24)*(exp(-pow((x-.65)/s,2.))+exp(-pow((x+.65)/s,2.)));float r=-z-2.2;o=vec3(1.,.92,.74)*b*.62*smoothstep(1.,.8,q.y)+vec3(1.,.08,.04)*smoothstep(0.,.6,r)*exp(-r*.55)*exp(-x*x*.6)*.55;}
  gl_FragColor=vec4(o*g*smoothstep(260.,160.,distance(cameraPosition,w)),1.);}`}),420);glow.setColorAt(0,col);glow.count=0;glow.frustumCulled=false;glow.renderOrder=6.8;root.add(glow);let nl=0;const G1=new T.Color(1,1,1),G0=new T.Color(0,0,0);
 const hg=new T.BufferGeometry(),hp=new Float32Array(560*3);hg.setAttribute('position',new T.BufferAttribute(hp,3));hg.setDrawRange(0,0);const halo=new T.Points(hg,new SM({uniforms:{px:U.px},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`uniform float px;varying float a;void main(){vec4 e=viewMatrix*vec4(position,1.);float d=-e.z;a=smoothstep(280.,120.,d)*smoothstep(2.,9.,d);e.z+=.8;gl_Position=projectionMatrix*e;gl_PointSize=clamp(px*4.6/d,2.,260.);}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=max(0.,1.-d);gl_FragColor=vec4(vec3(1.,.72,.40)*(k*k*k*.55+exp(-d*d*60.)*.8)*a,1.);}`}));halo.frustumCulled=false;halo.renderOrder=7;root.add(halo);
 // signal lamps: glowing points coloured by the shared clock
 const sl=new T.InstancedMesh(new T.SphereGeometry(.17,8,6),new T.MeshBasicMaterial(),180);sl.setColorAt(0,col);sl.count=0;sl.frustumCulled=false;root.add(sl);const slAx=[];
 // people
 const NW=lite?320:620,pg=new T.InstancedBufferGeometry(),base=model(person());for(const k in base.attributes)pg.setAttribute(k,base.attributes[k]);pg.setIndex(base.index);
 const ia={A:new Float32Array(NW*4),Q:new Float32Array(NW*4),S:new Float32Array(NW*3)};pg.setAttribute('A',new T.InstancedBufferAttribute(ia.A,4));pg.setAttribute('Q',new T.InstancedBufferAttribute(ia.Q,4));pg.setAttribute('S',new T.InstancedBufferAttribute(ia.S,3));pg.instanceCount=0;
 const walkT={value:0},crowd=new T.Mesh(pg,new SM({uniforms:{wt:walkT},vertexShader:`uniform float wt;attribute vec4 col,A,Q;attribute vec3 S;varying vec3 w,n;varying vec4 c;varying vec3 tc;
  void main(){c=col;tc=S;vec2 d=A.zw-A.xy;float L=max(.01,length(d));d/=L;float s=0.,sp=Q.y;if(sp>0.){s=mod(wt*sp+Q.x*2.*L,2.*L);if(s>L){s=2.*L-s;d=-d;}}vec2 o=A.xy+(sp>0.?(s>=0.?(A.zw-A.xy)/L*s:vec2(0.)):vec2(0.));o+=vec2(-d.y,d.x)*.45*step(.001,sp);
  vec3 p=position,N=normal;float k=col.a,sw=sp>0.?sin(wt*sp*4.4+Q.x*40.)*.62:sin(wt*1.3+Q.x*40.)*.03;float a=0.,h=0.;if(k==3.||k==4.){a=k==3.?sw:-sw;h=.86;c.rgb=mix(vec3(.08,.09,.14),vec3(.30,.26,.20),fract(Q.x*7.));}if(k==5.||k==6.){a=(k==5.?-sw:sw)*.8;h=1.42;}
  if(k==9.){c.rgb=mix(vec3(.90,.68,.52),vec3(.30,.18,.12),fract(Q.x*13.7));}
  if(a!=0.){float C=cos(a),Z=sin(a);p.yz=vec2((p.y-h)*C-p.z*Z+h,(p.y-h)*Z+p.z*C);}
  p*=Q.z;p.y+=sp>0.?abs(cos(wt*sp*4.4+Q.x*40.))*.035:0.;mat2 r=mat2(d.y,-d.x,d.x,d.y);p.xz=r*p.xz;N.xz=r*N.xz;w=vec3(o.x,0.,o.y)+p;n=N;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:FS,side:T.DoubleSide}));crowd.frustumCulled=false;root.add(crowd);
 const hash=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
 let lastX=1e9,lastZ=1e9;const api={q:1};const near=(x,z,r,f)=>{for(let i=Math.floor((x-r)/CS);i<=Math.floor((x+r)/CS);i++)for(let j=Math.floor((z-r)/CS);j<=Math.floor((z+r)/CS);j++){const c=cells.get(i*4096+j);if(c)f(c)}};
 function refill(x,z){lastX=x;lastZ=z;for(const k in P)P[k].count=0;sl.count=0;slAx.length=0;const items=[],wk=[];near(x,z,R,c=>{for(const p of c.props){const d=(p[1]-x)**2+(p[2]-z)**2;if(d<R*R)items.push([d,p])}});near(x,z,WR,c=>{for(const p of c.walks){const mx=(p.a[0]+p.b[0])/2-x,mz=(p.a[1]+p.b[1])/2-z,d=mx*mx+mz*mz;if(d<(WR+30)**2)wk.push([d,p])}});
  items.sort((a,b)=>a[0]-b[0]);wk.sort((a,b)=>a[0]-b[0]);
  let nh=0;nl=0;for(const[,p]of items){if(p[0]==='lamp'){const s=Math.sin(p[3]),c=Math.cos(p[3]);if(nl<200){m4.compose(v.set(p[1],.12,p[2]),q.identity(),one.set(15,1,15));glow.setMatrixAt(nl,m4);glow.setColorAt(nl++,G1)}for(const o of[-.62,.62])if(nh<560)hp.set([p[1]+s*o,5.2,p[2]+c*o],nh++*3)}put(P[p[0]],p[1],0,p[2],p[3],p[4],p[0]==='tree'?p[5]:1);if(p[0]==='light'&&sl.count<180){const s=Math.sin(p[3]),c=Math.cos(p[3]);m4.makeTranslation(p[1]-s*2.8,5.3,p[2]-c*2.8);sl.setMatrixAt(sl.count++,m4);slAx.push(p[5])}}
  hg.setDrawRange(0,nh);hg.attributes.position.needsUpdate=true;for(const k in P)flush(P[k]);sl.instanceMatrix.needsUpdate=true;let n=0;
  for(const[,p]of wk){const add=(a,b,sp,i)=>{if(n>=NW*api.q)return;const h=hash(p.a[0]+i,p.a[1]),h2=hash(p.a[1]+i*3,p.a[0]);ia.A.set([a[0],a[1],b[0],b[1]],n*4);ia.Q.set([h,sp,.9+h2*.18,0],n*4);col.set(SHIRT[Math.floor(h2*9.99)]);ia.S.set([col.r,col.g,col.b],n*3);n++};
   if(p.stand)add(p.a,p.b,0,1);else for(let i=0;i<p.n;i++){const o=p.off+(hash(i,p.a[0])-.5)*1.7;add([p.a[0]+p.nx*o,p.a[1]+p.nz*o],[p.b[0]+p.nx*o,p.b[1]+p.nz*o],1.05+hash(p.a[1],i)*.6,i)}}
  pg.instanceCount=n;for(const k of['A','Q','S'])pg.attributes[k].needsUpdate=true}
 // ---- traffic
 const NC=lite?80:150,cars=[],lanes=new Map(),green=ax=>{const p=U.t.value%26;return ax?p<10:p>=13&&p<23};
 function spawnCar(c,x,z,far){for(let t=0;t<14;t++){const a=rand()*6.28,r=far?R*(.45+rand()*.5):R*rand(),k=cells.get(Math.floor((x+Math.cos(a)*r)/CS)*4096+Math.floor((z+Math.sin(a)*r)/CS));if(!k||!k.roads.length)continue;const[st,s]=pick(k.roads);if(st.cl===2&&rand()<.7||st.L<70)continue;
   c.st=st;c.s=Math.min(st.L-1,s+rand()*38);c.d=st.ow||rand()<.5?1:-1;const park=st.cl===2?2.3:0,hw=st.w/2-park,nl=st.ow?Math.max(1,Math.floor(hw*2/3.4)):Math.max(1,Math.floor(hw/3.3));c.l=Math.floor(rand()*nl);c.o=st.ow?-hw+(c.l+.5)*hw*2/nl:c.d*(c.l+.5)*hw/nl;
   const u=rand();c.k=u<.45?'sedan':u<.72?'suv':u<.93?'cab':'bus';if(c.k==='bus'&&st.cl!==1)c.k='sedan';c.c=c.k==='cab'?'#f0b81e':pick(CARC);c.len=c.k==='bus'?12:4.7;c.v=c.max=8+rand()*4;c.on=true;return}c.on=false}
 for(let i=0;i<NC;i++)cars.push({on:false});
 function traffic(dt,x,z,first){lanes.clear();let ci=0;for(const c of cars){if(ci++>=NC*api.q){c.on=false;continue}if(!c.on){spawnCar(c,x,z,!first);if(!c.on)continue}const k=streets.indexOf?c.st:0;let g=lanes.get(k);if(!g)lanes.set(k,g=[]);g.push(c)}for(const k in M)M[k].count=0;glow.count=nl;
  for(const c of cars){if(!c.on)continue;const st=c.st,p=at(st,c.s);if((p[0]-x)**2+(p[1]-z)**2>(R*1.08)**2||c.s<=1&&c.d<0||c.s>=st.L-1&&c.d>0){c.on=false;continue}
   const ax=Math.abs(p[2])>Math.abs(p[3]);let gap=1e9;for(const o of lanes.get(st))if(o!==c&&o.d===c.d&&o.l===c.l){const g=(o.s-c.s)*c.d;if(g>0||g===0&&o.max<c.max)gap=Math.min(gap,g-(o.len+c.len)/2-1.6)}
   if(st.cl===1&&!green(ax))for(const s of st.x){const g=(s-c.s)*c.d-13.4-c.len/2;if(g>-1.5&&g<gap)gap=g}
   const want=Math.min(c.max,Math.sqrt(Math.max(0,gap)*5));c.v+=Math.max(-9*dt,Math.min(3*dt,want-c.v));if(gap<.1)c.v=0;c.s+=c.v*c.d*dt;
   if(glow.count<420){m4.compose(v.set(p[0]-p[3]*c.o,.10,p[1]+p[2]*c.o),q.setFromAxisAngle(Y,Math.atan2(-p[2]*c.d,-p[3]*c.d)),one.set(6.4,1,26));glow.setMatrixAt(glow.count,m4);glow.setColorAt(glow.count++,G0)}
   put(M[c.k],p[0]-p[3]*c.o,0,p[1]+p[2]*c.o,Math.atan2(-p[2]*c.d,-p[3]*c.d),c.c)}
  for(const k in M)flush(M[k]);flush(glow);const gE=green(1),gN=green(0),ph=U.t.value%13>=10;for(let i=0;i<sl.count;i++)sl.setColorAt(i,col.set((slAx[i]?gE:gN)?'#35ff7a':ph&&(slAx[i]?U.t.value%26<13:U.t.value%26>=13)?'#ffc02a':'#ff3020'));if(sl.instanceColor)sl.instanceColor.needsUpdate=true}
 // ---- boats
 const water=new T.Group();scene.add(water);const rv=data.river,RP=[],RS=[0];for(let i=0;i<rv.length;i+=2)RP.push([rv[i]/10,rv[i+1]/10]);for(let i=1;i<RP.length;i++)RS.push(RS[i-1]+Math.hypot(RP[i][0]-RP[i-1][0],RP[i][1]-RP[i-1][1]));const river={P:RP,S:RS,L:RS[RS.length-1]};
 const bi=(k,n)=>{const i=new T.InstancedMesh(MODELS[k](),propMat,n);i.setColorAt(0,col.set('#fff'));i.count=0;i.frustumCulled=false;water.add(i);return i},BT={tour:bi('tour',7),taxi:bi('taxi',8),sail:bi('sail',70)};
 const boats=[];for(let i=0;i<7;i++)boats.push({k:'tour',s:river.L*(i+.3)/7,d:i%2?1:-1,v:3.2,h:null});for(let i=0;i<8;i++)boats.push({k:'taxi',s:river.L*(i+.7)/8,d:i%2?-1:1,v:6,h:null});
 const moor=[];for(let i=0;i<400&&moor.length<46;i++){const x=1120+rand()*520,z=60+rand()*760;if(city.inWater(x,z)&&[[25,0],[-25,0],[0,25],[0,-25]].every(d=>city.inWater(x+d[0],z+d[1]))&&!moor.some(m=>Math.hypot(m[0]-x,m[1]-z)<24))moor.push([x,z,.4+rand()*.5])}
 const cruise=Array.from({length:14},(_,i)=>({x:2050+rand()*700,z:-300+rand()*1700,r:90+rand()*220,p:rand()*6.28,v:3+rand()*2}));
 // foam wakes behind river boats
 const wake=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,.5),new SM({uniforms:{t:U.t},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec2 q;varying vec3 w;void main(){q=vec2(position.x*2.,position.z);w=(instanceMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:'uniform float t;varying vec2 q;varying vec3 w;'+GLSL+`void main(){float e=abs(abs(q.x)-q.y*.8-.12);float a=(smoothstep(.16,.0,e)+.5*smoothstep(.35,0.,abs(q.x))*(1.-q.y))*(1.-q.y)*(.4+.6*vn(w.xz*1.4+t));gl_FragColor=vec4(vec3(.30,.36,.42)*a,1.);}`}),15);wake.frustumCulled=false;wake.renderOrder=3;water.add(wake);
 function sail(dt){const t=U.t.value;for(const k in BT)BT[k].count=0;let n=0;for(const b of boats){b.s+=b.v*b.d*dt;if(b.s>river.L-5)b.d=-1;if(b.s<5)b.d=1;const p=at(river,b.s),a=at(river,b.s+14*b.d),o=b.k==='tour'?9:15,hx=(a[0]-p[0])||p[2]*b.d,hz=(a[1]-p[1])||p[3]*b.d;let h=Math.atan2(-hx,-hz);if(b.h===null)b.h=h;let d=(h-b.h+9.4248)%6.2832-3.1416;b.h+=d*Math.min(1,dt*.7);const fx=-Math.sin(b.h),fz=-Math.cos(b.h),x=p[0]-fz*o,z=p[1]+fx*o;b.x=x;b.z=z;
   put(BT[b.k],x,-5+Math.sin(t*.9+b.s)*.08,z,b.h,'#fff');const L=b.k==='tour'?46:34;m4.compose(v.set(x-fx*4,-4.9,z-fz*4),q.setFromAxisAngle(Y,b.h),one.set(b.k==='tour'?16:11,1,L));wake.setMatrixAt(n++,m4)}
  wake.count=n;wake.instanceMatrix.needsUpdate=true;moor.forEach((m,i)=>put(BT.sail,m[0],-5+Math.sin(t+i)*.1,m[1],m[2]+Math.sin(t*.2+i)*.08,'#8d97a5'));
  for(const c of cruise){c.p+=c.v/c.r*dt;put(BT.sail,c.x+Math.cos(c.p)*c.r,-5+Math.sin(t+c.r)*.15,c.z+Math.sin(c.p)*c.r,-c.p+Math.PI,'#ffffff',1.5)}for(const k in BT)flush(BT[k])}
 let first=true;
 const nodes=new Map();for(const st of streets)for(const s of st.x){const p=at(st,s),k=Math.round(p[0]/9)*4096+Math.round(p[1]/9);(nodes.get(k)||nodes.set(k,[]).get(k)).push([st,s])}
 const turns=(x,z)=>{const o=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)o.push(...(nodes.get((Math.round(x/9)+i)*4096+Math.round(z/9)+j)||[]));return o};
 const taken=[];Object.assign(api,{
  pickable(o,r,f){near(o.x,o.z,Math.min(r,R),c=>{for(const p of c.props)if(p[0]==='sedan'||p[0]==='suv'||p[0]==='truck')f(p[1],p[2],{kind:p[0],yaw:p[3],color:p[4]||'#fff',take(){c.props.splice(c.props.indexOf(p),1);taken.push([c,p]);refill(lastX,lastZ)}})});
   for(const c of cars)if(c.on){const p=at(c.st,c.s);f(p[0]-p[3]*c.o,p[1]+p[2]*c.o,{kind:c.k,yaw:Math.atan2(-p[2]*c.d,-p[3]*c.d),color:c.c||'#fff',take(){c.on=false}})}},
  carMesh(k,c){const m=new T.InstancedMesh((P[k]||M[k]).geometry,propMat,1);m.setMatrixAt(0,m4.identity());m.setColorAt(0,col.set(c));m.frustumCulled=false;return m},
  putBack(){if(!taken.length)return;for(const[c,p]of taken)c.props.push(p);taken.length=0;if(lastX<1e8)refill(lastX,lastZ)}});
 return Object.assign(api,{at,turns,streets,cells,cars,boats,crowd:pg,root,refill,update(dt,p,war){walkT.value+=dt*(war?2.3:1);sail(dt);const on=p.y<230;root.visible=on;if(!on){first=true;return}if(Math.hypot(p.x-lastX,p.z-lastZ)>22)refill(p.x,p.z);crowd.visible=p.y<130;if(first)for(const c of cars)c.on=false;traffic(dt,p.x,p.z,first);first=false}});
}
