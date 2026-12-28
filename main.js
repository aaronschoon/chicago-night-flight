import * as T from 'three';
import {buildCity,U,GLSL} from './city.js?v=5';
import {buildStreet} from './street.js?v=5';
import {buildJets} from './jets.js?v=5';
import {SHIPS,shipMat,buildBeasts} from './aliens.js?v=5';
import {buildRuin} from './ruin.js?v=5';
import {buildRadar} from './radar.js?v=5';
import {loadKaiju,buildKaiju} from './kaiju.js?v=5';
import {Score,bake} from './music.js?v=3';
T.ColorManagement.enabled=false;
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a),clamp=T.MathUtils.clamp;
$('stars').innerHTML='<svg viewBox="-10 -10 20 20"><path d="M0-10 2.9-5 8.7-5 5.8 0 8.7 5 2.9 5 0 10-2.9 5-8.7 5-5.8 0-8.7-5-2.9-5Z"/></svg>'.repeat(4);
const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});ren.outputColorSpace=T.LinearSRGBColorSpace;ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.xr.enabled=true;ren.xr.setReferenceSpaceType('local-floor');ren.xr.setFoveation(1);ren.xr.setFramebufferScaleFactor(/Quest 3/.test(navigator.userAgent)?.95:.8);document.body.prepend(ren.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.3,40000),rig=new T.Group();cam.rotation.order='YXZ';rig.add(cam);scene.add(rig);
const size=()=>{ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?84:70;cam.updateProjectionMatrix();U.px.value=innerHeight*ren.getPixelRatio()*.7};addEventListener('resize',size);size();
const HEADSET=/OculusBrowser|Quest/.test(navigator.userAgent),HOME=V(1750,150,620),HYAW=1.13;
// ---------- state
const S={mode:'menu',wave:0,score:0,city:100,hp:100,hurt:0,flash:0,best:0,vig:true,next:0,over:false,found:new Set()};
try{S.best=+localStorage.chiBest||0}catch{}
let city,street,jets,beasts,ruin,radar,giant=null,time=0;const vel=V(),head=V(),keys={},look={yaw:HYAW,pitch:-.03};rig.position.copy(HOME);
const LM=[['Willis Tower','The city\'s tallest building since 1974',-676,369,470],['875 North Michigan','Still called the Hancock. Its X braces carry the wind load',391,-1868,385],['Marina City','The corncob towers from the 1960s, with parking on the lower floors',-84,-676,205],['Trump Tower','Steps back in tiers to match its neighbors\' heights',104,-761,300],['Aon Center','A straight white shaft beside Millennium Park',515,-363,375],['Cloud Gate','Better known as the Bean',373,-73,45],['Buckingham Fountain','Its center jet can shoot about 150 feet up',734,690,80],['Navy Pier wheel','It turns out over the lake',1685,-1076,85],['Board of Trade','A 1930 Art Deco tower at the foot of LaSalle Street',-346,520,215],['Wrigley Building','White terra cotta, floodlit at night',249,-851,160],['Soldier Field','Home of the Bears',930,2205,85],['Museum Campus','Adler Planetarium, out at the end of the point',1757,1734,70]];
// ---------- effects: GPU particles, bolts, markers
const add=(vs,fs,o={})=>new T.ShaderMaterial({uniforms:{t:U.t,px:U.px,...o.u},vertexShader:'uniform float t,px;'+vs,fragmentShader:'uniform float t;'+GLSL+fs,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:o.dt??true,side:T.DoubleSide});
const NP=9000,pg=new T.BufferGeometry(),pa={position:new Float32Array(NP*3),v:new Float32Array(NP*3),c:new Float32Array(NP*3),k:new Float32Array(NP*3).fill(-99)};for(const n in pa){const a=new T.BufferAttribute(pa[n],3);a.setUsage(T.DynamicDrawUsage);pg.setAttribute(n,a)}
const parts=new T.Points(pg,add(`attribute vec3 v,c,k;varying vec3 C;void main(){float a=t-k.x,q=a/k.y;vec3 p=position+v*(1.-exp(-a*1.6))/1.6-vec3(0,4.*a*a,0);vec4 e=viewMatrix*vec4(p,1.);C=c*(1.-q)*(1.-q);gl_Position=(q<0.||q>1.)?vec4(2,2,2,1):projectionMatrix*e;gl_PointSize=clamp(px*k.z*(.5+q)/-e.z,1.5,220.);}`,`varying vec3 C;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(C*exp(-d*d*4.)*(1.-smoothstep(.8,1.,d)),1.);}`));parts.frustumCulled=false;parts.renderOrder=8;scene.add(parts);
let pi=0;const _d=V();
function burst(p,n,sp,sz,life,col){for(let i=0;i<n;i++){const j=pi*3;_d.randomDirection().multiplyScalar(sp*Math.random());pa.position.set([p.x,p.y,p.z],j);pa.v.set([_d.x,_d.y,_d.z],j);const b=R(.5,1.2);pa.c.set([col[0]*b,col[1]*b,col[2]*b],j);pa.k.set([time,life*R(.5,1),sz*R(.4,1.2)],j);pi=(pi+1)%NP}for(const n in pa)pg.attributes[n].needsUpdate=true}
// thick smoke: drawn over the scene rather than added to it, lit orange from below while young
const NS=900,sg=new T.BufferGeometry(),sa={position:new Float32Array(NS*3),v:new Float32Array(NS*3),k:new Float32Array(NS*4).fill(-99)};for(const n in sa){const a=new T.BufferAttribute(sa[n],n==='k'?4:3);a.setUsage(T.DynamicDrawUsage);sg.setAttribute(n,a)}
const smoke=new T.Points(sg,new T.ShaderMaterial({uniforms:{t:U.t,px:U.px},transparent:true,depthWrite:false,vertexShader:`uniform float t,px;attribute vec3 v;attribute vec4 k;varying float q,h,s;void main(){float a=t-k.x;q=a/k.y;h=k.w;s=k.x*7.+position.x;vec3 p=position+v*(1.-exp(-a*.9))/.9+vec3(3.*a,min(a,6.)*5.,0.);vec4 e=viewMatrix*vec4(p,1.);gl_Position=(q<0.||q>1.)?vec4(2,2,2,1):projectionMatrix*e;gl_PointSize=clamp(px*k.z*(.45+1.3*sqrt(max(q,0.)))/-e.z,1.,420.);}`,fragmentShader:`varying float q,h,s;uniform float t;`+GLSL+`void main(){vec2 u=gl_PointCoord-.5;float d=length(u)*2.;float n=vn(u*5.+s)*.6+vn(u*11.-s)*.4;float a=smoothstep(1.,.25,d+(.5-n)*.7)*smoothstep(0.,.08,q)*(1.-q)*.62;if(a<.01)discard;vec3 c=mix(vec3(.085,.075,.075),vec3(.03,.03,.036),n)+vec3(1.,.36,.08)*h*exp(-q*7.)*n+vec3(.13,.07,.04)*smoothstep(.3,-.5,-u.y)*.5;gl_FragColor=vec4(c,a);}`}));smoke.frustumCulled=false;smoke.renderOrder=7.6;scene.add(smoke);
let si=0;function fume(p,n,sp,sz,life,hot=.6){for(let i=0;i<n;i++){_d.randomDirection().multiplyScalar(sp*Math.random());sa.position.set([p.x+_d.x*.3,p.y+_d.y*.2,p.z+_d.z*.3],si*3);sa.v.set([_d.x,Math.abs(_d.y)*.7,_d.z],si*3);sa.k.set([time,life*R(.6,1),sz*R(.6,1.3),hot],si*4);si=(si+1)%NS}for(const n in sa)sg.attributes[n].needsUpdate=true}
const boom=(p,s=1)=>{fume(p,Math.ceil(3*s),14*s,16*s**.6,2.6,.8);burst(p,Math.min(400,70*s),75*s**.6,9*s**.6,1.5,[1,.55,.18]);burst(p,30*s**.5,130*s**.5,3,1.1,[1,.25,.12]);burst(p,4,2,75*s**.7,.35,[1,.9,.7])};
const blast=(p,s=1)=>{fume(p,Math.ceil(5*s),34*s,46*s**.7,5.5,1);burst(p,Math.min(90,26*s),46*s,24*s**.7,2.1,[1,.42,.10]);burst(p,14*s,20*s,34*s**.7,1.1,[1,.72,.35]);burst(p,24*s,150*s**.5,3.5,1.5,[1,.55,.2]);burst(p,3,2,90*s**.7,.3,[1,.9,.7])};
const NB=160,bolts=new T.InstancedMesh(new T.SphereGeometry(.7,8,6),new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false}),NB),bl=[];bolts.frustumCulled=false;bolts.renderOrder=7;scene.add(bolts);
for(let i=0;i<NB;i++){bl.push({on:false,p:V(),v:V(),life:0,foe:false});bolts.setColorAt(i,new T.Color(1,1,1))}
const _m=new T.Matrix4(),_q=new T.Quaternion(),_s=V(),Z=V(0,0,1),ZERO=new T.Matrix4().makeScale(0,0,0);
function shoot(p,dir,sp,foe){const b=bl.find(b=>!b.on);if(!b)return;b.on=true;b.p.copy(p);b.v.copy(dir).multiplyScalar(sp);b.life=foe?6:1.7;b.foe=foe;b.i=bl.indexOf(b);bolts.setColorAt(b.i,foe?new T.Color(1,.22,.06):new T.Color(.35,.8,1));bolts.instanceColor.needsUpdate=true}
const NM=120,mg=new T.BufferGeometry(),mp=new Float32Array(NM*3),mk=new Float32Array(NM);mg.setAttribute('position',new T.BufferAttribute(mp,3));mg.setAttribute('k',new T.BufferAttribute(mk,1));
const marks=new T.Points(mg,add(`attribute float k;varying float K;void main(){K=k;vec4 e=viewMatrix*vec4(position,1.);gl_Position=k<.5?vec4(2,2,2,1):projectionMatrix*e;gl_PointSize=clamp(px*(k>2.5?14.:46.)/-e.z,px*(k>2.5?.012:.02),px*.16);}`,`varying float K;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float d=max(p.x,p.y),e=min(p.x,p.y);float a=step(.82,d)*step(.5,e+.02);gl_FragColor=vec4((K>2.5?vec3(1.,.75,.6)*.6:K>1.5?vec3(1.,.55,.1):vec3(1.,.16,.12))*a*.85,1.);}`,{dt:false}));marks.frustumCulled=false;marks.renderOrder=9;scene.add(marks);
// ---------- aliens
const geos={};
const beamMat=add(`varying vec2 q;varying float y;void main(){q=uv;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 q;varying float y;void main(){float b=.35+.35*sin(q.y*90.+t*30.)+.3*sin(q.x*40.+t*12.);gl_FragColor=vec4(vec3(1.,.10,.05)*b*.7,1.);}`);
const beamGeo=new T.CylinderGeometry(3,9,1,20,1,true).translate(0,-.5,0);
const foes=[];let mother=null;
function spawn(type,pos){const f={type,p:pos.clone(),v:V(),goal:V(),next:0,fire:R(2,5),hit:0,spin:R(0,6)};
 const s={scout:[9,1,100],bomber:[19,5,250],core:[17,14,500],mother:[230,1e9,5000],drop:[17,7,400]}[type];f.r=s[0];f.hp=s[1];f.pts=s[2];
 f.m=new T.Mesh(geos[type]||=SHIPS[type](),shipMat(type==='mother'));if(type==='core'){const h=new T.Mesh(new T.SphereGeometry(1.25,16,12),add(`varying vec3 n,v;void main(){vec4 e=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=e.xyz;gl_Position=projectionMatrix*e;}`,`varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(1.,.10,.04)*(.15+f*f)*(1.+.4*sin(t*6.)),1.);}`));f.m.add(h)}
 f.m.scale.setScalar(f.r);
 if(type==='bomber'){f.beam=new T.Mesh(beamGeo,beamMat);f.beam.visible=false;f.beam.renderOrder=7;scene.add(f.beam);const l=[LM[0],LM[1],LM[3],LM[4],LM[8],LM[9]][foes.filter(x=>x.type==='bomber').length%6];f.tg=V(l[2],city.topAt(l[2],l[3])||l[4]-30,l[3])}
 f.m.position.copy(f.p);scene.add(f.m);foes.push(f);return f}
