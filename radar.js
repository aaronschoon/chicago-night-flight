// A small round map: the real streets and shoreline, you in the middle facing up, enemies as coloured dots.
export function buildRadar(data){const W=6400,N=1600,k=N/W,map=document.createElement('canvas');map.width=map.height=N;const m=map.getContext('2d'),X=v=>(v/10+W/2)*k;
 m.fillStyle='#0b2140';m.fillRect(0,0,N,N);const tri=(d,c)=>{m.fillStyle=m.strokeStyle=c;m.lineWidth=.7;m.beginPath();for(let i=0;i<d.i.length;i+=3){for(let j=0;j<3;j++){const a=d.i[i+j]*2;m[j?'lineTo':'moveTo'](X(d.v[a]),X(d.v[a+1]))}m.closePath()}m.fill();m.stroke()};
 tri(data.land,'#1b2230');tri(data.water,'#0b2140');tri(data.park,'#17301f');m.strokeStyle='#59647a';m.lineWidth=1.3;m.beginPath();for(const r of data.roads){const o=3,p=r;for(let i=o;i+1<p.length;i+=2)m[i>o?'lineTo':'moveTo'](X(p[i]),X(p[i+1]))}m.stroke();
 const C=document.createElement('canvas');C.width=C.height=320;const g=C.getContext('2d'),RNG=1150,s=148/RNG;
 const COL={scout:'#ff4a4a',bomber:'#ff4a4a',drop:'#ff4a4a',core:'#ff4a4a',manta:'#ff4a4a',lancer:'#ff4a4a',sentry:'#ff4a4a',wraith:'#ff4a4a',beast:'#ffb02e',titan:'#ffb02e'};
 function draw(head,yaw,foes,jets,o){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,320,320);g.save();g.beginPath();g.arc(160,160,150,0,7);g.clip();g.fillStyle='#0b2140';g.fillRect(0,0,320,320);
  g.translate(160,160);g.rotate(yaw);g.scale(s/k,s/k);g.translate(-(head.x+W/2)*k,-(head.z+W/2)*k);g.globalAlpha=.9;g.drawImage(map,0,0);g.restore();
  const c=Math.cos(yaw),n=Math.sin(yaw),put=(p,r,col,ring)=>{let x=(p.x-head.x)*s,y=(p.z-head.z)*s;[x,y]=[x*c-y*n,x*n+y*c];const l=Math.hypot(x,y),out=l>142;if(out){x*=142/l;y*=142/l;r*=.75}g.beginPath();g.arc(160+x,160+y,r,0,7);if(ring){g.lineWidth=4;g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill();g.lineWidth=1.5;g.strokeStyle='#000a';g.stroke()}};
  if(o.marks)for(const p of o.marks)put(p,5,'#ffffff');for(const j of jets)put(j.p,5,'#6fc8ff');for(const f of foes)if(COL[f.type])put(f.p,f.type==='beast'?9:f.type==='titan'?13:f.type==='scout'?6:8,COL[f.type]);
  if(o.ups)for(const p of o.ups)put(p,7,'#5ef08a');if(o.mother)put(o.mother.p,26,'#ff4a4a',true);if(o.boss){const b=12+2.5*Math.sin(o.t*5);put(o.boss,b,'#ff2fd0');put(o.boss,b+7,'#ff2fd0',true)}
  g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.beginPath();g.moveTo(160,146);g.lineTo(170,172);g.lineTo(160,166);g.lineTo(150,172);g.closePath();g.stroke();g.fill();g.lineWidth=5;g.strokeStyle='#9fb4d0';g.beginPath();g.arc(160,160,151,0,7);g.stroke()}
 return{C,draw}}
