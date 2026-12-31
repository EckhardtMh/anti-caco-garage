'use strict';
/* ========== ENTRADA ========== */
const K={},T={};
// controle (gamepad): analógico/direcional, gatilhos, A = freio de mão, bumpers = marchas
const PAD={dir:0,gas:0,brk:0,hand:false,bt:[]};
function lePad(){const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(x=>x&&x.connected);if(!g){PAD.dir=PAD.gas=PAD.brk=0;PAD.hand=false;return}
 const a=g.axes[0]||0,b=i=>g.buttons[i]?g.buttons[i].value:0;PAD.dir=Math.abs(a)>.12?-Math.sign(a)*((Math.abs(a)-.12)/.88)**1.5:b(14)-b(15);PAD.gas=b(7);PAD.brk=b(6);PAD.hand=b(0)>.5;
 const e=(i,f)=>{const v=b(i)>.5;if(v&&!PAD.bt[i])f();PAD.bt[i]=v};e(5,()=>shift(1));e(4,()=>shift(-1));e(3,cycleCam);e(9,()=>G.state==='play'?pause():G.state==='pause'&&resume());e(8,resetCar)}
const CODES={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'hand'};
addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT')return;
 if(G.state==='play'){
  if(CODES[e.code]){K[CODES[e.code]]=true;e.preventDefault()}
  if(e.repeat)return;
  if(e.code==='KeyE')shift(1);if(e.code==='KeyQ')shift(-1);if(e.code==='KeyC')cycleCam();if(e.code==='KeyR')resetCar();if(e.code==='KeyH')buzina();if(e.code==='KeyT'&&Rede.on){e.preventDefault();abreChat()}
 }
 if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat){if(G.state==='play')pause();else if(G.state==='pause')resume()}
});
addEventListener('keyup',e=>{if(CODES[e.code])K[CODES[e.code]]=false});
addEventListener('blur',()=>{for(const k in K)K[k]=false;for(const k in T)T[k]=false});
for(const [id,k] of[['tL','left'],['tR','right'],['tG','up'],['tB','down'],['tH','hand']]){
 const b=$(id),set=v=>{T[k]=v;b.classList.toggle('on',v)};
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);set(true)});
 for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>set(false));
 b.addEventListener('contextmenu',e=>e.preventDefault());
}
$('tU').onpointerdown=()=>shift(1);$('tD').onpointerdown=()=>shift(-1);
$('bCam').onclick=e=>{cycleCam();e.currentTarget.blur()};$('bReset').onclick=e=>{resetCar();e.currentTarget.blur()};$('bHorn').onclick=e=>{buzina();e.currentTarget.blur()};$('bPause').onclick=e=>{pause();e.currentTarget.blur()};
const useTouch=()=>S.set.touch==='on'||(S.set.touch==='auto'&&matchMedia('(pointer:coarse)').matches);
/* ========== CONDUÇÃO: liga comandos, câmbio, turbo e som à física de fisica.js ========== */
const P={x:0,z:0,h:0,vx:0,vz:0,steer:0,gear:1,rpm:900,cut:0,vf:0};
let car=null,spec=null,phys=null;
function shift(d){
 if(S.set.gear!=='manual'||G.state!=='play')return;
 let g=P.gear+d;if(g===0)g+=d;if(g<-1||g>phys.gb.length)return;
 if(g===-1&&P.vf>2)return;if(P.gear===-1&&g===1&&P.vf<-2)return;
 P.gear=g;P.cut=phys.troca;sfx.shift();
}
let wasBrake=false,impactCd=0,wasLoad=false,popT=0;
function turboStep(dt,gas,launch){ // enche a turbina e solta o espirro ao aliviar ou trocar de marcha
 if(!phys.som){P.boost=0;return}
 const load=gas>.4&&(launch||P.cut<=0);
 const target=load?phys.bar(P.gear)*(launch?.8:phys.enche(P.rpm)):0;
 if(wasLoad&&!load&&P.boost>.2)sfx.bov(phys.bov,P.boost);
 wasLoad=load;P.boost+=(target-P.boost)*Math.min(1,dt*(target>P.boost?phys.rapida:9));sfx.turbo(P.boost);
}
let camPuxa=0,riscoM=null;
/* poeira que passa pelo carro: dá referência de movimento perto da câmera, cada grão vira um risco do tamanho do que andou em 1/50 s */
function riscos(dt,v){
 const N=260;if(!riscoM){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));riscoM=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,fog:false}));riscoM.frustumCulled=false;riscoM.g=Array.from({length:N},()=>[1e9,0,0]);world.add(riscoM)}
 if(riscoM.parent!==world)world.add(riscoM);
 const op=Math.max(0,Math.min(.5,(v-13)/55));riscoM.visible=op>.01;riscoM.material.opacity=op;if(!riscoM.visible)return;
 const a=riscoM.geometry.attributes.position,A=a.array,c=camera.position,s=v||1,ux=P.vx/s,uz=P.vz/s;
 for(let i=0;i<N;i++){const p=riscoM.g[i];let dx=p[0]-c.x,dz=p[2]-c.z,f=dx*ux+dz*uz;
  if(f<-2||f>75||Math.abs(dx*uz-dz*ux)>16){const longeF=p[0]>1e8?Math.random()*70:50+Math.random()*25,l=(Math.random()<.5?-1:1)*(1.6+Math.random()*12);p[0]=c.x+ux*longeF+uz*l;p[2]=c.z+uz*longeF-ux*l;p[1]=alt(p[0],p[2])+.08+Math.random()**2*3.2}
  A[i*6]=p[0];A[i*6+1]=p[1];A[i*6+2]=p[2];A[i*6+3]=p[0]+P.vx*.035;A[i*6+4]=p[1];A[i*6+5]=p[2]+P.vz*.035}
 a.needsUpdate=true}
