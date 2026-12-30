'use strict';
/* ========== RONCO DOS MOTORES ==========
 Cada motor é um laço de explosões: nº de cilindros, ritmo, volume desigual por cilindro e ressonâncias do escapamento. */
const SND={ // res: ressonâncias [Hz, ganho dB, Q] · amp/atraso: padrão por cilindro · dec: duração do pulso (s)
 fusca:{res:[[210,9,2],[620,7,3],[1500,3,2]],amp:[1,.62,.92,.55],atraso:[0,.09,.01,.12],dec:.0050,ruido:.45,corpo:150,lp:1500,fan:.035,drive:1.6,vol:1},
 chevette:{res:[[130,8,1.5],[420,6,2],[1300,2,2]],amp:[1,.88,.95,.85],atraso:[0,.015,0,.02],dec:.0055,ruido:.3,corpo:120,lp:1700,fan:0,drive:1.5,vol:1},
 gol:{res:[[150,8,1.5],[520,7,2],[2200,6,2]],amp:[1,.93,.97,.9],atraso:[0,.008,0,.01],dec:.0042,ruido:.35,corpo:140,lp:2600,fan:0,drive:2.1,vol:1},
 opala:{res:[[85,11,1.4],[260,8,2],[900,4,2]],amp:[1,.9,.96,.86,.98,.88],atraso:[0,.02,.005,.025,0,.015],dec:.0075,ruido:.28,corpo:78,lp:1500,fan:0,drive:2.2,vol:1.15},
 i4:{res:[[140,7,1.5],[500,6,2],[2000,4,2]],amp:[1,.92,.97,.9],atraso:[0,.01,0,.01],dec:.0045,ruido:.3,corpo:135,lp:2500,fan:0,drive:1.8,vol:1},
 i6:{res:[[110,8,1.5],[380,6,2],[1800,5,2]],amp:[1,.95,.98,.93,.99,.94],atraso:[0,.008,0,.01,0,.008],dec:.0055,ruido:.22,corpo:100,lp:2600,fan:0,drive:1.8,vol:1},
 v8:{res:[[70,12,1.4],[190,8,2],[800,4,2]],amp:[1,.55,.85,.95,.6,1,.7,.5],atraso:[0,.14,.02,0,.16,.03,.12,.01],dec:.0085,ruido:.3,corpo:65,lp:1600,fan:0,drive:2.6,vol:1.15},
 vtec:{res:[[170,7,1.5],[680,6,2],[2900,8,2]],amp:[1,.95,.98,.93],atraso:[0,.006,0,.008],dec:.0036,ruido:.3,corpo:165,lp:2900,fan:0,drive:2,vol:1,vtec:true},
 c20xe:{res:[[155,8,1.5],[560,8,2],[2500,7,2]],amp:[1,.9,.98,.88],atraso:[0,.012,0,.015],dec:.0040,ruido:.4,corpo:150,lp:2900,fan:0,drive:2.3,vol:1},
 rb:{res:[[120,8,1.5],[430,7,2],[2300,8,2]],amp:[1,.93,.98,.9,.99,.92],atraso:[0,.01,0,.012,0,.01],dec:.0048,ruido:.25,corpo:115,lp:3000,fan:0,drive:2.1,vol:1.05},
 jz:{res:[[95,10,1.4],[330,7,2],[1500,6,2]],amp:[1,.94,.98,.9,.99,.93],atraso:[0,.012,.003,.014,0,.01],dec:.0062,ruido:.25,corpo:92,lp:2300,fan:0,drive:2.2,vol:1.15},
 v12:{res:[[160,6,1.5],[900,7,2],[2800,7,2]],amp:[1,.95,.97,.93,.99,.94,1,.95,.97,.93,.99,.94],atraso:[0,0,0,0,0,0,0,0,0,0,0,0],dec:.0030,ruido:.2,corpo:190,lp:3800,fan:0,drive:2,vol:.9}
};
const soundOf=c=>c.snd?c.snd:SND[c.id]?c.id:c.cyl===8?'v8':c.cyl===12?'v12':c.cyl===6?'i6':'i4';
function engineBuffer(ac,p,cyl,ref){ // vários ciclos de 4 tempos (2 voltas) numa rotação de referência
 const sr=ac.sampleRate,cyc=Math.round(sr*120/ref),n=Math.max(12,Math.round(ref/120*.9)),len=cyc*n;
 const b=ac.createBuffer(1,len,sr),d=b.getChannelData(0);let sd=11+cyl;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const gap=cyc/cyl,dec=p.dec*sr*Math.min(1.2,2600/ref+.35);
 for(let c=0;c<n;c++)for(let k=0;k<cyl;k++){
  const at=Math.round(c*cyc+(k+p.atraso[k]+(rn()-.5)*.025)*gap),a=p.amp[k]*(.9+rn()*.2),m=Math.round(dec*5);
  for(let i=0;i<m;i++){const env=Math.exp(-i/dec)*Math.min(1,i/(sr*.0004));d[(at+i+len)%len]+=a*env*(Math.sin(6.2832*p.corpo*i/sr)+(rn()*2-1)*p.ruido)}
 }
 let mean=0,pk=0;for(let i=0;i<len;i++)mean+=d[i];mean/=len;for(let i=0;i<len;i++){d[i]-=mean;pk=Math.max(pk,Math.abs(d[i]))}
 for(let i=0;i<len;i++)d[i]*=.9/pk;return b;
}
function engineVoice(ac,dest,key,cyl,noiseBuf){
 const p=SND[key],out=ac.createGain();out.gain.value=0;out.connect(dest);
 const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=p.lp;
 let node=ac.createWaveShaper();const curve=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;curve[i]=Math.tanh(x*p.drive)/Math.tanh(p.drive)}node.curve=curve;
 const input=node;
 for(const [f,g,q] of p.res){const x=ac.createBiquadFilter();x.type='peaking';x.frequency.value=f;x.gain.value=g;x.Q.value=q;node.connect(x);node=x}
 const trim=ac.createGain();trim.gain.value=.22*p.vol;node.connect(lp).connect(trim).connect(out);
 const sources=[];
 const loop=ref=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=engineBuffer(ac,p,cyl,ref);s.loop=true;s.connect(g).connect(input);s.start();sources.push(s);return{s,g,ref}};
 const lo=loop(1800),hi=loop(4800);
 const nz=ac.createBufferSource(),bp=ac.createBiquadFilter(),ng=ac.createGain();nz.buffer=noiseBuf;nz.loop=true;bp.type='bandpass';bp.Q.value=.9;ng.gain.value=0;nz.connect(bp).connect(ng).connect(out);nz.start();sources.push(nz);
 let fan,fg;if(p.fan){fan=ac.createOscillator();fg=ac.createGain();fg.gain.value=0;fan.type='triangle';fan.connect(fg).connect(out);fan.start();sources.push(fan)}
 return{
  set(on,rpm,thr,red,t,cut){
   t=t===undefined?ac.currentTime:t;rpm=Math.max(700,rpm);const k=Math.min(1,rpm/red),x=Math.min(1,Math.max(0,(rpm-2200)/2000));
   for(const l of[lo,hi])l.s.playbackRate.setTargetAtTime(rpm/l.ref,t,.025);
   lo.g.gain.setTargetAtTime(Math.cos(x*1.5708),t,.05);hi.g.gain.setTargetAtTime(Math.sin(x*1.5708),t,.05);
   const alto=p.vtec&&rpm>5500;lp.frequency.setTargetAtTime(p.lp*(.5+thr*.9+k*.8)*(alto?1.8:1),t,.05);
   out.gain.setTargetAtTime(on?(cut?.12:.55+thr*.35+k*.2+(alto?.2:0)):0,t,cut?.006:.02);
   bp.frequency.setTargetAtTime(500+rpm*.25,t,.05);ng.gain.setTargetAtTime(thr*k*.06+k*.012,t,.08);
   if(fan){fan.frequency.setTargetAtTime(rpm/60*13,t,.03);fg.gain.setTargetAtTime(p.fan*k+.006,t,.06)}
  },
  stop(){out.gain.setTargetAtTime(0,ac.currentTime,.03);setTimeout(()=>{sources.forEach(s=>s.stop());out.disconnect()},250)}
 };
}

