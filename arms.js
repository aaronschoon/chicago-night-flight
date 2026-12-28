// What you hold in VR: an engraved energy pistol in the right hand, a gyroscope flight control in the left. Built in centimetres, pointing down -z.
import * as T from 'three';
import {U,GLSL,SM} from './city.js?v=10';
import {Hull} from './kestrel.js?v=10';
// scrollwork, drawn once: bright = raised gold, grey = the stippled ground behind it
function scrolls(){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,512);let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;
 g.fillStyle='#2c2c2c';for(let i=0;i<9000;i++){g.beginPath();g.arc(R()*1024,46+R()*420,1.7,0,7);g.fill()}g.lineCap='round';g.strokeStyle=g.fillStyle='#fff';
 const leaf=(x,y,a,l)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.25,-l*.42,l*.75,-l*.34,l,0);g.bezierCurveTo(l*.7,-l*.02,l*.35,l*.12,0,0);g.fill();g.restore()};
 const curl=(x,y,r,a,d,n=1.9)=>{let px,py;for(let i=0;i<=90;i++){const t=i/90,q=r*Math.pow(1-t,.8)+3,b=a+d*t*n*6.283,X=x+Math.cos(b)*q,Y=y+Math.sin(b)*q;if(i){g.lineWidth=11*(1-t)+4;g.beginPath();g.moveTo(px,py);g.lineTo(X,Y);g.stroke();if(i%11===5&&t<.62)leaf(X,Y,b+d*.55,r*.42*(1-t*.6))}px=X;py=Y}g.beginPath();g.arc(x,y,9,0,7);g.fill()};
 for(const m of[0,1]){g.save();if(m){g.translate(1024,0);g.scale(-1,1)}curl(150,262,124,-1.5,1);curl(372,300,104,2.6,-1);curl(330,140,54,1.2,1,1.4);curl(478,166,58,2.2,-1,1.4);curl(40,110,40,.6,1,1.2);curl(500,410,40,-2.4,1,1.2);g.lineWidth=9;g.beginPath();g.moveTo(158,138);g.bezierCurveTo(230,60,250,250,290,232);g.stroke();g.beginPath();g.moveTo(282,356);g.bezierCurveTo(240,440,120,430,20,404);g.stroke();leaf(230,410,.4,90);leaf(120,424,2.6,80);leaf(250,96,-.5,80);g.restore()}
 g.lineWidth=7;for(const y of[22,36,476,490]){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke()}for(let i=0;i<32;i++){g.beginPath();g.arc(16+i*32,506,6,0,7);g.arc(16+i*32,6,6,0,7);g.fill()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;return t}