const naRua=(x,z)=>SC.on?SC.rua(x,z):ALL.some(v=>Math.abs(x-v)<halfW(v)+4.2||Math.abs(z-v)<halfW(v)+4.2);
const buzina=()=>{sfx.beep(false);Rede.on&&Rede.fala('📯')};
function step(dt){
 const counting=G.countdown>0,auto=S.set.gear==='auto';
 let gas=Math.max(K.up||T.up?1:0,PAD.gas),brk=Math.max(K.down||T.down?1:0,PAD.brk);const hand=!!(K.hand||T.hand||PAD.hand);
 const dir=clampF(((K.left||T.left)?1:0)-((K.right||T.right)?1:0)+PAD.dir,-1,1),vf=P.vf;
 const parado=Math.abs(vf)<1&&P.gear>0&&Math.abs(P.vl||0)<1;
 const two=phys.ft&&gas>.5&&(counting||(hand&&!dir&&parado)),revving=!phys.ft&&gas>.5&&hand&&!dir&&parado;P.two=two;
 if(auto){if(P.gear>0&&brk>.1&&gas<.1&&vf<.6)P.gear=-1;else if(P.gear<0&&gas>.1&&brk<.1&&vf>-.6)P.gear=1;if(P.gear<0)[gas,brk]=[brk,gas]}
 P.cut-=dt;turboStep(dt,gas,two);
 if(counting||two||revving){ // motor solto: 2-step ou corte de giro
  const alvo=two?phys.two*(1+(Math.random()-.5)*.12):gas>.5?phys.red*1.03:850;P.rpm+=(alvo-P.rpm)*Math.min(1,dt*(alvo>P.rpm?7:5));
  P.corte=Math.max(0,(P.corte||0)-dt);if(P.rpm>=phys.red){P.rpm=phys.red*.94;P.corte=.05;sfx.pop()}P.lim=!two&&P.rpm>phys.red*.9;
  if(two){popT-=dt;if(popT<=0){sfx.pop();popT=.06+Math.random()*.09;P.flame=.055+Math.random()*.04}}
  P.vx=P.vz=P.vf=P.r=0;P.w=[0,0,0,0];P.sk=[0,0,0,0];P.gas=gas;P.brk=false;P.spin=0;P.slip=0;P.pronto=two;sfx.engine(true,P.rpm,P.corte>0?0:gas,spec,P.corte>0);sfx.skid(0);return}
 if(auto&&!hand&&Math.abs(P.beta||0)<.5){const m=cambioAuto(P,phys,gas,dt);if(m>0)sfx.shift()}
 const inp={gas,brk,hand,dir,assist:S.set.ass,auto,piso:.62};P.pedra=false;if(naRua(P.x,P.z)){P.pedra=SC.on&&SC.pedra(P.x,P.z);inp.piso=P.pedra?.87:1;if(P.pedra)inp.rug=.0085} // paralelepípedo: menos aderência e mais trepidação
 sfx.vento(Math.abs(P.vf),P.pedra?1:inp.piso<1?.7:0);
 relevoAntes();const n=Math.max(1,Math.ceil(dt*300)),h=dt/n;let limAnt=P.corte>0;for(let i=0;i<n;i++)dinamica(P,phys,inp,h);relevoDepois(dt);
 Desgaste.passo(dt,gas);
 if(P.corte>0&&!limAnt){sfx.pop();if(phys.ft)P.flame=.05}
 if(phys.comando&&gas<.1&&Math.abs(vf)<2)P.rpm=1050+Math.sin(performance.now()/70)*180;
 P.odo=(P.odo||0)+Math.abs(P.vf)*dt;collide(dt);
 // efeitos
 const sk=P.sk,tr=spec.fwd?Math.max(sk[0],sk[1]):Math.max(sk[2],sk[3]);P.spin=Math.max(0,P.maxK-.18)*tr*1.6;
 P.skid=Math.max(...sk);sfx.skid(inp.piso<.8?0:Math.min(1,P.skid*1.5));
 const sv=Math.abs(P.vf),braking=brk>.1&&sv>.3;if(braking&&!wasBrake&&sv>8)sfx.brake();wasBrake=braking;
 sfx.engine(true,Math.max(700,P.rpm),P.corte>0?0:gas*(P.cut>0?.2:1),spec,P.corte>0);
 P.gas=gas;P.brk=braking||brk>.5;
 // giros de cavalo de pau
 if(Math.abs(P.beta)>.45||(Math.abs(P.r)>1.6&&P.slip>2)){P.turn=(P.turn||0)+Math.abs(P.r*dt);if(P.turn>=6.283){P.turn-=6.283;P.giros=(P.giros||0)+1;sfx.coin();toast('Cavalo de pau! '+P.giros*360+'°');if(G.mode==='free')G.pend+=50}}else P.turn=Math.max(0,(P.turn||0)-dt*2);
}
/* fumaça e marcas de pneu */
const smokeTex=canvasTex(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(225,225,230,.8)');g.addColorStop(1,'rgba(225,225,230,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
const smoke=Array.from({length:70},()=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,opacity:0}));p.visible=false;p.userData.life=0;world.add(p);return p});
const MARKS=2400,markGeo=new THREE.PlaneGeometry(.17,1);markGeo.rotateX(-Math.PI/2);
const marks=new THREE.InstancedMesh(markGeo,new THREE.MeshBasicMaterial({color:0x0c0c0e,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),MARKS);
marks.frustumCulled=false;world.add(marks);
let markI=0,smokeI=0,smokeT=0,lastWheel=[null,null,null,null];const dummy=new THREE.Object3D();
function clearFx(){marks.count=0;markI=0;lastWheel=[null,null,null,null];smoke.forEach(p=>{p.visible=false;p.userData.life=0})}
// ---------- relevo ----------
const alt=(x,z)=>SC.on?SC.alt(x,z):0;
function inclina(o,x,z,h,y){ // deita o carro na ladeira
 const s=Math.sin(h),c=Math.cos(h),f=1.3,l=.7;o.rotation.order='YXZ';o.position.set(x,y===undefined?alt(x,z):y,z);
 o.rotation.set(-Math.atan((alt(x+s*f,z+c*f)-alt(x-s*f,z-c*f))/(2*f)),h,Math.atan((alt(x+c*l,z-s*l)-alt(x-c*l,z+s*l))/(2*l)))}
function relevoAntes(){ // força da ladeira para o próximo passo da física
 if(!SC.on||P.ar){P.gx=P.gz=0;return}const d=2,a=(alt(P.x+d,P.z)-alt(P.x-d,P.z))/(2*d),b=(alt(P.x,P.z+d)-alt(P.x,P.z-d))/(2*d),k=-9.81/(1+a*a+b*b);P.gx=a*k;P.gz=b*k}
function relevoDepois(dt){ // altura, saltos e pouso
 const g=alt(P.x,P.z),va=P.vy||0;P.vy=va-9.81*dt;P.y=(P.y||0)+P.vy*dt;
 if(P.y<=g+(P.ar?0:.05)){const sobe=(alt(P.x+P.vx*.05,P.z+P.vz*.05)-g)/.05;if(P.ar&&va<sobe-2.5)G.shake=Math.max(G.shake||0,Math.min(.35,(sobe-va)*.05));if(P.ar)P.sv=(P.sv||0)+clampF(va-sobe,-3,0);P.y=g;P.vy=sobe;P.ar=false;
  const fv=P.svy===undefined?sobe:P.svy+(sobe-P.svy)*Math.min(1,dt*14);P.az=clampF((fv-(P.svy===undefined?fv:P.svy))/Math.max(dt,.001),-8,18);P.svy=fv} // lombada alivia, valeta comprime
 else P.ar=P.y>g+.12}
function rodaXZ(i){const U=car.userData,s=Math.sin(P.h),c=Math.cos(P.h),x=(i%2?-1:1)*(U.W/2-.1),z=i<2?U.zf:U.zr;return[P.x+c*x+s*z,P.z-s*x+c*z]}
function fxStep(dt){
 const fl=car&&car.userData.flame;
 if(fl){P.flame=Math.max(0,(P.flame||0)-dt);fl.visible=P.flame>0;if(fl.visible){const k=.7+Math.random()*.7;fl.scale.set(1.1+Math.random()*.5,1.1+Math.random()*.5,k*1.3)}}
 smokeT-=dt;const rua=car&&naRua(P.x,P.z);
 if(car&&P.sk)for(let i=0;i<4;i++){const s=P.sk[i];if(s<.08||G.countdown>0){lastWheel[i]=null;continue}
  const p=rodaXZ(i),q=lastWheel[i];if(!q){lastWheel[i]=p;continue}
  const dx=p[0]-q[0],dz=p[1]-q[1],d=Math.hypot(dx,dz);
  if(d>.22&&d<4){{const a=alt(p[0],p[1]),b=alt(q[0],q[1]);dummy.rotation.order='YXZ';dummy.position.set((p[0]+q[0])/2,(a+b)/2+.03,(p[1]+q[1])/2);dummy.rotation.set(-Math.atan2(a-b,d),Math.atan2(dx,dz),0)}dummy.scale.set(1,1,d*1.1);dummy.updateMatrix();marks.setMatrixAt(markI,dummy.matrix);markI=(markI+1)%MARKS;marks.count=Math.min(MARKS,marks.count+1);marks.instanceMatrix.needsUpdate=true;lastWheel[i]=p}else if(d>=4)lastWheel[i]=p;
  if(smokeT<=0&&s>.3&&rua){const u=smoke[smokeI++%smoke.length];u.position.set(p[0],P.y+.25,p[1]);u.userData.life=.5+s*.6;u.userData.v=[P.vx*.25+R2(-.6,.6),P.vz*.25+R2(-.6,.6)];u.visible=true}}
 if(smokeT<=0)smokeT=.035;
 for(const p of smoke)if(p.visible){const l=p.userData.life-=dt*.55;if(l<=0){p.visible=false;continue}const v=p.userData.v||[0,0];p.position.x+=v[0]*dt;p.position.z+=v[1]*dt;p.position.y+=dt*.75;p.scale.setScalar(.7+(1.1-l)*4);p.material.opacity=l*.34}
}
function hit(nx,nz,depth){
 P.x+=nx*depth;P.z+=nz*depth;
 const vn=P.vx*nx+P.vz*nz;
 if(vn<0){
  P.vx-=nx*vn*1.25;P.vz-=nz*vn*1.25;P.r=(P.r||0)*.8+(nx*Math.cos(P.h)-nz*Math.sin(P.h))*(P.ladoB||0)*-vn*.12;
  const imp=-vn;
  if(imp>2&&impactCd<=0){sfx.crash(imp);impactCd=.35;G.shake=Math.min(.6,imp/30);G.hits++;if(navigator.vibrate&&useTouch())try{navigator.vibrate(Math.min(200,imp*8))}catch(e){}}
  P.vx*=.985;P.vz*=.985;
 }
}
function collide(dt){
 impactCd-=dt;
 const L=car.userData.L,r=car.userData.W/2+.05;
 for(const o of[L/2-r,0,-(L/2-r)]){P.ladoB=Math.sign(o);
  let cx=P.x+Math.sin(P.h)*o,cz=P.z+Math.cos(P.h)*o;
  for(const s of solids){
   if(cx<s[0]-r||cx>s[2]+r||cz<s[1]-r||cz>s[3]+r)continue;
   const px=Math.max(s[0],Math.min(cx,s[2])),pz=Math.max(s[1],Math.min(cz,s[3]));
   let dx=cx-px,dz=cz-pz,d=Math.hypot(dx,dz);
   if(d>=r)continue;
   if(d<1e-4){const m=[cx-s[0],s[2]-cx,cz-s[1],s[3]-cz],i=m.indexOf(Math.min(...m));dx=[-1,1,0,0][i];dz=[0,0,-1,1][i];hit(dx,dz,m[i]+r)}
   else hit(dx/d,dz/d,r-d);
   cx=P.x+Math.sin(P.h)*o;cz=P.z+Math.cos(P.h)*o;
  }
  if(SC.on)for(const s of polis){ // prédio em qualquer ângulo: aresta mais próxima do carro
   if(cx<s.x0-r||cx>s.x1+r||cz<s.z0-r||cz>s.z1+r)continue;let b=1e9,nx=0,nz=0,den=false;const p=s.p;
   for(let i=0,j=p.length-1;i<p.length;j=i++){const ax=p[j][0],az=p[j][1],ex=p[i][0]-ax,ez=p[i][1]-az,t=Math.max(0,Math.min(1,((cx-ax)*ex+(cz-az)*ez)/(ex*ex+ez*ez||1))),dx=cx-ax-ex*t,dz=cz-az-ez*t,d=Math.hypot(dx,dz);if(d<b){b=d;nx=dx;nz=dz}if((p[i][1]>cz)!==(p[j][1]>cz)&&cx<(p[j][0]-p[i][0])*(cz-p[i][1])/(p[j][1]-p[i][1])+p[i][0])den=!den}
   if(b<1e-4||(!den&&b>=r))continue;if(den)hit(-nx/b,-nz/b,b+r);else hit(nx/b,nz/b,r-b);cx=P.x+Math.sin(P.h)*o;cz=P.z+Math.cos(P.h)*o}
  for(const c of circles){const dx=cx-c[0],dz=cz-c[1],m=r+c[2];if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz);if(d<m&&d>1e-4)hit(dx/d,dz/d,m-d)}
  for(const ai of[...G.ai,...(G.semBater>performance.now()?[]:Rede.carros())]){for(const q of[1.2,-1.2]){const dx=cx-(ai.x+Math.sin(ai.h)*q),dz=cz-(ai.z+Math.cos(ai.h)*q),d=Math.hypot(dx,dz),m=r+.9;if(d<m&&d>1e-4){hit(dx/d,dz/d,m-d);ai.v*=.97}}}
  for(const c of G.cones){if(c.hit)continue;if(Math.hypot(cx-c.x,cz-c.z)<r+.3){c.hit=true;c.vx=P.vx*1.1;c.vz=P.vz*1.1;c.vy=4;sfx.crash(5);P.vx*=.96;P.vz*=.96}}
 }
}

