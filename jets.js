// Friendly fighter jets. They hunt the aliens with homing missiles, and fly patrols when it is quiet.
import * as T from 'three';
import {U,GLSL,SM} from './city.js?v=12';
function jetGeo(){const p=[],c=[],tri=(a,b,d,k)=>{p.push(...a,...b,...d);c.push(k,k,k)},quad=(a,b,d,e,k)=>{tri(a,b,d,k);tri(a,d,e,k)};
 // fuselage from cross-sections: z, half width, half height, centre y
 const S=[[-9.5,.05,.05,0],[-7,.55,.45,.05],[-4.5,.95,.75,.15],[-1,1.5,.8,.1],[4,1.6,.7,.05],[7,1.35,.55,.05]],ring=([z,w,h,y])=>[[-w,y,z],[-w*.55,y+h,z],[w*.55,y+h,z],[w,y,z],[w*.6,y-h,z],[-w*.6,y-h,z]];
 for(let i=1;i<S.length;i++){const a=ring(S[i-1]),b=ring(S[i]);for(let j=0;j<6;j++)quad(a[j],a[(j+1)%6],b[(j+1)%6],b[j],0)}
 for(const s of[-1,1]){quad([s*1.2,.05,-2.8],[s*6.6,0,3.2],[s*6.6,0,4.6],[s*1.4,.05,4.8],0);quad([s*1.2,.05,5],[s*3.8,0,7.6],[s*3.8,0,8.6],[s*1.1,.05,7.6],0);quad([s*1.1,.5,3.4],[s*2.1,2.9,6.4],[s*2.1,2.9,7.6],[s*1.2,.5,7],0);
  tri([s*6.6,.02,3.1],[s*6.75,.02,4.7],[s*6.5,.12,3.9],s>0?3:4);const n=8;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,x=s*.62;tri([x+Math.cos(a)*.48,.05+Math.sin(a)*.42,7.05],[x+Math.cos(b)*.48,.05+Math.sin(b)*.42,7.05],[x,.05,12.5],2)}}
 const cp=[[-6.2,.1,.5],[-4.6,.42,1.15],[-2.6,.45,1.2],[-.6,.1,.85]];for(let i=1;i<4;i++){const a=cp[i-1],b=cp[i];quad([-a[1]*1.2,.55,a[0]],[0,a[2],a[0]],[0,b[2],b[0]],[-b[1]*1.2,.55,b[0]],1);quad([a[1]*1.2,.55,a[0]],[0,a[2],a[0]],[0,b[2],b[0]],[b[1]*1.2,.55,b[0]],1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.Float32BufferAttribute(c,1));g.computeVertexNormals();return g}