// k: 0 polished gunmetal, 1 gold, 2 chrome, 3 energy, 4 grip, 5 engraved steel with gold inlay, 6 crystal
export const heat={value:0};let tex;
const mat=col=>new SM({uniforms:{t:U.t,ht:heat,col:{value:col},en:{value:tex||=scrolls()}},side:T.DoubleSide,vertexShader:'attribute float k;varying float K;varying vec3 w,n,p,m;void main(){K=k;p=position;m=normal;w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);vec4 c=projectionMatrix*viewMatrix*vec4(w,1.);if(c.w<.4)c.z=c.w*mix(-.995,(projectionMatrix[2][2]*-.4+projectionMatrix[3][2])/.4,clamp((c.w-.02)/.38,0.,1.));gl_Position=c;}',
 fragmentShader:'uniform float t,ht;uniform vec3 col;uniform sampler2D en;varying float K;varying vec3 w,n,p,m;'+GLSL+`
vec3 room(vec3 r,float ro){float s=mix(.03,.22,ro);vec3 c=env(r,ro,w.y)*1.15;float a=smoothstep(.10+s,.10,abs(r.y-.62))*smoothstep(-.7,.3,r.x+.3),b=smoothstep(.06+s,.05,abs(r.x*.8+r.y*.35+.55)),d=smoothstep(.05+s,.03,abs(r.y+.30));return c+vec3(1.25,1.2,1.1)*a*.85+vec3(.45,.75,1.2)*b*.8+col*d*.22+.035;}
vec3 metal(vec3 f,vec3 N,vec3 v,float ro,float S){float nv=max(0.,dot(N,v));vec3 F=f+(1.-f)*pow(1.-nv,5.)*(1.-ro);vec3 h=normalize(v+sunD);float a=max(.03,ro*ro),nh=max(0.,dot(N,h)),d=nh*nh*(a*a-1.)+1.;return F*(room(reflect(-v,N),ro)+irr(N)*.10+sunC*S*max(0.,dot(N,sunD))*min(9.,a*a/(3.14*d*d))*.7);}
void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w),c;if(dot(N,v)<0.)N=-N;float S=.8;vec3 gold=vec3(1.,.66,.24),steel=vec3(.20,.215,.25);
 vec2 q=abs(m.y)>.72?vec2(p.z,p.x):vec2(p.z,p.y);float e=0.;
 if(K>4.5&&K<5.5||K<.5){vec2 u=q/vec2(9.,4.5)+vec2(.12,.5),dx=dFdx(u),dy=dFdy(u);float h=texture2D(en,u).r,hx=texture2D(en,u+dx).r-h,hy=texture2D(en,u+dy).r-h;e=K<.5?0.:h;if(K>4.5){vec3 px=dFdx(w),py=dFdy(w),r1=cross(py,N),r2=cross(N,px);float D=dot(px,r1);N=normalize(abs(D)*N-sign(D)*(hx*r1+hy*r2)*.0006);}}
 if(K<.5)c=metal(steel*1.5,N,v,.16+.05*vn(vec2(q.x*2.,q.y*60.)),S);
 else if(K<1.5)c=metal(gold,N,v,.13,S);
 else if(K<2.5)c=metal(vec3(.90,.92,.95),N,v,.05,S);
 else if(K<3.5){float f=max(0.,dot(N,v));c=col*(1.3+2.4*ht+.35*sin(p.z*2.4+t*9.))*(.5+.8*f)+vec3(1.4)*pow(f,3.)*(.55+ht);}
 else if(K<4.5){vec2 g=abs(fract(mat2(.707,.707,-.707,.707)*vec2(p.y,p.z+p.x)*2.2)-.5);float r=smoothstep(.36,.48,max(g.x,g.y));c=mix(lit(vec3(.018,.016,.02),N,v,w,.42,.06,1.,S)+.004,metal(gold*.8,N,v,.25,S),r*.55);}
 else if(K<5.5){float i=smoothstep(.42,.62,e);c=mix(metal(steel*1.15,N,v,.18+.25*step(.05,e),S)*(1.-.45*smoothstep(.03,.15,e)*(1.-i)),metal(gold,N,v,.15,S),i);}
 else if(K>6.5){float g=vn(p.xy*9.+p.z*5.)*.5+vn(p.yz*21.)*.5,sm=smoothstep(.06,.0,abs(fract(p.y*.42+p.z*.3)-.5));c=lit(mix(vec3(.020,.021,.026),vec3(.034,.034,.040),g)*(1.-.5*sm),N,v,w,.40+.2*g,.07,1.,S)+vec3(.006,.007,.010);}
 else{float f=max(0.,dot(N,v));vec3 r=refract(-v,N,.66);float z=vn(r.xy*7.+p.z)*.6+vn(r.yz*15.)*.4;c=col*(.35+1.5*z*z+1.6*ht)*(.5+.7*f)+room(reflect(-v,N),.03)*(.10+.9*pow(1.-f,4.));}
 gl_FragColor=vec4(fin(c),1.);}`});
