// Original orchestral score, synthesised live. Notes are [MIDI pitch, beats]; 0 is a rest.
const hz=m=>440*2**((m-69)/12);
const march={
 mel:[[62,1.5],[64,.5],[65,2],[70,3],[69,1],[67,1.5],[69,.5],[70,1],[74,1],[73,3],[69,1],[74,1.5],[72,.5],[69,2],[70,1],[67,1],[63,2],[62,1],[67,1],[70,1],[69,1],[69,2],[64,1],[61,1]],
 ch:[[50,57,62,65],[46,58,62,65],[43,58,62,67],[45,57,61,64],[50,57,62,65],[51,58,63,67],[43,58,62,67],[45,57,61,64]]};
const soar={
 mel:[[69,2],[74,1],[76,1],[78,3],[76,1],[74,2],[71,2],[73,4],[69,1],[74,1],[78,1],[81,1],[79,3],[78,1],[76,2],[74,2],[76,4]],
 ch:[[50,57,62,66],[43,59,62,67],[47,59,62,66],[45,57,61,64],[50,57,62,66],[40,59,64,67],[43,59,62,67],[45,57,61,64]]};
const TR={free:{bpm:80,s:soar},dread:{bpm:112},war:{bpm:112,s:march},boss:{bpm:134,s:march,up:1},fall:{bpm:60}};
// The busy pieces are rendered once into seamless loops, so playing them costs almost nothing in a headset.
const LOOP=256,baked={};
export async function bake(){for(const tr of['war','free','boss']){try{const q=60/TR[tr].bpm/4,sr=32000,n=Math.round(q*LOOP*sr),tail=2*sr,ac=new OfflineAudioContext(2,n+tail,sr),s=new Score(ac);
 for(let i=0;i<LOOP;i++){s.play(tr,i,i*q,q);if(i%32===31)await new Promise(r=>setTimeout(r))}
 const b=await ac.startRendering(),o=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:sr});
 for(let c=0;c<2;c++){const a=b.getChannelData(c),d=o.getChannelData(c);d.set(a.subarray(0,n));for(let i=0;i<tail;i++)d[i]+=a[n+i]}baked[tr]=o}catch(e){console.warn('music',tr,e)}}}