/* ========== MODOS DE JOGO ========== */
const MODES=[
 ['online','🌐 Multiplayer online','Entre em uma sala, rode com os amigos e chame todo mundo para corrida.'],
 ['free','🛣 Direção livre','Explore a cidade. Ganhe dinheiro por distância e derrapagens.'],
 ['race1','🏁 Corrida no Centro','2 voltas por ruas e avenidas contra 3 rivais.'],
 ['race2','🏁 Corrida no Anel Viário','1 volta rápida de 4 km contra 3 rivais.'],
 ['ponto','🏁 Corrida até um ponto','Marque o destino no mapa: caminho livre contra 3 rivais.'],
 ['radar','📸 Desafio do radar','Passe no radar o mais rápido possível.'],
 ['drag','⚡ Arrancada 400 m','Menor tempo na reta, largada parada.'],
 ['accel','⏱ Teste 0–100 km/h','Aceleração do veículo.'],
 ['brake','🛑 Teste de frenagem','Chegue a 100 km/h e freie: mede a distância.'],
 ['slalom','🔶 Teste de slalom','Contorne os cones alternando os lados.']
];
// pontos por onde a corrida passa; o traçado segue as ruas reais (SC.rota)
const ROUTES={race1:{por:[[-13,-440],[-260,-440],[-260,-20],[230,-20],[230,-440]],laps:2,prize:9000},
 race2:{por:[[-13,-640],[-700,-560],[-900,300],[-13,900],[600,300],[500,-560]],laps:1,prize:11000}};