const put=(h,s,M)=>{const a=new T.Vector3();for(let i=0;i<s.p.length;i+=3){a.fromArray(s.p,i).applyMatrix4(M);h.p.push(a.x,a.y,a.z)}h.k.push(...s.k)},at=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);
const hoop=(h,z,r,w,k,y=0,n=40)=>h.loft([[z-w,r*.93,r*.93,r*.93,y],[z-w*.7,r,r,r,y],[z+w*.7,r,r,r,y],[z+w,r*.93,r*.93,r*.93,y]].reverse(),{k,n,e:1});
const curl=(s,x,y,z,r,a,d,n=1.5)=>Array.from({length:15},(_,i)=>{const t=i/14,q=r*(1-t*.86),b=a+d*t*n*6.283;return[s*(x+.10*Math.sin(t*3.1)),y+Math.sin(b)*q,z+Math.cos(b)*q]});
const mesh=(h,m)=>new T.Mesh(h.geo(.72),m);
// a pilot's glove closed round a grip; M places the grip, d is -1 for the left hand and 1 for the right
const HILT=[0,-2.6,3.6,-1.92],WRIST=d=>new T.Vector3(d*3.1,-4.6,-5.2);
function glove(h,M,d,trig){const g=new Hull(),P=(a,r,z,k=1)=>[d*Math.sin(a)*r,Math.cos(a)*r*k,z];
 for(let i=0;i<4;i++){const z=-1.0-i*1.95,r=.88-.05*Math.abs(i-1),pt=i===0&&trig;const pts=pt?[P(2.25,2.7,z),P(1.55,3.0,z+.5),[d*1.9,4.0,z+1.3],[d*.9,6.2,z+1.9],[d*.1,6.9,z+1.7]]:[2.25,1.65,1.05,.45,-.15,-.75,-1.35].map((a,j)=>P(a,2.75-.05*j,z-.10*j,1.12));g.tube(pts,r,7,12);
  const end=pts[pts.length-1],c=new Hull();c.loft([[r,.05,.05,.05],[r*.7,r*.7,r*.7,r*.7],[0,r,r,r],[-r*.7,r*.7,r*.7,r*.7],[-r,.05,.05,.05]],{k:7,n:12,e:1});put(g,c,at(...end));
  // armoured knuckles
  for(const[a,q]of pt?[[1.75,3.35]]:[[1.75,3.2],[.72,3.2]]){const b=new Hull(),e=P(a,q,z,1.1);b.loft([[.72,.30,.12,.05],[.5,.62,.34,.1],[-.5,.62,.34,.1],[-.72,.30,.12,.05]],{k:a>1?1:2,n:14,e:.8});put(g,b,at(e[0],e[1],e[2],0,0,-d*a))}}
 // palm, heel and thumb
 const p=new Hull();p.loft([[.4,.5,.9,.9],[-.4,1.15,2.0,2.0],[-3,1.35,2.35,2.4],[-6,1.25,2.2,2.3],[-7.6,.9,1.6,1.7],[-8.2,.3,.6,.6]],{k:7,n:24,e:.9,cap:true});put(g,p,at(d*2.35,-1.5,0,0,0,d*.55));
 g.tube([P(2.6,2.9,-3.4),P(2.9,3.0,-1.6),P(-2.9,2.75,-.5),P(-2.35,2.7,.1),P(-1.8,2.6,.5)],.98,7,12);const e=P(-1.8,2.6,.5),c=new Hull();c.loft([[.95,.05,.05,.05],[.65,.68,.68,.68],[0,.96,.96,.96],[-.65,.68,.68,.68],[-.95,.05,.05,.05]],{k:7,n:12,e:1});put(g,c,at(...e));
 g.tube([[d*2.6,-2.2,-4],[d*3.0,-4.0,-4.7],[d*3.1,-5.2,-5.3]],1.75,7,16);
 put(h,g,M)}
