// The story from first page to last: comic book, the sergeant's training, four waves over Chicago, the climb to orbit, and the nuke.
import * as T from 'three';
import {LINES} from './lines.js?v=13';
import {START,MP} from './space.js?v=13';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// each panel: picture, centre x, centre y, width, height (the page is 3 wide and 1.9 high)
const PAGES={medals:[[['m1',0,0,2.92,1.8]]],family:[[['f1',0,.48,2.92,.87],['f2',-.75,-.48,1.42,.87],['f3',.75,-.48,1.42,.87]]],intro:[[['c1',-.79,0,1.35,1.8],['c2',.70,0,1.5,1.8]],[['c3',-.62,0,1.7,1.8],['c4',.89,0,1.15,1.8]],[['c9',0,0,2.92,1.8]],[['c5',-.75,.48,1.42,.87],['c6',.75,.48,1.42,.87],['c7',-.75,-.48,1.42,.87],['c8',.75,-.48,1.42,.87]]],outro:[[['e1',0,.48,2.92,.87],['e2',-.75,-.48,1.42,.87],['e3',.75,-.48,1.42,.87]]]};
export function buildStory(H){const{S,rig,cam,head,vel,foes,scene}=H,X=H.space,_a=V(),_b=V();
 const Y={sub:'',book:false,lock:false,lift:0,point:null,ring:null,step:0,steps:0,cd:0,skippable:false};
 // ---------- the sergeant's radio
 const raw={},buf={},q=[];let cur=null;for(const k in LINES)fetch('voice/'+k+'.mp3?v=13').then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)raw[k]=b}).catch(()=>{});
 function decode(){const ac=H.ac();if(!ac)return;for(const k in raw){const b=raw[k];delete raw[k];ac.decodeAudioData(b).then(d=>buf[k]=d).catch(()=>{})}}
 const say=(id,cb)=>q.push([id,cb]),hush=()=>{q.length=0;if(cur){try{cur.s?.stop()}catch{}cur=null}Y.sub='';H.duck(1)};
 function radio(){decode();const now=H.time();if(cur&&now>cur.end){const c=cur.cb;cur=null;Y.sub='';H.duck(1);c?.()}if(!cur&&q.length){const[id,cb]=q.shift(),ac=H.ac(),L=LINES[id];cur={id,cb,end:now+L[1]+.3};Y.sub=/^([ce]\d|f[123]|m1)/.test(id)?'':L[0];H.duck(.38);if(buf[id]&&ac){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[id];g.gain.value=1.15;s.connect(g).connect(ac.destination);s.start();cur.s=s}}}
 // ---------- things that happen later
 const later=[],at=(s,f)=>later.push([H.time()+s,f]);
 function reset(){H.cut?.();hush();later.length=0;Y.lock=false;Y.lift=0;Y.point=null;Y.cd=0;Y.skippable=false;if(ring.parent)scene.remove(ring);Y.ring=null;for(const f of foes.slice())if(f.body)gone(f);H.hands.extra.length=0;closeBook()}
 // ---------- the comic book
 const book=new T.Group(),black=new T.Mesh(new T.SphereGeometry(9,24,16),new T.MeshBasicMaterial({color:0x05060c,side:T.BackSide,depthTest:false,depthWrite:false,fog:false}));black.renderOrder=30;black.frustumCulled=false;book.add(black);const tx={},panels=[],tl=new T.TextureLoader();
 for(const p of[['m0'],['m1'],...PAGES.intro.flat(),...PAGES.outro.flat(),...PAGES.family.flat()])tl.load('comic/'+p[0]+'.webp?v=13',t=>{t.anisotropy=8;tx[p[0]]=t},undefined,()=>{});
 let set=null,page=0,idx=0,done=null;
 function openBook(which,f){set=PAGES[which];page=idx=0;done=f;Y.book=Y.lock=true;Y.skippable=true;H.earth(false);place();next()}
 function place(){book.removeFromParent();if(H.xr()){rig.add(book);const y=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ').y;book.position.copy(cam.position);book.rotation.set(0,y,0);book.userData.d=2.35}else{cam.add(book);book.position.set(0,0,0);book.rotation.set(0,0,0);const h=Math.tan(cam.fov*Math.PI/360);book.userData.d=Math.max(1.0/h,1.56/(h*cam.aspect))}}
 function wipe(){for(const p of panels.splice(0)){book.remove(p);p.material.dispose();p.geometry.dispose()}}
 function next(){const P=set[page];if(idx>=P.length){page++;idx=0;if(page>=set.length)return finish();wipe();place()}const[k,x,y,w,h]=set[page][idx++],m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:k==='m1'?card:tx[k]||null,transparent:true,opacity:0,depthTest:false,depthWrite:false,color:0xffffff}));m.renderOrder=31+idx;m.position.set(x,y,-book.userData.d+(H.xr()?.05*idx:0));m.userData={t:0,x,r:R(-.02,.02)};m.scale.setScalar(.01);book.add(m);panels.push(m);H.sfx.page();
  say(k,()=>at(k==='m1'?6:idx>=set[page].length?.9:.15,next))}
 function finish(){const f=done;closeBook();f?.()}
 function closeBook(){if(!Y.book)return;wipe();book.removeFromParent();Y.book=Y.lock=false;done=null;Y.skippable=false;if(!S.space)H.earth(true)}
 function pageAnim(dt){for(const m of panels){const u=m.userData;u.t+=dt;const k=Math.min(1,u.t/.38),e=1+2.2*(k-1)**3+1.2*(k-1)**2;m.scale.setScalar(Math.max(.01,e)*(1+Math.min(u.t,9)*.0016));m.material.opacity=Math.min(1,k*2);m.rotation.z=u.r*(1-k)*6}}
 // ---------- training
 const ring=new T.Group(),rmat=new T.MeshBasicMaterial({color:0x4dff9a});ring.add(new T.Mesh(new T.TorusGeometry(20,1.5,10,56),rmat),new T.Mesh(new T.TorusGeometry(25,.35,8,56),rmat));
 const free=(a,b,m=16)=>{const d=a.distanceTo(b),n=Math.ceil(d/8);for(let i=0;i<=n;i++){_a.lerpVectors(a,b,i/n);for(const[x,z]of[[0,0],[m,0],[-m,0],[0,m],[0,-m]])if(H.city.solidAt(_a.x+x,_a.y,_a.z+z,4))return false}return true};
 function ahead(d,y){cam.getWorldDirection(_b);const w=Math.atan2(-_b.x,-_b.z);for(const o of[0,.3,-.3,.6,-.6,.9,-.9,1.3,-1.3,1.8,-1.8,2.4,-2.4,3.1]){const p=V(head.x-Math.sin(w+o)*d,y??cl(head.y,45,130),head.z-Math.cos(w+o)*d);if(free(head,p))return p}return V(head.x-Math.sin(w)*d,240,head.z-Math.cos(w)*d)}
 function drone(p,armor){const f={type:'drone',p:p.clone(),v:V(),r:armor?13:9,hp:armor?12:2,max:armor?12:2,pts:50,hit:0,cl:0,ev:0,dg:0,armor,o:p.clone(),s:R(0,6),body:H.drone()};f.body.scale.setScalar(armor?12:8);f.body.position.copy(p);scene.add(f.body);foes.push(f);return f}
 function gone(f){scene.remove(f.body);const i=foes.indexOf(f);if(i>=0)foes.splice(i,1)}
 function three(){const c=ahead(190),d=_b.subVectors(c,head).normalize(),s=V(-d.z,0,d.x);for(let i=-1;i<2;i++)drone(c.clone().addScaledVector(s,i*42).add(V(0,i?0:18,0)))}
 const putRing=p=>{ring.position.copy(p);scene.add(ring);Y.ring=ring;Y.point=ring.position};
 let plan=[],wait=0,again=0,yaw0=0,n0=0;
 const STEP={t1:{go:()=>putRing(ahead(170)),ok:()=>through(),t:['Fly','Hold the left trigger and point your left hand','Hold W and look where you want to go','Hold the Fly button and drag to look']},
  t2:{go:()=>putRing(ahead(420)),ok:()=>through(),t:['Boost','Squeeze the left grip while you fly','Hold Shift while you fly','Hold the Fly button and head for the ring']},
  t3:{go:()=>{yaw0=rig.rotation.y},ok:()=>Math.abs(rig.rotation.y-yaw0)>.45,t:['Turn','Hold the right stick sideways']},
  t9:{go:()=>{n0=S.flips||0},ok:()=>(S.flips||0)>n0,t:['Quick turn','Pull the right stick straight back','Press X']},
  t10:{go:()=>{n0=S.rolls||0},ok:()=>(S.rolls||0)>n0,t:['Barrel roll','Click the right stick straight down','Press Q','Tap Roll']},
  t4:{go:three,ok:()=>!drones(),t:['Cannon','The gun on the nose follows your right hand. Pull the trigger','Aim and hold the left mouse button','Drag to aim and hold Fire']},
  t5:{go:three,ok:()=>!drones(),t:['Missiles','Hold the right grip, sweep across all three, let go','Hold the right mouse button, sweep across all three, let go','Hold Lock, sweep across all three, let go']},
  t6:{go:()=>drone(ahead(170,70),true),ok:()=>!drones(),t:['Tractor beam','Grab a car with the right grip, swing, and let go','Hold the right mouse button on a car, aim at the drone, let go','Hold Lock on a car, aim at the drone, let go']}};
 const drones=()=>foes.some(f=>f.type==='drone'),through=()=>ring.position.distanceTo(head)<34;
 const mode=()=>H.xr()?1:matchMedia('(pointer:coarse)').matches?3:2,line=k=>{const m=mode();if(m===3&&k!=='t3')return;say(m===2&&LINES[k+'p']?k+'p':k)};
 function train(){reset();S.stage='train';S.wave=0;S.next=0;H.earth(true);H.night(0);H.at(V(640,85,330),1.2);Y.skippable=true;H.hands.ammo=H.hands.cap();plan=['t1','t2',...(H.xr()?['t3']:[]),...(mode()===3?[]:['t9']),'t10','t4','t5','t6'];Y.steps=plan.length;Y.step=-1;Y.lock=true;H.toast('Training','Sergeant Rourke is on the radio. '+(H.xr()?'Press A':'Press Enter')+' to skip',5);say('t0',()=>{Y.lock=false;step()})}
 function step(){Y.step++;if(Y.step>=plan.length){Y.point=null;say('t7');H.upgrade();say('t8',earth);return}const s=STEP[plan[Y.step]];wait=again=0;s.go();line(plan[Y.step]);H.toast(s.t[0],s.t[mode()]||s.t[1],1e9)}
 function training(dt){for(const f of foes)if(f.type==='drone'){f.s+=dt;f.hit=Math.max(0,f.hit-dt*5);f.p.set(f.o.x+Math.sin(f.s*.7)*9,f.o.y+Math.sin(f.s*1.3)*5,f.o.z+Math.cos(f.s*.6)*9);f.body.position.copy(f.p);f.body.lookAt(head);for(const c of f.body.children)c.material.uniforms.hit.value=f.hit}
  if(Y.ring)ring.lookAt(head);if(Y.step<0||Y.step>=plan.length)return;const k=plan[Y.step],s=STEP[k];wait+=dt;again+=dt;
  if(s.ok()||wait>100){for(const f of foes.slice())if(f.type==='drone')gone(f);if(Y.ring){H.burst(ring.position,50,60,7,.8,[.3,1,.5]);scene.remove(ring);Y.ring=Y.point=null}H.sfx.ring();H.toast('Good','',1.2);if(cur&&/^t\d/.test(cur.id))hush();const n=Y.step;Y.step=plan.length+9;at(.9,()=>{Y.step=n;step()})}
  else if(again>26&&!cur){again=0;line(k)}
  if((k==='t1'||k==='t2')&&ring.position.distanceTo(head)>900){putRing(ahead(170))}}
 // ---------- Chicago
 function earth(w=0){reset();S.stage='earth';S.wave=w;S.over=S.won=false;S.hp=S.city=100;S.next=H.time()+(w?4:2.5);H.earth(true);H.toast(w?'Wave '+(w+1)+' of 4':'They\'re coming','Protect the city',4);H.jets(2)}
 const save=v=>{try{localStorage.chiStage=v;localStorage.chiRun=JSON.stringify(S.run)}catch{}};
 function wave(w){if(S.endless){try{localStorage.chiFar=Math.max(w,+localStorage.chiFar||0)}catch{}if(w===1)say('x1');else if(w%10===0)say('x10');else if(w%5===0)say('x5');return}save(w);if(w<4)say('w'+w);else say('w4')}
 // between waves, news of the rest of the world: each time there is less of it left
 const WORLD={1:['London and Paris have fallen','9 cities still standing'],2:['Tokyo, Sydney and Cairo have fallen','4 cities still standing'],3:['New York has fallen','Chicago is the last city standing']};
 function news(w){if(S.stage!=='earth')return;H.toast(...WORLD[w],7);H.sfx.siren();H.rumble(.25,300);say('n'+w)}
 function cleared(){const w=S.wave;H.fanfare();if(S.endless){if(w%3===1)say('wc');return}if(w<3)say('wc');at(w<3?4.2:2.4,()=>news(w))}
 // ---------- the climb
 function boost(){hush();later.length=0;S.stage='boost';S.next=0;S.hp=100;save('space');H.fanfare();H.toast('The giant is dead','',5);say('b1');say('b2',()=>openBook('family',()=>{if(S.stage!=='boost')return;Y.lock=true;H.toast('Rocket boost','Hold on',9);H.sfx.charge(head);say('b3',()=>{Y.lift=.001;H.rumble(1,1500)})}))}
 function lift(dt){Y.lift+=dt;const t=Y.lift,v=Math.min(1100,60*t*t);vel.set(0,v,0);rig.position.y+=v*dt;head.y+=v*dt;H.throttle.value=1;X.dust(Math.min(.9,t*.3),vel);H.rumble(.5,80);if((Y.rs=(Y.rs||0)-dt)<0){Y.rs=.32;H.sfx.rocket(head)}const y=head.y;H.veil(cl((y-1300)/900,0,1));if(y>2350){Y.lift=0;arrive()}}
 function arrive(){vel.set(0,0,0);S.stage='space1';S.space=true;S.wave=5;for(const f of foes.slice())H.drop(f);H.earth(false);H.night(0);X.enter();X.alt=0;H.at(START,0);Y.rise=.001;S.hp=100;S.batch=0;S.next=0}
 function rising(dt){Y.rise+=dt;const t=Y.rise;H.veil(cl(1-t/2.6,0,1));X.alt=cl((t-.4)/9.5,0,1);X.dust(Math.max(0,.9-t*.10),_a.set(0,900*Math.max(0,1-t/9),0));H.throttle.value=Math.max(.3,1-t*.12);if(t<6&&(Y.rs=(Y.rs||0)-dt)<0){Y.rs=.4;H.sfx.rocket(head,1-t/6)}if(t>4.2&&!Y.said){Y.said=true;say('s0',()=>{Y.lock=false});say('n4');say('s1',fighters)}if(t>10.5){Y.rise=0;Y.said=false}}
 // ---------- stage one: fighters. Stage two: towers. Then the nuke.
 const SQUAD=[[['scout',7],['manta',2],['wraith',2]],[['scout',5],['lancer',2],['wraith',3],['manta',2]]];
 function squad(L){for(const[t,n]of L)for(let i=0;i<n;i++){_a.set(R(-1,1),R(-.35,.45),R(-1.3,-.2)).normalize().multiplyScalar(R(650,1000)).add(head);H.spawn(t,_a)}H.sfx.siren()}
 function fighters(){H.reveal(()=>{if(S.stage==='space1')fight()})}
 function fight(){H.toast('Stage 1: fighters','Shoot them all down',4);squad(SQUAD[0]);S.batch=1}
 function towers(){H.reveal(()=>{if(S.stage==='space1')guns()})}
 function guns(){S.stage='space2';H.fanfare();H.toast('Stage 2: defense towers','Destroy all six to drop the shield',6);say('s2');say('n5');H.upgrade();for(const o of X.towers){if(!o.up)continue;foes.push({type:'tower',k:o.k,p:o.eye.clone(),v:V(),r:36,hp:36,max:36,pts:800,hit:0,cl:0,ev:0,dg:0,fire:R(1,4),vn:0,vt:0,m:o.m,ray:o.k%3===2?H.ray():null})}}
 function tower(f){X.felled(f.k);for(let i=0;i<5;i++)at(i*.12,()=>{_b.copy(f.p).add(V(R(-40,40),-i*38,R(-40,40)));H.blast(_b,2.2);H.sfx.boom(_b,4)});H.rumble(.8,250);const n=foes.filter(e=>e.type==='tower').length;H.toast(n?n+(n>1?' towers left':' tower left'):'The shield is down','',3);if(n===3)say('s2b');if(foes.filter(e=>e.type==='scout').length<5&&n)squad([['scout',2]]);if(!n)nukeStage()}
 function nukeStage(){S.stage='nuke';H.fanfare();X.open();for(const f of foes.slice())H.kill(f);foes.push({type:'reactor',p:X.coreP.clone(),v:V(),r:92,hp:1e9,max:1e9,pts:0,hit:0,cl:0,ev:0,dg:0});S.hp=100;say('s3');at(3.2,giveNuke)}
 function giveNuke(){if(S.stage!=='nuke')return;const n=X.nuke;n.visible=true;cam.getWorldDirection(_a);n.position.copy(head).addScaledVector(_a,220).add(V(0,60,0));if(!H.hands.extra.some(e=>e.m===n))H.hands.extra.push({m:n,r:5,nuke:true});H.sfx.pop(n.position);H.toast('Grab the nuke',H.xr()?'Point at it and hold the right grip. Throw it at the core':'Hold the '+(mode()===3?'Lock button':'right mouse button')+' on it, aim at the core, let go',1e9)}
 function nuke(hit){X.nuke.visible=false;if(S.stage!=='nuke')return;S.run.nukes++;if(!hit){hush();say('s3b');at(2,giveNuke);return}S.stage='run';for(const f of foes.slice())if(f.type==='reactor')foes.splice(foes.indexOf(f),1);hush();say('s4');say('k1');say('k2');Y.cd=17;H.sfx.siren();X.heat.value=.3;H.rumble(1,600);H.toast('Get out of there','Full boost, away from the ship',1e9)}
 function run(dt){Y.cd-=dt;X.heat.value=.3+(1-Y.cd/13)*.7;if((Y.rs=(Y.rs||0)-dt)<0){Y.rs=R(.25,.6);_a.set(R(-600,600),180,R(-900,900)).add(MP);H.blast(_a,3);H.sfx.boom(_a,3);H.sfx.tick()}
  if(Y.cd<=0){Y.cd=0;if(head.distanceTo(X.coreP)<1250&&!S.god){S.stage='nuke';X.heat.value=0;foes.push({type:'reactor',p:X.coreP.clone(),v:V(),r:92,hp:1e9,max:1e9,pts:0,hit:0,cl:0,ev:0,dg:0});H.die();at(4,giveNuke)}else victory()}}
 function victory(){S.stage='win';for(const f of foes.slice())H.kill(f);X.explode();H.sfx.nova();H.rumble(1,2500);H.toast('','',.1);S.score+=20000;at(2.6,()=>{H.fanfare();say('s5');say('f4');H.toast('Mothership destroyed','You saved the world',7)});at(11,()=>{H.noUps();openBook('outro',parade);H.night(.0)})}
 // ---------- the flight home: every jet still flying falls in beside you, and the city lights up the sky
 const HOMEWARD=1.04,FW=[[1,.22,.12],[1,.72,.2],[.25,.55,1],[.95,.95,1],[.3,1,.45],[.9,.3,1]],one=()=>FW[Math.floor(Math.random()*FW.length)].map(x=>x*1.5);let pt=0,nf=0,peeled=false;
 function parade(){reset();X.leave();S.space=false;H.earth(true);S.stage='parade';S.wave=0;S.next=0;S.hp=100;for(const f of foes.slice())H.drop(f);H.night(1);H.at(V(2500,300,960),HOMEWARD);Y.lock=true;Y.skippable=true;pt=0;nf=5;peeled=false;H.escort(HOMEWARD);H.fanfare();H.toast('Welcome home, Captain','',5);say('v1');say('v2')}
 function flyover(dt){pt+=dt;const v=55*cl(pt/2,0,1);_a.set(-Math.sin(HOMEWARD)*v*dt,0,-Math.cos(HOMEWARD)*v*dt);rig.position.add(_a);head.add(_a);H.throttle.value=.5;
  if((nf-=dt)<0){nf=pt>19?.25:R(.4,.85);const d=R(480,900),w=HOMEWARD+R(-.75,.75),s=R(.8,1.5);_b.set(head.x-Math.sin(w)*d,R(300,520),head.z-Math.cos(w)*d);H.burst(_b,170,150*s,17,3,one().map(x=>x*1.6),.92);H.burst(_b,70,80*s,14,2.3,one().map(x=>x*1.5),.85);H.burst(_b,1,0,260,.4,[1.4,1.2,.9]);H.sfx.boom(_b,1.2)}
  if(pt>23&&!peeled){peeled=true;H.peel();H.rumble(.5,500)}if(pt>27.5)medals()}
 // ---------- medals, kept between games
 const MED=[()=>true,r=>!r.down,r=>r.city>=75,()=>S.score>=60000,r=>r.thrown>=3,r=>r.nukes===1];let card=null;
 function medals(){let have=[];try{have=JSON.parse(localStorage.chiMedals||'[]')}catch{}const all=MED.map((f,i)=>have.includes(i)||f(S.run)?i:-1).filter(i=>i>=0);try{localStorage.chiMedals=JSON.stringify(all)}catch{}Y.medals=all;
  const c=document.createElement('canvas'),g=c.getContext('2d'),A=tx.m1?.image,B=tx.m0?.image,k=c.width=1460;c.height=900;if(B)g.drawImage(B,0,0,k,900);
  // m0 is the wall with six empty places, m1 the same wall with every medal on it: copy over the ones that were earned
  if(A)for(const i of all){const u=(60+i%3*620)/1947,v=(225+Math.floor(i/3)*470)/1200,w=600/1947,h=460/1200;g.drawImage(A,u*A.width,v*A.height,w*A.width,h*A.height,u*k,v*900,w*k,h*900);if(!have.includes(i)){g.font='900 38px "Big Shoulders Display",sans-serif';g.fillStyle='#ff4a3d';g.textAlign='right';g.fillText('NEW',(u+w)*k-26,v*900+52)}}
  card?.dispose();card=new T.CanvasTexture(c);card.anisotropy=8;S.stage='win';Y.lock=true;hush();openBook('medals',ending)}
 function ending(){reset();H.earth(true);S.stage='';S.won=true;try{S.best=Math.max(S.best,S.score);localStorage.chiBest=S.best;localStorage.removeItem('chiStage')}catch{}const pts=S.score;H.free();H.toast('Mission complete','Score '+pts+'. Press '+(H.xr()?'A':'R')+' to fly it again',12)}
 let low=0;
 return Object.assign(Y,{say,hush,reset,train,earth,wave,cleared,boost,tower,nuke,save,start(){reset();S.stage='intro';openBook('intro',train)},
  space(){reset();S.stage='boost';H.earth(true);S.hp=100;say('b2',()=>{Y.lock=true});say('b3',()=>{Y.lift=.001})},
  skip(){if(H.showing())H.cut();else if(S.stage==='intro'){closeBook();train()}else if(S.stage==='train'){earth()}else if(S.stage==='parade')medals();else if(Y.book){const f=done;closeBook();hush();later.length=0;f?.()}},
  drone(f){H.boom(f.p,1.4);H.sfx.boom(f.p,1);S.score+=50;gone(f)},
  died(){hush();say(S.space?'sf':'wd')},home(){return S.space?(S.stage==='space1'?START:V(150,1250,-2250)):null},fell(top){hush();say(S.endless?top?'xr':'xf':'cf')},
  top(){return S.stage==='train'?'Training '+cl(Y.step+1>9?plan.length:Y.step+1,1,Y.steps)+' of '+Y.steps:S.stage==='space1'?(foes.length?'Fighters left '+foes.length:''):S.stage==='space2'?'Towers left '+foes.filter(f=>f.type==='tower').length:S.stage==='nuke'?'Throw the nuke into the core':S.stage==='run'?'Detonation in '+Math.max(0,Y.cd).toFixed(1):S.stage==='boost'?'Rocket boost':S.stage==='intro'||S.stage==='win'||S.stage==='parade'?'':null},
  update(dt){radio();const now=H.time();for(let i=0;i<later.length;i++)if(now>later[i][0]){const f=later.splice(i--,1)[0][1];f()}if(Y.book)pageAnim(dt);if(Y.lift)lift(dt);if(Y.rise)rising(dt);X.update(dt);if(S.space&&!Y.rise)X.dust(cl(vel.length()/200,.12,.8),vel);
   if(S.stage==='train')training(dt);else if(S.stage==='space1'&&S.batch&&!foes.length){if(S.batch===1){S.batch=2;S.score+=500;H.upgrade();H.toast('More of them','',2.5);at(2,()=>squad(SQUAD[1]));S.batch=1.5;at(2.1,()=>S.batch=2)}else if(S.batch===2){S.batch=0;towers()}}
   else if(S.stage==='nuke'){const e=H.hands.extra[0];Y.point=e?e.m.position:H.hands.held?.nuke?X.coreP:null;if(e){cam.getWorldDirection(_a);_b.copy(head).addScaledVector(_a,62);_b.y-=6;e.m.position.lerp(_b,1-Math.exp(-dt*1.6));e.m.rotation.y+=dt*.6;e.m.rotation.x=Math.sin(now)*.2}if(H.hands.held?.nuke&&!Y.hn){Y.hn=true;H.toast('Throw it into the core','',4)}if(!H.hands.held)Y.hn=false}
   else if(S.stage==='run')run(dt);else if(S.stage==='parade')flyover(dt);else if(S.stage!=='train')Y.point=null;
   if((S.stage==='earth'||S.stage==='space1'||S.stage==='space2')&&S.hp>0&&S.hp<28&&now>low&&!cur){low=now+45;say('wl')}}})}