const G={state:'menu',mode:'free',ai:[],cones:[],countdown:0,t:0,shake:0,hits:0,gates:[],extra:[]};
function buildPath(route){ // caminho com curvas suavizadas, iniciado no ponto de largada
 const V=route.pts||(route.pts=SC.rota(route.por)),n=V.length,out=[],ini=route.start||(route.start=(()=>{let b=0,q;V.forEach((p,i)=>{const c=V[(i+1)%n],l=Math.hypot(c[0]-p[0],c[1]-p[1]);if(l>b){b=l;q=[p[0]+(c[0]-p[0])*.3,p[1]+(c[1]-p[1])*.3]}});return q})());
 for(let i=0;i<n;i++){
  const a=V[(i+n-1)%n],b=V[i],c=V[(i+1)%n];
  const u=norm(b[0]-a[0],b[1]-a[1]),v=norm(c[0]-b[0],c[1]-b[1]),R=Math.min(9,Math.hypot(b[0]-a[0],b[1]-a[1])*.45,Math.hypot(c[0]-b[0],c[1]-b[1])*.45);
  const p0=[b[0]-u[0]*R,b[1]-u[1]*R],p2=[b[0]+v[0]*R,b[1]+v[1]*R];
  for(let k=0;k<=8;k++){const t=k/8,q=1-t;out.push([q*q*p0[0]+2*q*t*b[0]+t*t*p2[0],q*q*p0[1]+2*q*t*b[1]+t*t*p2[1],1])}
 }
 // densifica as retas
 const pts=[];
 out.forEach((p,i)=>{const q=out[(i+1)%out.length],d=Math.hypot(q[0]-p[0],q[1]-p[1]),m=Math.max(1,Math.ceil(d/4));for(let k=0;k<m;k++)pts.push([p[0]+(q[0]-p[0])*k/m,p[1]+(q[1]-p[1])*k/m])});
 let si=0,best=1e9;pts.forEach((p,i)=>{const d=Math.hypot(p[0]-route.start[0],p[1]-route.start[1]);if(d<best){best=d;si=i}});
 const r=pts.slice(si).concat(pts.slice(0,si)),s=[0];
 for(let i=1;i<=r.length;i++){const p=r[i%r.length],q=r[i-1];s.push(s[i-1]+Math.hypot(p[0]-q[0],p[1]-q[1]))}
 return{p:r,s,len:s[r.length]};
}
const norm=(x,z)=>{const l=Math.hypot(x,z)||1;return[x/l,z/l]};
function pathAt(path,d){
 d=path.aberto?Math.max(0,Math.min(path.len-.01,d)):((d%path.len)+path.len)%path.len;let lo=0,hi=path.aberto?path.p.length-1:path.p.length;
 while(hi-lo>1){const m=(lo+hi)>>1;if(path.s[m]<=d)lo=m;else hi=m}
 const a=path.p[lo],b=path.p[(lo+1)%path.p.length],t=(d-path.s[lo])/((path.s[lo+1]-path.s[lo])||1),u=norm(b[0]-a[0],b[1]-a[1]);
 return{x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,ux:u[0],uz:u[1],h:Math.atan2(u[0],u[1])};
}
function addExtra(o){world.add(o);G.extra.push(o);return o}
function gate(x,z,h,color,w=18){
 const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color});
 for(const s of[-1,1])g.add(box(.5,6,.5,m,s*w/2,3,0));g.add(box(w+.5,.8,.3,m,0,6,0));g.position.set(x,alt(x,z),z);g.rotation.y=h;return addExtra(g);
}
function cone(x,z){
 const m=new THREE.Group();const c=new THREE.Mesh(new THREE.ConeGeometry(.35,1,8),mat(0xff6a00,{emissive:0x441800}));c.position.y=.5;m.add(c,box(.8,.08,.8,mat(0x222222),0,.04,0));
 m.position.set(x,0,z);addExtra(m);const o={x,z,m,vx:0,vz:0,vy:0,hit:false};G.cones.push(o);return o;
}
function clearRun(){G.extra.forEach(o=>{world.remove(o);disposeTree(o)});G.extra=[];G.ai=[];G.cones=[];G.gates=[];G.path=null}
const HEADING_E=Math.PI/2;
function place(x,z,h){P.x=x;P.z=z;P.h=h;P.y=alt(x,z);P.vy=0;P.ar=false;P.svy=undefined;P.vx=P.vz=P.vf=0;P.steer=0;P.gear=1;P.rpm=900;P.cut=0;P.boost=0;zeraDinamica(P);P.maxK=0;P.beta=0;P.vl=0;P.two=false;wasLoad=false;sfx.turbo(0);P.pau=false;P.lim=false;P.limT=0;P.odo=0;P.spin=0;P.flame=0;P.arm=0;P.turn=0;P.giros=0;lastWheel=[null,null,null,null]}
function start(mode,testId){
 if(mode==='ponto'&&!G.dest){start('free',testId);return Mapa.abre(true)} // sem destino: abre o mapa para marcar
 sfx.stopPreview();clearRun();clearFx();G.mode=mode;G.testId=testId||null;
 const id=testId||S.sel,cfg=S.cars[id]||defCfg(id);spec=carro(id,cfg);phys=physicsFor(CAR[id],cfg);phys.cfg=cfg;P.mot=null;P.bate=0;P.emb=false;G.base=physicsFor(CAR[id],cfg,true);
 if(car){world.remove(car);disposeTree(car)}car=makeCar(id,cfg);world.add(car);
 if(!mode.startsWith('online'))Rede.sai();
 G.t=0;G.hits=0;G.shake=0;G.countdown=0;G.done=false;G.dist=0;G.drift=0;G.pend=0;G.best=0;G.phase=0;G.cheg=0;G.penalty=0;G.n=0;
 for(const k in K)K[k]=false;for(const k in T)T[k]=false;
 SC.corrida=mode.startsWith('race')||mode==='ponto';SC.usa(mode==='free'||mode==='online'||SC.corrida);
 if(mode==='free')place(26,-646.5,-Math.PI/2); // largada no posto
 else if(mode==='online'){const V=[[23,-646.5],[30,-646.5],[23,-654.8],[30,-654.8],[23,-639],[30,-639],[16.8,-650],[16.8,-641]],livre=i=>!Rede.carros().some(o=>Math.hypot(o.x-V[i][0],o.z-V[i][1])<5),vaga=()=>{const l=V.map((_,i)=>i).filter(livre),i=l.length?l[Math.floor(Math.random()*l.length)]:0;place(V[i][0],V[i][1],-Math.PI/2);return i};let i=vaga(),n=0;
  // quem entra junto ainda não se vê: nos primeiros segundos, se dois caíram na mesma vaga, o de número maior troca
  G.semBater=performance.now()+3500;const iv=setInterval(()=>{if(++n>7||G.mode!=='online'||Math.abs(P.vf)>1.5)return clearInterval(iv);if(Rede.vaga()>0&&!livre(i))i=vaga()},500)}
 else if(mode==='ponto'){Destino.monta(G.dest,2);rivais(id,48);G.countdown=3.2}
 else if(mode.startsWith('race')){
  const R=ROUTES[mode],path=G.path=buildPath(R);G.laps=R.laps;G.total=path.len*R.laps;
  const a=pathAt(path,0);
  place(a.x+a.uz*2.4,a.z-a.ux*2.4,a.h);
  rivais(id,0);
  G.pd=0;G.pi=0;
  G.next=gate(0,0,0,0xffc21a,13);G.cp=makeCheckpoints(path);G.ci=0;G.lap=0;moveGate();
  const s=pathAt(path,4.5);gate(s.x,s.z,s.h,0xffffff,14);
  G.countdown=3.2;
 }else{
  if(mode==='slalom'){place(-420,-540,HEADING_E);for(let i=0;i<10;i++)cone(-340+i*32,-540);gate(-370,-540,HEADING_E,0x35d07f);gate(-20,-540,HEADING_E,0xff5a4f)}
  else{
   place(-505,540,HEADING_E);
   if(mode==='radar'){gate(330,540,HEADING_E,0xff5a4f,28)}
   if(mode==='drag'){place(-480,540,HEADING_E);gate(-477,540,HEADING_E,0xffffff,28);gate(-80,540,HEADING_E,0x35d07f,28)}
   G.startX=P.x;
  }
  if(mode!=='slalom')G.countdown=3.2;
 }
 setTime(S.set.time);SC.usa(SC.on);camPos=null;G.lastBeep=4;
 G.state='play';screen(null);$('hud').style.display='block';$('big').textContent='';$('info').textContent='';
 $('touch').style.display=useTouch()?'block':'none';
 $('tU').style.display=$('tD').style.display=S.set.gear==='manual'?'':'none';
}
function rivais(id,d0){ // três rivais no grid, em G.rota (corrida até um ponto) ou G.path
 const idx=CARS.findIndex(c=>c.id===id),k={facil:.85,normal:.97,dificil:1.07}[S.set.diff];
 [[-2.4,0],[2.4,9],[-2.4,9]].forEach(([off,fw],i)=>{
  const rid=CARS[Math.max(0,Math.min(CARS.length-1,idx+[1,0,-1][i]))].id,rc=defCfg(rid);rc.color=PAINTS[(idx+i*4+3)%PAINTS.length];rc.stick=['numero','faixas','xadrez'][i];
  const m=addExtra(makeCar(rid,rc,true,false));
  const ai={m,d:d0+fw,off,v:0,x:0,z:0,h:0,k:k*[1.02,.98,.95][i],finish:0,p:G.path};G.ai.push(ai);aiPose(ai);
 });
}
function makeCheckpoints(path){const out=[],n=Math.round(path.len/120);for(let i=1;i<=n;i++)out.push(path.len*i/n);return out}
function moveGate(){const a=pathAt(G.path,G.cp[G.ci]);G.next.position.set(a.x,alt(a.x,a.z),a.z);G.next.rotation.y=a.h}
function aiPose(ai){
 const a=pathAt(ai.p,ai.d);ai.x=a.x+a.uz*ai.off;ai.z=a.z-a.ux*ai.off;ai.h=a.h;
 inclina(ai.m,ai.x,ai.z,a.h);
}
function aiStep(ai,dt,s){
 // velocidade alvo conforme a curva à frente, baseada no desempenho do carro do jogador
 const phys=G.base,vmax=Math.min(phys.vmax,G.mode==='race1'||G.mode==='ponto'?52:phys.vmax)*ai.k;
 let target=vmax;const h0=pathAt(ai.p,ai.d).h;
 for(let look=8;look<=110;look+=10){let dh=Math.abs(pathAt(ai.p,ai.d+look).h-h0);if(dh>Math.PI)dh=6.283-dh;if(dh>.35)target=Math.min(target,Math.sqrt((15*ai.k)**2+2*phys.brake*.7*look))}
 const acc=Math.min(phys.grip*.7,phys.W/phys.m/Math.max(ai.v,8))*ai.k*Math.max(.05,1-(ai.v/phys.vmax)**2);
 ai.v+=ai.v<target?acc*dt:-Math.min(ai.v-target,phys.brake*dt);
 ai.d+=ai.v*dt;aiPose(ai);
 ai.m.userData.wheels.forEach(w=>w.spin.rotation.x+=ai.v*dt/.32);
 if(!ai.finish&&ai.d>=(ai.p.aberto?ai.p.len-10:G.total)){ai.finish=G.t;if(ai.p.aberto){ai.m.visible=false;G.ai.splice(G.ai.indexOf(ai),1);G.cheg++}}
}
const fmt=t=>t.toFixed(2).replace('.',',')+' s';
function record(key,val,lower){const b=S.best[key];if(b===undefined||(lower?val<b:val>b)){S.best[key]=val;save();return true}return false}
function finish(title,lines,prize){
 if(G.done)return;G.done=true;G.state='result';sfx.turbo(0);sfx.engine(false);sfx.skid(0);
 if(G.testId){prize=0;lines.push(['Test drive','sem prêmio em carro não adquirido'])}
 if(prize>0){earn(prize);sfx.coin();lines.push(['Prêmio',brl(prize)])}
 $('rTitle').textContent=title;
 $('rBody').innerHTML=lines.map(l=>`<div class="row"><span>${l[0]}</span><b>${l[1]}</b></div>`).join('');
 screen('result');save();
}
const tierMul=()=>1+CARS.findIndex(c=>c.id===spec.id)*.22;
function update(dt){
 if(G.countdown>0){
  G.countdown-=dt;const n=Math.ceil(G.countdown-.2);
  if(n!==G.lastBeep&&n>0&&n<=3){$('big').textContent=n;sfx.beep();G.lastBeep=n}
  if(G.countdown<=0){G.countdown=0;$('big').textContent='JÁ!';sfx.beep(true);setTimeout(()=>{if($('big').textContent==='JÁ!')$('big').textContent=''},800)}
 }
 const px=P.x,pz=P.z;
 step(dt);
 const moved=Math.hypot(P.x-px,P.z-pz),kmh=Math.abs(P.vf)*3.6,running=G.countdown<=0,info=$('info');
 for(const c of G.cones)if(c.hit&&(c.vy!==0||c.m.position.y>0)){c.m.position.x+=c.vx*dt;c.m.position.z+=c.vz*dt;c.m.position.y+=c.vy*dt;c.vy-=12*dt;c.m.rotation.x+=dt*7;if(c.m.position.y<=0){c.m.position.y=0;c.vy=0;c.m.rotation.x=Math.PI/2}}
 const m=G.mode;
 if(m==='online')Rede.jogo(dt,info);
 else if(m==='free'){
  G.dist+=moved;
  if(P.slip>4&&kmh>35&&impactCd<=0){G.drift+=moved;G.pend+=moved*5}
  G.pend+=moved*.35;
  if(G.pend>=250){earn(Math.round(G.pend));G.pend=0;sfx.coin();toast('Recompensa de direção recebida')}
  info.innerHTML=`Rodados <b>${(G.dist/1000).toFixed(2).replace('.',',')} km</b><br>Derrapagem ${Math.round(G.drift)} m`;
 }else if(m==='ponto'){
  if(running){G.t+=dt;for(const ai of[...G.ai])aiStep(ai,dt)}
  const chegou=Destino.passo(dt),pos=1+G.cheg+G.ai.filter(o=>o.p.len-o.d<Destino.falta).length;
  info.innerHTML=`<b>${pos}º</b> de 4 · ${fmt(G.t)}<br>Faltam ${Destino.dist(Destino.falta)} · ${Destino.seta()}`;
  if(chegou){const p=1+G.cheg;finish(p===1?'Vitória! 🏆':p+'º lugar',[['Chegada',Destino.nome(G.dest[2],G.dest[3])],['Tempo',fmt(G.t)],['Distância',Destino.dist(G.rota.len)],['Carro',spec.m]],Math.round(Destino.premio(G.rota.len,p)*tierMul()*{facil:.7,normal:1,dificil:1.4}[S.set.diff]))}
 }else if(m.startsWith('race')){
  if(running)G.t+=dt;
  if(running)for(const ai of G.ai)aiStep(ai,dt);
  const a=pathAt(G.path,G.cp[G.ci]);
  if(Math.hypot(P.x-a.x,P.z-a.z)<18){
   G.ci++;sfx.beep(true);
   if(G.ci>=G.cp.length){G.ci=0;G.lap++;if(G.lap<G.laps)toast('Volta '+(G.lap+1)+' de '+G.laps)}
   if(G.lap<G.laps)moveGate();
  }
  const cur=pathAt(G.path,G.cp[G.ci]),seg=G.cp[G.ci]-(G.ci?G.cp[G.ci-1]:0);
  const mine=G.lap*G.path.len+G.cp[G.ci]-Math.min(seg,Math.hypot(P.x-cur.x,P.z-cur.z));
  const pos=1+G.ai.filter(o=>o.finish||o.d>mine).length;
  info.innerHTML=`<b>${pos}º</b> de 4 · Volta ${Math.min(G.lap+1,G.laps)}/${G.laps}<br>${fmt(G.t)}`;
  if(G.lap>=G.laps){
   const prize=Math.round(ROUTES[m].prize*[1,.55,.3,.1][pos-1]*tierMul()*{facil:.7,normal:1,dificil:1.4}[S.set.diff]);
   const nb=record(m+':'+spec.id,G.t,true);
   finish(pos===1?'Vitória! 🏆':pos+'º lugar',[['Tempo',fmt(G.t)+(nb?' · recorde':'')],['Carro',spec.m]],prize);
  }
 }else if(m==='radar'){
  if(running)G.t+=dt;
  info.innerHTML=`Radar em <b>${Math.max(0,Math.round(330-P.x))} m</b>`;
  if(running&&P.x>=330&&px<330&&Math.abs(P.z-540)<15){
   const v=Math.round(kmh),medal=v>=260?['Ouro',9000]:v>=190?['Prata',5000]:v>=120?['Bronze',2500]:['Sem medalha',500];
   const nb=record('radar:'+spec.id,v,false);
   finish('📸 '+v+' km/h',[['Medalha',medal[0]],['Metas','120 · 190 · 260 km/h'],['Recorde deste carro',S.best['radar:'+spec.id]+' km/h'+(nb?' (novo)':'')]],medal[1]+v*8);
  }
 }else if(m==='drag'){
  if(running)G.t+=dt;const d=Math.max(0,P.x-G.startX);
  info.innerHTML=`<b>${fmt(G.t)}</b><br>${Math.min(400,Math.round(d))} / 400 m`;
  if(d>=400){const nb=record('drag:'+spec.id,G.t,true);finish('⚡ '+fmt(G.t),[['Velocidade final',Math.round(kmh)+' km/h'],['Recorde',fmt(S.best['drag:'+spec.id])+(nb?' (novo)':'')]],Math.round(Math.max(800,(24-G.t)*600)))}
 }else if(m==='accel'){
  if(running&&(G.phase||kmh>1)){G.phase=1;G.t+=dt}
  info.innerHTML=`<b>${fmt(G.t)}</b><br>Acelere até 100 km/h`;
  if(P.vf*3.6>=100){const nb=record('accel:'+spec.id,G.t,true);finish('0–100 em '+fmt(G.t),[['Veículo',spec.b+' '+spec.m],['Recorde',fmt(S.best['accel:'+spec.id])+(nb?' (novo)':'')]],nb?2000:500)}
 }else if(m==='brake'){
  if(!G.phase){info.innerHTML='Acelere até <b>100 km/h</b>';if(P.vf*3.6>=100){G.phase=1;$('big').textContent='FREIE!';sfx.beep(true)}}
  else if(G.phase===1){info.innerHTML='Agora <b>freie</b> até parar';if(P.brk){G.phase=2;G.bd=0;G.v0=kmh;$('big').textContent=''}}
  else{G.bd+=moved;info.innerHTML=`Distância <b>${G.bd.toFixed(1)} m</b>`;
   if(kmh<1){const d=G.bd,nb=record('brake:'+spec.id,+d.toFixed(1),true);finish('Frenagem: '+d.toFixed(1).replace('.',',')+' m',[['Velocidade inicial',Math.round(G.v0)+' km/h'],['Recorde',S.best['brake:'+spec.id]+' m'+(nb?' (novo)':'')]],nb?2000:500)}}
 }else if(m==='slalom'){
  if(!G.phase&&P.x>=-370)G.phase=1;
  if(G.phase){G.t+=dt;
   const c=G.cones[G.n];
   if(c&&px<c.x&&P.x>=c.x){const want=G.n%2?-1:1,side=Math.sign(P.z+540);if(side!==want||Math.abs(P.z+540)>12){G.penalty+=3;toast('Lado errado: +3 s')}else sfx.beep(true);G.n++}
  }
  const hits=G.cones.filter(c=>c.hit).length,side=G.n%2?'pela esquerda':'pela direita';
  info.innerHTML=`<b>${fmt(G.t)}</b> · penalidade ${G.penalty+hits*2} s<br>${G.n<10?'Próximo cone: '+side:'Vá até o portal vermelho'}`;
  if(P.x>=-20&&G.phase){const tot=G.t+G.penalty+hits*2+(10-G.n)*5,nb=record('slalom:'+spec.id,+tot.toFixed(2),true);
   finish('Slalom: '+fmt(tot),[['Tempo puro',fmt(G.t)],['Cones derrubados',hits],['Recorde',fmt(S.best['slalom:'+spec.id])+(nb?' (novo)':'')]],Math.round(Math.max(500,(30-tot)*350)))}
 }
}
function resetCar(){
 if(G.state!=='play')return;
 if(G.path&&!G.path.aberto){const a=pathAt(G.path,G.ci?G.cp[G.ci-1]:(G.lap?G.path.len:0));place(a.x,a.z,a.h)}
 else if(SC.on){const a=SC.perto(P.x,P.z,P.h);place(a[0],a[1],a[2])}
 else if(G.mode==='free'||G.mode==='online'){const near=v=>ALL.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);const nx=near(P.x),nz=near(P.z);
  if(Math.abs(P.x-nx)<Math.abs(P.z-nz))place(nx+4,P.z,Math.cos(P.h)>0?0:Math.PI);else place(P.x,nz+4,Math.sin(P.h)>0?HEADING_E:-HEADING_E)}
 else start(G.mode,G.testId);
 camPos=null;
}
function pause(){if(G.state!=='play')return;for(const k in K)K[k]=false;G.state='pause';sfx.turbo(0);sfx.engine(false);sfx.skid(0);screen('pause')}
function resume(){G.state='play';screen(null);for(const k in K)K[k]=false}
function quit(){Rede.sai();clearRun();sfx.turbo(0);G.state='menu';sfx.engine(false);sfx.skid(0);$('hud').style.display='none';go('menu')}