export function buildJets(scene,city,H){
 const mat=new SM({uniforms:{t:U.t},side:T.DoubleSide,vertexShader:`attribute float k;varying float K;varying vec3 w,n,p;void main(){K=k;p=position;w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:'uniform float t;varying float K;varying vec3 w,n,p;'+GLSL+`void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w);if(dot(N,v)<0.)N=-N;float S=shad(w,N),pn=step(.05,fract(p.z*.55))*step(.04,fract(p.x*.8+.02));vec3 a=vec3(.13,.145,.16)*(.8+.2*pn)*(.85+.3*vn(p.xz*2.));vec3 c=lit(a,N,v,w,.32+.15*vn(p.xz*4.),.25,1.,S);
  if(K>.5&&K<1.5)c=lit(vec3(.02,.015,.005),N,v,w,.03,.35,1.,S);if(K>1.5&&K<2.5){float a=clamp((p.z-7.)/5.5,0.,1.);c=mix(vec3(1.2,1.6,3.),vec3(2.4,.7,.10),smoothstep(0.,.35,a))*(1.8-1.6*a)*(.85+.15*sin(t*60.+p.z*4.));}
  if(K>2.5)c=K<3.5?vec3(.1,2.,.3):vec3(2.,.12,.1);gl_FragColor=vec4(outc(c,w),1.);}`}),geo=jetGeo(),jets=[],miss=[];
 const mm=new T.InstancedMesh(new T.CylinderGeometry(.16,.16,2.6,6).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xe8eef6}),24);mm.frustumCulled=false;mm.count=0;scene.add(mm);
 const a=new T.Vector3(),b=new T.Vector3(),f=new T.Vector3(),up=new T.Vector3(0,1,0),M=new T.Matrix4(),q=new T.Quaternion(),Z=new T.Vector3(0,0,-1),R=(x,y)=>x+Math.random()*(y-x);
 function call(n){while(jets.length<n){const i=jets.length,m=new T.Mesh(geo,mat);m.scale.setScalar(1.15);scene.add(m);const s=Math.floor(i/2);jets.push({m,p:new T.Vector3(4200+i*45,420+s*60,-900+i*60+s*400),v:new T.Vector3(-190,0,20),wp:new T.Vector3(),next:0,cool:R(1,3),bank:0,trail:0})}while(jets.length>n)scene.remove(jets.pop().m)}
 // the flight home: six jets slide into a V around you, trail coloured smoke, then break away
 const SL=[[-30,-5,-78],[30,-5,-78],[-56,1,-62],[56,1,-62],[-82,8,-44],[82,8,-44]],SC=[[1.1,.10,.07],[1.1,.10,.07],[.62,.64,.68],[.62,.64,.68],[.10,.26,1.3],[.10,.26,1.3]];let E=null;
 function escort(yaw){if(yaw==null){E=null;return}call(6);miss.length=0;mm.count=0;E={yaw,t:0,out:0};for(const j of jets){j.tg=null;j.near=false}}
 function parade(dt){E.t+=dt;if(E.brk)E.out+=dt;const cy=Math.cos(E.yaw),sy=Math.sin(E.yaw);
  jets.forEach((j,i)=>{const s=SL[i],sd=Math.sign(s[0]),k=Math.min(1,Math.max(0,(E.t-1-(i>>1)*.8)/4.5)),e=1-(1-k)**3,o=Math.max(0,E.out-(2-(i>>1))*.35),w=E.t*.9+i*1.7,x=s[0]+Math.sin(w)*1.2+sd*((1-e)*40+o*o*26),y=s[1]+Math.sin(w*1.3)*.9+(1-e)*14+o*o*20,z=s[2]+Math.sin(w*.7)*1.5+(1-e)*420-o*70;
   b.copy(j.p);j.p.set(H.head.x+x*cy+z*sy,H.head.y+y,H.head.z-x*sy+z*cy);j.v.subVectors(j.p,b).divideScalar(Math.max(dt,.001));j.m.position.copy(j.p);j.m.rotation.set(Math.min(.7,o*.5),E.yaw-sd*Math.min(.5,o*.3),-sd*Math.min(1.2,o*.9)+Math.sin(w)*.05,'YXZ');
   if(k>.05&&(j.trail-=dt)<0){j.trail=.022;H.puff(a.set(0,.2,13).applyQuaternion(j.m.quaternion).add(j.p),8,3,SC[i])}if(k>.3&&!j.near){j.near=true;H.sfx.jet(60,j.p)}if(o>0&&j.near===true){j.near=2;H.sfx.jet(60,j.p)}});
  if(E.out>4.5){for(const j of jets){j.next=0;j.near=true;j.v.set(-sy*165,10,-cy*165)}E=null}}
 function update(dt,foes,war){if(!jets.length)return;if(E){parade(dt);return}const T0=U.t.value;
  jets.forEach((j,i)=>{f.copy(j.v).normalize();let tgt=j.tg&&foes.includes(j.tg)?j.tg:null;
   if(war&&!tgt&&foes.length){let bd=1e9;for(const e of foes){if(e.type==='mother')continue;const d=e.p.distanceTo(j.p)*(e.type==='beast'?2.2:e.type==='bomber'?.55:1)*(jets.some(o=>o!==j&&o.tg===e)?2.5:1);if(d<bd){bd=d;tgt=e}}j.tg=tgt}
   if(tgt&&T0>j.next){b.copy(tgt.p);if(j.p.distanceTo(tgt.p)<190){j.next=T0+R(2.5,4);j.wp.copy(j.p).addScaledVector(f,900);j.wp.y=R(300,620);j.wp.x+=R(-500,500);j.wp.z+=R(-500,500)}}
   else if(tgt||T0<j.next)b.copy(j.wp);
   else{const s=T0*.11+Math.floor(i/2)*2.4;b.set(250+Math.cos(s)*1500+(i%2)*50,300+Math.floor(i/2)*70+(i%2)*12,-300+Math.sin(s)*1900+(i%2)*45)}
   a.copy(b).sub(j.p).normalize();const ang=f.angleTo(a),turn=Math.min(1,(war?1.15:.8)*dt/Math.max(ang,.001));const side=f.x*a.z-f.z*a.x;f.lerp(a,turn).normalize();
   const g=Math.max(city.topAt(j.p.x+f.x*150,j.p.z+f.z*150),city.topAt(j.p.x+f.x*320,j.p.z+f.z*320),city.topAt(j.p.x,j.p.z))+45;if(j.p.y<g)f.y=Math.max(f.y,Math.min(.75,(g-j.p.y)/90+.1));f.normalize();
   j.v.copy(f).multiplyScalar(war?205:165);j.p.addScaledVector(j.v,dt);if(j.p.y<30)j.p.y=30;j.bank+=(Math.max(-1.25,Math.min(1.25,side*3.2))-j.bank)*Math.min(1,dt*2.5);
   M.lookAt(j.p,a.copy(j.p).add(f),up);j.m.quaternion.setFromRotationMatrix(M);j.m.rotateZ(-j.bank);j.m.position.copy(j.p);
   if((j.trail-=dt)<0){j.trail=.07;for(const s of[-7,7])H.puff(a.set(s,0,4.6).applyQuaternion(j.m.quaternion).add(j.p),1.1,1.3,[.16,.17,.2])}
   const d=j.p.distanceTo(H.head);if(d<230&&!j.near){j.near=true;H.sfx.jet(d,j.p)}else if(d>420)j.near=false;
   j.cool-=dt;if(war&&tgt&&j.cool<0&&miss.length<24){a.copy(tgt.p).sub(j.p);const l=a.length();if(l<1100&&f.angleTo(a)<.45){j.cool=R(3.2,5.2);miss.push({p:j.p.clone().addScaledVector(up,-1.5),v:j.v.clone().multiplyScalar(1.15),tg:tgt,life:6,s:0});H.sfx.missile(j.p)}}});
  mm.count=0;for(let i=miss.length-1;i>=0;i--){const s=miss[i];s.life-=dt;const alive=foes.includes(s.tg),l0=s.v.length();if(alive){a.copy(s.tg.p).sub(s.p).normalize();b.copy(s.v).normalize();b.lerp(a,Math.min(1,dt*3.4/Math.max(b.angleTo(a),.001))).normalize();s.v.copy(b).multiplyScalar(Math.min(430,l0+260*dt))}
   a.copy(s.v).multiplyScalar(dt);const hit=alive&&H.segHit(s.p,a,s.tg.p,s.tg.r+4),wall=!hit&&s.life<5.2&&city.solidAt(s.p.x+a.x,s.p.y+a.y,s.p.z+a.z);s.p.add(a);
   if((s.s-=dt)<0){s.s=.03;H.puff(s.p,1.5,1.2,[.40,.32,.26])}
   if(hit){H.damage(s.tg,2)}if(hit||wall||s.life<0){H.pop(s.p);miss.splice(i,1);continue}q.setFromUnitVectors(Z,b.copy(s.v).normalize());M.compose(s.p,q,f.set(1,1,1));mm.setMatrixAt(mm.count++,M)}
  mm.instanceMatrix.needsUpdate=true}
 return{call,update,jets,miss,escort,brk(){if(E)E.brk=true}};
}
