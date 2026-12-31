// The right hand's second job: hold the grip to paint targets for a missile swarm, or to grab a car or a chunk of rubble and throw it.
import * as T from 'three';
import {SM,GLSL} from './city.js?v=13';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
export function buildHands(scene,street,city,foes,H){
 const L={mode:'',locks:[],q:[],ammo:6,held:null,thrown:[],hot:null,dwell:0,extra:[]},rub=[],hist=[],_a=V(),_b=V(),_c=V(),_d=V(),head=H.head;let was=false,look=0,qt=0,re=0;
 const cap=()=>6+3*H.P.miss;
 // ---------- rubble
 const gs=[0,1,2].map(s=>{const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=.7+.45*Math.abs(Math.sin(x*7.1+s*2+y*4.3)*Math.cos(z*5.7+s));a.setXYZ(i,x*k*1.25,y*k*.8,z*k)}return g}),
  rm=new SM({vertexShader:'varying vec3 p,w;void main(){p=position;w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec3 p,w;'+GLSL+'void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w))),v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;vec2 q=abs(p.y)>.5?p.xz:p.xy+p.zz*.6;vec3 a=tx(q*.8,1.)*1.25*(.7+.5*vn(q*5.));gl_FragColor=vec4(outc(lit(a,n,v,w,.85,.03,.8,shad(w,n)),w),1.);}'});
 function rubble(x,z,n=3,s=16){for(let i=0;i<n;i++){const px=x+R(-s,s),pz=z+R(-s,s);if(city.inWater(px,pz)||city.topAt(px,pz)>3)continue;while(rub.length>=36)scene.remove(rub.shift().m);const m=new T.Mesh(gs[i%3],rm),r=R(2,3.2);m.scale.setScalar(r);m.position.set(px,r*.45,pz);m.rotation.set(R(-.3,.3),R(0,6),R(-.3,.3));scene.add(m);rub.push({m,r})}}
 // ---------- markers: a spinning red lock on each target, a green ring on whatever you could pick up
 const NM=20,g=new T.BufferGeometry(),P=new Float32Array(NM*3),K=new Float32Array(NM*2);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('k',new T.BufferAttribute(K,2));
 const pts=new T.Points(g,H.add('attribute vec2 k;varying vec2 q;void main(){q=k;vec4 e=viewMatrix*vec4(position,1.);gl_Position=k.x<.5?vec4(2,2,2,1):projectionMatrix*e;gl_PointSize=clamp(px*k.y/-e.z,px*.045,px*.22);}','varying vec2 q;void main(){vec2 u=gl_PointCoord*2.-1.;float a=0.,l=length(u);if(q.x<1.5){float s=t*3.,c=cos(s),d=sin(s);u=mat2(c,d,-d,c)*u;float m=max(abs(u.x),abs(u.y));a=step(.52,m)*step(m,.68)*step(.24,min(abs(u.x),abs(u.y)));a=max(a,step(l,.10));gl_FragColor=vec4(1.,.12,.16,a);}else{a=smoothstep(.10,.05,abs(l-.8))*(.65+.35*sin(t*8.));gl_FragColor=vec4(.35,1.,.55,a);}if(a<.02)discard;}',{dt:false,b:T.NormalBlending}));pts.frustumCulled=false;pts.renderOrder=9.2;scene.add(pts);
 const ray=new T.Mesh(new T.CylinderGeometry(1,.12,1,14,1,true).translate(0,.5,0).rotateX(Math.PI/2),H.add('varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','varying vec2 q;void main(){float r=pow(.5+.5*sin(q.y*30.-t*18.),3.);gl_FragColor=vec4(vec3(.12,.75,.38)*(.16+.35*r)*smoothstep(0.,.1,q.y),1.);}'));ray.visible=false;ray.frustumCulled=false;ray.renderOrder=7;scene.add(ray);L.pts=[pts,ray];
 // ---------- finding things
 const clear=(o,p)=>{const d=o.distanceTo(p),n=Math.ceil(d/7);for(let i=1;i<n-1;i++){_d.lerpVectors(o,p,i/n);if(city.solidAt(_d.x,_d.y,_d.z))return false}return true};
 const l0=(p,o)=>p.distanceTo(o)*.17;
 function reach(o,d){let best=.085,hit=null;const tryit=(x,y,z,r,f)=>{_a.set(x,y,z).sub(o);const l=_a.length();if(l>260)return;const an=_a.divideScalar(l).angleTo(d)-r/l;if(an<best){best=an;hit={p:V(x,y,z),r,...f}}};
  for(const q of L.extra)tryit(q.m.position.x,q.m.position.y,q.m.position.z,q.r+l0(q.m.position,o),{extra:q});for(const q of rub)tryit(q.m.position.x,q.m.position.y,q.m.position.z,q.r,{rub:q});if(head.y<230)street.pickable(o,260,(x,z,f)=>tryit(x,1,z,2.6,f));return hit&&(hit.extra||clear(o,hit.p))?hit:null}
 // the enemy you are pointing at (or nearly)
 function aimAt(o,d,cone,max){let best=cone,hit=null;for(const f of foes){if(f.type==='mother'||f.cl>.6)continue;_a.subVectors(f.p,o);const l=_a.length();if(l>max||f.n&&f.n.dot(_a)>l*.25)continue;const an=_a.divideScalar(l).angleTo(d)-f.r/l;if(an<best){best=an;hit=f}}return hit}
 function press(o,d){L.mode='lock';L.dwell=0;const x=L.extra.length?reach(o,d):null;if(x?.extra||!aimAt(o,d,.11,1300)){const h=x||reach(o,d);if(h){L.mode='hold';let m;if(h.extra){m=h.extra.m;L.extra.splice(L.extra.indexOf(h.extra),1)}else if(h.rub){m=h.rub.m;rub.splice(rub.indexOf(h.rub),1)}else{m=street.carMesh(h.kind,h.color);m.position.copy(h.p);m.rotation.y=h.yaw;scene.add(m);h.take()}
    L.held={m,rub:!!h.rub,nuke:!!h.extra,t:0,from:m.position.clone(),r:h.extra?3:h.rub?h.r:2.6};H.sfx.grab(h.p);H.pulse('right',.8,120);if(!h.extra)H.dust(h.p)}}}
 function release(o,d){if(L.mode==='hold'&&L.held){const h=L.held;L.held=null;
    // which way did the arm swing just before letting go?
    const a=hist[0],b=hist[hist.length-1];_b.set(0,0,0);if(a&&b&&b.t-a.t>.02)_b.subVectors(b.p,a.p).divideScalar(b.t-a.t).applyQuaternion(H.rig.quaternion);const sw=_b.length(),dir=V().copy(d);if(sw>1.2){_b.divideScalar(sw);if(_b.dot(H.gaze())>.1)dir.lerp(_b,.5).normalize()}
    let f=h.nuke?foes.find(f=>f.type==='reactor'&&(_a.subVectors(f.p,o).angleTo(dir)<.55||_a.angleTo(H.gaze())<.4)&&_a.length()<2800):aimAt(o,dir,.30,900)||aimAt(o,H.gaze(),.22,900);const sp=h.nuke?380:210+Math.min(6,sw)*30;if(f){const t=f.p.distanceTo(h.m.position)/sp;dir.copy(f.p).addScaledVector(f.v,t).sub(h.m.position);dir.y+=4.5*t*t;dir.normalize()}
    L.thrown.push({m:h.m,rub:h.rub,nuke:h.nuke,v:dir.multiplyScalar(sp),f,l:h.nuke?11:6,s:V(R(-4,4),R(-3,3),R(-4,4))});H.sfx.toss(o);H.pulse('right',1,160)}
   else if(L.mode==='lock'&&L.locks.length){L.q=L.locks.slice();L.locks.length=0;qt=0}L.mode='';L.locks.length=0}
 const wreck=m=>{if(m.isGroup){m.visible=false;return}scene.remove(m);m.dispose?.()};
 function smash(t,f){const p=t.m.position;H.blast(p,t.rub?1.3:1.8);H.sfx.boom(p,2.4);wreck(t.m);if(t.nuke){H.nuke(!!f&&f.type==='reactor');return}const n=t.rub?20:15;if(f)H.damage(f,n,true);for(const e of foes.slice())if(e!==f&&e.type!=='mother'&&e.p.distanceTo(p)<e.r+20)H.damage(e,n*.4,true)}
 function clearAll(){L.mode='';L.locks.length=L.q.length=0;if(L.held){wreck(L.held.m);L.held=null}for(const t of L.thrown)wreck(t.m);L.thrown.length=L.extra.length=0;for(const r of rub)scene.remove(r.m);rub.length=0;L.ammo=cap();street.putBack()}
 // hand: where the hand is, which way it points, its place in the player's own space (for swings), and whether the grip is held
 function update(dt,o,d,local,grip,ok){const now=H.now();if(!ok)grip=false;
  if(L.ammo<cap()){if((re+=dt)>1.5){re=0;L.ammo++}}else{re=0;L.ammo=cap()}
  if(local){hist.push({t:now,p:local.clone()});while(hist.length>2&&now-hist[0].t>.11)hist.shift()}else hist.length=0;
  if(grip&&!was)press(o,d);if(!grip&&was)release(o,d);was=grip;
  L.locks=L.locks.filter(f=>foes.includes(f));
  if(L.mode==='lock'&&L.locks.length<L.ammo-L.q.length){const f=aimAt(o,d,.055,1300);if(f){const n=L.locks.filter(e=>e===f).length;L.dwell=f===L.last?L.dwell+dt:0;if(!n||n<4&&f.hp>n*5&&L.dwell>.28){L.locks.push(f);L.dwell=0;H.sfx.lock(L.locks.length);H.pulse('right',.5,45)}L.last=f}else L.last=null}
  if(L.q.length&&(qt-=dt)<0){qt=.075;const f=L.q.shift();if(L.ammo>0){L.ammo--;_c.set(-d.z,0,d.x).normalize();const s=L.q.length%2?1:-1;_b.copy(d).addScaledVector(_c,s*R(.25,.6));_b.y+=R(.15,.55);H.launch(_a.copy(o).addScaledVector(d,3),_b.normalize(),f)}}
  const h=L.held;if(h){h.t+=dt;_a.copy(o).addScaledVector(d,8+h.r);const k=Math.min(1,h.t/.4);if(k<1)h.m.position.lerpVectors(h.from,_a,k*k*(3-2*k));else h.m.position.copy(_a);h.m.rotation.x+=dt*.5;h.m.rotation.y+=dt*.8;ray.position.copy(o).addScaledVector(d,.6);ray.lookAt(h.m.position);const w=h.r*.8;ray.scale.set(w,w,h.m.position.distanceTo(ray.position))}ray.visible=!!h;
  for(let i=L.thrown.length-1;i>=0;i--){const t=L.thrown[i],p=t.m.position;t.l-=dt;t.v.y-=H.grav()*dt;if(t.f&&foes.includes(t.f)){const s=t.v.length();_a.copy(t.f.p);if(t.nuke&&Math.hypot(p.x-_a.x,p.z-_a.z)>230)_a.y+=330;_a.sub(p).normalize();_b.copy(t.v).divideScalar(s);const an=_b.angleTo(_a);if(an>.001&&(an<1.2||t.nuke)){_b.lerp(_a,Math.min(1,(t.nuke?3.4:1.6)*dt/an)).normalize();t.v.copy(_b).multiplyScalar(s)}}
   _c.copy(t.v).multiplyScalar(dt);t.m.rotation.x+=t.s.x*dt;t.m.rotation.y+=t.s.y*dt;t.m.rotation.z+=t.s.z*dt;H.trail(p);let f=null;for(const e of foes)if(e.type!=='mother'&&(!t.nuke||e.type==='reactor')&&H.segHit(p,_c,e.p,e.r*1.15+4)){f=e;break}
   const sure=t.nuke&&t.f;let wall=!f&&!sure&&H.blocked(p,_c);for(let q=1;q<4&&!wall&&!sure;q++){_d.copy(p).addScaledVector(_c,q/3);wall=_d.y<.5||city.solidAt(_d.x,_d.y,_d.z)}p.add(_c);if(f||wall||t.l<0){L.thrown.splice(i,1);smash(t,f)}}
  if((look-=dt)<0){look=.12;L.hot=ok&&!L.mode?reach(o,d):null}
  let i=0;const seen=new Map();for(const f of[...L.locks,...L.q]){if(i>=NM-1||seen.has(f))continue;seen.set(f,1);f.p.toArray(P,i*3);K[i*2]=1;K[i++*2+1]=Math.max(40,f.r*4.2)}if(L.hot){L.hot.p.toArray(P,i*3);K[i*2]=2;K[i++*2+1]=11}while(i<NM)K[i++*2]=0;g.attributes.position.needsUpdate=g.attributes.k.needsUpdate=true}
 return Object.assign(L,{update,clear:clearAll,rubble,cap,rub,warm(){rubble(0,0,1,0);const m=street.carMesh('sedan','#fff');wreck(m)}})}