/* ========== CÂMERA E PAINEL ========== */
let camPos=null,camH=0;
// arrastar com o mouse (ou o dedo) gira a câmera; ela volta para trás do carro ao andar sem mexer
const camLivre={yaw:0,pit:0,zoom:1,id:null,x:0,y:0,t:0};
(()=>{const c=renderer.domElement;
 c.addEventListener('pointerdown',e=>{if(G.state!=='play')return;camLivre.id=e.pointerId;camLivre.x=e.clientX;camLivre.y=e.clientY;try{c.setPointerCapture(e.pointerId)}catch(_){}});
 c.addEventListener('pointermove',e=>{if(camLivre.id!==e.pointerId||G.state!=='play')return;camLivre.yaw-=(e.clientX-camLivre.x)*.006;camLivre.pit=Math.max(-.5,Math.min(1.1,camLivre.pit+(e.clientY-camLivre.y)*.004));camLivre.x=e.clientX;camLivre.y=e.clientY;camLivre.t=2});
 for(const n of['pointerup','pointercancel'])c.addEventListener(n,e=>{if(camLivre.id===e.pointerId)camLivre.id=null});
 c.addEventListener('wheel',e=>{if(G.state==='play'){e.preventDefault();camLivre.zoom=Math.max(.55,Math.min(2.2,camLivre.zoom*(1+Math.sign(e.deltaY)*.1)))}},{passive:false})})();
