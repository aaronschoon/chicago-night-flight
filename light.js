// One lighting model for everything: a real photographed sky, a low sun with shadows, reflections and film-style colour.
import * as T from 'three';
export const U={t:{value:0},px:{value:900},fz:{value:0},hq:{value:1},ng:{value:0},sp:{value:0}};
const sun=new T.Vector3(-.92,.20,.34).normalize(),flat=Math.hypot(sun.x,sun.z),SW=4096,SH=2048;
const one=new T.DataTexture(new Uint8Array([90,100,120,255]),1,1);one.needsUpdate=true;
const rt=new T.WebGLRenderTarget(SW,SH,{depthTexture:new T.DepthTexture(SW,SH,T.UnsignedIntType),format:T.RedFormat,generateMipmaps:false});rt.depthTexture.compareFunction=T.LessEqualCompare;rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.LinearFilter;
export const LU={hq:U.hq,skA:{value:one},skB:{value:one},ng:U.ng,sp:U.sp,lz:U.fz,sh:{value:Array.from({length:9},()=>new T.Vector3(.1,.1,.1))},sunD:{value:sun},sunC:{value:new T.Vector3(5.2,2.75,1.25)},sr:{value:new T.Vector2(sun.x/flat,sun.z/flat)},shT:{value:rt.depthTexture},shM:{value:new T.Matrix4()},ga:{value:null},gn:{value:null}};
export class SM extends T.ShaderMaterial{constructor(p){super({...p,uniforms:{...LU,...(p.uniforms||{})}})}}
export const GLSL=`
uniform sampler2D skA,skB;uniform float ng,lz,hq,sp;uniform vec3 sh[9],sunD,sunC;uniform vec2 sr;uniform highp sampler2DShadow shT;uniform mat4 shM;uniform mediump sampler2DArray ga,gn;
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
vec3 spc(vec3 d){return vec3(.012,.013,.022)+vec3(.10,.24,.55)*smoothstep(.15,-.8,d.y)+vec3(.05,.02,.07)*smoothstep(-.2,.9,d.y);}
vec3 sky(vec3 d,float lod){if(sp>.5)return spc(d);vec2 u=vec2(atan(d.x*sr.y-d.z*sr.x,dot(d.xz,sr))*.159155+.5,asin(clamp(d.y,.004,1.))*.63662);vec3 e=textureLod(skA,u,lod).rgb;if(ng>.01)e=mix(e,textureLod(skB,u,lod).rgb,ng);e=min(lin(e),.9);return e/(1.-e)+lz*vec3(.5,.6,.9)*(.3+vn(d.xz/(abs(d.y)+.25)*2.));}
vec3 irr(vec3 n){if(sp>.5)return spc(n)*.75+vec3(.05,.05,.07);float x=n.x*sr.y-n.z*sr.x,z=dot(n.xz,sr),y=n.y;return max(vec3(0.),sh[0]+sh[1]*y+sh[2]*z+sh[3]*x+sh[4]*x*y+sh[5]*y*z+sh[6]*(3.*y*y-1.)+sh[7]*x*z+sh[8]*(z*z-x*x))+lz*vec3(.35,.42,.6);}
float shad(vec3 w,vec3 n){if(sp>.5)return 1.;vec3 q=(shM*vec4(w+n*mix(3.2,1.2,smoothstep(.05,.5,dot(n,sunD)))+sunD*1.2,1.)).xyz;if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;vec2 e=vec2(1./4096.,1./2048.);if(hq<.5)return texture(shT,q);return .25*(texture(shT,q+vec3(e*vec2(-.6,-.9),0.))+texture(shT,q+vec3(e*vec2(.9,-.5),0.))+texture(shT,q+vec3(e*vec2(-.9,.6),0.))+texture(shT,q+vec3(e*vec2(.6,.9),0.)));}
// what shiny things see: the sky, and a lit skyline around them that sinks away as they get higher
vec3 env(vec3 r,float rough,float y){if(sp>.5)return spc(r);const float w0=0.;vec3 c=sky(vec3(r.x,abs(r.y)+.01,r.z),rough*7.);float e=r.y/max(.05,length(r.xz)),a=atan(r.x,r.z)*11.+w0,k=floor(a),kr=h1(k*3.7+1.),h=(.15+.85*kr)*max(0.,1.-y/(90.+170.*h1(k*5.3)));if(hq>.1&&rough<.6&&e<h+.3){float s=smoothstep(h+.03+rough*.5,h-rough*.5-.02,e)*smoothstep(.6,.3,rough);vec2 g=vec2(fract(a)*8.,(e+y*.004)*38.);float on=step(.80,h2(floor(g)+k*9.))*smoothstep(.1,.3,fract(g.x))*smoothstep(.25,.5,fract(g.y));vec3 b=mix(vec3(.30,.27,.25),vec3(.16,.19,.24),h1(k*7.7))*irr(vec3(r.x,.2,r.z))*(.75+.25*step(.4,fract(g.y)));c=mix(c,b*.8+vec3(1.,.70,.38)*mix(on*.30,.035,clamp(rough*4.,0.,1.))*(1.+ng),s);}return mix(c,irr(vec3(0,1,0))*vec3(.16,.15,.14),smoothstep(.0,-.12,e));}
vec3 lit(vec3 alb,vec3 N,vec3 v,vec3 w,float rough,float f0,float ao,float sd){float nv=max(.0,dot(N,v)),nl=max(0.,dot(N,sunD));sd*=smoothstep(.02,.14,nl);vec3 c=alb*(irr(N)*ao+sunC*nl*sd);float F=f0+(1.-f0)*(1.-rough*.75)*pow(1.-nv,5.);c*=1.-F;c+=env(reflect(-v,N),rough,w.y)*F*mix(ao,1.,.4);vec3 h=normalize(v+sunD);float a=max(.02,rough*rough),nh=max(0.,dot(N,h)),dd=nh*nh*(a*a-1.)+1.;return c+sunC*sd*nl*min(12.,a*a/(3.14*dd*dd))*(f0+(1.-f0)*pow(1.-max(0.,dot(v,h)),5.))*.6;}
vec3 fin(vec3 x){x=x*mix(1.0,1.25,ng);x=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);x=pow(x,vec3(1./2.2));float L=dot(x,vec3(.3,.59,.11));return max(vec3(0.),mix(vec3(L),x,1.12));}
vec3 outc(vec3 c,vec3 p){if(sp>.5)return fin(c);vec3 d=p-cameraPosition;float l=length(d);float f=(1.-exp(-max(0.,l-200.)/5200.))*mix(1.,.55,smoothstep(20.,450.,p.y));vec3 q=normalize(vec3(d.x,l*.05,d.z));return fin(mix(c,sky(q,5.)*.92,f));}
vec3 fog(vec3 c,vec3 p,vec3 cam){return outc(lin(c)*1.5,p);}
// tiling ground/skin layer: albedo, and a bumped normal for an up-facing surface
vec3 tx(vec2 p,float l){return lin(texture(ga,vec3(p,l)).rgb);}
vec4 tn(vec2 p,float l){vec4 q=texture(gn,vec3(p,l));return vec4(q.xy*2.-1.,q.z,1.);}
`;
const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('could not load '+u));i.src=u});
// several pictures stacked into one texture
export async function layers(urls,s){const im=await Promise.all(urls.map(img)),c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(s*s*4*im.length);im.forEach((q,i)=>{g.drawImage(q,0,0,s,s);d.set(g.getImageData(0,0,s,s).data,s*s*4*i)});
 const t=new T.DataArrayTexture(d,s,s,im.length);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t}
