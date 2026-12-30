'use strict';
/* ========== MOTOR, PEÇAS E ACERTO ==========
 Tudo é relativo ao motor original: sem peça e sem mexer no acerto, mult = 1 e o carro anda igual ao de fábrica.
 torque = curva original × ar (comando, cabeçote, admissão, escape) × pressão do turbo × mistura (λ) × ponto × combustível
 λ: 1 = mistura exata; potência máxima perto de 0,87; acima de 1 é pobre. Ponto em graus antes do ponto morto; MBT = ponto de maior torque.
 cfg guarda o nível de cada peça (0 = original); cfg.ac guarda o acerto; cfg.comb o combustível; cfg.dano o desgaste (1 = quebrado). */
const TURBO_FABRICA=['uno','supra','skyline','911','f40'],BAR_FAB=.7;
const GICLE={fusca:125,chevette:122.5,opala:150,royale:127.5,saveiro:125}; // carros a carburador: giclê principal original
const COMB={gas:['Gasolina comum','Barata, mas detona cedo com turbo ou taxa alta.',3,1,1,.5],podium:['Gasolina premium','Aguenta uns 3° a mais de ponto.',6,1.01,1,.5],etanol:['Etanol','+5% de torque e aguenta bem mais pressão. Gasta 60% mais combustível: pede giclê ou bico maior.',13,1.05,1.63,.8],metanol:['Metanol','Combustível de arrancada: quase não detona, mas pede mais que o dobro de combustível.',20,1.1,2.28,1.12]}; // nome, texto, margem de detonação (°), torque, vazão relativa, consumo específico (lb/cv·h)
// cada peça: nome, grupo, níveis [nome, preço, explicação]
const PECAS={
 filtro:['Admissão','Ar e combustível',[['Original',0,''],['Filtro esportivo',600,'Um pouco mais de ar em alta.'],['Admissão dimensionada',2200,'Coletor e corpo maiores: mais ar em alta.']]],
 alim:['Alimentação','Ar e combustível',id=>GICLE[id]?[['Carburador original',0,''],['Dupla carburação',4500,'Dois carburadores: +6% de ar em alta. Pede novo acerto de giclê.']]:[['Injeção original',0,''],['Remapeamento (chip)',1800,'Mistura e ponto melhores, corte 300 rpm mais alto e aceita etanol.']]],
 ft:['Injeção programável','Ar e combustível',[['Sem',0,''],['FuelTech',8000,'Painel digital e controle total: mistura e ponto por rotação, pressão por marcha, corte e 2-step.']]],
 bicos:['Bicos e bomba','Ar e combustível',[['Originais',0,''],['Bicos de 60 lb/h',1600,'Vazão para uns 400 cv na gasolina (4 cilindros).'],['Bicos de 120 lb/h',3200,'Para turbo no etanol.'],['Bicos de 220 lb/h',6000,'Para metanol e pressão alta.']]],
 comando:['Comando de válvulas','Motor',[['Original',0,''],['Comando 272°',2200,'Mais força em alta, quase sem perder embaixo.'],['Comando 288°',4000,'Lenta embaralhada, forte em alta, fraco embaixo.'],['Comando 304°',6500,'De pista: só anda em giro alto.']]],
 cabecote:['Cabeçote','Motor',[['Original',0,''],['Dutos trabalhados',2800,'+4% de ar.'],['Válvulas maiores',5500,'+8% de ar.']]],
 taxa:['Taxa de compressão','Motor',[['Original',0,''],['Taxa baixa',2500,'Para turbo: detona menos, perde um pouco sem pressão.'],['Taxa alta',2500,'Para aspirado no etanol: +4% de torque, detona fácil na gasolina.']]],
 forj:['Pistões e bielas','Motor',[['Originais',0,''],['Forjados',14000,'Aguentam quase o triplo de torque e +2.000 rpm no corte.']]],
 volante:['Volante','Motor',[['Original',0,''],['Volante aliviado',1500,'O giro sobe mais rápido.']]],
 turbo:['Turbina','Turbo',[['Original',0,''],['Turbina pequena',7000,'Enche cedo, por volta de 2.500 rpm. Rende até uns 230 cv.'],['Turbina média',11000,'Enche perto de 3.500 rpm. Rende até uns 400 cv.'],['Turbina grande',17000,'Demora: enche perto de 5.000 rpm. Rende até uns 750 cv.']]],
 inter:['Intercooler','Turbo',[['Sem',0,''],['Intercooler',2500,'Ar mais frio: mais potência e menos detonação com pressão.']]],
 ign:['Ignição','Ignição e escape',[['Original',0,''],['Bobina forte e velas frias',900,'Queima bem até 1,7 bar.'],['Ignição capacitiva',3200,'Queima em qualquer pressão.']]],
 escape:['Escape','Ignição e escape',[['Original',0,''],['Escape dimensionado',2500,'Coletor 4x1 e cano maior.'],['Escape direto',4200,'O máximo de saída.']]],
 emb:['Embreagem','Transmissão',[['Original',0,''],['Cerâmica',1800,'Segura uns 60% a mais de torque.'],['Multidisco',5500,'Para motor muito forte.']]],
 cambio:['Câmbio','Transmissão',[['Original',0,''],['Engate rápido',3000,'Trocas de marcha 40% mais rápidas.']]],
 rel:['Relação final','Transmissão',[['Original',0,''],['Longa (−8%)',1500,'Mais final, menos arrancada.'],['Curta (+8%)',1500,'Mais arrancada, menos final.'],['Bem curta (+16%)',1500,'Para arrancada e subida.']]],
 lsd:['Diferencial','Transmissão',[['Original',0,''],['Autoblocante',5000,'Divide a força entre as rodas: sai melhor de curva.']]],
 pneu:['Pneus','Chão',[['De rua',0,''],['Semi-slick',3000,'+7% de aderência em tudo.'],['De arrancada',5000,'Seguram muito na saída.']]],
 freio:['Freios','Chão',[['Originais',0,''],['Discos e pastilhas esportivos',2800,'Para em menos espaço.']]]
};
const niveis=(k,id)=>typeof PECAS[k][2]==='function'?PECAS[k][2](id):PECAS[k][2];
const limM=(v,a,b)=>v<a?a:v>b?b:v,suaveM=(x,a,b)=>{const t=limM((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const PTS=[.2,.4,.6,.8,1]; // pontos do mapa, em fração do giro máximo original
const interp=(m,x)=>{const p=limM((x-.2)/.2,0,4),i=Math.min(3,p|0);return m[i]+(m[i+1]-m[i])*(p-i)};
const mbt0=rpm=>10+24*limM((rpm-900)/2600,0,1);
const motorDe=(id)=>{const c=CAR[id];return{n:'Original',hp:c.hp,tq:c.tq,rp:c.rp,rt:c.rt,cyl:c.cyl,red:c.red,turbo:TURBO_FABRICA.includes(id),vtec:id==='civic',snd:id==='civic'?'vtec':id==='santana'?'gol':null}};
const pesoCom=(id,cfg)=>CAR[id].kg+(cfg.turbo?22:0)-(cfg.escape===2?8:0);
const carro=(id,cfg)=>{const e=motorDe(id);return{...CAR[id],snd:e.snd,vtec:e.vtec,kg:pesoCom(id,cfg)}};
const limites=(id,cfg)=>{const r=CAR[id].red;return[r-1500,r+(cfg.forj?2000:500)]};
const barMax=(id,cfg)=>cfg.turbo?[0,1.4,2,3][cfg.turbo]:TURBO_FABRICA.includes(id)?1.2:0;
// acerto completo: o que o jogador mudou por cima do padrão
const acDe=(id,cfg)=>{const c=CAR[id],fab=TURBO_FABRICA.includes(id),b=cfg.turbo?.5+(fab?.4:0):fab?BAR_FAB:0,a=cfg.ac||{};
 return{lam:[.9,.9,.9,.9,.9],pon:PTS.map(p=>Math.round(mbt0(p*c.red)-3)),bar:[b,b,b],corte:c.red,two:Math.round(c.red*.62/100)*100,gicle:GICLE[id]||0,giar:180,gilen:50,ini:7,cent:24,...a}};
const corteDe=(id,cfg)=>{const r=CAR[id].red;if(cfg.ft){const [a,b]=limites(id,cfg);return limM(acDe(id,cfg).corte,a,b)}return r+(cfg.alim&&!GICLE[id]?300:0)};
const fLam=l=>{const d=l-.87;return limM(d>0?1-3.2*d*d-Math.max(0,l-1.12)*3:1-2.2*d*d-Math.max(0,.68-l)*2.5,.12,1)};
const fPon=d=>limM(1-(d<0?.0007:.0009)*d*d,.4,1);
/* prepara a conta de um carro e devolve f(rpm, bar) com tudo o que acontece no motor naquele ponto */
function motorCalc(id,cfg){
 const c=CAR[id],a=acDe(id,cfg),fab=TURBO_FABRICA.includes(id),bf=fab?BAR_FAB:0,N=k=>cfg[k]||0,cb=COMB[cfg.comb]||COMB.gas,carb=!!GICLE[id]&&!cfg.ft,cm=N('comando');
 const rp=c.rp*[1,1.04,1.08,1.12][cm],dt=[0,-1.3,2.3][N('taxa')],gan=(fab?.5:.85)*(N('inter')||(fab&&!cfg.turbo)?1:.87),fluxo=(cfg.turbo?[0,230,400,750][cfg.turbo]*Math.pow(c.cyl/4,.5):c.hp*1.25)*(fab&&cfg.turbo?1.3:1);
 const lb=N('bicos')?[0,60,120,220][N('bicos')]:Math.max(c.hp*1.3*.5/(.85*c.cyl),cfg.ft?24:0),capIgn=[1,1.7,9][N('ign')],flut=cm>1?1.24:1.09,dn=cfg.dano||0,saude=dn>=1?.38:1-.35*Math.max(0,dn-.4);
 const lam0=c.fabrica&&c.fabrica.ft?.9:.93,ref=fLam(lam0)*fPon(-3);
 return(rpm,bar=0)=>{
  const x=rpm/rp,w=suaveM(x,.45,1),ex=Math.max(0,bar-bf);
  let ar=1+[0,.015,.03][N('filtro')]*w+(GICLE[id]&&!cfg.ft&&N('alim')?.06*w:0)+[0,.04,.08][N('cabecote')]*(.3+.7*w)+[0,.025,.05][N('escape')]*(.35+.65*w)+[0,-.03,-.08,-.15][cm]*(1-w)+[0,.03,.045,.06][cm]*w;
  if(rpm>c.red*flut)ar*=Math.max(.4,1-3*(rpm/c.red-flut)); // válvula flutua
  const cvSem=c.hp*Math.min(1.08,x)*ar,passa=Math.max(0,cvSem*(1+ex*gan)/fluxo-1),enche=1+ex*gan*(ex?Math.max(.35,1-passa*.9):1),cv=cvSem*enche;
  // mistura
  let lam,uso=0;const fx=cb[4];
  if(carb){lam=.93*fx*(a.gicle?(GICLE[id]*(N('alim')?1.03:1)/a.gicle)**2:1)*Math.sqrt(ar*enche)*(1+(a.giar-180)/180*.6*(x-.6));if(rpm<2200)lam*=1+(50/a.gilen-1)*limM((2200-rpm)/1000,0,1)}
  else{const alvo=cfg.ft?interp(a.lam,rpm/c.red):N('alim')?.89:.93;uso=cv*cb[5]*(.88/alvo)/(c.cyl*lb*.85);lam=alvo*Math.max(1,uso);
   if(!cfg.ft){const cap=N('alim')?1.4:1.13;lam*=1+.7*Math.max(0,ar*enche/cap-1);if(!N('alim')&&fx>1)lam*=1+(fx-1)*.6}}
  // ponto
  const mbt=mbt0(rpm)-ex*8-dt*1.2+cm*.5-(fx>2?2:fx>1?1:0),ponto=cfg.ft?interp(a.pon,rpm/c.red):carb?a.ini+a.cent*limM((rpm-900)/2600,0,1):mbt0(rpm)-(N('alim')?1.5:3);
  const lim=mbt+cb[2]-ex*12*(N('inter')?.65:1)-dt*3-Math.max(0,lam-.93)*40+Math.max(0,.86-lam)*20,bate=Math.max(0,ponto-lim);
  const falha=limM(Math.max((ex-capIgn)*1.2,(lam-1.18)*3,(.64-lam)*4),0,.8);
  const egt=760+limM(cv/c.cyl,0,150)*.8-Math.abs(lam-.98)*420+Math.max(0,mbt-ponto)*9;
  const mult=ar*(1+dt*.018)*cb[3]*enche*fLam(lam)*fPon(ponto-mbt)*(1-Math.min(.35,bate*.018))*(1-falha*.6)/ref*saude;
  return{mult,lam,ponto,mbt,lim,bate,uso,falha,egt,ar,enche,passa,ex}};
}
const curvaDe=(id,cfg)=>{const c=CAR[id],k=[1,1.04,1.08,1.12][cfg.comando||0],tq=c.tq*9.81,wp=c.rp*Math.PI/30;return{tq,tp:Math.min(tq*.99,c.hp*735.5/wp),rt:c.rt*k,rp:c.rp*k}};
function curvaTorque(ph,rpm){ // N·m com acelerador no fundo
 const {tq,tp,rt,rp}=ph;
 if(rpm<rt){const x=limM((rt-rpm)/(rt-600),0,1);return tq*(1-.42*x*x)}
 if(rpm<rp){const x=(rpm-rt)/(rp-rt);return tq+(tp-tq)*x*x*(1.6-.6*x)}
 return Math.max(tp*.4,tp*(1-1.5*(rpm/rp-1)-1.5*(rpm/rp-1)**2));
}
// quanto a turbina enche em cada giro (0 a 1)
const enchimento=(id,cfg,rpm)=>{if(!cfg.turbo)return limM((rpm/CAR[id].red-.22)/.35,0,1);const i=[0,1500,2300,3300][cfg.turbo]*Math.pow(4/CAR[id].cyl,.4);return suaveM(rpm,i,i+[0,1300,1600,2000][cfg.turbo])};
const barAlvo=(id,cfg,marcha)=>{const m=barMax(id,cfg);if(!m)return 0;const a=acDe(id,cfg);return cfg.ft?limM(a.bar[limM(marcha-1,0,2)],0,m):cfg.turbo?a.bar[2]:BAR_FAB};
const forcaMax=(id,cfg)=>CAR[id].tq*(cfg.forj?4:1.6); // kgfm que as peças internas aguentam
// dinamômetro: curva no motor, em 3ª marcha ou acima
function dino(id,cfg){const f=motorCalc(id,cfg),cu=curvaDe(id,cfg),red=corteDe(id,cfg),fab=TURBO_FABRICA.includes(id),r=[];
 for(let rpm=1000;rpm<=red;rpm+=100){const e=enchimento(id,cfg,rpm),bar=barAlvo(id,cfg,3)*e,m=f(rpm,bar),t=curvaTorque(cu,rpm)*m.mult*(fab?.72+.28*Math.min(1,bar/BAR_FAB):1);r.push({rpm,bar,t:t/9.81,cv:t*rpm/7023.5,...m})}
 return r}
const picos=d=>({cv:d.reduce((a,b)=>b.cv>a.cv?b:a),t:d.reduce((a,b)=>b.t>a.t?b:a)});
function prep(id,cfg){
 const e=motorDe(id),fab=e.turbo,som=barMax(id,cfg)?Math.max(...[1,2,3].map(g=>barAlvo(id,cfg,g))):0,p=picos(dino(id,cfg));
 return{red:corteDe(id,cfg),som,fab:fab?BAR_FAB:0,base:e.hp,cv:p.cv.cv,kgf:p.t.t,e,vtec:e.vtec,motorRed:e.red,ft:!!cfg.ft,bov:cfg.bov||'espirro',comando:(cfg.comando||0)>1};
}
// acerto feito pelo mecânico: seguro, deixa um pouco de potência para quem quiser afinar
function mapaBase(id,cfg){
 const a={...acDe(id,cfg)},c=CAR[id],n={...cfg,ac:a};
 if(cfg.ft)for(let v=0;v<3;v++)PTS.forEach((p,i)=>{const rpm=p*c.red,f=motorCalc(id,n),m=f(rpm,barAlvo(id,n,3)*enchimento(id,n,rpm));a.lam=[...a.lam];a.pon=[...a.pon];a.lam[i]=+(m.ex>.1?.82:.86).toFixed(2);a.pon[i]=Math.floor(Math.max(0,Math.min(m.mbt-1,m.lim-3)))});
 else if(GICLE[id])for(let v=0;v<4;v++){const r1=c.rp,r2=c.rp*.6,f=motorCalc(id,n),B=r=>barAlvo(id,n,3)*enchimento(id,n,r),m=f(r2,B(r2));a.gicle=limM(Math.round(a.gicle*Math.sqrt(m.lam/.86)/2.5)*2.5,90,280);a.giar=180;a.giar=limM(Math.round(180*(1+(.86/motorCalc(id,n)(r1,B(r1)).lam-1)/.24)/10)*10,100,300);const m2=motorCalc(id,n)(r1,B(r1)),tot=Math.floor(Math.min(m2.mbt-1,m2.lim-3));a.ini=limM(tot-a.cent,0,20);if(tot-a.cent<0)a.cent=limM(tot,6,36)}
 return a}
// avisos do dinamômetro, em linguagem de oficina
function avisosMotor(id,cfg,d){const r=[],faixa=l=>l[0].rpm+(l.length>1?' a '+l[l.length-1].rpm:'')+' rpm',b=d.filter(p=>p.bate>.5),pb=d.filter(p=>p.lam>1.0),ri=d.filter(p=>p.lam<.76),u=Math.max(...d.map(p=>p.uso)),fa=d.filter(p=>p.falha>.05),tm=Math.max(...d.map(p=>p.t));
 if((cfg.dano||0)>=1)r.push(['ruim','Motor quebrado: anda com pouco mais de um terço da força. Precisa de retífica.']);
 if(b.length)r.push(['ruim','Detonando (batendo pino) de '+faixa(b)+', até '+Math.max(...b.map(p=>p.bate)).toFixed(0)+'° acima do limite. Atrase o ponto, enriqueça ou use combustível melhor.']);
 if(pb.length)r.push(['ruim','Mistura pobre de '+faixa(pb)+'. '+(GICLE[id]&&!cfg.ft?'Use giclê maior.':u>1?'Os bicos não dão conta.':cfg.ft?'Baixe o λ do mapa.':'A injeção original não acompanha estas peças.')]);
 if(ri.length)r.push(['aviso','Mistura rica demais de '+faixa(ri)+': perde força e solta fumaça.']);
 if(u>.92)r.push([u>1?'ruim':'aviso','Bicos a '+Math.round(u*100)+'% da capacidade.']);
 if(fa.length)r.push(['ruim','Falhando de '+faixa(fa)+': a ignição não dá conta da pressão ou da mistura.']);
 if(tm>forcaMax(id,cfg))r.push(['ruim','Torque de '+tm.toFixed(0)+' kgfm: pistões e bielas aguentam '+forcaMax(id,cfg).toFixed(0)+'. Vai quebrar com o uso.']);
 if(tm>CAR[id].tq*[1.4,2.3,6][cfg.emb||0])r.push(['aviso','A embreagem vai patinar com este torque.']);
 if(d.some(p=>p.passa>.05))r.push(['aviso','Turbina no limite: mais pressão só esquenta o ar.']);
 if(!r.length)r.push(['bom','Tudo dentro do limite.']);return r}
const precoRetifica=(id,cfg)=>Math.round((800+CAR[id].hp*22*Math.min(1,cfg.dano||0))/50)*50;
// versões antigas do salvamento: devolve o dinheiro do motor trocado e converte as peças
const SWAP={ap18:8000,ea18t:14000,c20xe:18000,opala41:16000,b16:20000,k20:30000,rb26:55000,ls3:60000,jz:65000};
function converteCfg(cfg,id){if(cfg.v2)return 0;let d=0;cfg.own=cfg.own||{};for(const k in SWAP)if(cfg.own['motor:'+k]){d+=SWAP[k];delete cfg.own['motor:'+k]}
 delete cfg.motor;delete cfg.corte;const bar=cfg.boost;delete cfg.boost;const n=(k,v)=>{if(cfg[k]){cfg[k]=v;for(let i=1;i<=v;i++)cfg.own['p:'+k+':'+i]=1}};
 n('turbo',2);n('ft',1);n('forj',1);n('comando',2);n('escape',1);n('pneu',2);if(cfg.turbo){for(const [k,v] of[['bicos',2],['inter',1],['ign',1],['emb',1]]){cfg[k]=v;cfg.own['p:'+k+':'+v]=1}}
 cfg.v2=1;if(cfg.turbo||cfg.ft){const b=limM(bar||.5,0,barMax(id,cfg));if(cfg.turbo)cfg.ac={bar:[b,b,b]};if(cfg.turbo||(cfg.comando&&cfg.ft))cfg.ac=mapaBase(id,cfg)}return d}
const defCfg=id=>({color:CAR[id].color,finish:'brilho',rim:'orig',size:CAR[id].hp>250?18:14,susp:0,stick:'none',own:{},v2:1,...(CAR[id].fabrica||{})});
if(typeof module!=='undefined')module.exports={prep,motorCalc,dino,picos,mapaBase,acDe,avisosMotor};
