'use strict';
/* ========== FÍSICA DO VEÍCULO ==========
 Modelo de quatro rodas independentes, sem dependência da tela (dá para testar no Node: testes/fisica.test.js).
 - pneu: curva "Magic Formula" com escorregamento combinado (acelerar/frear rouba aderência da curva) e sensibilidade à carga
 - transferência de peso longitudinal e lateral, com atraso da suspensão
 - motor por curva de torque, embreagem, marchas reais, inércia, diferencial aberto ou autoblocante
 - freio com distribuição, ABS e freio de mão só nas rodas de trás
 Convenção: h=0 olha para +z; esquerda = +x; rodas na ordem [frente esq., frente dir., trás esq., trás dir.] */
const GR=9.81,clampF=(v,a,b)=>v<a?a:v>b?b:v;
const MF_C=1.45,MF_B=Math.tan(Math.PI/2/MF_C); // pico em s=1; deslizando de vez sobra ~76%
const magica=s=>Math.sin(MF_C*Math.atan(MF_B*s));

/* por carro: [tempo da troca de marcha em s (caixa antiga demora, dupla embreagem quase não corta), aderência extra na frenagem, aderência extra na tração, rendimento do motor]
 O último corrige potência declarada em SAE bruta (Opala, Maverick, Fusca, Chevette): na roda chegava bem menos. */
const CAL={fusca:[.4,1,1.17,.97],chevette:[.36,1,1.17,.93],opala:[.42,1,1.05,.7],maverick:[.4,1,1.05,.78],santana:[.26,1.09],royale:[.32,1.07],saveiro:[.3,1.05],gol:[.24,1.07],kadett:[.24,1.07],uno:[.18,1.08,1.25],a3:[.17,1.12,1.3],civic:[.1,1.07,1.35],e30:[.15,1.08],m3:[.12,1.14,1.25],supra:[.1,1.13,1.45],skyline:[.1,1.12,1.4],mustang:[.09,1.18,1.4],'911':[.03,1.14,1.6],f40:[.14,1.12,1.3],aventador:[.05,1.18,1.4]};
/* pegada do pneu no chão: a carga amassa o pneu (mola vertical), o amassado dá o comprimento da pegada, e carga ÷ área dá a pressão.
 Borracha mais espremida rende menos por quilo: µ cai com a pressão^0,3. Largura real de fábrica em mm [frente, trás]. */