// sleeve and gauntlet cuff, running back along +z from the wrist
function sleeve(){const h=new Hull();h.loft([[-1.6,1.7,1.7,1.7],[-.4,2.5,2.4,2.4],[2.5,2.9,2.7,2.7],[6.5,3.3,3.1,3.1],[7.2,3.0,2.9,2.9],[12,3.4,3.3,3.3],[28,4.4,4.2,4.2]].reverse(),{k:7,n:28,e:1});const cuff=new Hull();cuff.loft([[6.4,3.42,3.25,3.2],[3.4,3.12,2.95,2.9],[.4,2.62,2.5,2.45]],{k:5,n:32,e:1});h.p.push(...cuff.p);h.k.push(...cuff.k);for(const[z,r]of[[.3,2.66],[3.3,3.12],[6.5,3.46]])hoop(h,z,r,.24,1,0,32);const c=new Hull();c.loft([[1.1,.02,.02,.02],[.5,.5,.35,.3],[-.5,.5,.35,.3],[-1.1,.02,.02,.02]],{k:6,n:8,e:1});put(h,c,at(0,2.95,4.8));return h}
function pistol(){const h=new Hull(),g=new T.Group(),m=mat(new T.Vector3(.12,.85,1.5));
 // engraved body
 h.loft([[8.2,.25,.3,.3,.5],[7.6,1.0,1.2,.8,.4],[6,1.45,1.9,1.3,.25],[2.5,1.75,2.15,1.75,0],[-3,1.8,2.15,1.8,0],[-7.5,1.65,1.95,1.65,0],[-9.2,1.35,1.55,1.4,0]],{k:5,n:36,e:.62,cap:true});
 // polished spine and rear sight, swept like a blade
 h.loft([[9.6,.05,.1,.1,2.3],[8,.32,.5,.5,2.35],[4,.55,.55,.5,2.35],[-4,.55,.5,.5,2.3],[-10,.42,.45,.45,2.0],[-17,.26,.35,.35,1.85],[-24.6,.12,.16,.3,1.7]],{k:0,n:20,e:.7});
 h.tube([[0,2.98,8],[0,2.95,3],[0,2.86,-5],[0,2.45,-11],[0,2.2,-18],[0,1.9,-24]],.10,1,8);
 // barrel: a glowing core inside twisted gold ribs and chrome rails
 h.loft([[-8.8,.62,.62,.62],[-25,.50,.50,.50]],{k:3,n:20,e:1});
 for(let i=0;i<4;i++){const P=[],a0=i*1.5708;for(let j=0;j<=18;j++){const t=j/18,a=a0+t*4.4,r=1.22-.22*t;P.push([Math.cos(a)*r,Math.sin(a)*r,-9-t*15.2])}h.tube(P,.17,1,8)}
 h.both(s=>h.tube([[s*1.45,-.35,-8.6],[s*1.55,-.35,-12],[s*1.42,-.25,-18],[s*1.12,-.1,-24.4]],.20,2,10));
 for(const[z,r,w,k]of[[-9.4,1.72,.42,1],[-10.2,1.5,.2,2],[-16.4,1.46,.34,1],[-17.1,1.38,.14,2],[-15.7,1.38,.14,2],[-23.6,1.32,.4,1],[-24.5,1.42,.24,2]])hoop(h,z,r,w,k);
 // crown at the muzzle
 for(let i=0;i<6;i++){const a=i*1.0472+.5236,c=Math.cos(a),s=Math.sin(a),q=(r,z,o=0)=>[c*r-s*o,s*r+c*o,z];h.blade([q(1.25,-24.2,-.42),q(1.62,-25.8,-.30),q(1.15,-28.2,0),q(1.62,-25.8,.30),q(1.25,-24.2,.42)],.09,2,1)}
 h.loft([[-24.7,.95,.95,.95],[-25.6,.8,.8,.8],[-25.9,.3,.3,.3]],{k:3,n:20,e:1,cap:true});
 // crystal power cell in gold claws, one each side and a large one behind the sight
 h.both(s=>{const c=new Hull();c.loft([[1.9,.02,.02,.02],[1.1,.62,.62,.62],[-1.1,.62,.62,.62],[-1.9,.02,.02,.02]],{k:6,n:6,e:1});put(h,c,at(s*1.72,.35,-5.6));for(const z of[-4.7,-6.5]){const b=new Hull();hoop(b,0,.74,.13,1,0,18);put(h,b,at(s*1.72,.35,z))}
  // raised scrolls
  h.tube(curl(s,1.78,.25,3.1,1.15,-.4,1),.13,1,7);h.tube(curl(s,1.80,-.1,-.6,1.05,2.7,-1),.13,1,7);h.tube([[s*1.80,.9,2.2],[s*1.95,1.35,.6],[s*1.90,1.0,-1.4],[s*1.85,.9,-3.4]],.11,1,7);
  // swept fins
  h.blade([[s*1.2,1.5,5.2],[s*1.7,1.7,1.5],[s*2.35,2.9,6.4],[s*1.9,2.9,9.4]],.10,0,1);h.blade([[s*1.35,-.2,6.2],[s*1.75,-.3,3.6],[s*2.3,-.5,7.6],[s*1.8,-.4,9.0]],.09,2,1)});
 // grip, raked back, with a gold spine, bands and a jewelled pommel
 const a=new Hull();a.loft([[1.2,1.25,1.7,1.6],[-.6,1.28,1.65,1.7],[-3,1.18,1.55,1.75],[-6,1.25,1.7,1.7],[-8.6,1.42,1.95,1.75]].map(q=>[q[0],q[1],q[2],q[3]]),{k:4,n:32,e:.85});for(const[z,r]of[[-.5,1.03],[-8.8,1.12]])a.loft([[z+.35,1.38*r,1.85*r,1.8*r],[z,1.46*r,1.95*r,1.9*r],[z-.35,1.38*r,1.85*r,1.8*r]],{k:1,n:32,e:.85,cap:true});
 a.loft([[-9,1.35,1.8,1.7],[-9.9,1.5,2.0,1.8],[-10.7,.9,1.2,1.1],[-11,.2,.3,.3]],{k:5,n:32,e:.85,cap:true});a.loft([[-10.6,.6,.6,.6],[-11.3,.45,.45,.45],[-11.7,.02,.02,.02]],{k:6,n:8,e:1});a.tube([[0,-1.78,0],[0,-1.86,-3],[0,-1.84,-6],[0,-1.92,-8.6]],.16,1,8);
 put(h,a,at(0,-1.4,4.2,-1.92));
 // trigger and guard
 h.tube([[0,-1.6,-3.6],[0,-3.0,-4.0],[0,-4.3,-2.6],[0,-4.6,-.4],[0,-4.2,1.8],[0,-3.6,2.7]],.20,1,9);h.tube([[0,-1.5,-.6],[0,-2.4,-.9],[0,-3.2,-.5],[0,-3.7,-1.1]],.19,2,8);
 const PM=at(0,-1.4,4.2,-1.92);glove(h,PM,1,true);const pw=WRIST(1).applyMatrix4(PM);put(h,sleeve(),at(pw.x,pw.y,pw.z,.55,.22,0));
 const b=mesh(h,m);b.scale.setScalar(.01);g.add(b);
 const l=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0,0,-.29),new T.Vector3(0,0,-60)]),new T.LineBasicMaterial({color:0x145a78,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));g.add(l);
 // flash at the muzzle
 const f=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{h:heat,col:m.uniforms.col},vertexShader:'varying vec2 q;uniform float h;void main(){q=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*(.10+.26*h);gl_Position=projectionMatrix*c;}',fragmentShader:'varying vec2 q;uniform float h;uniform vec3 col;void main(){float r=length(q),a=atan(q.y,q.x),s=exp(-r*r*14.)+.55*pow(abs(cos(a*3.)),24.)*exp(-r*4.)+.35*pow(abs(cos(a*2.+.8)),40.)*exp(-r*3.);gl_FragColor=vec4((col*s*1.6+vec3(1.)*exp(-r*r*50.))*h*h*smoothstep(1.,.6,r),1.);}',transparent:true,blending:T.AdditiveBlending,depthWrite:false}));f.position.z=-.285;f.renderOrder=8;f.frustumCulled=false;g.add(f);
 const HUES=[[.12,.85,1.5],[.10,1.5,.70],[1.7,.72,.12]],to=new T.Vector3();
 g.userData.tick=(dt,p=0)=>{b.position.z=.022*heat.value;b.rotation.x=.07*heat.value;f.visible=heat.value>.02;m.uniforms.col.value.lerp(to.fromArray(HUES[Math.min(2,p)]),Math.min(1,dt*5))};return g}