function drop(f){if(f.m){scene.remove(f.m);f.m.material.dispose()}if(f.beam)scene.remove(f.beam);const i=foes.indexOf(f);if(i>=0)foes.splice(i,1)}
function clearFoes(){while(foes.length)drop(foes[0]);mother=null;for(const b of bl)b.on=false;beasts?.clear();giant?.clear();ruin?.restore()}
// the last fight: one skyscraper-sized monster, four glowing wounds
function finale(){S.next=0;S.hp=S.city=100;S.wave=Math.max(S.wave,6);giant.start();for(let i=0;i<4;i++){const a=R(0,6.3);spawn('scout',V(1200+Math.cos(a)*900,R(350,600),170+Math.sin(a)*900))}toast('It is here','Destroy the four glowing wounds on its body',8);jets.call(4);sfx.siren()}
function won(){S.won=S.over=true;S.score+=10000;S.best=Math.max(S.best,S.score);try{localStorage.chiBest=S.best}catch{}for(const f of foes.slice())killFoe(f);score?.fanfare();toast('You saved Chicago','The monster is dead. Score '+S.score+'. Press '+(ren.xr.isPresenting?'A':'R')+' to play again',1e9)}
function wave(){if(S.wave>=5||S.final){S.wave=6;return finale()}const w=++S.wave,boss=w%5===0;S.next=0;S.hp=100;S.city=Math.min(100,S.city+15);
 const ns=Math.min(20,3+w*2),nb=boss?1:Math.min(6,w-1);
 for(let i=0;i<ns;i++){const a=R(0,6.3);spawn('scout',V(300+Math.cos(a)*R(1500,2200),R(350,800),-200+Math.sin(a)*R(1500,2200)))}
 for(let i=0;i<nb;i++){const a=R(0,6.3);spawn('bomber',V(Math.cos(a)*3200,R(700,1000),Math.sin(a)*3200))}
 const nd=Math.min(4,1+Math.floor(w/2));for(let i=0;i<nd;i++)landing(i);if(w%3===0)beasts.titan();
 if(boss){mother=spawn('mother',V(150,2400,-250));for(let i=0;i<6;i++){const c=spawn('core',V());c.k=i;c.hp+=w}toast('Mothership','Destroy its six glowing cores')}
 else toast('Wave '+w,w===1?'Something is landing in the streets. Two jets are here to help':w%3===0?'Something huge is walking out of the lake':'They are landing. Hit the dropships before they open');jets.call(boss?6:Math.min(6,2+Math.floor(w/2)*2));sfx.siren()}
