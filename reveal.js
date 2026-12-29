// Before every wave: the camera steps outside and the Kestrel shows itself off, then you are back in the seat.
import * as T from 'three';
import {key,burn,throttle} from './kestrel.js?v=12';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
// where to stand and which way to look
const SPOTS=[[V(1750,190,620),1.13],[V(1500,230,-1500),2.05],[V(420,330,1500),.10],[V(1900,260,-300),1.55]],SPACE=null;
export function buildReveal(H){const{S,plane,rig,cam,head,vel}=H,p=V(),b=V(),e=new T.Euler(0,0,0,'YXZ');let on=null,n=0;
 function start(done,quick){if(on)return;const x=H.xr();on={t:0,T:quick?4.4:7,k:quick?1.6:1,done,from:head.clone(),yaw:H.yaw(),pitch:H.pitch(),cut:0,snd:0};H.lock(true);S.show=true;vel.set(0,0,0)}
 // back to where the pilot was
 function home(){H.at(on.from,on.yaw);H.setPitch(on.pitch);plane.visible=false;S.show=false;key.value=0;H.dark(0);H.lock(false)}
 function stop(run=true){if(!on)return;const f=on.done;if(on.cut)home();else{S.show=false;H.dark(0);H.lock(false)}on=null;if(run)f?.()}
 function update(dt){if(!on)return;const o=on;o.t+=dt;const F=.28;
  if(!o.cut){H.dark(cl(o.t/F));if(o.t<F)return;o.cut=1;o.t=0;if(S.space){o.at=head.clone();o.w=o.yaw}else{const s=SPOTS[n++%SPOTS.length];o.at=s[0].clone();o.w=s[1]}H.at(o.at,o.w);plane.visible=true;H.sfx.jet(40,head)}
  const t=o.t*o.k,out=sm((t-5.7)/1.7),w=o.w,cy=Math.cos(w),sy=Math.sin(w);H.dark(Math.max(1-o.t/F,cl((o.t-(o.T-F))/F)));
  // the pair drifts forward together, so the city slides by behind it
  p.set(-sy,0,-cy).multiplyScalar(20*dt);rig.position.add(p);head.add(p);
  const a=sm(t/1.9),q=sm((t-1.0)/4.5),D=H.xr()?14.5:H.wide()?16.5:24;let x=mix(-9,0,a),y=mix(7,-1.9,a)+Math.sin(t*1.3)*.25,z=mix(16,-D,a);z-=out*out*420;y+=out*out*46;x+=out*18*out;
  const spin=q*Math.PI*2;plane.position.set(head.x+x*cy+z*sy,head.y+y,head.z-x*sy+z*cy);
  // nose tips towards you as it comes round, so its whole back is on show
  const c=1-Math.cos(spin);e.set(-.04+.13*c*Math.cos(spin)+out*.35,w+spin,(1-a)*-.9+Math.sin(spin)*.38-out*.5);plane.rotation.copy(e);
  {const g=plane.userData.gun,s=sm((t-1.6)/.8)*(1-sm((t-5)/.5));b.set(Math.sin((t-1.6)*1.5)*.75*s,(-.28-.22*Math.cos((t-1.6)*2.2))*s,-1).normalize();g.userData.tick(dt,b,t>1.8&&t<5,H.P.power,H.P.spread)}
  key.value=(S.space?.55:.7)*(1-out);burn.value=mix(mix(.75,.22,sm((t-.8)/1.2)),1.3,sm((t-5.2)/.6));
  if(t>5.3&&!o.snd){o.snd=1;H.sfx.rocket(head);H.sfx.jet(40,head);H.rumble(.7,700)}
  for(const s of[-8.2,8.2]){if(a<.98||out>.02)H.puff(b.set(s,-.2,4).applyEuler(e).add(plane.position),.7,.9,[.20,.26,.34])}
  if(o.t>=o.T)stop()}
 return{start,stop,update,get on(){return!!on},idle(){burn.value=throttle.value}}}