// cabine da primeira pessoa: painel, volante, colunas, teto e capô na cor do carro (banco do motorista à esquerda)
let cabine=null;
function fazCabine(){const g=new THREE.Group(),c=S.cars[S.sel]||{color:'#888888'},m=mat(0x17181b),m2=mat(0x26282d),pt=paintMat(CAR[spec.id]&&S.cars[spec.id]?S.cars[spec.id]:c),add=(geo,mt,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.rotation.set(rx,0,rz);g.add(o);return o},bx=(a,b,d)=>new THREE.BoxGeometry(a,b,d);
 add(bx(1.42,.26,.5),m,0,.76,.78,.12);add(bx(.42,.1,.2),m2,.36,.915,.68);add(bx(1.36,.05,1.15),pt,0,.83,1.55,.07);
 for(const s of[1,-1]){const a=new THREE.Vector3(s*.72,.88,.86),b=new THREE.Vector3(s*.58,1.4,.12),o=add(new THREE.CylinderGeometry(.028,.034,a.distanceTo(b),8),m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());add(bx(.06,.3,1.5),m,s*.74,.72,.1)}
 add(bx(1.2,.05,.16),m,0,1.42,.08);add(bx(.24,.07,.02),mat(0x5b6570),0,1.32,.3);
 const v=new THREE.Group(),r=new THREE.Group();v.position.set(.36,.86,.46);v.rotation.x=.42;r.add(new THREE.Mesh(new THREE.TorusGeometry(.17,.016,10,32),m2),new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.03,18).rotateX(Math.PI/2),m2));for(const a of[0,2.1,4.2]){const o=new THREE.Mesh(bx(.03,.16,.014),m2);o.position.set(Math.sin(a+Math.PI)*.085,Math.cos(a+Math.PI)*.085,0);o.rotation.z=-(a+Math.PI);r.add(o)}v.add(r);g.add(v);g.userData={volante:r,id:car};car.add(g);return g}