// a dropship picks a street crossing, sets down, lets them out, then leaves
let spots=null;
function landing(i){if(!spots){spots=[];for(const st of street.streets)if(st.cl===1&&st.w>=11)for(const q of st.x){const p=street.at(st,q);if(Math.abs(p[0])<800&&p[1]>-1900&&p[1]<1200&&city.topAt(p[0],p[1])<=12&&!city.inWater(p[0],p[1]))spots.push(p)}}
 let best=null;for(let k=0;k<12&&spots.length;k++){const p=spots[Math.floor(Math.random()*spots.length)],d=Math.abs(Math.hypot(p[0]-head.x,p[1]-head.z)-420);if(!best||d<best[0])best=[d,p]}
 if(!best)return;const p=best[1],a=R(0,6.3),f=spawn('drop',V(p[0]+Math.cos(a)*1300,R(600,900),p[1]+Math.sin(a)*1300));f.land=V(p[0],20,p[1]);f.stage=0;f.wait=i*4}
function startInvasion(){clearFoes();Object.assign(S,{mode:'war',wave:0,score:0,city:100,hp:100,over:false,won:false,final:false,next:time+5});toast('They\'re coming','Lasers ready');rings.visible=false;jets.call(2)}
function startFinale(){startInvasion();S.final=true;S.next=time+3;toast('Something is rising from the lake','Look toward the shore')}
function startFree(){clearFoes();Object.assign(S,{mode:'free',hp:100,next:0,over:false,won:false,final:false});rings.visible=true;jets.call(2);toast('Welcome to Chicago','Fly through the glowing rings to find '+LM.length+' landmarks')}
function killFoe(f,by){if(f.type==='weak'){S.score+=f.pts;foes.splice(foes.indexOf(f),1);const n=giant.lose(f);toast(n?n+(n>1?' wounds left':' wound left'):'It is going down',n?'It is getting angrier':'Get clear');return}S.score+=by?f.pts/2:f.pts;if(f.type==='beast'||f.type==='titan'){beasts.die(f);const big=f.type==='titan';burst(f.p,big?160:14,big?50:14,big?14:3,big?2.5:.9,[.42,.38,.36]);burst(f.p,big?60:6,big?60:18,big?5:1.6,.8,[1,.3,.1]);if(big){sfx.roar(f.p,2);toast('The giant is down','')}else sfx.screech(f.p);foes.splice(foes.indexOf(f),1);return}boom(f.p,f.type==='scout'?1:f.type==='bomber'?2.4:3);sfx.boom(f.p,f.type==='scout'?1:2);
 if(f.type==='core'&&!foes.some(x=>x!==f&&x.type==='core')){const m=mother;mother=null;S.score+=m.pts;for(let i=0;i<14;i++)setTimeout(()=>{const p=m.p.clone().add(V(R(-190,190),R(-40,60),R(-190,190)));boom(p,5);sfx.boom(p,3)},i*130);setTimeout(()=>drop(m),1500);toast('Mothership destroyed','Chicago is still standing')}
 drop(f)}