function gyro(){const g=new T.Group(),m=mat(new T.Vector3(1.5,.62,.12)),b=new T.Group();b.scale.setScalar(.01);g.add(b);const h=new Hull();
 // hilt in the hand
 const a=new Hull();a.loft([[1,1.2,1.5,1.5],[-3,1.15,1.45,1.6],[-6,1.25,1.6,1.6],[-8.4,1.35,1.8,1.7]],{k:4,n:32,e:.85});for(const z of[.8,-8.3])a.loft([[z+.35,1.4,1.85,1.8],[z,1.52,1.98,1.92],[z-.35,1.4,1.85,1.8]],{k:1,n:32,e:.85,cap:true});a.loft([[-8.6,1.3,1.7,1.6],[-9.6,1.45,1.9,1.75],[-10.4,.8,1.1,1],[-10.7,.2,.3,.3]],{k:5,n:32,e:.85,cap:true});put(h,a,at(0,-2.6,3.6,-1.92));
 // engraved cradle and the arrow that shows where you will fly
 h.loft([[6.8,.2,.2,.2,-1.6],[6,1.1,.9,.8,-1.7],[2,1.7,1.0,1.1,-2.4],[-2.5,1.5,.8,1.0,-2.7],[-5.6,.5,.4,.4,-1.9]],{k:5,n:32,e:.7});
 h.both(s=>{h.tube([[s*.6,-1.9,5.8],[s*2.6,-.6,4.4],[s*3.5,0,1.4],[s*3.3,0,-2.4],[s*1.9,0,-5.8],[s*.35,0,-8.4]],.26,1,10);h.tube([[s*.3,-2.0,-5.2],[s*1.1,-1.2,-6.4],[s*.8,-.4,-8]],.15,2,8);h.blade([[s*.25,0,-13.6],[s*1.55,0,-8.2],[s*3.3,.1,-6.4],[s*1.2,.1,-7.0],[s*.25,0,-8.4]],.16,2,1);h.tube(curl(s,1.62,-2.2,.6,.85,0,1,1.3),.11,1,7);h.blade([[s*3.4,.1,1.5],[s*3.5,.1,-1.0],[s*4.9,1.2,4.2],[s*4.0,.7,5.2]],.10,0,1)});
 h.loft([[-6.6,.30,.30,.30],[-8.2,.52,.52,.52],[-14.6,.03,.03,.03]],{k:6,n:6,e:1});hoop(h,-7.9,.66,.24,1,0,24);glove(h,at(...HILT),-1,false);b.add(mesh(h,m));
 const ring=(r,t,k)=>{const q=new Hull(),P=[];hoop(q,0,r,t,k,0,48);q.loft([[-t,r*.84,r*.84,r*.84],[t,r*.84,r*.84,r*.84]],{k,n:48,e:1});for(const z of[-t,t])for(let i=0;i<48;i++){const A=i/48*6.2832,B=(i+1)/48*6.2832,p=(a,s)=>[Math.cos(a)*r*s,Math.sin(a)*r*s,z];q.quad(p(A,.84),p(B,.84),p(B,.94),p(A,.94),k)}for(const s of[-1,1]){const d=new Hull();d.loft([[.28,.02,.02,.02],[0,.28,.28,.28],[-.28,.02,.02,.02]],{k:6,n:8,e:1});put(q,d,at(s*r,0,0))}return mesh(q,m)};
 const A=ring(2.75,.26,1),B=ring(2.2,.22,2),C=ring(1.72,.2,1),o=new Hull();o.loft([[1.05,.03,.03,.03],[.75,.72,.72,.72],[0,1.02,1.02,1.02],[-.75,.72,.72,.72],[-1.05,.03,.03,.03]],{k:3,n:24,e:1});const O=mesh(o,m);b.add(A,B,C,O);
 let s=0;g.userData.tick=(dt,th=0)=>{s+=dt*(.5+th*5);A.rotation.set(s*.7,s*.25,0);B.rotation.set(1+s*.35,s*1.1,.4);C.rotation.set(s*1.5,.8,s*.6)};return g}