const LARG={fusca:[155,155],chevette:[175,175],opala:[195,195],maverick:[195,195],santana:[195,195],royale:[195,195],saveiro:[185,185],gol:[185,185],kadett:[185,185],uno:[175,175],a3:[205,205],civic:[215,215],e30:[205,205],m3:[225,245],supra:[235,255],skyline:[245,245],mustang:[255,275],'911':[245,305],f40:[245,335],aventador:[255,335]};
const KPNEU=2.1e5; // N/m
function pegada(Fz,larg,R){const l=1.5*Math.sqrt(2*R*Math.max(Fz,60)/KPNEU);return{l,area:l*larg*.75}} // m e m² de borracha encostada
function physicsFor(s,cfg,stock,deps){ // junta carro + preparação nos números que a simulação usa
 const m=stock?{som:0,fab:0,ft:false,base:s.hp,cv:s.hp,red:s.red,motorRed:s.red,e:s}:prep(s.id,cfg);
 const e=m.e,kg=(stock?s.kg:pesoCom(s.id,cfg))+75; // + motorista
 const ef={fwd:.9,rwd:.87,awd:.84}[s.tr],vm=s.v/3.6,susp=stock?0:cfg.susp,size=stock?15:cfg.size;
 const aero=s.aero||Math.max(.25,((s.hp*735.5*ef*.985)/vm-.013*(s.kg+75)*GR)/(vm*vm)); // ½·ρ·Cd·A que dá a velocidade máxima de fábrica
 const mu=s.mu+(size-15)*.006-(cfg&&cfg.rim==='off'&&!stock?.05:0),cg=Math.max(.32,s.cg+susp/100);
 const L=s.ee,b=L*s.wd,a=L-b,track=(s.W||1.72)-.22;
 // potência/torque reais do motor + ganho de preparação
 const cal=CAL[s.id]||[.18],k=m.base/e.hp*(cal[3]||1),tq=e.tq*GR*k,wp=e.rp*Math.PI/30,tp=Math.min(tq*.99,m.base*735.5/wp);
 const ph={vmax:Math.cbrt(m.cv/s.hp)*vm,aero,mu,grip:mu*GR,brake:mu*GR*.97,m:kg,ef,tr:s.tr,gb:s.gb,fd:s.fd,R:s.R,a,b,L,track,cg,lsd:s.lsd,cl:s.cl||0,
  Iz:kg*(a*b*.98+.05),tq,tp,rt:e.rt,rp:e.rp,troca:cal[0],muF:cal[1]||1.1,muX:cal[2]||1.17,lim:s.lim&&!m.ft?s.lim/3.6:0,awdF:.32,abs:true,up:Math.cbrt(m.cv/s.hp),W:m.base*735.5*ef,...m};
 /* suspensão: molas pela frequência natural (carro de rua ~1,3 Hz), amortecedor, barra estabilizadora */
 const duro=1+Math.max(0,-susp)*.06,esporte=s.mu>=.95?1.25:1,fq=1.25*Math.sqrt(duro)*esporte,mf=kg*b/L/2,mt=kg*a/L/2;
 const kf=mf*(6.283*fq)**2,kt=mt*(6.283*fq*1.1)**2,rf=s.tr==='fwd'?.66:s.tr==='awd'?.6:.6,rolF=kf*track*track/2,rolT=kt*track*track/2,tot=Math.max(rolF/rf,rolT/(1-rf))*(1+.15*(duro-1));
 ph.s={k:[kf,kt],c:[.68*Math.sqrt(kf*mf),.68*Math.sqrt(kt*mt)],barra:[Math.max(0,tot*rf-rolF),Math.max(0,tot*(1-rf)-rolT)],rf,Ir:kg*.3,Ia:kg*L*L*.2};
 // ângulo de deriva no pico: borracha e geometria da frente cedem mais que as de trás (sobesterço de fábrica)
 ph.AP=s.tr==='fwd'?[.15,.1]:s.tr==='awd'?[.148,.112]:[.148,.112];ph.muT=s.tr==='fwd'?1.05:1.03; // o eixo de trás tem folga de aderência de fábrica (cambagem e convergência)
 if(!stock){ // peças: ver motor.js
  const N=k=>cfg[k]||0,cu=curvaDe(s.id,cfg),calc=motorCalc(s.id,cfg);ph.rt=cu.rt;ph.rp=cu.rp;ph.motor=calc;ph.mult=(rpm,bar)=>calc(rpm,bar).mult;ph.bar=g=>barAlvo(s.id,cfg,g);ph.enche=rpm=>enchimento(s.id,cfg,rpm);ph.rapida=N('turbo')?[0,4.5,3.2,2.2][N('turbo')]:2.4;
  ph.capEmb=tq*[1.4,2.3,6][N('emb')];ph.ie=N('volante')?.6:1;ph.fd*=[1,.92,1.08,1.16][N('rel')];if(N('lsd'))ph.lsd=Math.max(ph.lsd,.55);if(N('cambio'))ph.troca*=.6;if(N('freio'))ph.muF*=1.06;
  if(N('pneu')===1){ph.mu*=1.07;ph.grip*=1.07;ph.brake*=1.07}if(N('pneu')===2)ph.muX=Math.max(1.42,ph.muX*1.08);ph.two=cfg.ft?acDe(s.id,cfg).two:0;ph.tLim=forcaMax(s.id,cfg)*GR*k;ph.seguro=s.red+(N('forj')?2100:600)}
 { // pegada parada de cada eixo: referência da aderência de fábrica
  const lg=(LARG[s.id]||[195,195]).map(v=>v/1000),d=(size-15)*.002,Fm=kg*GR/4,ref=lg.map(w=>{const p=pegada(Fm,w,s.R);return Fm/p.area});ph.larg=lg.map(w=>w+d);ph.pRef=ref}
 ph.gears=s.gb.map(g=>ph.red*Math.PI/30/(g*ph.fd)*s.R);return ph;
}
const torque=(ph,rpm)=>curvaTorque(ph,rpm); // N·m com acelerador no fundo, motor original
function zeraDinamica(P){P.sy=P.sv=P.arf=P.arfv=P.rol=P.rolv=P.axs=P.ays=0;P.az=0;P.tl=[0,0,0,0];P.r=0;P.w=[0,0,0,0];P.axf=0;P.ayf=0;P.thr=0;P.absK=[1,1,1,1];P.tc=1;P.sk=[0,0,0,0];P.kap=[0,0,0,0];P.Fz=[0,0,0,0];P.vx=P.vz=P.vf=0;P.clutch=0;P.corte=0;P.lim=false;P.pe=0}