const _a=V(),_b=V(),_c=V(),_e=V();
function segHit(p,d,c,r){_a.subVectors(c,p);const l=d.length(),k=clamp(_a.dot(d)/(l*l||1),0,1);return _a.addScaledVector(d,-k).lengthSq()<r*r}
function aliens(dt){
 for(const f of foes.slice()){if(!f.m)continue;f.hit=Math.max(0,f.hit-dt*6);if(f.type!=='mother'&&f.type!=='core'&&f.p.distanceTo(head)<170&&time>wail){wail=time+R(3.5,6);sfx.wail(f.p)}f.m.material.uniforms.hit.value=f.hit;
  if(f.type==='mother'){f.p.y+=((mother?640:500)-f.p.y)*dt*.25;f.m.position.copy(f.p);f.m.rotation.y+=dt*.05;if(mother&&f.p.y<800&&!S.over){S.city-=dt*.35;if((f.fire-=dt)<0){f.fire=.9;_a.set(R(-150,150),-60,R(-150,150)).add(f.p);_b.copy(head).sub(_a).normalize();shoot(_a,_b,190,true)}}continue}
  if(f.type==='core'){if(!mother)continue;const a=f.k/6*6.2832+mother.m.rotation.y;f.p.set(mother.p.x+Math.cos(a)*150,mother.p.y-32,mother.p.z+Math.sin(a)*150);f.m.position.copy(f.p);f.m.rotation.y+=dt*2;continue}
  if(f.type==='scout'){if(time>f.next){f.next=time+R(1.5,3.5);if(Math.random()<.25)f.goal.set(R(-900,900),R(150,400),R(-1500,900));else f.goal.randomDirection().multiplyScalar(R(90,230)).add(head)}
   _b.subVectors(f.goal,f.p);const l=_b.length();_b.multiplyScalar(Math.min(85+S.wave*3,l*1.2)/(l||1))}
  else if(f.type==='drop'){if((f.wait-=dt)>0)_b.set(0,0,0);else{_b.copy(f.land);if(f.stage===0&&Math.hypot(f.p.x-f.land.x,f.p.z-f.land.z)>30)_b.y=Math.max(city.topAt(f.p.x,f.p.z)+60,260);if(f.stage===2)_b.y=1400;_b.sub(f.p);const l=_b.length();if(f.stage===0&&l<3){f.stage=1;f.open=2.2;sfx.boom(f.p,1.5);dust(_c.set(f.land.x,1,f.land.z))}if(f.stage===1&&(f.open-=dt)<0){f.stage=2;beasts.release(f.land.x,f.land.z,6+Math.min(8,S.wave*2),S.wave);sfx.roar(f.p,.7)}if(f.stage===2&&f.p.y>1150){drop(f);continue}_b.multiplyScalar(Math.min(f.stage===2?60:95,l*.9)/(l||1))}}
  else{_b.set(f.tg.x,f.tg.y+110,f.tg.z).sub(f.p);const l=_b.length();_b.multiplyScalar(Math.min(70,l*.8)/(l||1))}
  f.v.lerp(_b,1-Math.exp(-dt*1.7));
  _c.copy(f.p).addScaledVector(f.v,.7);const g=Math.max(city.topAt(_c.x,_c.z),city.topAt(f.p.x,f.p.z))+f.r;if(f.type!=='drop'&&f.p.y<g+6)f.v.y=Math.max(f.v.y,Math.min(120,(g+12-f.p.y)*3));if(f.type!=='drop'&&f.p.y<25)f.v.y=30;
  f.p.addScaledVector(f.v,dt);f.m.position.copy(f.p);f.spin+=dt*2.2;{_a.copy(f.type==='scout'?head:_c.copy(f.p).add(f.v)).sub(f.p);if(f.type!=='scout')_a.y=0;if(_a.lengthSq()>4){_o.position.copy(f.p);_o.lookAt(_a.add(f.p));_o.rotateZ(Math.sin(time*.9+f.spin*.1)*.35*(f.type==='scout'?1:.2));f.m.quaternion.slerp(_o.quaternion,1-Math.exp(-dt*3))}if((f.sm=(f.sm||0)-dt)<0){f.sm=.09;fume(f.p,1,3,f.r*.9,2.2,.12)}}
  if(S.over)continue;
  if(f.type!=='drop'&&(f.fire-=dt)<0){const d=f.p.distanceTo(head);f.fire=R(1.6,3.6)/(1+S.wave*.05);if(d<700&&!respawn){_b.copy(head).addScaledVector(vel,d/170*.7).sub(f.p).normalize();_b.x+=R(-.03,.03);_b.y+=R(-.03,.03);_b.normalize();shoot(_c.copy(f.p).addScaledVector(_b,f.r+2),_b,170,true);sfx.foe(f.p)}}
  if(f.beam){const on=Math.hypot(f.p.x-f.tg.x,f.p.z-f.tg.z)<25&&f.p.y<f.tg.y+150;f.beam.visible=on;if(on){f.beam.position.copy(f.p);f.beam.scale.y=Math.max(1,f.p.y-f.tg.y);S.city-=dt*.8;if(Math.random()<dt*14)burst(_c.set(f.tg.x+R(-8,8),f.tg.y+2,f.tg.z+R(-8,8)),4,26,8,1.6,[1,.5,.15])}}
 }
 let i=0;for(const f of foes){if(i>=NM)break;if(f.type==='mother')continue;f.p.toArray(mp,i*3);mk[i++]=f.type==='beast'?3:f.type==='scout'?1:2}while(i<NM)mk[i++]=0;mg.attributes.position.needsUpdate=mg.attributes.k.needsUpdate=true;
 for(let j=0;j<NB;j++){const b=bl[j];if(b.on){_e.copy(b.v).multiplyScalar(dt);b.life-=dt;
   if(b.foe){if(segHit(b.p,_e,head,3.2)&&!S.over){b.on=false;hurt(9)}}
   else for(const f of foes)if(f.type!=='mother'&&segHit(b.p,_e,f.p,f.r*1.15+2)){b.on=false;f.hit=1;burst(b.p,8,30,3,.4,[1,.6,.5]);if(--f.hp<=0)killFoe(f);else sfx.tick();break}
   if(b.on&&!b.foe&&giant.S.active&&giant.blocks(b.p,_e)){b.on=false;burst(b.p,5,22,2.5,.4,[.5,.4,.3])}
   if(b.on){for(let q=1;q<=3;q++){_c.copy(b.p).addScaledVector(_e,q/3);if(city.solidAt(_c.x,_c.y,_c.z)){b.on=false;burst(_c,7,18,2.5,.6,b.foe?[1,.3,.1]:[.4,.75,1]);break}}b.p.add(_e)}
   if(b.life<0)b.on=false}
  if(b.on){_q.setFromUnitVectors(Z,_b.copy(b.v).normalize());_m.compose(b.p,_q,b.foe?_s.set(1.3,1.3,9):_s.set(.35,.35,16));bolts.setMatrixAt(j,_m)}else bolts.setMatrixAt(j,ZERO)}
 bolts.instanceMatrix.needsUpdate=true;
 if(S.mode==='war'&&!S.over){if(S.city<=0){S.over=true;S.city=0;S.best=Math.max(S.best,S.score);try{localStorage.chiBest=S.best}catch{}toast('Chicago has fallen','Score '+S.score+'. Best '+S.best+'. Press '+(ren.xr.isPresenting?'A':'R')+' to try again',1e9)}
  else if(S.next){if(time>S.next)wave()}else if(!foes.length&&!giant.S.active){S.next=time+6;S.score+=S.wave*200;score?.fanfare();toast('Wave '+S.wave+' cleared',S.wave>=5?'Something enormous is moving in the lake':'Next wave in a few seconds')}}
}
let respawn=0,wail=0;const _o=new T.Object3D(),dust=(p,wet)=>{burst(p,40,34,11,1.8,wet?[.20,.26,.32]:[.26,.20,.15]);if(!wet)fume(p,6,42,34,4,.1)};
function hurt(n){if(respawn||S.mode!=='war')return;S.hp-=n;S.hurt=time;S.flash=1;sfx.hit();pulse('left',.7,80);pulse('right',.7,80);if(S.hp<=0){boom(head,2);S.city=Math.max(1,S.city-10);respawn=time+2.2;toast('Shot down','Back over the lake in a moment')}}
// ---------- rings for free flight
const rings=new T.Group();rings.visible=false;scene.add(rings);
function label(txt){const c=document.createElement('canvas');c.width=1024;c.height=160;const g=c.getContext('2d');g.font='900 104px "Big Shoulders Display",Impact,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.shadowColor='#000';g.shadowBlur=14;g.fillText(txt,512,115);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(150,23,1);return s}
function mkRings(){LM.forEach((l,i)=>{const g=new T.Group(),m=new T.Mesh(new T.TorusGeometry(17,.8,10,48),new T.MeshBasicMaterial({color:0x8fd0ee}));g.add(m);const s=label(l[0]);s.position.y=33;g.add(s);let y=l[4];g.position.set(l[2],y,l[3]);g.userData={i,m};rings.add(g)})}
// ---------- sound, all synthesised
let ac,wind,noise,score;const sfx={};
function audio(){if(ac){ac.resume();return}try{ac=new AudioContext()}catch{return}
 const n=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=n;const s=ac.createBufferSource();s.buffer=n;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=.6;const g=ac.createGain();g.gain.value=0;s.connect(f).connect(g).connect(ac.destination);s.start();const f2=ac.createBiquadFilter(),g2=ac.createGain(),s2=ac.createBufferSource();s2.buffer=n;s2.loop=true;s2.playbackRate.value=.7;f2.type='bandpass';f2.frequency.value=480;f2.Q.value=.5;g2.gain.value=0;s2.connect(f2).connect(g2).connect(ac.destination);s2.start();wind={f,g,g2};score=new Score(ac);
 const tune=()=>S.mode==='menu'?null:S.mode==='free'?'free':S.won?'free':S.over?'fall':!S.wave?'dread':mother||giant?.S.active?'boss':'war';
 setInterval(()=>{if(ac.state==='running')score.tick(tune())},60)}
document.addEventListener('visibilitychange',()=>{if(ac&&!ren.xr.isPresenting)document.hidden?ac.suspend():ac.resume()});
function music(){if(score)toast('Music '+(score.toggle()?'on':'off'),'',2)}
const tone=(a,b,l,v,ty='sawtooth')=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+l);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(g).connect(ac.destination);o.start();o.stop(t+l)};
// eerie voices: a falling two-note wail, a rattling screech, and a deep roar
const voice=(p,a,b,l,v,fq,q,vib)=>{if(!ac)return;const t=ac.currentTime,g=ac.createGain(),f=ac.createBiquadFilter(),k=v*vol(p);f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(fq,t);f.frequency.linearRampToValueAtTime(fq*.45,t+l);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(k,t+l*.25);g.gain.exponentialRampToValueAtTime(.0001,t+l);f.connect(g).connect(ac.destination);const L=ac.createOscillator(),D=ac.createGain();L.frequency.value=vib;D.gain.value=a*.06;L.connect(D);L.start();L.stop(t+l);for(const m of[1,1.06,1.498]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(a*m,t);o.frequency.exponentialRampToValueAtTime(b*m,t+l);D.connect(o.frequency);o.connect(f);o.start();o.stop(t+l)}};
sfx.wail=p=>voice(p,620,170,3.2,.30,900,3,5);let scr=0;sfx.screech=p=>{if(time<scr)return;scr=time+.35;voice(p,980,300,.8,.35,1900,2.2,33)};sfx.roar=(p,s)=>{voice(p,95,38,2.8,.9*s,420,1.1,17);voice(p,210,70,2.2,.4*s,800,2,23)};
const vol=p=>clamp(260/(p.distanceTo(head)+60),.06,1);
sfx.warn=()=>{tone(880,880,.12,.10,'square');setTimeout(()=>tone(880,880,.12,.10,'square'),190)};sfx.zap=()=>tone(1500,240,.13,.07);sfx.foe=p=>tone(420,130,.28,.09*vol(p),'square');sfx.tick=()=>tone(900,500,.06,.08,'square');sfx.hit=()=>tone(170,45,.35,.3);sfx.ring=()=>{tone(660,660,.35,.12,'sine');setTimeout(()=>tone(990,990,.6,.12,'sine'),120)};sfx.jet=d=>{if(!ac)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime,v=clamp(90/(d+60),.1,.5);s.buffer=noise;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(2600,t+.7);f.frequency.exponentialRampToValueAtTime(160,t+3);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.7);g.gain.exponentialRampToValueAtTime(.001,t+3.1);s.connect(f).connect(g).connect(ac.destination);s.start();s.stop(t+3.2)};sfx.missile=p=>sfx.boom(p,.3);sfx.honk=()=>{const f=[392,440,349][Math.floor(Math.random()*3)];tone(f,f,.22,.022,'square');tone(f*1.26,f*1.26,.22,.018,'square')};
sfx.siren=()=>{tone(300,620,1,.1,'triangle');setTimeout(()=>tone(620,300,1,.1,'triangle'),900)};
sfx.boom=(p,s)=>{if(!ac)return;const b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime,l=.7+s*.4;b.buffer=noise;f.type='lowpass';f.frequency.setValueAtTime(1400,t);f.frequency.exponentialRampToValueAtTime(60,t+l);g.gain.setValueAtTime(.55*vol(p)**.6,t);g.gain.exponentialRampToValueAtTime(.0001,t+l);b.connect(f).connect(g).connect(ac.destination);b.start(t,Math.random());b.stop(t+l)};
// ---------- HUD: page elements on a PC, a floating panel in VR
let tMsg='',tSub='',tEnd=0;function toast(a,b='',s=4.5){tMsg=a;tSub=b;tEnd=time+s;$('toast').textContent=a;const e=document.createElement('span');e.textContent=b;$('toast').append(e)}
const hc=document.createElement('canvas');hc.width=1024;hc.height=512;const hx=hc.getContext('2d'),ht=new T.CanvasTexture(hc),hp=new T.Mesh(new T.PlaneGeometry(1.5,.75),new T.MeshBasicMaterial({map:ht,transparent:true,depthTest:false,depthWrite:false}));hp.renderOrder=20;hp.visible=false;hp.position.set(0,-.12,-1.9);cam.add(hp);let hk='',ha=0;
function hud(xr){const war=S.mode==='war',sp=Math.round(vel.length()*2.237),left=foes.filter(f=>f.type!=='mother').length,top=S.mode==='free'?S.found.size+' of '+LM.length+' landmarks':(giant.S.active?'Giant: '+giant.left+(giant.left===1?' wound left':' wounds left'):'Wave '+Math.max(1,S.wave)+(left?', '+left+' left':''))+'   '+S.score,show=time<tEnd;
 if(!xr){$('spd').textContent=sp+' mph, '+Math.round(head.y*3.28)+' ft';$('sc').textContent=top;$('shl').hidden=$('cityl').hidden=!war;$('hp').style.width=Math.max(0,S.hp)+'%';$('ch').style.width=Math.max(0,S.city)+'%';$('toast').style.opacity=show?1:0;return}
 const k=[Math.round(sp/5),top,Math.round(S.hp/2),Math.round(S.city/2),show,tMsg,tSub].join();if(k!==hk&&time>ha){hk=k;ha=time+.12;const g=hx;g.clearRect(0,0,1024,512);g.shadowColor='#000';g.shadowBlur=8;g.fillStyle='#fff';g.textAlign='center';const F='"Big Shoulders Display",Impact,sans-serif';
  if(show){g.font='900 92px '+F;g.fillText(tMsg,512,100,1000);g.font='600 40px Barlow,sans-serif';g.fillText(tSub,512,160,1000)}
  g.font='600 46px '+F;g.textAlign='left';g.fillText(sp+' mph',30,420);g.textAlign='right';g.fillText(top,994,420);
  if(war){for(const [x,v,c] of[[30,S.hp,'#8fd0ee'],[674,S.city,'#5ef08a']]){g.fillStyle='#ffffff44';g.fillRect(x,440,320,16);g.fillStyle=c;g.fillRect(x,440,3.2*Math.max(0,v),16)}g.fillStyle='#fff';g.font='600 32px '+F;g.textAlign='left';g.fillText('Shield',30,495);g.textAlign='right';g.fillText('City',994,495)}
  ht.needsUpdate=true}}