// the flight stick: the gyroscope head and the pilot's hand lean with your left hand, on a shaft fixed to the cockpit; the throttle beside it follows trigger and boost
function stick(){const g=new T.Group(),m=mat(new T.Vector3(1.5,.62,.12)),cm=o=>{const q=mesh(o,m);q.scale.setScalar(.01);return q},head=gyro(),rod=new T.Group(),sl=cm(sleeve());
 const r=new Hull();r.loft([[0,1.15,1.15,1.15],[-20,.85,.85,.85]],{k:2,n:20,e:1});for(let i=0;i<7;i++)hoop(r,-.8-i*.85,2.5-i*.2,.40,i%3?0:1,0,28);const rm=mesh(r,m);rod.add(rm);
 const b=new Hull();b.loft([[1.2,3.6,3.6,3.6],[.2,4.4,4.4,4.4],[-1.4,4.6,4.6,4.6],[-1.9,4.1,4.1,4.1]],{k:5,n:40,e:1,cap:true});hoop(b,.9,3.7,.34,1,0,40);hoop(b,-1.3,4.7,.36,1,0,40);const bm=cm(b);bm.rotation.x=-Math.PI/2;
 // throttle quadrant
 const q=new Hull();q.loft([[7.5,1.5,.5,1.4],[6.5,2.5,1.4,1.6],[-6.5,2.5,1.4,1.6],[-7.5,1.5,.5,1.4]],{k:5,n:28,e:.55,cap:true});q.box(0,1.36,0,.7,.2,11.6,0);for(const x of[-1.5,1.5])q.tube([[x,1.45,6],[x,1.6,0],[x,1.45,-6]],.16,1,8);for(let i=0;i<6;i++)q.box(2.0,1.42,4.8-i*1.9,.55,.16,.5,i>3?6:2);const qm=cm(q);
 const l=new Hull();l.loft([[.2,.55,.55,.55],[-7,.36,.36,.36]],{k:2,n:16,e:1});const kn=new Hull();kn.loft([[2.5,.2,.2,.2],[2.2,.85,.85,.85],[0,1.05,1.05,1.05],[-2.2,.85,.85,.85],[-2.5,.2,.2,.2]],{k:5,n:24,e:1});for(const z of[-2.1,2.1])hoop(kn,z,.98,.22,1,0,24);hoop(kn,0,1.1,.5,3,0,24);put(l,kn,at(0,0,-7.8,0,Math.PI/2,0));const lm=mat(new T.Vector3(.12,.85,1.5)),lv=mesh(l,lm);lv.scale.setScalar(.01);lv.position.y=.008;
 const Q=new T.Group();Q.position.set(-.165,.015,-.03);Q.add(qm,lv);const co=new Hull();co.loft([[13,11,1.6,60,0],[11.5,12.6,2,60,0],[-11,12.6,2,60,0],[-13.5,10.5,1.4,60,0]],{k:7,n:44,e:.35,cap:true});for(const e of[-1,1])co.tube([[e*12.4,.6,12],[e*12.7,1.0,0],[e*12.2,.6,-12]],.22,1,8);co.tube([[-10,1.2,-13],[0,1.5,-13.6],[10,1.2,-13]],.22,1,8);const con=cm(co);con.position.set(-.075,-.032,-.005);g.add(head,rod,sl,bm,Q,con);
 const qi=new T.Quaternion(),v=new T.Vector3(),w=new T.Vector3(),W=WRIST(-1).applyMatrix4(at(...HILT)).multiplyScalar(.01),E=new T.Vector3(-.10,-.10,.42),B=new T.Vector3(0,-.116,.075).multiplyScalar(1),idle=new T.Quaternion(),cold=new T.Vector3(.12,.85,1.5),hot=new T.Vector3(1.9,.5,.08);let th=0,bo=0;
 // rel: which way the real hand points, seen from the cockpit; tr: trigger 0..1; boost: 0..1
 g.userData.tick=(dt,rel,tr,boost)=>{qi.slerp(rel||idle,Math.min(1,dt*22));v.set(0,0,-1).applyQuaternion(qi);head.position.set(v.x*.075,.20-.02*Math.hypot(v.x,v.y),v.y*.075-.01);head.quaternion.copy(qi);head.userData.tick(dt,Math.max(tr*.6,boost));
  w.copy(B).applyQuaternion(qi).add(head.position);rod.position.set(0,.01,0);const L=w.length();rod.lookAt(g.localToWorld(w.clone()));rod.rotateY(Math.PI);rm.scale.set(.01,.01,Math.max(.3,L/.20)*.01);
  sl.position.copy(W).applyQuaternion(qi).add(head.position);sl.lookAt(g.localToWorld(w.copy(E)));
  th+=(tr*.62+boost*.38*Math.max(tr,.4)-th)*Math.min(1,dt*(boost>.5?16:9));bo+=(boost*Math.min(1,tr*2)-bo)*Math.min(1,dt*10);lv.rotation.x=Math.PI/2+.62-1.24*th;lm.uniforms.col.value.lerpVectors(cold,hot,bo)};return g}
const made={};export const arm=h=>made[h]||=h==='right'?pistol():stick();
// engraved gold frame for the dashboard map, r in metres
export function bezel(r){const h=new Hull(),q=r*100;hoop(h,0,q*1.09,.5,1,0,64);const N=64,p=(i,s,z)=>[Math.cos(i/N*6.2832)*q*s,Math.sin(i/N*6.2832)*q*s,z];for(let i=0;i<N;i++){h.quad(p(i,1.0,.35),p(i+1,1.0,.35),p(i+1,1.05,.75),p(i,1.05,.75),2);h.quad(p(i,1.05,.75),p(i+1,1.05,.75),p(i+1,1.10,.35),p(i,1.10,.35),1)}for(let i=0;i<12;i++){const a=i*.5236,c=new Hull();c.loft([[.5,.02,.02,.02],[0,.34,.34,.34],[-.5,.02,.02,.02]],{k:i%3?1:6,n:8,e:1});put(h,c,at(Math.cos(a)*q*1.12,Math.sin(a)*q*1.12,.35))}const m=mesh(h,mat(new T.Vector3(.12,.85,1.5)));m.scale.setScalar(.01);return m}