/* inp: gas 0..1, brk 0..1, hand bool, dir -1..1 (esquerda +), assist 0..2, piso (1 asfalto, <1 grama) */
function dinamica(P,ph,inp,dt){
 if(P.ar){P.x+=P.vx*dt;P.z+=P.vz*dt;P.h+=P.r*dt;P.sk=[0,0,0,0];return} // no ar: sem aderência
 P.pe=clampF(inp.brk,(P.pe||0)-dt*12,(P.pe||0)+dt*(inp.assist===0?4:14)); // o pé leva um tempo para afundar o freio
 const s=Math.sin(P.h),c=Math.cos(P.h),u=P.vx*s+P.vz*c,v=P.vx*c-P.vz*s,sp=Math.hypot(u,v);
 const {m,a,b,L,track,R,cg}=ph,rev=P.gear<0,ass=inp.assist===undefined?1:inp.assist,muP=ph.mu*(inp.piso||1);
 /* ----- direção: o limite cai com a velocidade até o pico de aderência do pneu dianteiro ----- */
 const AP=ph.AP[0],KP=.1; // ângulo (tan) e escorregamento no pico
 const beta=sp>3&&u>0?Math.atan2(v,u):0;
 const dmax=Math.min(.6,L*muP*GR/Math.max(9,u*u)+AP*(ass?.8:1.5));
 let alvo=inp.dir*dmax;
 if(ass&&u>4){ // contra-esterço: só quando a traseira escapa de verdade, e nunca soma ao que o jogador já virou para o mesmo lado
  const ex=Math.abs(beta)-.105;if(ex>0&&beta*P.r<0){const ct=clampF(beta*(inp.hand?.4:1)-P.r*.1,-.55,.55)*Math.min(1,ex/.06);alvo=alvo*ct>0?(ex>.12?Math.sign(ct)*Math.max(Math.abs(alvo),Math.abs(ct)):alvo):clampF(alvo*(ph.tr==='fwd'?.6:.8)+ct,-.6,.6)}}
 const taxa=(inp.dir?2.2:3)*(ass&&Math.abs(beta)>.16&&beta*P.r<0?2:1)/(1+Math.max(0,u)/22); // braço de gente: em alta o volante gira menos rápido
 P.steer+=clampF(alvo-P.steer,-taxa*dt,taxa*dt);
 const cd=Math.cos(P.steer),sd=Math.sin(P.steer);
 /* ----- carga em cada roda ----- */
 const down=ph.cl*u*u,lz=m*GR,Q=ph.s,GEO=.25,dLong=m*P.axs*cg/L/2*GEO,dLat=m*P.ays*cg/track*GEO; // parte da transferência passa direto pelos braços
 const fF=(lz*b/L+down*.4)/2,fR=(lz*a/L+down*.6)/2,rf=Q.rf;
 const Fz=[Math.max(0,fF-dLong-dLat*rf),Math.max(0,fF-dLong+dLat*rf),Math.max(0,fR+dLong-dLat*(1-rf)),Math.max(0,fR+dLong+dLat*(1-rf))];
 { // carroceria sobre molas: altura (sy), arfagem (arf, frente para cima +) e rolagem (rol, lado +x para cima +)
  let FY=0,MA=0,MR=0;const pisoR=inp.rug||((inp.piso||1)<1?.014:.0028),X=P.x||0,Z=P.z||0;
  for(let i=0;i<4;i++){const fr=i<2,e=fr?0:1,x=fr?a:-b,y=(i%2?-1:1)*track/2,px=X+c*y+s*x,pz=Z-s*y+c*x;
   const o=sp>.5?(Math.sin(px*1.9+pz*1.3)+Math.sin(pz*2.7-px*.8)+.6*Math.sin((px+pz)*5.1))*pisoR:0; // ondulação do piso
   const d=P.sy+P.arf*x+P.rol*y-o,vd=P.sv+P.arfv*x+P.rolv*y;
   let F=-Q.k[e]*d-Q.c[e]*vd*(vd<0?.75:1.25)-Q.barra[e]*P.rol/(track*(i%2?-1:1)); // amortecedor segura mais na volta
   if(d<-.085)F+=(-.085-d)*Q.k[e]*6; // batente
   F=Math.max(-Fz[i],F);Fz[i]+=F;FY+=F;MA+=F*x;MR+=F*y}
  P.sv+=(FY/m-(P.az||0))*dt;P.arfv+=(MA+m*P.axs*cg*(1-GEO))/Q.Ia*dt;P.rolv+=(MR+m*P.ays*cg*(1-GEO))/Q.Ir*dt;
  P.sy+=P.sv*dt;P.arf+=P.arfv*dt;P.rol+=P.rolv*dt}
 /* ----- motor e embreagem ----- */
 P.thr+=clampF(inp.gas-P.thr,-dt*9,dt*5.5);
 P.corte=Math.max(0,(P.corte||0)-dt);
 const G=(rev?-ph.gb[0]*1.02:ph.gb[Math.max(0,P.gear-1)])*ph.fd,w=P.w;
 const wF=(w[0]+w[1])/2,wR=(w[2]+w[3])/2,wD=ph.tr==='fwd'?wF:ph.tr==='rwd'?wR:wF*ph.awdF+wR*(1-ph.awdF);
 const rpmW=wD*G*30/Math.PI,trocando=P.cut>0,idle=850;
 let thr=P.thr*(P.corte>0?0:1);if(ph.lim&&u>ph.lim-1)thr*=clampF(ph.lim+.6-u,0,1);
 if(ass===2){const ks=Math.max(...(ph.tr==='fwd'?[P.kap[0],P.kap[1]]:ph.tr==='rwd'?[P.kap[2],P.kap[3]]:P.kap).map(x=>rev?-x:x));P.tc=clampF(P.tc+(ks>KP*1.12?-9:7)*dt,.12,1);thr*=P.tc}else if(ass===1&&inp.dir&&u>4){const ks=Math.max(...(ph.tr==='fwd'?[P.kap[0],P.kap[1]]:ph.tr==='rwd'?[P.kap[2],P.kap[3]]:P.kap));P.tc=clampF(P.tc+(ks>KP*(ph.tr==='fwd'?.9:1.3)?-7:4)*dt,.25,1);thr*=P.tc} // pé dosando o acelerador na curva
 else P.tc=Math.min(1,(P.tc||1)+dt*4);
 const saida=idle+(Math.min(ph.red*.62,Math.max(2200,ph.rt*.85,ph.tr==='awd'||ass===2?ph.red*.55:0))-idle)*Math.min(1,thr*1.05); // giro em que a embreagem patina na saída
 let Tc=0,preso=false;
 if(trocando){P.rpm+=(Math.max(idle,P.thr>.5?rpmW*1.02:rpmW)-P.rpm)*Math.min(1,dt*9)}
 else{
  const cheio=torque(ph,Math.max(600,P.rpm))*(ph.mult?ph.mult(P.rpm,P.boost||0):1);
  const base=ph.fab?.72+.28*Math.min(1,(P.boost||0)/ph.fab):1; // turbo de fábrica: fraco até encher
  if(rpmW<saida-60&&(thr>.02||rpmW<idle)){ // embreagem patinando
   const inercia=P.rpm>saida*1.1?torque(ph,ph.rt)*.55:0;
   P.rpm+=(saida-P.rpm)*Math.min(1,dt*(P.rpm>saida?3.5:9));
   Tc=thr>.02?cheio*base*thr+inercia:0;
   if(thr<=.02&&P.gear&&inp.auto&&sp<1.2&&!inp.brk&&!inp.hand)Tc=0;
  }else{
   preso=true;P.rpm+=(clampF(rpmW,idle,ph.red*1.12)-P.rpm)*Math.min(1,dt*40);
   Tc=cheio*base*thr-ph.tq*(.05+.13*P.rpm/ph.red)*(1-P.thr);
  }
  P.emb=ph.capEmb&&Tc>ph.capEmb;if(P.emb){Tc=ph.capEmb;P.rpm=Math.min(ph.red,P.rpm+dt*2500)} // embreagem não segura
  P.tMotor=Tc;
  if(P.rpm>=ph.red&&P.thr>.1&&P.corte<=0){P.corte=.055;P.lim=true;P.limT=.16}
 }
 P.limT=(P.limT||0)-dt;if(P.limT<=0)P.lim=false;
 /* ----- diferencial ----- */
 const Td=[0,0,0,0],Tw=Tc*G*ph.ef,part=(i,j,T)=>{const lock=ph.lsd*Math.abs(T)*.5+(ph.lsd?70:18),dif=clampF((w[i]-w[j])*55,-lock,lock);Td[i]+=T/2-dif;Td[j]+=T/2+dif};
 if(ph.tr==='fwd')part(0,1,Tw);else if(ph.tr==='rwd')part(2,3,Tw);
 else{const cen=clampF((wR-wF)*160,-Math.abs(Tw)*.45,Math.abs(Tw)*.45);part(0,1,Tw*ph.awdF+cen);part(2,3,Tw*(1-ph.awdF)-cen)}
 const IE=(.13+.02*(ph.e.cyl||4)/2)*(ph.ie||1),Imot=preso?IE*G*G/(ph.tr==='awd'?4:2):0;
 /* ----- freios ----- */
 const segura=inp.gas>.5&&inp.brk>.5&&sp<4; // acelerador + freio parado: queima pneu (freio só no eixo sem tração)
 const Bt=P.pe*m*GR*1.25*ph.muF*Math.max(1,muP)*R,vias=clampF(b/L+muP*ph.muF*cg/L+.05,.55,.9); // um pouco mais de freio na frente, como de fábrica
 let Fx=0,Fy=0,Mz=0,maxK=0;
 for(let i=0;i<4;i++){
  const fr=i<2,x=fr?a:-b,y=(i%2?-1:1)*track/2,motriz=ph.tr==='awd'||(ph.tr==='fwd')===fr;
  let wu=u-P.r*y,wv=v+P.r*x;if(fr){const q=wu*cd+wv*sd;wv=-wu*sd+wv*cd;wu=q}
  const roda=w[i]*R,Vr=Math.max(Math.abs(wu),Math.abs(roda),2.2),kap=(roda-wu)/Vr,tan0=wv/Math.max(Math.abs(wu),2.6),ei=fr?0:1,F0=fr?lz*b/L/2:lz*a/L/2,AE=ph.AP[ei]*Math.pow(clampF(Fz[i]/F0,.3,2.2),.2),pg=pegada(Fz[i],ph.larg[ei],R);
  // o pneu leva meio metro rodando para deformar e gerar força lateral
  P.tl[i]+=(tan0-P.tl[i])*Math.min(1,dt*(Math.abs(wu)/(2.7*pg.l)+90*Math.max(0,1-Math.abs(wu)/9)));const tan=P.tl[i];
  const sx=kap/KP,sy=tan/AE,ss=Math.hypot(sx,sy),carga=Math.pow(Math.max(.15,Fz[i]/pg.area/ph.pRef[ei]),-.3)*(fr?1-.3*Math.min(.15,Math.abs(P.rol)):ph.muT); // pressão da pegada; na frente a rolagem ainda tira cambagem
  const mx=muP*clampF(carga,.7,1.2)*Fz[i],f=ss>1e-4?mx*magica(ss)/ss:mx*MF_B*MF_C;
  const fx=f*sx*(kap*u<0?ph.muF:motriz&&kap>0?ph.muX:1),fy=-f*sy;
  P.kap[i]=kap;P.sk[i]=Fz[i]>50?clampF((ss-1.05)/2.2,0,1)*clampF(Math.max(Math.abs(roda-wu),Math.abs(wv))/3.5,0,1):0;
  // giro da roda, com solução implícita (estável mesmo parado)
  const I=1.05+(motriz?Imot:0),rig=f/KP*R/Vr;
  let nw=w[i]+dt*(Td[i]-fx*R)/I/(1+dt*rig*R/I);
  let Tb=Bt*(fr?vias:1-vias)/2;if(segura&&motriz&&ph.tr!=='awd')Tb=0;
  if(ass&&inp.brk&&sp>1.5){const lk=KP*(fr?Math.max(.3,Math.sqrt(1-Math.min(.96,sy*sy*1.05))):Math.max(.3,.92-.62*Math.min(1,Math.abs(sy))));P.absK[i]=clampF(P.absK[i]+(Math.abs(kap)>lk*1.05&&wu*kap<0?-22*clampF(Math.abs(kap)/lk-1,.25,1.5):9)*dt,.05,1);Tb*=P.absK[i]}
  if(inp.hand&&!fr)Tb+=m*GR*.42*R;
  Tb+=.013*Fz[i]*R*(sp>.2?1:0);
  const db=dt*Tb/I/(1+dt*rig*R/I);
  if(Math.abs(nw)<=db&&Tb>1)nw=0;else nw-=Math.sign(nw)*db;
  w[i]=nw;P.Fz[i]=Fz[i];maxK=Math.max(maxK,motriz?Math.abs(kap):0);
  const bx=fr?fx*cd-fy*sd:fx,by=fr?fx*sd+fy*cd:fy;Fx+=bx;Fy+=by;Mz+=x*by-y*bx;
 }
 Fx-=ph.aero*u*Math.abs(u)+(inp.piso<1?m*.9*Math.sign(u)*Math.min(1,Math.abs(u)):0);
 if(ass===2&&sp>8){const ref=clampF(u*Math.tan(P.steer)/L,-muP*GR/u,muP*GR/u);Mz+=(ref-P.r)*ph.Iz*2.6} // controle de estabilidade
 const ax=Fx/m,ay=Fy/m;
 P.axs+=(ax-P.axs)*Math.min(1,dt*35);P.ays+=(ay-P.ays)*Math.min(1,dt*35);
 P.axf+=(ax-P.axf)*Math.min(1,dt*11);P.ayf+=(ay-P.ayf)*Math.min(1,dt*11);
 P.vx+=(s*ax+c*ay)*dt;P.vz+=(c*ax-s*ay)*dt;
 if(P.gx||P.gz){if(!(sp<.35&&!inp.gas)){P.vx+=P.gx*dt;P.vz+=P.gz*dt}} // ladeira (parado sem acelerar, o carro segura)
 P.r+=Mz/ph.Iz*dt;P.h+=P.r*dt;
 if(sp<.35&&!inp.gas&&(inp.brk||inp.hand||sp<.12)){P.vx*=1-Math.min(1,dt*12);P.vz*=1-Math.min(1,dt*12);P.r*=1-Math.min(1,dt*12)}
 P.x+=P.vx*dt;P.z+=P.vz*dt;
 P.vf=P.vx*Math.sin(P.h)+P.vz*Math.cos(P.h);P.vl=P.vx*Math.cos(P.h)-P.vz*Math.sin(P.h);
 P.yaw=P.r;P.acc=P.axf;P.slip=Math.abs(P.vl);P.beta=beta;P.rpmW=rpmW;P.maxK=maxK;
}
// câmbio automático: decide a marcha pela rotação que resultaria
function cambioAuto(P,ph,gas,dt){
 if(P.gear<1||P.cut>0)return 0;
 const n=ph.gb.length,k=ph.fd*30/Math.PI/ph.R,v=Math.abs(P.vf),r=g=>v*ph.gb[g-1]*k;
 P.desde=(P.desde||0)+dt;
 const sobe=gas>.6?ph.red*.975:ph.red*.45;
 if(P.gear<n&&P.rpm>=sobe&&r(P.gear)>=sobe*.93&&P.desde>.35){P.gear++;P.cut=ph.troca;P.desde=0;return 1}
 if(P.gear>1){const rr=r(P.gear),dn=r(P.gear-1);
  if((rr<ph.red*.22||(gas>.6&&dn<ph.red*.8))&&P.desde>.35){P.gear--;P.cut=.12;P.desde=0;return -1}}
 return 0;
}
if(typeof module!=='undefined')module.exports={physicsFor,dinamica,cambioAuto,zeraDinamica,torque,magica};