export const ready=()=>Object.keys(baked);
export class Score{
 constructor(ac,out=ac.destination){this.ac=ac;this.on=true;this.track=null;this.step=0;this.next=0;
  const m=this.master=ac.createGain(),c=ac.createDynamicsCompressor();m.gain.value=.55;c.threshold.value=-14;c.ratio.value=5;this.vol=ac.createGain();m.connect(c).connect(this.vol).connect(out);
  this.dry=ac.createGain();this.dry.connect(m);
  const n=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=n;
  const L=Math.floor(ac.sampleRate*1.9),ir=ac.createBuffer(2,L,ac.sampleRate);for(let k=0;k<2;k++){const b=ir.getChannelData(k);let lp=0;for(let i=0;i<L;i++){lp+=((Math.random()*2-1)-lp)*.35;b[i]=lp*(1-i/L)**3}}
  const r=ac.createConvolver();r.buffer=ir;const w=ac.createGain();w.gain.value=.5;this.dry.connect(r).connect(w).connect(m)}
 env(t,l,v,a,rel){const g=this.ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(a,l*.6));g.gain.setValueAtTime(v,t+Math.max(a,l*.8));g.gain.linearRampToValueAtTime(0,t+l+rel);g.connect(this.dry);return g}
 saws(m,t,l,g,det,type='sawtooth'){for(const d of det){const o=this.ac.createOscillator();o.type=type;o.frequency.value=hz(m);o.detune.value=d;o.connect(g);o.start(t);o.stop(t+l+.5)}}
 filt(t,g,f0,f1,a){const f=this.ac.createBiquadFilter();f.type='lowpass';f.Q.value=.8;f.frequency.setValueAtTime(f0,t);f.frequency.linearRampToValueAtTime(f1,t+a);f.frequency.setTargetAtTime(f1*.6,t+a,.3);f.connect(g);return f}
 brass(m,t,l,v){this.saws(m,t,l,this.filt(t,this.env(t,l*.92,v,.05,.12),250,Math.min(4200,hz(m)*6),.09),[-7,6])}
 strings(m,t,l,v,a=.25){this.saws(m,t,l,this.filt(t,this.env(t,l,v,a,.4),900,2400,a),[-10,9])}
 choir(m,t,l,v){const f=this.ac.createBiquadFilter();f.type='bandpass';f.frequency.value=720;f.Q.value=1.4;f.connect(this.env(t,l,v*2.4,.3,.4));this.saws(m,t,l,f,[-12,0,11])}
 low(m,t,l,v){this.saws(m,t,l,this.filt(t,this.env(t,l,v,.012,.05),1100,420,.05),[-5,5])}
 timp(m,t,v){const o=this.ac.createOscillator(),g=this.ac.createGain();o.frequency.setValueAtTime(hz(m)*1.5,t);o.frequency.exponentialRampToValueAtTime(hz(m),t+.05);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.8);o.connect(g).connect(this.dry);o.start(t);o.stop(t+.85)}
 hit(t,v,l,f0,type='highpass'){const s=this.ac.createBufferSource(),f=this.ac.createBiquadFilter(),g=this.ac.createGain();s.buffer=this.noise;f.type=type;f.frequency.value=f0;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(f).connect(g).connect(this.dry);s.start(t,Math.random()*.2);s.stop(t+Math.min(l,.75))}
 // one sixteenth note of whichever piece is playing
 play(tr,i,t,q){const T=TR[tr],s=T.s,up=T.up||0,b=i%16,bar=Math.floor(i/16)%8,beat=q*4;
  if(tr==='dread'){if(b===0){this.brass(38,t,beat*3.6,.17);this.brass(45,t,beat*3.6,.10);this.choir(i%32?63:62,t,beat*3.8,.05);this.hit(t,.3,.7,3500)}this.timp(b%4===0?38:33,t,.10+.35*Math.min(1,i/36)*(b%2?.6:1));return}
  if(tr==='fall'){if(b===0&&i<64){const c=[[38,53,57,62],[34,53,58,62],[31,55,58,62],[33,57,61,64]][i/16];c.forEach(m=>this.strings(m,t,beat*4,.055,.8));this.timp(38,t,.35)}return}
  const c=s.ch[bar].map(m=>m+up);
  if(!this.mel||this.melOf!==s){this.melOf=s;let p=0;this.mel=new Map();for(const[m,l]of s.mel){this.mel.set(p,[m,l]);p+=l*4}}
  const n=this.mel.get(i%128),rep=Math.floor(i/128)%2;
  if(tr==='free'){if(b===0){c.slice(1).forEach(m=>this.strings(m,t,beat*4,.038,.6));this.strings(c[0]-12,t,beat*4,.07,.4)}
   if(b%2===0)this.pluck(c[1+[0,1,2,1,2,1,0,1][b/2]]+12,t,.05);
   if(n&&n[0]){rep?this.strings(n[0]+12,t,n[1]*beat,.05,.12):this.brass(n[0]-12,t,n[1]*beat,.075)}if(b===0&&bar%4===0)this.timp(38,t,.2);return}
  // march: driving low strings, snare, timpani, brass melody in octaves
  const pat=[1,0,1,1,1,0,1,0,1,0,1,1,1,0,1,1];if(pat[b])this.low(c[0]-12+(b===14?7:0),t,q*.8,b%4?.10:.15);
  if(b===0||b===8||(b===14&&bar%2))this.timp(c[0]-12,t,b?.32:.5);
  if([4,6,7,12,14,15].includes(b)||(bar===7&&b>7))this.hit(t,b%4?.045:.10,.12,1800);
  if(b===0&&bar%4===0)this.hit(t,.22,.7,4200);
  if(b===0||b===8)c.slice(1).forEach(m=>this.brass(m,t,beat*(b?1.2:1.7),.032));
  if(n){this.brass(n[0]+up,t,n[1]*beat,.10);this.brass(n[0]+up-12,t,n[1]*beat,.12);if(rep)this.strings(n[0]+up+12,t,n[1]*beat,.035,.08)}
  if(tr==='boss'&&b===0)c.slice(1).forEach(m=>this.choir(m+12,t,beat*3.9,.032))}
 pluck(m,t,v){const o=this.ac.createOscillator(),g=this.ac.createGain();o.type='triangle';o.frequency.value=hz(m);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(g).connect(this.dry);o.start(t);o.stop(t+.95)}
 fanfare(){if(!this.on)return;const t=this.ac.currentTime+.05,q=.17;[[62,1],[66,1],[69,1],[74,5]].reduce((p,[m,l])=>{for(const k of[0,-12,l>2?-8:-5])this.brass(m+k,t+p*q,l*q*1.1,.09);return p+l},0);this.timp(38,t+3*q,.5);this.hit(t+3*q,.25,.7,4000)}
 // call often: keeps a short stretch of music scheduled ahead of the clock
 tick(want,ahead=.35){const now=this.ac.currentTime;if(want!==this.track){this.stopLoop(now);this.track=want;this.step=0;this.next=Math.max(now+.06,this.next)}
  if(!this.track||!this.on&&!this.loop){this.next=now;return}if(this.loop)return;
  if(baked[this.track]&&this.step%128===0){const s=this.ac.createBufferSource(),g=this.ac.createGain(),t=Math.max(now+.03,this.next);s.buffer=baked[this.track];s.loop=true;s.connect(g).connect(this.vol);s.start(t);this.loop={s,g};this.next=now;return}
  if(this.next<now-.2)this.next=now+.05;
  const q=60/TR[this.track].bpm/4;while(this.next<now+ahead){this.play(this.track,this.step++,this.next,q);this.next+=q}}
 stopLoop(t){if(!this.loop)return;const{s,g}=this.loop;g.gain.setTargetAtTime(0,t,.09);s.stop(t+.6);this.loop=null;this.next=t}
 duck(v){this.dk=v;if(this.on)this.vol.gain.setTargetAtTime(v,this.ac.currentTime,.15)}
 toggle(){this.on=!this.on;this.vol.gain.setTargetAtTime(this.on?this.dk??1:0,this.ac.currentTime,.1);return this.on}
}