// ---------- comfort shading and hit flash
const vg=new T.Mesh(new T.SphereGeometry(1,32,24),new T.ShaderMaterial({uniforms:{s:{value:0},r:{value:0}},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 d;uniform float s,r;void main(){float a=acos(clamp(-normalize(d).z,-1.,1.));float k=smoothstep(.95-s*.5,1.15-s*.5,a)*step(.01,s);float h=smoothstep(.3,1.,a)*r;gl_FragColor=vec4(vec3(.9,.06,.1)*h,max(k,h*.8));}`,side:T.BackSide,transparent:true,depthTest:false,depthWrite:false}));vg.renderOrder=19;vg.frustumCulled=false;cam.add(vg);
let rtx,rmesh=null;function mountRadar(){rtx=new T.CanvasTexture(radar.C);rmesh=new T.Mesh(new T.PlaneGeometry(.62,.62),new T.MeshBasicMaterial({map:rtx,transparent:true,opacity:.92,depthTest:false,depthWrite:false}));rmesh.renderOrder=20;rmesh.position.set(0,-.98,-1.72);rmesh.rotation.x=-.42;rmesh.visible=false;cam.add(rmesh)}
const arrow=new T.Mesh(new T.ConeGeometry(.018,.07,4).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xff5566,depthTest:false,transparent:true}));arrow.renderOrder=21;arrow.visible=false;arrow.position.set(0,-.3,-1);cam.add(arrow);
// ---------- controllers
const ctl={left:{sel:false},right:{sel:false}};
function wand(h){const g=new T.Group(),k=(ge,c,z)=>{const m=new T.Mesh(ge,new T.MeshBasicMaterial({color:c}));m.position.z=z;g.add(m);return m};
 if(h==='right'){k(new T.BoxGeometry(.035,.045,.17),0x2b3448,-.03);k(new T.BoxGeometry(.018,.018,.13),0xff4458,-.15);const l=new T.Line(new T.BufferGeometry().setFromPoints([V(0,0,-.22),V(0,0,-60)]),new T.LineBasicMaterial({color:0x7a2030,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));g.add(l)}
 else{k(new T.SphereGeometry(.028,16,12),0x2b3448,0);k(new T.ConeGeometry(.026,.09,16).rotateX(-Math.PI/2),0x8fd0ee,-.08)}return g}
for(let i=0;i<2;i++){const c=ren.xr.getController(i);rig.add(c);let hand;
 c.addEventListener('connected',e=>{hand=e.data.handedness;if(hand==='none')hand=i?'left':'right';ctl[hand]={sel:false,obj:c,src:e.data,ax:false,bx:false,st:false};c.clear();c.add(wand(hand))});
 c.addEventListener('disconnected',()=>{if(hand)ctl[hand]={sel:false};c.clear()});
 c.addEventListener('selectstart',()=>{if(hand)ctl[hand].sel=true;audio()});c.addEventListener('selectend',()=>{if(hand)ctl[hand].sel=false})}
const pulse=(h,a,ms)=>{try{ctl[h].src?.gamepad?.hapticActuators?.[0]?.pulse(a,ms)}catch{}};
const btn=(h,i)=>ctl[h].src?.gamepad?.buttons?.[i];
function turn(a){cam.getWorldPosition(head);rig.position.sub(head).applyAxisAngle(V(0,1,0),a).add(head);rig.rotation.y+=a}
let cool=0;
function fire(o,d){if(cool>0)return;cool=.13;let best=.075,tg=null;for(const f of foes){if(f.type==='mother')continue;_a.subVectors(f.p,o);if(f.n&&f.n.dot(_a)>_a.length()*.25)continue;const l=_a.length();if(l>1500)continue;const an=_a.addScaledVector(f.v,l/950).normalize().angleTo(d);if(an<best+f.r/l){best=an;tg=_c.copy(_a).clone()}}
 shoot(o,tg||d,950,false);sfx.zap();pulse('right',.35,30)}
// ---------- PC input
const cv=ren.domElement;let drag=false,firing=false,tfly=false;
const playing=()=>S.mode!=='menu'&&$('menu').hidden;
addEventListener('keydown',e=>{keys[e.code]=true;if(playing()&&/^(Space|Arrow)/.test(e.code))e.preventDefault();if(e.code==='KeyM'&&!e.repeat&&playing())music();if(e.code==='KeyR'&&S.mode==='war'&&playing())startInvasion();if(e.code==='Escape'&&playing()&&!document.pointerLockElement)menu()});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;firing=false});
const mv=(x,y,k)=>{look.yaw-=x*k;look.pitch=clamp(look.pitch-y*k,-1.5,1.5)};let lx,ly;
cv.addEventListener('pointerdown',e=>{if(!playing())return;drag=true;lx=e.clientX;ly=e.clientY;if(e.pointerType==='mouse'){firing=true;lock()}});
addEventListener('pointermove',e=>{if(document.pointerLockElement===cv)mv(e.movementX,e.movementY,.0022);else if(drag&&e.target===cv){mv(e.clientX-lx,e.clientY-ly,.004);lx=e.clientX;ly=e.clientY}});
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'||e.target===cv)drag=false;if(e.pointerType==='mouse')firing=false});
const lock=()=>{if(document.pointerLockElement!==cv)try{cv.requestPointerLock?.()?.catch?.(()=>{})}catch{}};
let locked=false;document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement===cv;if(locked&&!l&&playing())menu();locked=l});
for(const [id,f] of[['tfly',v=>tfly=v],['tfire',v=>firing=v]]){$(id).onpointerdown=()=>f(true);$(id).onpointerup=$(id).onpointercancel=$(id).onpointerleave=()=>f(false)}
function menu(){$('menu').hidden=false;$('hud').hidden=true;$('touch').className='';firing=false;$('binv').textContent=S.mode==='war'?'Restart defense':'Defend Chicago';$('bfly').textContent=S.mode==='menu'?'Just fly':S.mode==='free'?'Keep flying':'Just fly';if(S.mode==='war'&&!S.over){$('bfly').textContent='Resume'}}
function go(f){audio();const fresh=S.mode==='menu';if(fresh){rig.position.copy(HOME);look.yaw=HYAW;look.pitch=-.03;vel.set(0,0,0)}f?.();$('menu').hidden=true;$('hud').hidden=false;$('touch').className='on';if(matchMedia('(pointer:fine)').matches)lock()}
let vrOK=false,pick=null;
const resume=()=>S.mode==='free'||(S.mode==='war'&&!S.over)?null:startFree;
$('binv').onclick=()=>vrOK?enterVR(startInvasion):go(startInvasion);$('bfly').onclick=()=>vrOK?enterVR(resume()):go(resume());$('bboss').onclick=()=>vrOK?enterVR(startFinale):go(startFinale);$('bflat').onclick=()=>go(resume());
async function enterVR(f){pick=f;audio();$('msg').textContent='Starting VR. If the headset asks for permission, choose Allow.';try{const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking']});await ren.xr.setSession(s)}catch(e){$('msg').textContent='VR could not start ('+e.name+': '+e.message+'). Close other VR apps, reload this page and try again.'}}
ren.xr.addEventListener('sessionstart',()=>{cam.rotation.set(0,0,0);rig.rotation.y=look.yaw;if(S.mode==='menu')rig.position.copy(HOME);vel.set(0,0,0);if(pick){pick();toast('Hold the left trigger to fly',S.mode==='war'?'Point where you want to go. Right trigger shoots':'Point where you want to go. Press A for the alien invasion',9)}pick=null;$('menu').hidden=true;$('hud').hidden=true;if(city)city.mirror.visible=false});
ren.xr.addEventListener('sessionend',()=>{look.yaw=rig.rotation.y;cam.position.set(0,0,0);slow=0;size();menu()});
// ---------- storm for the last fight
const NR=1100,rnG=new T.BufferGeometry();{const p=new Float32Array(NR*6);for(let i=0;i<NR;i++){const x=Math.random(),y=Math.random(),z=Math.random();p.set([x,y,z,x,y,z],i*6)}rnG.setAttribute('position',new T.BufferAttribute(p,3));const e=new Float32Array(NR*2);for(let i=0;i<NR;i++)e[i*2+1]=1;rnG.setAttribute('e',new T.BufferAttribute(e,1))}
const rain=new T.LineSegments(rnG,new T.ShaderMaterial({uniforms:{t:U.t,o:{value:head}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute float e;uniform float t;uniform vec3 o;varying float a;void main(){vec3 s=vec3(70.,60.,70.),p=position*s;p.y-=t*(46.+14.*position.x);p.x+=t*6.;p=mod(p-o,s)-s*.5+o;p+=vec3(-.16,1.3,0.)*e;a=(1.-e)*.16+.03;a*=smoothstep(35.,8.,distance(p,o))*smoothstep(1.5,4.,distance(p,o));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(vec3(.62,.72,.85)*a,1.);}'}));rain.frustumCulled=false;rain.renderOrder=7.8;rain.visible=false;scene.add(rain);
let bolt=0,nb=0;function storm(dt){const on=S.mode==='war'&&giant.S.active;rain.visible=on;if(on&&time>nb){nb=time+R(5,12);bolt=1;setTimeout(()=>sfx.boom(_a.copy(head).add(V(0,60,0)),6),R(300,1200))}bolt=Math.max(0,bolt-dt*1.7);U.fz.value=bolt*(.55+.45*Math.sin(time*47))}
// soft glow on flat screens (the headset draws straight to its own display)
const FQ=new T.Mesh(new T.PlaneGeometry(2,2)),FC=new T.OrthographicCamera(-1,1,1,-1,0,1),FV='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fm=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:FV,fragmentShader:'varying vec2 q;'+f,depthTest:false,depthWrite:false});FQ.frustumCulled=false;let rts=null,bloomOn=!HEADSET;
const M1=fm({a:{value:null},p:{value:new T.Vector2()}},'uniform sampler2D a;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=texture2D(a,q+p*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb;c+=min(s,vec3(3.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.55,1.1,l),1.);}'),M2=fm({a:{value:null},p:{value:new T.Vector2()}},'uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,q).rgb*.2;for(int i=1;i<5;i++){float w=.2*exp(-float(i*i)*.12);c+=(texture2D(a,q+p*float(i)*1.4).rgb+texture2D(a,q-p*float(i)*1.4).rgb)*w;}gl_FragColor=vec4(c*.72,1.);}'),
 M3=fm({a:{value:null},b:{value:null},c:{value:null},t:U.t},'uniform sampler2D a,b,c;uniform float t;void main(){vec3 o=texture2D(a,q).rgb+texture2D(b,q).rgb*.55+texture2D(c,q).rgb*.75;o=mix(o,1.-exp(-o*1.25),smoothstep(.6,1.4,max(o.r,max(o.g,o.b))));vec2 u=q-.5;o*=1.-dot(u,u)*.55;o+=(fract(sin(dot(q*991.+t,vec2(12.98,78.2)))*43758.5)-.5)*.012;gl_FragColor=vec4(o,1.);}');
function present(){if(ren.xr.isPresenting||!bloomOn)return ren.render(scene,cam);const s=ren.getDrawingBufferSize(new T.Vector2());if(!rts||rts[0].width!==s.x||rts[0].height!==s.y){rts?.forEach(r=>r.dispose());const o={type:T.HalfFloatType,depthBuffer:false};rts=[new T.WebGLRenderTarget(s.x,s.y,{type:T.HalfFloatType,samples:4})];for(const d of[4,4,12,12])rts.push(new T.WebGLRenderTarget(Math.ceil(s.x/d),Math.ceil(s.y/d),o))}
 const pass=(m,a,to,x,y)=>{m.uniforms.a.value=a.texture;m.uniforms.p?.value.set(x,y);FQ.material=m;ren.setRenderTarget(to);ren.render(FQ,FC)},[A,b,c,d,e]=rts;ren.setRenderTarget(A);ren.render(scene,cam);pass(M1,A,b,1/s.x,1/s.y);pass(M2,b,c,1/b.width,0);pass(M2,c,b,0,1/b.height);pass(M2,b,d,1.5/d.width,0);pass(M2,d,e,0,1.5/d.height);M3.uniforms.b.value=b.texture;M3.uniforms.c.value=e.texture;pass(M3,A,null,0,0)}
// ---------- frame
const want=V(),fw=V(),camQ=new T.Quaternion(),np=V();
function free(x,y,z){return!city.solidAt(x,y,z,2)}
function frame(_,xf){const dt=Math.min(clock.getDelta(),.05),xr=ren.xr.isPresenting,paused=!xr&&!$('menu').hidden;
 if(!paused||S.mode==='menu'){time+=dt;U.t.value=time}
 if(!jets||!giant)return;
 cool-=dt;want.set(0,0,0);let max=95;
 if(S.mode==='menu'&&!xr){look.yaw=HYAW+Math.sin(time*.05)*.12;rig.position.copy(HOME).add(_a.set(-time*4%600,0,-time*2%300))}
 if(xr){const L=ctl.left,Rr=ctl.right;rig.updateMatrixWorld();cam.getWorldPosition(head);cam.getWorldQuaternion(camQ);
  const tl=btn('left',0),pw=tl?Math.max(tl.value,L.sel?.3:0):L.sel?1:0;
  if(L.obj&&pw>.05){fw.set(0,0,-1).applyQuaternion(L.obj.getWorldQuaternion(_q));if(btn('left',1)?.pressed)max=230;want.addScaledVector(fw,pw*max)}
  const ax=L.src?.gamepad?.axes;if(ax&&(Math.abs(ax[2])>.15||Math.abs(ax[3])>.15))want.add(_a.set(ax[2],0,ax[3]).multiplyScalar(45).applyQuaternion(camQ));
  if(Rr.obj&&(Rr.sel||btn('right',0)?.pressed)&&!respawn){Rr.obj.getWorldPosition(np);fw.set(0,0,-1).applyQuaternion(Rr.obj.getWorldQuaternion(_q));fire(np.clone().addScaledVector(fw,1),fw.clone())}
  const rx=Rr.src?.gamepad?.axes?.[2]||0;if(Math.abs(rx)>.6){if(!Rr.st){Rr.st=true;turn(-Math.sign(rx)*Math.PI/6)}}else if(Math.abs(rx)<.3)Rr.st=false;
  const A=!!btn('right',4)?.pressed,B=!!btn('right',5)?.pressed;if(A&&!Rr.ax){if(S.mode==='war'&&!S.over)startFree();else startInvasion()}if(B&&!Rr.bx){S.vig=!S.vig;toast('Comfort shading '+(S.vig?'on':'off'),'',2)}Rr.ax=A;Rr.bx=B;const X=!!btn('left',4)?.pressed;if(X&&!L.ax)music();L.ax=X}
 else{rig.rotation.y=0;cam.rotation.set(look.pitch,look.yaw,0);cam.updateMatrixWorld();cam.getWorldPosition(head);cam.getWorldQuaternion(camQ);
  if(!paused){const k=c=>keys[c]?1:0;want.set(k('KeyD')+k('ArrowRight')-k('KeyA')-k('ArrowLeft'),0,k('KeyS')+k('ArrowDown')-k('KeyW')-k('ArrowUp')-(tfly?1:0));if(want.lengthSq())want.normalize();want.applyQuaternion(camQ);want.y+=k('Space')-k('KeyC');max=k('ShiftLeft')||k('ShiftRight')?230:95;want.multiplyScalar(max);
   if(firing&&!respawn){fw.set(0,0,-1).applyQuaternion(camQ);np.set(cool*0+(shot++%2?1.2:-1.2),-.9,-2).applyQuaternion(camQ).add(head);fire(np.clone(),fw.clone())}}}
 if(!paused&&S.mode!=='menu'){
  if(respawn){want.set(0,0,0);if(time>respawn){respawn=0;S.hp=100;rig.position.add(_a.copy(HOME).sub(head));vel.set(0,0,0);head.copy(HOME)}}
  vel.lerp(want,1-Math.exp(-dt*(want.lengthSq()>1?2.2:2.8)));
  // move with sliding along walls
  const n=Math.max(1,Math.ceil(vel.length()*dt/1.5));for(let i=0;i<n;i++){const s=dt/n;for(const ax of['x','z','y']){np.copy(head);np[ax]+=vel[ax]*s;if(free(np.x,np.y,np.z)){rig.position[ax]+=vel[ax]*s;head[ax]=np[ax]}else if(!free(head.x,head.y,head.z)){rig.position.y+=40*s;head.y+=40*s}else vel[ax]*=.2}}
  const far=Math.hypot(head.x,head.z);if(far>7000){const k=(far-7000)/far;rig.position.x-=head.x*k;rig.position.z-=head.z*k}if(head.y>1500)rig.position.y-=head.y-1500;
  aliens(dt);if(S.hp<100&&time-S.hurt>5)S.hp=Math.min(100,S.hp+dt*12);
  if(rings.visible)for(const g of rings.children){const d=g.position.distanceTo(head);g.lookAt(head);g.userData.m.material.color.setHex(S.found.has(g.userData.i)?0x3d6b80:0x8fd0ee);if(d<24&&!S.found.has(g.userData.i)){S.found.add(g.userData.i);const l=LM[g.userData.i];sfx.ring();toast(l[0],l[1],6);if(S.found.size===LM.length)setTimeout(()=>toast('You found them all','Now defend them: start the invasion'),6000)}}
 }
 if(wind){const s=paused?0:vel.length();wind.g.gain.value+=((s/230)*.22+.012-wind.g.gain.value)*.08;wind.f.frequency.value=220+s*5}
 if(wind){const lo=S.mode==='menu'||paused?0:clamp(1-head.y/70,0,1);wind.g2.gain.value+=(lo*.05*(.8+.2*Math.sin(time*.7))-wind.g2.gain.value)*.05;if(lo>.4&&Math.random()<dt*.22)sfx.honk()}
 if(!paused||S.mode==='menu'){street.update(dt,head,S.mode==='war'&&S.wave>0&&!S.over);if(S.mode!=='menu'){jets.update(dt,foes,S.mode==='war'&&S.wave>0&&!S.over);beasts.update(dt,S);giant.update(dt,!S.over&&!respawn&&S.mode==='war');ruin.update(dt)}}
 if(S.mode!=='menu'&&time>rt){rt=time+.09;cam.getWorldDirection(fw);radar.draw(head,Math.atan2(fw.x,-fw.z)*-1,foes,jets.jets,{t:time,mother,boss:giant.S.active?giant.pos:null,marks:rings.visible?rings.children.filter(g=>!S.found.has(g.userData.i)).map(g=>g.position):null});if(xr)rtx.needsUpdate=true;else{const c=$('radar').getContext('2d');c.clearRect(0,0,320,320);c.drawImage(radar.C,0,0)}}
 S.flash=Math.max(0,S.flash-dt*2.2);
 const vs=xr&&S.vig?clamp(vel.length()/230,0,1)*.75:0;vg.material.uniforms.s.value+=(vs-vg.material.uniforms.s.value)*.1;vg.material.uniforms.r.value=S.flash*.7+(S.mode==='war'&&S.hp<30?.18+.1*Math.sin(time*6):0);vg.visible=vg.material.uniforms.s.value>.01||vg.material.uniforms.r.value>.01;
 // arrow to the nearest threat, and the VR panel
 let nf=null,nd=1e9;for(const f of foes){if(f.type==='mother')continue;const d=f.p.distanceTo(head)*(f.type==='weak'?.05:f.type==='bomber'?.5:1);if(d<nd){nd=d;nf=f}}
 arrow.visible=!!nf&&(xr||!paused);if(nf)arrow.lookAt(nf.p);
 hp.visible=xr;if(rmesh)rmesh.visible=xr&&S.mode!=='menu';
 if(xr&&(street.q>.3||U.hq.value>.03)){lag=clamp(lag+(dt>.019?dt:-dt*.5),0,3);if(lag>2){lag=0;const h=U.hq.value;if(h===1)U.hq.value=.45;else if(street.q>.6){street.q*=.65;street.refill(head.x,head.z)}else if(h>.03)U.hq.value=.02;else{street.q*=.65;street.refill(head.x,head.z)}}}
 if(city.mirror.visible){slow=clamp(slow+(dt>.024?dt:-dt),0,3);if(slow>2.5){slow=0;city.mirror.visible=false}}else if(!xr&&bloomOn){slow=clamp(slow+(dt>.036?dt:-dt),0,4);if(slow>3.5)bloomOn=false}
 storm(dt);hud(xr);city.anim(time);present()}
let shot=0,slow=0,lag=0,rt=0;const clock=new T.Clock();
if(window.__noauto!==true)ren.setAnimationLoop(frame);
window.G={U,get bloom(){return bloomOn},set bloom(v){bloomOn=v;slow=-1e9},present,get spots(){return spots},landing,get street(){return street},get jets(){return jets},get score(){return score},get ac(){return ac},S,rig,cam,look,vel,foes,head,ren,scene,keys,frame,startInvasion,startFree,startFinale,get giant(){return giant},get ruin(){return ruin},get radar(){return radar},hurt,killFoe,wave,spawn,bl,ctl,get city(){return city},get time(){return time}};
// ---------- load
try{const r=await fetch('city.json?v=4');if(!r.ok)throw Error('city.json '+r.status);const data=await r.json();await document.fonts?.load?.('900 40px "Big Shoulders Display"').catch(()=>{});
 city=await buildCity(scene,data);mkRings();street=buildStreet(scene,data,city,HEADSET);beasts=buildBeasts(scene,street,city,foes,{head,sfx,hurt:n=>hurt(n),dust:(p,w)=>dust(p,w),wreck:p=>{boom(p,.35);sfx.boom(p,.5)}});ruin=buildRuin(scene,city,{head,sfx,hurt:n=>hurt(n),dust:p=>dust(p),blast,ember:(p,w)=>burst(p,2,w*.5,9,1.6,[1,.42,.1]),fire:(p,s)=>{burst(p,1,9,16*s+5,2.2,[1,.36,.08]);if(Math.random()<.35)fume(p,1,7,34*s+8,7,.7)}});giant=buildKaiju(scene,await loadKaiju(),city,ruin,foes,{head,vel,sfx,hurt:n=>hurt(n),dust:p=>dust(p),splash:p=>burst(p,40,70,16,2,[.22,.30,.38]),blast,trail:p=>burst(p,2,8,16,1,[1,.45,.12]),city:n=>{if(!S.over)S.city-=n},warn:()=>{sfx.warn();pulse('left',.5,250);pulse('right',.5,250)},rumble:a=>{if(a>.05){pulse('left',a,120);pulse('right',a,120)}},push:v=>vel.add(v),won});radar=buildRadar(data);mountRadar();jets=buildJets(scene,city,{head,sfx,segHit,puff:(p,s,l,c)=>burst(p,1,1.5,s,l,c),pop:p=>burst(p,26,40,6,.7,[1,.6,.25]),damage:(f,n)=>{f.hit=1;if(f.type==='weak')return;f.hp-=n;if(f.hp<=0&&foes.includes(f))killFoe(f,'jet')}});bake();
 $('msg').textContent='The real downtown, after dark. Weave between the towers, or defend them when something comes for them.';
 vrOK=!!await navigator.xr?.isSessionSupported?.('immersive-vr').catch(()=>false);$('bflat').hidden=!vrOK;
 if(vrOK)$('msg').textContent='Pick one to step into VR. Hold the left trigger to fly where you point, and pull the right trigger to shoot.';
 else if(HEADSET)$('msg').textContent='This browser is not offering VR, so only the flat version will work. Open this page in the headset\'s own Browser app, not in a private window or inside another app, then reload.';
 $('bboss').disabled=$('binv').disabled=$('bfly').disabled=false;
}catch(e){console.error(e);$('msg').textContent='The city could not load: '+e.message}
