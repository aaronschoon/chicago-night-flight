// Lets towers break: the top snaps off, topples and burns; a jagged stump stays in the map until the next game.
import * as T from 'three';
import {U,SM} from './city.js?v=13';
const R=(a,b)=>a+Math.random()*(b-a),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function buildRuin(scene,city,H){
 const {parts,M,tips}=city.guts;let list=null;const falls=[],fires=[],saved=[],later=[],_a=V(),_b=V(),A=new T.Matrix4(),B=new T.Matrix4();
 const src=M.fragmentShader.replace('void main(){','void body(){').replace('uniform float t;','uniform float t,cut;')+`
void main(){float j=cut+9.*vn(vec2(w.x+w.z,i.x)*.16)-4.+3.*h2(floor(vec2(i.x*.5,sd0())));if(y<j)discard;if(gl_FrontFacing)body();else{float q=vn(vec2(i.x*.25,y*.3-t*.6));gl_FragColor=vec4(vec3(.05,.03,.025)+vec3(1.,.36,.08)*q*q*.8,1.);}
 float e=exp(-(y-j)/16.),k=vn(vec2(i.x*.10,y*.08-t*.7))*.5+vn(vec2(i.x*.33,y*.27-t*1.5))*.32+vn(vec2(i.x*.9,y*.7-t*2.6))*.18;gl_FragColor.rgb=gl_FragColor.rgb*(1.-.6*e)+vec3(1.4,.48,.10)*(e*(.35+k)+1.2*pow(smoothstep(.50,.78,k),2.));}`;
 const frag=src.replace('void main(){float j','float sd0(){return i.z;}\nvoid main(){float j');
 function towers(){if(list)return list;list=[];const big=parts.filter(p=>p.y1>38&&p.y0<30).sort((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)-(a.x1-a.x0)*(a.z1-a.z0)),used=new Set(),G=60,grid=new Map();
  for(const p of parts){p.cx=(p.x0+p.x1)/2;p.cz=(p.z0+p.z1)/2;const k=Math.floor(p.cx/G)*4096+Math.floor(p.cz/G);(grid.get(k)||grid.set(k,[]).get(k)).push(p)}
  for(const m of big){if(used.has(m))continue;const t={parts:[],h:0,down:false};for(let gx=Math.floor((m.x0-2)/G);gx<=Math.floor((m.x1+2)/G);gx++)for(let gz=Math.floor((m.z0-2)/G);gz<=Math.floor((m.z1+2)/G);gz++)for(const p of grid.get(gx*4096+gz)||[])if(!used.has(p)&&p.cx>m.x0-1&&p.cx<m.x1+1&&p.cz>m.z0-1&&p.cz<m.z1+1){used.add(p);t.parts.push(p);if(p.y1>t.h){t.h=p.y1;t.x=p.cx;t.z=p.cz;t.w=Math.min(p.x1-p.x0,p.z1-p.z0)}}
   if(t.parts.length)list.push(t)}return list}
 const jag=(x,z)=>{const q=Math.sin(x*12.9+z*78.2)*43758.5;return q-Math.floor(q)};
 function fell(t,dx,dz,chain=true,ct=0){if(t.down)return;t.down=true;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const cut=ct||t.h>85?ct||Math.min(115,Math.max(18,t.h*R(.16,.36))):R(5,10),p=[],n=[],inf=[],ix=[];
  for(const q of t.parts){const g=q.c.g,P=g.attributes.position,Nn=g.attributes.normal,I=g.attributes.info,b=p.length/3-q.v0;for(let i=q.v0*3;i<q.v1*3;i++){p.push(P.array[i]);n.push(Nn.array[i])}for(let i=q.v0*4;i<q.v1*4;i++)inf.push(I.array[i]);for(let i=q.i0;i<q.i1;i++)ix.push(g.index.array[i]+b);
   saved.push({q,o:P.array.slice(q.v0*3,q.v1*3),y0:q.s?.y0,y1:q.s?.y1,t});for(let i=q.v0;i<q.v1;i++){const y=P.array[i*3+1];if(q.y0>=cut)P.array[i*3+1]=cut*.4;else if(y>cut)P.array[i*3+1]=cut-jag(P.array[i*3],P.array[i*3+2])*Math.min(16,cut*.35)}
   P.addUpdateRange(q.v0*3,(q.v1-q.v0)*3);P.needsUpdate=true;if(q.s){if(q.y0>=cut)q.s.y0=q.s.y1=-99;else q.s.y1=Math.min(q.s.y1,cut)}}
  const tp=tips.attributes.position;for(let i=0;i<tp.count;i++)if(tp.getY(i)>cut&&Math.abs(tp.getX(i)-t.x)<t.w*.7+6&&Math.abs(tp.getZ(i)-t.z)<t.w*.7+6){saved.push({tip:i,y:tp.getY(i)});tp.setY(i,-900);tp.needsUpdate=true}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(n),3,true));g.setAttribute('info',new T.Float32BufferAttribute(inf,4));g.setIndex(ix);
  const m=new T.Mesh(g,new SM({uniforms:{t:U.t,hq:U.hq,m:{value:0},signs:M.uniforms.signs,fc:M.uniforms.fc,fn:M.uniforms.fn,fe:M.uniforms.fe,cut:{value:cut}},vertexShader:M.vertexShader,fragmentShader:frag,side:T.DoubleSide}));m.matrixAutoUpdate=false;H.shadow?.();m.frustumCulled=false;scene.add(m);
  const f={t,m,cut,dx,dz,L:t.h-cut,th:0,om:.05,vy:0,y:0,px:t.x+dx*t.w*.45,pz:t.z+dz*t.w*.45,ax:V(dz,0,-dx),st:0,hit:false,chain,ex:0};falls.push(f);
  fires.push({x:t.x,y:cut,z:t.z,w:t.w*.4,n:0,s:Math.min(1,t.h/120)});if(fires.length>26)fires.shift();
  for(let i=0;i<(t.h>85?6:2);i++)H.blast(_a.set(t.x+R(-.6,.6)*t.w,cut+R(0,t.h*.5),t.z+R(-.5,.5)*t.w),t.h>85?2.2:1);H.sfx.boom(_a,t.h>85?4:2);
  return f}
 function update(dt){for(let i=later.length-1;i>=0;i--)if((later[i].d-=dt)<0){const q=later.splice(i,1)[0];fell(q.t,q.dx,q.dz,false)}
  for(let i=falls.length-1;i>=0;i--){const f=falls[i];if(f.st===0){f.om+=dt*(.16+Math.sin(Math.min(1.57,f.th))*.95)*Math.min(1.6,120/f.L+.45);f.th+=f.om*dt;if(f.th>.35){f.vy+=dt*26;f.y=Math.max(-(f.cut-f.t.w*.25),f.y-f.vy*dt)}
     _b.set(f.dx*Math.sin(f.th),Math.cos(f.th),f.dz*Math.sin(f.th));if(f.L>60&&Math.random()<dt*3.2)H.blast(_a.set(f.px+R(-.6,.6)*f.t.w,f.cut+f.y,f.pz+R(-.6,.6)*f.t.w).addScaledVector(_b,R(0,f.L*.9)),R(1.2,2.2));if(Math.random()<dt*40){const k=R(0,f.L*.9);H.ember(_a.set(f.px,f.cut+f.y,f.pz).addScaledVector(_b,k),f.t.w)}
     if(!f.hit&&f.L>40){_a.copy(H.head);_a.x-=f.px;_a.y-=f.cut+f.y;_a.z-=f.pz;const k=Math.max(0,Math.min(f.L,_a.dot(_b)));if(_a.addScaledVector(_b,-k).length()<f.t.w*.55+5){f.hit=true;H.hurt(35)}}
     if(f.th>1.5){f.st=1;f.s=0;H.sfx.boom(_a.set(f.px,5,f.pz),4);H.rubble(f.px,f.pz,5,45);if(f.chain)towers().filter(t=>{if(t.down||t.h>f.t.h*.75)return false;const x=t.x-f.px,z=t.z-f.pz,k=x*f.dx+z*f.dz;return k>10&&k<f.L&&Math.abs(x*f.dz-z*f.dx)<f.t.w*.5+8}).slice(0,2).forEach((t,j)=>later.push({t,dx:f.dx+R(-.4,.4),dz:f.dz+R(-.4,.4),d:.15+j*.35}))}}
   else{f.s+=dt;const n=Math.min(9,2+f.L/28);while(f.ex<n&&f.s>f.ex*.09){const k=(f.ex+.5)/n*f.L;H.blast(_a.set(f.px+f.dx*k,6,f.pz+f.dz*k),f.L>90?2.6:1.3);H.dust(_a);f.ex++}f.y-=dt*(4+f.s*9);if(f.s>3.2){scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();falls.splice(i,1);continue}}
   f.m.matrix.makeTranslation(f.px,f.cut+f.y,f.pz).multiply(A.makeRotationAxis(f.ax,f.th)).multiply(B.makeTranslation(-f.px,-f.cut,-f.pz));f.m.matrixWorldNeedsUpdate=true}
  for(const f of fires)if((f.n-=dt)<0){f.n=R(.05,.16);H.fire(_a.set(f.x+R(-1,1)*f.w,f.y,f.z+R(-1,1)*f.w),f.s)}}
 function restore(){for(const f of falls){scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose()}falls.length=fires.length=later.length=0;for(const s of saved){if(s.tip!==undefined){tips.attributes.position.setY(s.tip,s.y);tips.attributes.position.needsUpdate=true;continue}const P=s.q.c.g.attributes.position;P.array.set(s.o,s.q.v0*3);P.addUpdateRange(s.q.v0*3,s.o.length);P.needsUpdate=true;if(s.q.s){s.q.s.y0=s.y0;s.q.s.y1=s.y1}s.t.down=false}if(saved.length)H.shadow?.();saved.length=0}
 return{towers,fell,update,restore,falls,fires}}
