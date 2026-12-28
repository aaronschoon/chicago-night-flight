// Builds the static world: buildings, ground, water, roads, sky and hand-made landmarks.
import * as T from 'three';
export const U={t:{value:0},px:{value:900},fz:{value:0},hq:{value:1}};
const NOISE=`
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
vec3 haze(vec3 d){float g=exp(-max(d.y,0.)*7.);float w=.5-.5*d.x/max(.001,length(d.xz));return mix(vec3(.018,.026,.07),mix(vec3(.10,.09,.17),vec3(.46,.27,.19),w),g);}
vec3 fog(vec3 c,vec3 p,vec3 cam){vec3 d=p-cam;float l=length(d);float f=1.-exp(-max(0.,l-250.)/7500.);
 float gl=(1.-exp(-l/900.))*exp(-max(p.y,0.)/70.);c+=vec3(.115,.070,.050)*gl;c=mix(c,haze(vec3(d.x,0.,d.z)/l+vec3(0,.02,0)),f*.92);
 float L=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),mix(vec3(L),c,1.14));c+=vec3(-.004,.001,.012)*(1.-min(1.,L*3.));vec3 q=min(c,vec3(1.));return mix(c,q*q*(3.-2.*q)+max(c-1.,0.),.42);}
// what glass, paint and wet asphalt see: the sky, and a lit skyline all around
vec3 envr(vec3 r,float soft){r.y=abs(r.y);vec3 c=haze(r)*.9;float a=atan(r.x,r.z)*13.,e=r.y/max(.05,length(r.xz));float k=floor(a),h=.18+.75*h1(k*3.7+1.);float in_=smoothstep(h+.02+soft*.3,h-soft*.3,e);
 vec2 g=vec2(fract(a)*7.,e*46.);float on=step(.58,h2(floor(g)+k*9.))*step(.15,fract(g.x))*step(.3,fract(g.y));vec3 w=mix(vec3(1.,.74,.42),vec3(.85,.93,1.),step(.6,h1(k*5.1)));c=mix(c,vec3(.02,.022,.032)+w*mix(on*.75,.17+.12*h1(k*8.),clamp(soft*3.,0.,1.)),in_);c+=vec3(1.,.55,.22)*.35*exp(-e*9.);return c;}
`;
export const GLSL=NOISE;
const mat=(o)=>new T.ShaderMaterial({uniforms:{t:U.t,hq:U.hq,...(o.uniforms||{})},transparent:o.blending===T.AdditiveBlending,blending:o.blending??T.NoBlending,depthTest:true,depthWrite:o.dw??false,side:o.side??T.DoubleSide,vertexShader:o.vs??`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:'uniform float t,hq;'+NOISE+o.fs});
// ---------- buildings
let SG;const signs=()=>{if(SG)return SG;const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
 const N=['COFFEE','DEEP DISH PIZZA','Bakery','BOOKS','JAZZ CLUB','DELI','Tacos','HOT DOGS','Flowers','RECORDS','NOODLE BAR','Pharmacy','DONUTS','STEAKHOUSE','Barber','CAMERAS','SUSHI','Popcorn','TAILOR','DINER','Wine Bar','SHOES','ICE CREAM','Gifts','BURGERS','OPEN LATE','Cinema','GUITARS','Tea House','WATCHES','BLUES BAR','Ramen'],F=['900 58px "Big Shoulders Display",Impact,sans-serif','italic 700 46px Georgia,serif','600 44px Barlow,sans-serif'];
 N.forEach((s,i)=>{g.font=s!==s.toUpperCase()?F[1]:F[i%3===2?2:0];g.fillText(s,256+(i%2)*512,33+Math.floor(i/2)*64,470)});SG=new T.CanvasTexture(c);SG.anisotropy=8;return SG};
const cityMat=(mirror)=>mat({dt:true,dw:true,side:mirror?T.BackSide:T.FrontSide,uniforms:{m:{value:mirror?1:0},signs:{value:signs()}},
vs:`attribute vec4 info;uniform float m;varying vec3 w;varying vec3 n;varying vec4 i;varying float y;
void main(){vec3 p=position;y=p.y;if(m>.5)p.y=-10.-p.y;w=(modelMatrix*vec4(p,1.)).xyz;n=normal;i=info;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
fs:`varying vec3 w;varying vec3 n;varying vec4 i;varying float y;uniform float m;uniform sampler2D signs;
void main(){
 float st=floor(i.y+.5),sd=i.z,top=i.w,r1=h1(sd*1.37),r2=h1(sd*2.71+4.);vec3 c;
 float lit=.45+.55*max(0.,dot(n,normalize(vec3(.75,.35,.3))));
 if(st>8.5){ c=st<9.5?vec3(.10,.11,.14)*lit*(.6+r1):st<10.5?vec3(.95,.97,1.):vec3(.30,.31,.36)*lit; c=fog(c,w,cameraPosition);gl_FragColor=vec4(c,1.);return;}
 if(n.y>.4){ float g=vn(w.xz*.12+sd);c=vec3(.035,.04,.06)*(.7+g*.7);if(st>2.5&&st<3.5)c+=vec3(.5,.34,.16)*.35*(1.-n.y*.4);
  c+=vec3(.5,.28,.1)*.10*exp(-y/14.);gl_FragColor=vec4(fog(c,w,cameraPosition),1.);return;}
 vec3 base=st<.5?mix(vec3(.11,.065,.05),vec3(.10,.09,.085),r1):st<1.5?mix(vec3(.05,.065,.10),vec3(.10,.10,.12),r1):st<2.5?mix(vec3(.075,.075,.09),vec3(.12,.11,.10),r2):st<3.5?vec3(.24,.20,.15):vec3(.028,.028,.036);
 vec2 cs=st<.5?vec2(3.4,3.6):st<1.5?vec2(2.6+r1*1.6,3.9):st<2.5?vec2(3.2+r2*1.5,3.3):st<3.5?vec2(2.8,3.8):vec2(2.3,3.9);
 vec2 g=vec2(i.x,y)/cs,id=floor(g),f=fract(g),fw=max(fwidth(g),1e-4);
 float fl=h1(id.y*7.13+sd*3.1),p=st<.5?.24:st<1.5?(fl<.30+.2*r1?.82:.13):st<2.5?.34:st<3.5?.26:(fl<.34?.75:.16);
 float av=st<.5?.24:st<1.5?.13+.69*(.3+.2*r1):st<2.5?.34:st<3.5?.26:.36;
 float r=h2(id+sd*vec2(1.3,.7));vec3 warm=mix(vec3(1.,.72,.38),vec3(1.,.90,.70),h1(r*91.));if(st>.5&&st<1.5)warm=mix(warm,vec3(.82,.93,1.),.35+.5*r2);if(st>3.5)warm=vec3(1.,.86,.58);
 vec2 lo=st>.5&&st<1.5?vec2(.06,.22):vec2(.2,.24),hi=vec2(1.)-lo*vec2(1.,.8);
 vec2 a=smoothstep(lo-fw,lo+fw,f)*(1.-smoothstep(hi-fw,hi+fw,f));
 float near=1.-smoothstep(.35,.95,max(fw.x,fw.y));
 float win=a.x*a.y*step(r,p)*(.45+.65*h1(r*37.));
 vec2 g4=g/2.;float m4=1.-smoothstep(.35,1.3,max(fw.x,fw.y)/2.);
 float mid=av*mix(.6,.16+1.5*pow(h2(floor(g4)+sd),2.),m4);
 vec3 v=normalize(cameraPosition-w);float fr=pow(1.-abs(dot(v,n)),3.);
 {float cd=distance(cameraPosition,w),nz=1.-smoothstep(25.,110.,cd);if(nz>0.){vec2 b=vec2(i.x/.62,y/.24);b.x+=.5*mod(floor(b.y),2.);vec2 bf=fract(b);float bk=1.-smoothstep(.25,.8,max(fwidth(b.x),fwidth(b.y)));float mort=mix(.9,step(.06,bf.x)*step(.12,bf.y),bk);float br=mix(1.,.78+.44*h2(floor(b)+sd),bk);
   float stone=.85+.3*vn(vec2(i.x,y)*1.7)-.25*step(.965,max(fract(i.x/1.9),fract(y/1.3)));base*=mix(1.,st<.5||r2<.35?br*mix(.55,1.,mort):stone,nz);
   float fr2=step(max(abs(f.x-.5)/(.5-lo.x),abs(f.y-.5)/(.5-lo.y)),1.12)*(1.-a.x*a.y);base+=vec3(.05,.05,.055)*fr2*nz;float mu=step(.03,abs(f.x-.5))*step(.025,abs(f.y-.62));win*=mix(1.,mu*(.72+.5*vn(vec2(i.x*2.2,y*1.6)+id*3.)),nz);}}
 c=base*lit+vec3(.10,.13,.22)*fr*(st>.5&&st<4.5?.8:.2);
 c+=a.x*a.y*near*vec3(.012,.02,.04);
 {float cd2=distance(cameraPosition,w),rm=near*(1.-smoothstep(110.*hq,260.*hq,cd2));vec3 room=warm*win;
  if(rm>0.&&a.x*a.y>.01){vec3 T3=vec3(n.z,0.,-n.x);vec3 rd=vec3(-dot(v,T3),-v.y,dot(v,n));rd.z=max(rd.z,.02);rd.xy+=2e-3*(step(0.,rd.xy)*2.-1.);float dep=3.4+3.*h1(r*51.);vec2 ps=f*cs;
   vec3 tm=vec3(((rd.x>0.?cs.x:0.)-ps.x)/(abs(rd.x)<1e-3?1e-3:rd.x),((rd.y>0.?cs.y:0.)-ps.y)/(abs(rd.y)<1e-3?1e-3:rd.y),dep/rd.z);float tt=min(tm.x,min(tm.y,tm.z));vec3 h=vec3(ps,0.)+rd*tt;
   vec3 wall=mix(vec3(.80,.74,.64),mix(vec3(.55,.66,.74),vec3(.78,.56,.42),h1(r*23.)),.6);vec3 o;
   if(tt==tm.y)o=rd.y>0.?vec3(.95)+1.1*step(abs(h.x-cs.x*.5),.35)*step(abs(fract(h.z*.6)-.5),.3):vec3(.26,.19,.14)*(.7+.3*step(.5,fract(h.z*2.)));
   else{o=wall*(.72+.28*h.y/cs.y);if(tt==tm.z){float px=h.x/cs.x,q1=h1(r*77.);o*=1.-.65*step(h.y,1.1+.5*q1)*step(abs(px-.25-.5*q1),.20);o=mix(o,vec3(.25,.33,.40)+.4*h1(r*9.),step(abs(px-.75+.4*q1),.12)*step(abs(h.y-2.1),.42));}else o*=.85;}
   o*=exp(-h.z*.13);float cur=h1(r*131.);float bl=cur<.28?step(cs.y*(1.-.75*h1(r*17.)),ps.y)*(.7+.3*step(.4,fract(ps.y*7.))):cur<.5?1.-smoothstep(.18,.26,min(f.x,1.-f.x)-.1):0.;
   float lt=step(r,p)*(.55+.75*h1(r*37.));vec3 ro=mix(o*warm,warm*.62,bl*.9)*lt+o*vec3(.012,.016,.026)*(1.-step(r,p));
   vec3 rf=reflect(-v,n);float fz=.05+.95*pow(1.-max(0.,dot(v,n)),4.);ro=mix(ro,envr(rf,.0),clamp(fz+.05,0.,.85));float mu=step(.022,abs(f.x-.5))*step(.018,abs(f.y-.64));room=mix(room,ro*a.x*a.y*mix(.25,1.,mu),rm);}
  c+=mix(warm*mid,room,near)*(y<2.?.4:1.);
  if((st>.5&&st<1.5||st>3.5)&&cd2<1100.*hq){vec3 rf=reflect(-v,n);float fz=pow(1.-max(0.,dot(v,n)),3.);c+=envr(rf,.12)*fz*.55*(1.-smoothstep(500.*hq,1100.*hq,cd2));}}
 if(y<4.9&&top>7.&&m<.5){float sw=5.+3.*r2;vec2 q=vec2(i.x/sw,y);float si=floor(q.x),sx=fract(q.x)*sw,sh=h2(vec2(si,sd)),nr=1.-smoothstep(120.,420.,distance(cameraPosition,w));
  float open=step(.30,sh)*step(.5,sw-sx)*step(.4,sx);vec3 tint=mix(vec3(1.,.80,.52),mix(vec3(1.,.93,.82),vec3(.75,.92,1.),step(.7,h1(sh*31.))),step(.45,h1(sh*17.)));
  float shelf=.62+.38*vn(vec2(sx*2.6+si*9.,y*2.2));float gl=step(.55,y)*step(y,3.05);float mull=step(.07,abs(fract(sx/1.7)-.5)*1.7);
  if(distance(cameraPosition,w)<130.*hq&&gl*open*mull>0.){vec3 T3=vec3(n.z,0.,-n.x);vec3 rd=vec3(-dot(v,T3),-v.y,max(.03,dot(v,n)));rd.xy+=2e-3*(step(0.,rd.xy)*2.-1.);vec3 ps=vec3(sx,y,0.);float D=5.+3.*h1(sh*11.);float t1=((rd.x>0.?sw:0.)-sx)/(abs(rd.x)<1e-3?1e-3:rd.x),t2=((rd.y>0.?3.6:0.)-y)/(abs(rd.y)<1e-3?1e-3:rd.y),t3=D/rd.z,tq=min(t1,min(t2,t3));vec3 h=ps+rd*tq;vec3 o;
   if(tq==t2)o=rd.y>0.?vec3(.85)+1.4*step(abs(fract(h.x*.7)-.5),.12)*step(abs(fract(h.z*.45)-.5),.35):mix(vec3(.30,.21,.14),vec3(.42,.38,.33),step(.5,fract(floor(h.x*1.5)*.5+floor(h.z*1.5)*.5)));
   else{vec2 u=vec2(tq==t3?h.x:h.z,h.y);vec2 c5=floor(vec2(u.x*4.5,u.y*2.));float hh=h2(c5+sh*31.);vec2 f5=fract(vec2(u.x*4.5,u.y*2.));vec3 gd=.45+.35*cos(6.28*(hh*3.+vec3(0.,.3,.6)));gd=mix(vec3(dot(gd,vec3(.33))),gd,.55)*vec3(.95,.82,.68);o=mix(vec3(.62,.52,.40),gd,step(.16,f5.y)*step(f5.y,.35+.6*fract(hh*7.))*step(.1,f5.x)*step(u.y,2.55)*step(.2,hh));}
   float ct=(1.1-y)/min(-1e-3,rd.y),cz=1.6;float tc3=cz/rd.z;vec3 q3=ps+rd*tc3;if(tc3<tq&&q3.y<1.05&&abs(q3.x-sw*.5)<sw*.28)o=vec3(.34,.20,.12)*(.8+.3*q3.y);float px=sw*(.25+.5*h1(sh*91.)),tz=2.4/rd.z;vec3 p3=ps+rd*tz;if(tz<tq){vec2 b=p3.xy-vec2(px,0.);float body=step(abs(b.x),.21-.05*step(1.3,b.y))*step(b.y,1.42)+step(length(b-vec2(0.,1.6)),.13);if(body>0.)o=mix(vec3(.10,.12,.18),vec3(.45,.2,.18),h1(sh*7.))*(b.y>1.45?1.6:1.);}
   shelf=1.;tint*=1.15*o*exp(-h.z*.05);}
  vec3 g=vec3(.05,.045,.045)*lit;g=mix(g,tint*shelf*.95,gl*open*mull);
  float dx3=abs(sx-sw*.5),ds=step(dx3,.62)*step(y,2.6);g=mix(g,vec3(.05,.045,.05)+vec3(.35,.3,.2)*step(abs(dx3-.1),.02)*step(abs(y-1.2),.35),ds*open*max(step(.52,dx3),max(step(2.5,y),step(dx3,.025))));
  vec3 aw=.5+.5*cos(6.28*(sh*3.+vec3(0.,.33,.67)));aw=mix(vec3(dot(aw,vec3(.33))),aw,.75)*.42;float st2=step(.5,fract(sx*1.2));g+=envr(reflect(-v,n),.05)*pow(1.-max(0.,dot(v,n)),3.)*gl*.6;
  float ab=step(3.05,y)*step(y,3.75)*open;g=mix(g,mix(aw,vec3(.62,.58,.5),st2*step(.5,h1(sh*7.))),ab);
  float sg=step(3.82,y)*step(y,4.68)*open;float sid=floor(h1(sh*53.)*32.);vec2 su=vec2((sx-sw*.5)/5.+.5,(y-3.82)/.86);if(sg>0.&&abs(su.x-.5)<.499){vec2 st3=vec2((mod(sid,2.)+su.x)*.5,1.-(floor(sid/2.)+1.-su.y)/16.);float tx=texture2D(signs,st3).r;vec3 nc=.55+.45*cos(6.28*(h1(sh*29.)+vec3(0.,.33,.67)));g=mix(g,vec3(.02,.02,.025),.6);g+=(nc*1.3+.25)*tx;}
  c=mix(c,g,nr*step(y,4.75));}
 c+=vec3(1.,.60,.30)*(mix(.07,.27,smoothstep(40.,260.,distance(cameraPosition,w)))*exp(-y/9.)*(.6+.4*vn(vec2(i.x*.12,2.)))+.06*exp(-y/60.));
 if(st>2.5&&st<3.5){float q=exp(-(top-y)/22.)+.35*exp(-y/40.);c+=vec3(1.,.74,.40)*q*(.40+.25*vn(vec2(i.x*.35,y*.05)));}
 if(top>150.&&r1>.45&&st<3.5){float q=smoothstep(top-7.,top-5.,y);vec3 k=r2<.3?vec3(.25,.5,1.):r2<.6?vec3(.95,.97,1.):r2<.8?vec3(1.,.2,.22):vec3(.3,.9,1.);c+=k*q*.75;}
 gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}`});
export async function buildCity(scene,data){
 const chunks=new Map(),CH=900,solids=[],tips=[],parts=[];
 const chunk=(x,z)=>{const k=Math.floor(x/CH)+','+Math.floor(z/CH);let c=chunks.get(k);if(!c)chunks.set(k,c={p:[],n:[],i:[],x:[]});return c};
 const vert=(c,x,y,z,n,u,s,sd,top)=>{c.p.push(x,y,z);c.n.push(n[0]*127,n[1]*127,n[2]*127);c.i.push(u,s,sd,top);return c.p.length/3-1};
 const area=r=>{let a=0;for(let i=0,n=r.length;i<n;i++){const p=r[i],q=r[(i+1)%n];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
 // extrude rings from y0 to y1; `taper` scales the top about a centre
 function extrude(rings,y0,y1,s,sd,rt=0,rh=0,collide=true,taper=null,topAll=y1){
  const c=chunk(rings[0][0][0],rings[0][0][1]),yw=y1-rh,v0=c.p.length/3,i0=c.x.length;let so=null;
  const tp=taper?(p=>[taper.x+(p[0]-taper.x)*taper.sx,taper.z+(p[1]-taper.z)*taper.sz]):(p=>p);
  rings=rings.map((r,k)=>(area(r)<0)===(k===0)?r:r.slice().reverse());
  for(const r of rings){let u=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);if(l<.05)continue;
    const n=[-dz/l,0,dx/l],P=tp(p),Q=tp(q),a=vert(c,p[0],y0,p[1],n,u,s,sd,topAll);vert(c,q[0],y0,q[1],n,u+l,s,sd,topAll);vert(c,Q[0],yw,Q[1],n,u+l,s,sd,topAll);vert(c,P[0],yw,P[1],n,u,s,sd,topAll);
    c.x.push(a,a+1,a+2,a,a+2,a+3);u+=l}}
  const o=rings[0];let cx=0,cz=0;for(const p of o){cx+=p[0]/o.length;cz+=p[1]/o.length}
  if(rt){for(let i=0;i<o.length;i++){const p=o[i],q=o[(i+1)%o.length],e=new T.Vector3(q[0]-p[0],0,q[1]-p[1]).cross(new T.Vector3(cx-q[0],rh,cz-q[1])).normalize(),n=[e.x,e.y,e.z];
    const a=vert(c,p[0],yw,p[1],n,0,s,sd,topAll);vert(c,q[0],yw,q[1],n,4,s,sd,topAll);vert(c,cx,y1,cz,n,2,s,sd,topAll);c.x.push(a,a+1,a+2)}}
  else{const v=rings.map(r=>r.map(p=>{const q=tp(p);return new T.Vector2(q[0],q[1])})),f=T.ShapeUtils.triangulateShape(v[0],v.slice(1)),all=v.flat(),b=c.p.length/3;
   for(const p of all)vert(c,p.x,yw,p.y,[0,1,0],0,s,sd,topAll);
   for(const [i,j,k] of f){const A=all[i],B=all[j],C=all[k],x=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);x<0?c.x.push(b+i,b+j,b+k):c.x.push(b+i,b+k,b+j)}}
  if(collide){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of o){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}solids.push(so={r:rings,y0,y1,x0,x1,z0,z1})}
  if(s<11&&y0+y1>14){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of o){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}parts.push({c,v0,v1:c.p.length/3,i0,i1:c.x.length,y0,y1,x0,x1,z0,z1,s:so})}
  if(y1>165)tips.push([cx,y1,cz]);
 }
 const ring=a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push([a[i]/10,a[i+1]/10]);return r};
 let k=0;for(const b of data.b){extrude(b.slice(6).map(ring),b[1]/10,b[0]/10,b[2],b[3],b[4],b[5]/10);if(++k%2500===0)await new Promise(r=>setTimeout(r))}
 const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
 const circ=(x,z,f,n=48)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,r=f(a);return[x+Math.cos(a)*r,z+Math.sin(a)*r]});
 // Hancock: tapered, X-braced, white crown, twin antennas
 {const x=391,z=-1868,W=82,D=52,H=343,tw=.6,S=q=>1-(1-tw)*q;
  extrude([rect(x,z,W,D)],0,H,4,411,0,0,true,{x,z,sx:tw,sz:tw});
  extrude([rect(x,z,W*tw+1,D*tw+1)],327,334,10,1,0,0,false);
  const c=chunk(x,z),bar=(a,b,n,w=1.5)=>{const d=b.clone().sub(a).normalize(),s=d.clone().cross(n).multiplyScalar(w),i0=c.p.length/3;for(const p of[a.clone().add(s),a.clone().sub(s),b.clone().sub(s),b.clone().add(s)])vert(c,p.x,p.y,p.z,[n.x,n.y,n.z],0,11,1,H);c.x.push(i0,i0+1,i0+2,i0,i0+2,i0+3,i0,i0+2,i0+1,i0,i0+3,i0+2)};
  const T5=5.6;for(let l=0;l<6;l++){const q0=l/T5,q1=Math.min(1,(l+1)/T5),f=(q1-q0)*T5;for(const [nx,nz] of[[0,1],[0,-1],[1,0],[-1,0]]){const n=new T.Vector3(nx,0,nz),pt=(q,s)=>new T.Vector3(x+nx*(W/2*S(q)+.4)+(nz?s*W/2*S(q):0),q*H,z+nz*(D/2*S(q)+.4)+(nx?s*D/2*S(q):0));
    bar(pt(q0,-1),pt(q1,-1+2*f),n);bar(pt(q0,1),pt(q1,1-2*f),n);bar(pt(q0,-1),pt(q0,1),n);if(!l)for(const s of[-1,1])bar(pt(0,s*.97),pt(1,s*.97),n)}}
  for(const s of[-11,11]){extrude([rect(x+s,z,4,4)],H,H+55,11,1);extrude([rect(x+s,z,1.6,1.6)],H+55,457,10,1)}}
 // Marina City corncobs
 for(const [x,z] of[[-111.1,-661.5],[-56.8,-689.5]]){const lobes=a=>17.6+2.1*Math.abs(Math.sin(a*8));
  extrude([circ(x,z,()=>16.6,40)],0,58,1,77);for(let y=4;y<58;y+=6)extrude([circ(x,z,()=>18.6,32)],y,y+1.1,11,1,0,0,false);
  extrude([circ(x,z,lobes,64)],61,168,2,78);extrude([circ(x,z,()=>5.2,20)],168,179,9,3)}
 // Elevated tracks
 for(const r of data.rail){for(let i=0;i+3<r.length;i+=2){const a=[r[i]/10,r[i+1]/10],b=[r[i+2]/10,r[i+3]/10],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1)continue;const nx=-(b[1]-a[1])/l*2.1,nz=(b[0]-a[0])/l*2.1;extrude([[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]]],5.6,6.8,9,5,0,0,false)}}
 const M=cityMat(false),MM=cityMat(true),mir=new T.Group();
 for(const c of chunks.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(c.p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(c.n),3,true));g.setAttribute('info',new T.Float32BufferAttribute(c.i,4));g.setIndex(c.x);g.computeBoundingSphere();c.g=g;c.p=c.n=c.i=c.x=null;scene.add(new T.Mesh(g,M));
  const s=g.boundingSphere,mm=new T.Mesh(g,MM);if(s.center.x>-1700&&Math.abs(s.center.z)<2600){mm.renderOrder=2;mm.frustumCulled=false;mir.add(mm)}}
 scene.add(mir);
 // ---------- ground layers: painted in order after the buildings, tested against depth but never writing it
 const flat=(d,m,o,h=0)=>{const p=new Float32Array(d.v.length/2*3);for(let i=0;i<d.v.length/2;i++){p[i*3]=d.v[i*2]/10;p[i*3+1]=h;p[i*3+2]=d.v[i*2+1]/10}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(d.i);const q=new T.Mesh(g,m);q.renderOrder=o;q.frustumCulled=false;scene.add(q);return q};
 flat(data.land,mat({fs:`varying vec3 w;
 float ln(float x,float s,float wd){float d=abs(fract(x/s+.5)-.5)*s,fw=fwidth(x)+.01;return clamp((wd+fw-d)/(2.*fw),0.,1.)*min(1.,wd*2./fw+.02);}
 void main(){vec2 p=w.xz;float n=vn(p*.03),n2=vn(p*.004);vec3 c=vec3(.030,.030,.042)+vec3(.05,.03,.015)*n;
  float o=max(max(-3850.-p.x,p.x-9e3),max(p.y-4050.,-4700.-p.y));float k=smoothstep(-60.,60.,o);
  if(k>0.){float fx=fwidth(p.x)+fwidth(p.y);float s=max(ln(p.x,100.6,4.),ln(p.y,201.2,4.)),a=max(ln(p.x,804.7,10.),ln(p.y,804.7,10.));
   float lamp=mix(.35+1.3*pow(.5+.5*cos(p.x*.2)*cos(p.y*.2),2.),1.,smoothstep(3.,15.,fx));
   float lots=step(.80,h2(floor(p/11.)))*(1.-smoothstep(2.,12.,fx))+.18*smoothstep(2.,12.,fx);
   c+=k*(vec3(1.,.60,.26)*(s*.7*lamp+a*1.3)*(.55+.7*n2)+vec3(1.,.75,.45)*lots*.45+vec3(.10,.055,.025)*n2);}
  else c+=vec3(.05,.03,.015);
  gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}`}),3);
 const wm=(mat({blending:T.CustomBlending,fs:`varying vec3 w;void main(){vec3 d=cameraPosition-w;float l=length(d);vec3 v=d/l;
  float at=1./(1.+l*.0025);vec2 q=w.xz;float a=vn(q*.11+t*.5)+.6*vn(q*.27-t*.7)-.8,b=vn(q*.11-t*.4+40.)+.6*vn(q*.27+t*.6+9.)-.8;
  vec3 n=normalize(vec3(a*.22*at,1.,b*.22*at));float fr=.04+.96*pow(1.-max(0.,dot(v,n)),4.);
  vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 c=mix(vec3(.008,.018,.04),haze(r)*1.05,fr);
  float mo=pow(max(0.,dot(r,normalize(vec3(.75,.35,.3)))),260.);c+=vec3(.9,.92,1.)*mo*1.6;
  c+=vec3(.05,.06,.09)*smoothstep(.45,.9,a)*at;
  float al=mix(.90,.34,smoothstep(.02,.65,fr))+.22*a*at;al=mix(al,1.,smoothstep(3500.,8000.,l));
  gl_FragColor=vec4(fog(c,w,cameraPosition),clamp(al,.25,1.));}`}));flat(data.water,wm,2.5,-5);flat(data.pool,wm,4);
 extras(scene,data);
 flat(data.park,mat({fs:`varying vec3 w;void main(){vec2 p=w.xz;float n=vn(p*.09)*.6+vn(p*.4)*.4;vec3 c=mix(vec3(.018,.04,.028),vec3(.04,.075,.04),n);
  vec2 g=p/34.,i=floor(g);vec2 o=vec2(h2(i),h2(i+7.))*.6+.2;float d=length(fract(g)-o)*34.;c+=vec3(1.,.78,.46)*(.30*exp(-d*d/60.)+.8*exp(-d*d/1.5))*step(.4,h2(i+3.));
  gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}`}),5);
 // roads: ribbons with moving traffic drawn in the shader
 {const p=[],a=[],ix=[];let s=0;for(const r of data.roads){const [cl,w,ow]=r,P=[];for(let i=3;i<r.length;i+=2)P.push([r[i]/10,r[i+1]/10]);let u=0;s++;
   for(let i=0;i<P.length;i++){const A=P[Math.max(0,i-1)],B=P[Math.min(P.length-1,i+1)],c=P[i];let dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1;if(i)u+=Math.hypot(c[0]-P[i-1][0],c[1]-P[i-1][1]);const nx=-dz/l*w/2,nz=dx/l*w/2,b=p.length/3;
    p.push(c[0]+nx,0,c[1]+nz,c[0]-nx,0,c[1]-nz);a.push(u,1,cl+ow*.5,s%977,u,-1,cl+ow*.5,s%977);if(i)ix.push(b-2,b-1,b,b-1,b+1,b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('info',new T.Float32BufferAttribute(a,4));g.setIndex(ix);
  const m=new T.Mesh(g,mat({vs:`attribute vec4 info;varying vec4 i;varying vec3 w;void main(){i=info;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fs:`varying vec4 i;varying vec3 w;void main(){
   float cl=floor(i.z+.01),ow=step(.25,fract(i.z)),fu=fwidth(i.x),fv=fwidth(i.y);
   float lamp=.5+.5*cos(i.x*.18);lamp=mix(lamp*lamp,.4,smoothstep(8.,25.,fu));
   vec3 c=vec3(.055,.045,.045)+vec3(1.,.58,.25)*(cl<.5?.30:cl<1.5?.27:.17)*(.3+lamp);
   float nrm=1.-smoothstep(1.,5.,fu);float line=(1.-smoothstep(0.,.02+fv,abs(i.y)))*(1.-ow);c+=vec3(.5)*step(abs(abs(i.y)-.5),.012+fv*.5)*step(.6,fract(i.x/9.))*nrm*.5*step(cl,1.5);c+=vec3(.04)*vn(w.xz*3.)*nrm;c+=vec3(.5,.4,.12)*line*.35*(1.-smoothstep(1.,6.,fu));
   float sd=ow>.5?1.:(i.y>0.?1.:-1.),sp=cl<.5?24.:cl<1.5?12.:8.,gap=cl<.5?26.:cl<1.5?38.:90.;
   float ln=floor(abs(i.y)*(cl<1.5?2.:1.)),lc=(fract(abs(i.y)*(cl<1.5?2.:1.))-.5);
   float x=(i.x-sd*t*sp*(.85+.2*ln)+i.w*13.+ln*17.)/gap,ci=floor(x);float on=step(h2(vec2(ci,i.w+ln*5.+sd)),cl<.5?.75:.5);
   float nr=1.-smoothstep(170.,250.,distance(cameraPosition,w));if(cl>.5)on*=1.-nr;float d=abs(fract(x)-.5)*gap;float car=exp(-d*d/(2.+fu*fu*2.))*exp(-lc*lc*(fv>.5?2.:22.))*on;
   vec3 k=(ow>.5?step(.5,h1(i.w)):step(0.,sd))>.5?vec3(1.,.95,.82):vec3(1.,.13,.08);
   c+=k*car*1.15*min(1.,3./(1.+fu*.35));
   {vec3 dv=cameraPosition-w;float D=length(dv);vec3 v=dv/D;float nn=1.-smoothstep(260.*hq,900.*hq,D);if(nn>0.){float wet=smoothstep(.38,.62,vn(w.xz*.09)*.65+vn(w.xz*.33)*.35);float rg=mix(.20,.035,wet)*mix(.35,1.,smoothstep(6.,70.,D));vec3 n=normalize(vec3((vn(w.xz*5.+t*.1)-.5)*rg,1.,(vn(w.xz*5.+31.)-.5)*rg));vec3 r=reflect(-v,n);float fr=.05+.95*pow(1.-max(0.,v.y),4.5);
    float e=max(r.y,.0)/max(.05,length(r.xz)),aa=atan(r.x,r.z)*22.+dot(w.xz,vec2(.021,.017)),kk=floor(aa),hh=h1(kk*2.3);vec3 lc=hh<.55?vec3(1.,.70,.38):hh<.72?vec3(1.,.25,.20):hh<.86?vec3(.45,.75,1.):vec3(.4,1.,.6);float sx=abs(fract(aa)-.5);
    vec3 rf=envr(r,.10+.2*(1.-wet))+lc*step(.42,h1(kk*7.7))*exp(-sx*sx*26.)*exp(-e*5.)*1.1;c=mix(c,c*.55+rf*fr*1.25,(.45+.55*wet)*nn);
    c*=mix(1.,.80+.35*vn(w.xz*14.),nn*(1.-smoothstep(20.,90.,D)));}}
   gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}`}));m.renderOrder=6;m.frustumCulled=false;scene.add(m)}
 // ---------- sky
 {const s=new T.Mesh(new T.SphereGeometry(500,48,32,0,Math.PI*2,0,1.72),mat({side:T.BackSide,uniforms:{fz:U.fz},vs:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=vec4(p.xy,p.w*.999999,p.w);}`,fs:`varying vec3 d;uniform float fz;void main(){vec3 v=normalize(d);vec3 c=haze(vec3(v.x,max(0.,v.y),v.z)+vec3(0,.02,0))*mix(1.,.2,smoothstep(-.02,-.09,v.y));
  vec3 g=floor(v*190.);float r=h2(g.xy+g.z*17.);vec3 f=fract(v*190.)-.5;c+=vec3(.8,.88,1.)*step(.9965,r)*smoothstep(.3,.0,length(f))*smoothstep(.06,.4,v.y)*(.6+.4*sin(t*2.+r*900.));
  float m=dot(v,normalize(vec3(.75,.35,.3)));vec3 mo=vec3(.95,.94,.88)*(.82+.18*vn(v.yz*90.));c=mix(c,mo,smoothstep(.99955,.99965,m));c+=vec3(.35,.4,.55)*pow(max(0.,m),180.)*.45;
  c+=vec3(.55,.62,.85)*fz*(.12+pow(vn(v.xz/(v.y+.25)*2.+9.),2.)*1.4)*smoothstep(-.02,.1,v.y);
  float cl=vn(v.xz/(v.y+.18)*1.6+t*.004)*.6+vn(v.xz/(v.y+.18)*4.+t*.008)*.4;c+=vec3(.10,.08,.11)*smoothstep(.5,.85,cl)*smoothstep(.03,.2,v.y);
  gl_FragColor=vec4(c,1.);}`}));s.renderOrder=1;s.frustumCulled=false;scene.add(s)}
 // red aircraft beacons
 let tipG;{const seen=[],p=[];for(const q of tips.sort((a,b)=>b[1]-a[1]))if(!seen.some(s=>Math.hypot(s[0]-q[0],s[2]-q[2])<(q[1]>400?8:45))){seen.push(q);p.push(q[0],q[1]+1.5,q[2])}
  const g=tipG=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const m=new T.Points(g,mat({dt:true,blending:T.AdditiveBlending,uniforms:{px:U.px},vs:`uniform float t,px;varying float b;void main(){vec4 v=viewMatrix*vec4(position,1.);b=.35+.65*smoothstep(.2,.9,sin(t*2.4+position.x*.01));gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*7./-v.z,2.5,60.);}`,fs:`varying float b;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.1,.08)*b*(exp(-d*d*5.))*(1.-smoothstep(.8,1.,d)),1.);}`}));m.renderOrder=5;m.frustumCulled=false;scene.add(m)}
 const anim=landmarks(scene);
 // ---------- collision lookup
 const G=40,cells=new Map();solids.forEach(s=>{for(let x=Math.floor((s.x0-3)/G);x<=Math.floor((s.x1+3)/G);x++)for(let z=Math.floor((s.z0-3)/G);z<=Math.floor((s.z1+3)/G);z++){const k=x*4096+z;(cells.get(k)||cells.set(k,[]).get(k)).push(s)}});
 const at=(x,z)=>cells.get(Math.floor(x/G)*4096+Math.floor(z/G))||[];
 const inside=(r,x,z)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 const wg=new Map();{const v=data.water.v,ix=data.water.i;for(let k=0;k<ix.length;k+=3){const p=[0,1,2].map(j=>[v[ix[k+j]*2]/10,v[ix[k+j]*2+1]/10]),X=p.map(q=>q[0]),Zz=p.map(q=>q[1]);
  const a=Math.max(-90,Math.floor(Math.min(...X)/G)),b=Math.min(90,Math.floor(Math.max(...X)/G)),c=Math.max(-120,Math.floor(Math.min(...Zz)/G)),d=Math.min(110,Math.floor(Math.max(...Zz)/G));for(let x=a;x<=b;x++)for(let z=c;z<=d;z++){const q=x*4096+z;(wg.get(q)||wg.set(q,[]).get(q)).push(p)}}}
 const inWater=(x,z)=>(wg.get(Math.floor(x/G)*4096+Math.floor(z/G))||[]).some(p=>inside(p,x,z));
 const solidAt=(x,y,z,m=0)=>{if(y<m&&(y<m-5||!inWater(x,z)))return true;for(const s of at(x,z))if(y<s.y1+m&&y>s.y0-m&&x>s.x0-m&&x<s.x1+m&&z>s.z0-m&&z<s.z1+m){if(inside(s.r[0],x,z)&&!s.r.slice(1).some(h=>inside(h,x,z)))return true;
   if(m)for(const [dx,dz] of[[m,0],[-m,0],[0,m],[0,-m]])if(inside(s.r[0],x+dx,z+dz)&&!s.r.slice(1).some(h=>inside(h,x+dx,z+dz)))return true}return false};
 const topAt=(x,z)=>{let h=0;for(const s of at(x,z))if(s.y1>h&&x>s.x0-3&&x<s.x1+3&&z>s.z0-3&&z<s.z1+3)h=s.y1;return h};
 return{guts:{parts,M,tips:tipG},solidAt,topAt,inWater,anim,mirror:mir,count:data.b.length};
}
// sidewalks, crosswalks, river walls and bridges
function extras(scene,data){
 const ribbon=(list,extra,order,m,uv)=>{const p=[],a=[],ix=[];for(const [w,P] of list){let u=0;for(let i=0;i<P.length;i++){const A=P[Math.max(0,i-1)],B=P[Math.min(P.length-1,i+1)],c=P[i],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,h=(w+extra)/2,nx=-dz/l*h,nz=dx/l*h,b=p.length/3;if(i)u+=Math.hypot(c[0]-P[i-1][0],c[1]-P[i-1][1]);
   p.push(c[0]+nx,0,c[1]+nz,c[0]-nx,0,c[1]-nz);a.push(u,h,w/2,0,u,-h,w/2,0);if(i)ix.push(b-2,b-1,b,b-1,b+1,b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('info',new T.Float32BufferAttribute(a,4));g.setIndex(ix);const q=new T.Mesh(g,m);q.renderOrder=order;q.frustumCulled=false;scene.add(q)};
 const pts=(r,o)=>{const P=[];for(let i=o;i<r.length;i+=2)P.push([r[i]/10,r[i+1]/10]);return P};
 const vs=`attribute vec4 info;varying vec4 i;varying vec3 w;void main(){i=info;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
 ribbon(data.roads.filter(r=>r[0]>0&&r[1]>7).map(r=>[r[1],pts(r,3)]),9.5,5.5,mat({vs,fs:`varying vec4 i;varying vec3 w;void main(){float fu=fwidth(i.x)+fwidth(i.y),n=1.-smoothstep(.3,1.6,fu);vec2 g=abs(fract(w.xz/1.5)-.5);float jt=step(.485,max(g.x,g.y))*n;
  float lamp=.5+.5*cos(i.x*.224);vec3 c=vec3(.115,.105,.10)*(.8+.4*vn(w.xz*.7))*(1.-.3*jt)+vec3(1.,.62,.30)*.16*(.3+lamp*lamp);float e=abs(i.y)-i.z;c=mix(c,vec3(.22,.2,.18),step(e,.35)*n);gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}`}));
 const cw=[];data.roads.forEach((r,k)=>{if(!r[0]||r[1]<=7||!data.cross[k].length)return;const P=pts(r,3);let u=0,j=0;const X=data.cross[k].flatMap(s=>[s/10-11,s/10+11]);for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(const s of X)if(s>=u+1.6&&s<u+l-1.6){const f=q=>[a[0]+(b[0]-a[0])*q/l,a[1]+(b[1]-a[1])*q/l];cw.push([r[1],[f(s-u-1.6),f(s-u+1.6)]])}u+=l}});
 ribbon(cw,0,6.5,mat({vs,fs:`varying vec4 i;varying vec3 w;void main(){float d=distance(cameraPosition,w);if(d>420.||fract(i.y/1.2)>.5)discard;vec3 c=vec3(.42,.38,.33)*(.75+.35*vn(w.xz*4.));gl_FragColor=vec4(mix(c,vec3(.09,.06,.05),smoothstep(150.,420.,d)),1.);}`}));
 // vertical faces: river walls and bridge sides
 const p=[],k=[],ix=[],quad=(a,b,y0,y1,t,u)=>{const n=p.length/3;p.push(a[0],y0,a[1],b[0],y0,b[1],b[0],y1,b[1],a[0],y1,a[1]);const l=Math.hypot(b[0]-a[0],b[1]-a[1]);k.push(u,t,u+l,t,u+l,t,u,t);ix.push(n,n+1,n+2,n,n+2,n+3);return u+l};
 for(const r of data.walls){const P=pts(r,0);let u=0;for(let i=1;i<P.length;i++)u=quad(P[i-1],P[i],-5.2,0,0,u)}
 for(const r of data.bridges){const P=pts(r,1);for(const s of[-1,1]){let u=0,q=null;P.forEach((c,i)=>{const A=P[Math.max(0,i-1)],B=P[Math.min(P.length-1,i+1)],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,h=s*(r[0]/2+4.6),e=[c[0]-(B[1]-A[1])/l*h,c[1]+(B[0]-A[0])/l*h];if(q)u=quad(q,e,-1.9,1.15,1,u);q=e})}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.Float32BufferAttribute(k,2));g.setIndex(ix);
 scene.add(new T.Mesh(g,mat({dt:true,dw:true,vs:`attribute vec2 k;varying vec2 q;varying vec3 w;void main(){q=k;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fs:`varying vec2 q;varying vec3 w;void main(){vec3 c;if(q.y<.5){float r=floor(w.y/.9);float j=step(.04,fract(w.y/.9))*step(.02,fract(q.x/2.4+mod(r,2.)*.5));c=vec3(.13,.115,.10)*(.7+.5*h2(vec2(floor(q.x/2.4+mod(r,2.)*.5),r)))*(.6+.4*j);c+=vec3(1.,.6,.3)*.22*smoothstep(-3.,0.,w.y)*(.4+.6*pow(.5+.5*cos(q.x*.4),4.));}
  else{if(w.y>.15&&fract(q.x/.5)>.22&&w.y<1.02)discard;c=vec3(.26,.075,.05)*(.75+.3*step(.12,fract(q.x/3.)));c+=vec3(1.,.55,.25)*.12;if(w.y<-1.6)c+=vec3(.35,.5,1.)*.55;}
  gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}`})));
}
function landmarks(scene){
 const an=[];
 // Navy Pier wheel
 {const g=new T.Group(),p=[],c=[],R=27,add=(a,b,k)=>{p.push(...a,...b);c.push(...k,...k)};for(let i=0;i<42;i++){const a=i/42*6.2832,b=(i+1)/42*6.2832,C=q=>[Math.cos(q),Math.sin(q)],[x,y]=C(a),[X,Y]=C(b);const k=new T.Color().setHSL(i/42,.9,.6).toArray();
   for(const z of[-2,2]){add([x*R,y*R,z],[X*R,Y*R,z],k);add([x*R*.92,y*R*.92,z],[X*R*.92,Y*R*.92,z],k);add([x*2,y*2,z],[x*R,y*R,z],[k[0]*.5,k[1]*.5,k[2]*.5])}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));const w=new T.LineSegments(q,new T.LineBasicMaterial({vertexColors:true}));
  const pods=new T.InstancedMesh(new T.BoxGeometry(2.6,2.6,3),new T.MeshBasicMaterial({color:0xbfe6ff}),42),m=new T.Matrix4();
  const leg=(x,z)=>{const l=new T.Mesh(new T.BoxGeometry(1.2,36,1.2),new T.MeshBasicMaterial({color:0x59698a}));l.position.set(x/2,-15.5,z);l.rotation.z=Math.atan2(x,31);g.add(l)};for(const z of[-4,4]){leg(-18,z);leg(18,z)}
  g.add(w,pods);g.position.set(1685.5,32,-1076);g.rotation.y=.1;scene.add(g);an.push(t=>{w.rotation.z=t*.05;for(let i=0;i<42;i++){const a=i/42*6.2832+t*.05;m.setPosition(Math.cos(a)*(R+1.6),Math.sin(a)*(R+1.6),0);pods.setMatrixAt(i,m)}pods.instanceMatrix.needsUpdate=true})}
 // The Bean
 {const g=new T.SphereGeometry(1,40,24),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);P.setXYZ(i,x*6.4,(y<0?y*(.55+.45*x*x*0)+.35*(1-z*z)*(1-x*x):y)*5,z*10)}g.computeVertexNormals();
  const m=new T.Mesh(g,mat({dt:true,dw:true,side:T.FrontSide,vs:`varying vec3 w,n;void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fs:`varying vec3 w,n;void main(){vec3 v=normalize(w-cameraPosition),r=reflect(v,normalize(n));vec3 c=haze(vec3(r.x,abs(r.y),r.z))*1.6+vec3(.05,.06,.09);
   float az=atan(r.z,r.x),e=r.y;float h=.12+.42*h1(floor(az*9.)+3.);if(e>0.&&e<h){vec2 g=vec2(az*90.,e*70.);c=vec3(.05,.055,.08)+vec3(1.,.8,.5)*step(.6,h2(floor(g)))*.7;}if(e<0.)c=vec3(.16,.13,.10)+vec3(1.,.7,.4)*.25*pow(.5+.5*sin(az*20.),4.);
   c+=vec3(.6,.65,.8)*pow(1.-abs(dot(v,n)),3.)*.6;gl_FragColor=vec4(c,1.);}`}));m.position.set(373,5,-73);scene.add(m)}
 // Buckingham Fountain: water jets as points
 {const N=1500,p=[];for(let i=0;i<N;i++)p.push(Math.random(),Math.random(),Math.random());const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const m=new T.Points(g,mat({dt:true,blending:T.AdditiveBlending,uniforms:{px:U.px},vs:`uniform float t,px;varying vec3 c;void main(){float q=fract(position.x+t*(position.z>.35?.32:.2)),a=position.y*6.2832;vec3 p;if(position.z>.35){a=floor(position.y*32.)/32.*6.2832;float r=mix(20.,5.,q);p=vec3(cos(a)*r,12.*4.*q*(1.-q)+1.+3.*q,sin(a)*r);}else p=vec3(cos(a)*q*4.,4.+42.*4.*q*(1.-q)*.9,sin(a)*q*4.);
   vec4 v=viewMatrix*vec4(p+vec3(734.,0.,690.),1.);c=mix(vec3(.5,.75,1.),.5+.5*cos(t*.3+vec3(0.,2.,4.)+q),.45)*.5;gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*1.6/-v.z,1.5,40.);}`,fs:`varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*exp(-d*d*3.)*(1.-smoothstep(.8,1.,d)),1.);}`}));m.frustumCulled=false;m.renderOrder=6;scene.add(m)}
 // 'L' trains circling the Loop
 {const Q=[[133,-411],[133,577],[-497,577],[-497,-411]],L=[988,630,988,630],tot=3236,N=36,im=new T.InstancedMesh(new T.BoxGeometry(2.9,3.4,14),mat({dt:true,dw:true,side:T.FrontSide,vs:`varying vec3 p,w;void main(){p=position;w=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fs:`varying vec3 p,w;void main(){float s=step(1.4,abs(p.x));float wn=s*step(-.2,p.y)*step(p.y,1.1)*step(.18,fract(p.z/1.9));vec3 c=mix(vec3(.30,.32,.36),vec3(1.,.93,.75),wn);gl_FragColor=vec4(fog(c,w,cameraPosition),1.);}`}),N),m=new T.Matrix4(),r=new T.Matrix4();im.frustumCulled=false;scene.add(im);
  an.push(t=>{for(let i=0;i<N;i++){let d=(t*11+Math.floor(i/6)*tot/6+(i%6)*14.7)%tot,k=0;while(d>L[k])d-=L[k++];const a=Q[k],b=Q[(k+1)%4],f=d/L[k];m.makeTranslation(a[0]+(b[0]-a[0])*f,8.6,a[1]+(b[1]-a[1])*f);r.makeRotationY(k%2?Math.PI/2:0);m.multiply(r);im.setMatrixAt(i,m)}im.instanceMatrix.needsUpdate=true})}
 return t=>an.forEach(f=>f(t));
}