function cycleCam(){camLivre.yaw=camLivre.pit=0;S.set.cam=(S.set.cam+1)%3;camPos=null;save()}
// intensidade 0 de dia (em vez de esconder) para não recompilar os materiais
const farolLuz=new THREE.SpotLight(cor(0xffe9c4),0,80,.5,.8,1);world.add(farolLuz,farolLuz.target);
let camLad=0;
function updateCamera(dt){
 if(SC.on)SC.anda();
 const fx=Math.sin(P.h),fz=Math.cos(P.h),v=Math.abs(P.vf);
 inclina(car,P.x,P.z,P.h,P.y);
 const U=car.userData;
 const vib=(P.lim||P.two?.004:0)*(Math.random()-.5);
 // carroceria segue a suspensão calculada em fisica.js
 if(U.by===undefined)U.by=U.body.position.y;U.body.position.y=U.by+clampF(P.sy||0,-.05,.07);
 U.body.rotation.z=clampF(P.rol||0,-.14,.14)+vib;U.body.rotation.x=-clampF(P.arf||0,-.1,.1);
 U.wheels.forEach((w,i)=>{w.spin.rotation.x+=w.sg*Math.max(-34,Math.min(34,(P.w?P.w[i]:0)))*dt;if(w.front)w.g.rotation.y=P.steer});
 luzesCarro(car,S.set.time!=='dia',P.brk);Rede.desenha(dt);
 { // farol: sai da frente do carro e acompanha a inclinação dele
  car.updateMatrixWorld();const z=(U.zf||1.25)+.75,noite=S.set.time==='noite';farolLuz.position.set(0,1.9,z+.2).applyMatrix4(car.matrixWorld);farolLuz.target.position.set(0,-.4,z+19).applyMatrix4(car.matrixWorld);farolLuz.intensity=S.set.time==='dia'?0:noite?7:2.4}
 let d=camPos===null?0:Math.atan2(Math.sin(P.h-camH),Math.cos(P.h-camH));
 camH=camPos===null?P.h:camH+d*Math.min(1,dt*5);camPos=true;
 const mode=S.set.cam,vv=Math.abs(P.vf||0),puxa=Math.max(-.9,Math.min(1.1,(P.axs||0)*.13)),back=(mode===1?12:6.6-1.1*Math.min(1,vv/50))+(camPuxa+=(puxa-camPuxa)*Math.min(1,dt*3)),up=mode===1?5.2:2.45-.55*Math.min(1,vv/45),portrait=camera.aspect<1;
 if(camLivre.id===null&&(camLivre.yaw||camLivre.pit)){camLivre.t-=dt;if(camLivre.t<0&&v>3){camLivre.yaw=Math.atan2(Math.sin(camLivre.yaw),Math.cos(camLivre.yaw));const q=Math.max(0,1-dt*2.5);camLivre.yaw*=q;camLivre.pit*=q;if(Math.abs(camLivre.yaw)+Math.abs(camLivre.pit)<.004)camLivre.yaw=camLivre.pit=0}}
 const sh=G.shake;G.shake=Math.max(0,G.shake-dt*1.8);
 if(cabine&&cabine.userData.id!==car)cabine=null;if(cabine)cabine.visible=mode===2;
 if(mode===2){if(!cabine)cabine=fazCabine();cabine.userData.volante.rotation.z=-P.steer*5;cabine.rotation.z=U.body.rotation.z*.6;cabine.rotation.x=U.body.rotation.x*.6;
  const ex=.36,ez=-.12;car.updateMatrixWorld();const a=camLivre.yaw,M=car.matrixWorld;camera.up.set(0,1,0).transformDirection(M);camera.position.set(ex,1.17,ez).applyMatrix4(M);camera.lookAt(new THREE.Vector3(ex+Math.sin(a)*20,.1-camLivre.pit*14,ez+Math.cos(a)*20).applyMatrix4(M))}
 else{const a=camH+camLivre.yaw,bx=Math.sin(a),bz=Math.cos(a),k=(portrait?1.25:1)*camLivre.zoom,ds=Math.hypot(back,up)*k,el=Math.max(.04,Math.min(1.4,Math.atan2(up,back)+camLivre.pit)),fr=4*Math.max(0,Math.cos(camLivre.yaw))*Math.max(0,1-Math.abs(camLivre.pit));
  const lad=(alt(P.x+bx*5,P.z+bz*5)-alt(P.x-bx*5,P.z-bz*5))/10;camLad+=(lad-camLad)*Math.min(1,dt*4);const X=P.x-bx*Math.cos(el)*ds,Z=P.z-bz*Math.cos(el)*ds;camera.up.set(0,1,0);
  camera.position.set(X,Math.max(alt(X,Z)+.35,P.y+Math.sin(el)*ds-camLad*ds*.8),Z);camera.lookAt(P.x+bx*fr,P.y+camLad*fr+(portrait?0:-.25)+(4-fr)*.2,P.z+bz*fr)}
 camera.position.x+=(Math.random()-.5)*sh;camera.position.y+=(Math.random()-.5)*sh;
 { // trepidação do piso e da velocidade
  const q=performance.now()/1000,amp=Math.min(.03,vv*vv*4e-6+(P.pedra?Math.min(.011,vv*.0011):0))*(mode===2?.6:1);camera.position.y+=(Math.sin(q*71)+Math.sin(q*113+1))*amp;camera.position.x+=Math.sin(q*59+2)*amp*.6}
 riscos(dt,vv);
 U.body.visible=mode!==2;
 const fov=(portrait?72:mode===2?66:56)+26*(1-Math.exp(-vv/32));
 if(Math.abs(camera.fov-fov)>.2){camera.fov=fov;camera.updateProjectionMatrix()}}