/* ========== ÁUDIO (sintetizado) ========== */
const sfx=(()=>{
 let ventoG,pneuG,ac,master,musicG,sfxG,voice,voiceKey,squeal,noiseBuf,whistle,whistleG,next=0,step=0;
 const noise=(type,f,q,dest)=>{const s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=0;s.connect(b).connect(g).connect(dest);s.start();return g};
 function init(){
  if(ac){if(ac.state==='suspended')ac.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  ac=new C();master=ac.createDynamicsCompressor();master.connect(ac.destination);
  musicG=ac.createGain();sfxG=ac.createGain();musicG.connect(master);sfxG.connect(master);
  noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  squeal=noise('bandpass',2300,9,sfxG);ventoG=noise('highpass',900,.4,sfxG);pneuG=noise('lowpass',190,1.2,sfxG);
  whistle=ac.createOscillator();whistleG=ac.createGain();whistleG.gain.value=0;whistle.connect(whistleG).connect(sfxG);whistle.start();
  vol();setInterval(music,60);
 }
 function vol(){if(!ac)return;musicG.gain.value=S.set.music*.5;sfxG.gain.value=S.set.sfx}
 function engine(on,rpm=0,thr=0,c,cut){
  if(!ac)return;
  if(c){const k=soundOf(c);if(voiceKey!==k+c.cyl){if(voice)voice.stop();voice=engineVoice(ac,sfxG,k,c.cyl,noiseBuf);voiceKey=k+c.cyl}}
  if(voice)voice.set(on,rpm,thr,c?c.red:6000,undefined,cut);
 }
 function turbo(bar){if(!ac)return;const t=ac.currentTime;whistle.frequency.setTargetAtTime(1400+bar*2600,t,.08);whistleG.gain.setTargetAtTime(Math.min(.05,bar*.03),t,.08)}
 function puff(t,dur,f0,f1,g,q){
  const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noiseBuf;b.type='bandpass';b.Q.value=q;
  b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+dur);
  a.gain.setValueAtTime(.001,t);a.gain.exponentialRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(b).connect(a).connect(sfxG);s.start(t,Math.random()*.4);s.stop(t+dur+.02);
 }
 function bov(type,bar){
  if(!ac)return;const t=ac.currentTime,g=Math.min(1.3,.45+bar*.5);
  if(type==='flutter'){let at=t;for(let i=0;i<8;i++){puff(at,.05,2400-i*150,900,g*(1-i*.09),3);at+=.05+i*.006}}
  else if(type==='pssh'){puff(t,.75,5200,1300,g,1.1);puff(t,.5,8000,3000,g*.4,2)}
  else{puff(t,.09,1500,2600,g*.7,2);puff(t+.085,.38,6500,900,g*1.3,1.4)} // espirro: a-tchim
 }
 const pop=()=>burst(.06,1400,.5);
 // ouvir o motor parado: marcha lenta, duas aceleradas e volta
 let revT;
 function preview(c,m){
  init();if(!ac)return;clearInterval(revT);const t0=performance.now();let prev=0;
  revT=setInterval(()=>{const t=(performance.now()-t0)/1000;
   const K=[[0,900,0],[1,900,0],[1.5,.6,1],[2.1,1100,0],[2.8,1000,.1],[4.2,.92,1],[5.6,900,0],[6.4,900,0]].map(([a,r,h])=>[a,r<1?r*((m&&m.red)||c.red):r,h]);
   if(t>=6.4){stopPreview();return}
   
   let i=0;while(K[i+1][0]<t)i++;const a=K[i],b=K[i+1],u=(t-a[0])/(b[0]-a[0]);
   engine(true,a[1]+(b[1]-a[1])*u,b[2],c);
   if(m&&m.som){const thr=b[2]>.5?1:0;turbo(thr*m.som*u);if(prev&&!thr)bov(m.bov,m.som);prev=thr}
  },30);
 }
 function stopPreview(){if(revT){clearInterval(revT);revT=0;engine(false);turbo(0)}}
 // vento cresce com o quadrado da velocidade; rolagem do pneu é mais grave e bem mais alta na pedra
 function vento(v,rug){if(!ac)return;const t=ac.currentTime;ventoG.gain.setTargetAtTime(Math.min(.12,v*v*5e-5),t,.12);pneuG.gain.setTargetAtTime(Math.min(.5,v*(.006+.022*rug)),t,.08)}
 function skid(x){if(ac)squeal.gain.setTargetAtTime(x*.22,ac.currentTime,.04)}
 function tone(f,dur,type,g,dest,when,f2){
  if(!ac)return;const t=when||ac.currentTime,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(a).connect(dest||sfxG);o.start(t);o.stop(t+dur);
 }
 function burst(dur,f,g,dest,when,type){
  if(!ac)return;const t=when||ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noiseBuf;b.type=type||'lowpass';b.frequency.value=f;
  a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(b).connect(a).connect(dest||sfxG);s.start(t);s.stop(t+dur);
 }
 // música original gerada em tempo real: baixo, bateria e acordes
 const roots=[45,41,48,43],hz=n=>440*2**((n-69)/12);
 // eurobeat próprio: 155 bpm, baixo galopante em oitavas, metais no contratempo e riff de sintetizador (verso, subida e refrão)
 const EB={ac:[[-4,0],[-2,0],[-7,1],[0,1]],ref:[[-4,0],[-2,0],[0,1],[3,0]], // [grau a partir de lá, menor?]
  verso:[12,,15,,17,15,12,,10,,12,,15,,12,10, 12,,15,,17,19,17,,15,,14,,10,,14,, 12,,12,15,,17,,19,,17,,15,17,,15,, 12,,,12,15,,12,,10,,7,,10,,12,,],
  riff:[24,,24,22,,24,,27,,24,,22,20,,22,, 26,,26,24,,26,,29,,27,,26,22,,26,, 24,,27,,31,,29,27,29,,27,,24,,22,, 27,,27,26,27,,31,,34,,31,,29,27,26,22]};
 function music(){
  if(!ac||ac.state!=='running'||S.set.music<=0){next=0;return}
  const T=60/155/4;if(!next||next<ac.currentTime-.3)next=ac.currentTime+.05;
  while(next<ac.currentTime+.2){const i=step%16,comp=step>>4,parte=(comp>>3)%4,refr=parte===1||parte===3,sobe=parte===2,[g,men]=(refr?EB.ref:EB.ac)[comp%4],r=45+g,t=men?3:4,fim=comp%8===7;
   if(i%4===0&&!(sobe&&comp%8>5))tone(150,.15,'sine',.55,musicG,next,42);
   if(i===4||i===12||(fim&&i>11))burst(.11,1700,.24,musicG,next,'highpass');
   if(i%4===2)burst(.09,8500,.13,musicG,next,'highpass');else burst(.02,9500,.05,musicG,next,'highpass');
   if(i%4!==0)tone(hz(r-12+(i%4===2?12:0)),T*.95,'sawtooth',.16,musicG,next); // galope
   if(refr?[0,3,6,10,12].includes(i):i===2||i===10)for(const k of[0,t,7,12])tone(hz(r+12+k),refr?.13:.09,'sawtooth',.036,musicG,next); // metais
   if(sobe){const n=[0,t,7,12,7,t][i%6];tone(hz(r+24+n),.09,'square',.03+.02*(comp%8)/8,musicG,next)}
   else{const n=(refr?EB.riff:EB.verso)[(comp%4)*16+i];if(n!==undefined){const f=hz(45+n+(refr?0:12)),d=refr?.17:.14;tone(f,d,'sawtooth',refr?.07:.045,musicG,next);tone(f*1.007,d,'sawtooth',refr?.055:.03,musicG,next);if(refr)tone(f*2,d*.7,'square',.014,musicG,next)}}
   if(i===0&&comp%8===0)burst(.7,5200,.14,musicG,next,'highpass');
   next+=T;step++}
 }
 return{init,vol,engine,skid,vento,preview,stopPreview,turbo,bov,pop,
  crash:v=>{const g=Math.min(1,v/22);burst(.35,900,.9*g);tone(110,.3,'square',.4*g,null,0,35)},
  shift:()=>burst(.05,2500,.2),brake:()=>burst(.25,3000,.12,null,0,'bandpass'),
  coin:()=>{if(!ac)return;tone(880,.12,'triangle',.25);tone(1320,.25,'triangle',.25,null,ac.currentTime+.09)},
  beep:hi=>tone(hi?990:520,.25,'square',.2),
  suspend:()=>ac&&ac.suspend(),resume:()=>ac&&ac.resume()
 };
})();
addEventListener('pointerdown',()=>sfx.init());
addEventListener('keydown',()=>sfx.init());
document.addEventListener('visibilitychange',()=>{if(document.hidden){sfx.suspend();if(G.state==='play')pause()}else sfx.resume()});