const N=n=>Array.from({length:n},(_,i)=>i);let A,B;const K=[.282095,.488603,.488603,.488603,1.092548,1.092548,.315392,1.092548,.546274];
export async function loadLight(){const sk=async u=>{const t=await new T.TextureLoader().loadAsync('tex/'+u+'.jpg?v=6');t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=1;return t},js=u=>fetch('tex/'+u+'.json?v=6').then(r=>r.json());
 [LU.skA.value,LU.skB.value,A,B,LU.ga.value,LU.gn.value]=await Promise.all([sk('skyA'),sk('skyB'),js('skyA'),js('skyB'),layers([...N(6).map(i=>`tex/g${i}.webp?v=6`),'tex/a0.webp?v=6','tex/a1.webp?v=6'],1024),layers([...N(6).map(i=>`tex/gn${i}.jpg?v=6`),'tex/an0.jpg?v=6','tex/an1.jpg?v=6'],1024)]);night(0)}
// 0 = sunset, 1 = the storm
export function night(k){U.ng.value=k;if(A)for(let i=0;i<9;i++){const a=A[i],b=B[i];LU.sh.value[i].set(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k).multiplyScalar(K[i])}LU.sunC.value.set(5.2,2.75,1.25).multiplyScalar(1-k*.93)}
// one picture of the city from the sun's side; redrawn only when a building falls
let cam=null;const om=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false});
export function shadows(ren,scene){if(!cam){cam=new T.OrthographicCamera(-1,1,1,-1,0,1);const X=[-1500,1900],Y=[-6,470],Z=[-2700,1900];cam.position.copy(sun).multiplyScalar(5000);cam.lookAt(0,0,0);cam.updateMatrixWorld();const b=new T.Box3(),p=new T.Vector3();for(const x of X)for(const y of Y)for(const z of Z)b.expandByPoint(p.set(x,y,z).applyMatrix4(cam.matrixWorldInverse));cam.left=b.min.x;cam.right=b.max.x;cam.bottom=b.min.y;cam.top=b.max.y;cam.near=-b.max.z;cam.far=-b.min.z;cam.updateProjectionMatrix();cam.layers.set(1);
  LU.shM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse)}
 const xr=ren.xr.enabled,o=ren.getRenderTarget(),sv=LU.shT.value;ren.xr.enabled=false;scene.overrideMaterial=om;LU.shT.value=null;ren.setRenderTarget(rt);ren.clear();ren.render(scene,cam);scene.overrideMaterial=null;LU.shT.value=sv;ren.setRenderTarget(o);ren.xr.enabled=xr}
