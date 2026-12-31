'use strict';
const gx=$('gauges').getContext('2d');
function dial(cx,cy,r,val,max,step,label,redFrom,div){
 const c=gx,A0=Math.PI*.75,A=Math.PI*1.5,ang=v=>A0+A*Math.min(1,v/max);
 c.fillStyle='rgba(13,17,24,.86)';c.beginPath();c.arc(cx,cy,r,0,7);c.fill();
 c.lineWidth=6;c.strokeStyle='#2a3242';c.beginPath();c.arc(cx,cy,r-6,A0,A0+A);c.stroke();
 c.strokeStyle='#ffc21a';c.beginPath();c.arc(cx,cy,r-6,A0,ang(val));c.stroke();
 if(redFrom){c.strokeStyle='#ff5a4f';c.beginPath();c.arc(cx,cy,r-14,ang(redFrom),A0+A);c.stroke()}
 c.fillStyle='#aeb8ca';c.font='600 '+Math.round(r*.12)+'px Barlow,sans-serif';c.textAlign='center';c.textBaseline='middle';
 for(let v=0;v<=max+.1;v+=step){const a=ang(v),co=Math.cos(a),si=Math.sin(a);c.fillText(Math.round(v/div),cx+co*(r-32),cy+si*(r-32))}
 c.strokeStyle='#ff5a4f';c.lineWidth=5;c.lineCap='round';const a=ang(val);c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*(r-20),cy+Math.sin(a)*(r-20));c.stroke();
 c.fillStyle='#eef1f6';c.beginPath();c.arc(cx,cy,9,0,7);c.fill();
 c.fillStyle='#9aa5b8';c.fillText(label,cx,cy+r*.72);
}
function drawDash(){
 const cv=$('gauges'),w=phys.ft?760:860;if(cv.width!==w){cv.width=w;cv.height=phys.ft?430:360;$('dash').classList.toggle('digital',!!phys.ft)}
 if(phys.ft){drawDigital();return}
 const c=gx;c.clearRect(0,0,860,360);
 const kmh=Math.abs(P.vf)*3.6,max=Math.ceil((spec.v*phys.up+20)/40)*40,rmax=Math.ceil((phys.red+500)/1000)*1000;
 dial(178,182,172,kmh,max,max>240?40:20,'km/h',0,1);
 dial(682,182,172,P.rpm,rmax,1000,'rpm x1000',phys.red*.92,1000);
 c.fillStyle='rgba(13,17,24,.86)';c.beginPath();c.moveTo(360,110);c.lineTo(500,110);c.lineTo(500,350);c.lineTo(360,350);c.fill();
 c.textAlign='center';c.textBaseline='middle';
 c.fillStyle=P.rpm>phys.red*.92?'#ff5a4f':'#ffc21a';c.font='800 italic 100px "Barlow Condensed",sans-serif';c.fillText(P.gear<0?'R':P.gear,430,175);
 c.fillStyle='#eef1f6';c.font='700 68px "Barlow Condensed",sans-serif';c.fillText(Math.round(kmh),430,265);
 c.fillStyle='#9aa5b8';c.font='600 22px Barlow,sans-serif';const al=phys.cfg&&phys.cfg.dano>=1?'QUEBROU':P.bate>.5?'BATE PINO':P.gas&&P.mot&&P.mot.falha>.05?'FALHANDO':P.emb&&P.gas?'EMBREAGEM':'';if(al)c.fillStyle='#ff5a4f';c.fillText(al||(S.set.gear==='auto'?'AUTO':'MANUAL'),430,320);
}
// painel digital (desenho próprio), usado no lugar dos ponteiros quando há injeção programável
const DG={egt:480,pisca:0};
function drawDigital(){
 const c=gx,W=760,H=430,mini=$('gauges').clientWidth<250,red=phys.red,rmax=Math.ceil((red+400)/1000)*1000,m=P.mot,g=P.gas,vir=(v,d)=>v.toFixed(d).replace('.',',');
 const F=(p,t,i)=>c.font=p+' '+(i?'italic ':'')+t+'px "Barlow Condensed",sans-serif',rr=(x,y,w,h,k)=>{c.beginPath();c.moveTo(x+k,y);c.arcTo(x+w,y,x+w,y+h,k);c.arcTo(x+w,y+h,x,y+h,k);c.arcTo(x,y+h,x,y,k);c.arcTo(x,y,x+w,y,k);c.closePath()};
 const T=(s,x,y,cor,al)=>{c.fillStyle=cor;c.textAlign=al||'center';c.fillText(s,x,y)};
 c.clearRect(0,0,W,H);c.textBaseline='middle';DG.pisca=performance.now()%160<80;
 c.fillStyle='#0e1014';rr(2,2,W-4,H-4,26);c.fill();c.strokeStyle='#343943';c.lineWidth=3;c.stroke();
 // luzes de troca: acendem das pontas para o meio e piscam todas no corte
 const q=(P.rpm/red-.72)/.24;for(let i=0;i<12;i++){const k=Math.min(i,11-i),on=q>=1?DG.pisca:q>k/6;c.fillStyle=on?(q>=1?'#4aa8ff':k<2?'#2fd36b':k<4?'#ffd400':'#ff3b2e'):'#23272f';c.beginPath();c.arc(W/2+(i-5.5)*46,27,9,0,7);c.fill()}
 // conta-giros em arco crescente
 const x0=30,larg=700,N=56,base=150,alto=x=>30+58*Math.pow(x,1.35);
 for(let i=0;i<N;i++){const f=(i+.5)/N,r=f*rmax,on=P.rpm>=r,h=alto(f),x=x0+i*larg/N;c.fillStyle=r>red?(on?'#ff3b2e':'#47130f'):r>red*.86?(on?'#ffb000':'#3a2a08'):on?'#ff7a00':'#262a32';c.fillRect(x,base-h,larg/N-3,h)}
 F(600,24);for(let k=0;k<=rmax/1000;k++)T(k,x0+6+k*1000/rmax*(larg-12),168,k*1000>=red?'#ff6a5e':'#aab2c0');
 F(700,54);T(Math.round(P.rpm/10)*10,x0+2,86,'#fff','left');if(!mini){F(600,22);T('rpm',x0+112,95,'#aab2c0','left')}
 // marcha e velocidade
 c.fillStyle='#1a1e26';rr(24,188,130,mini?218:146,12);c.fill();F(800,mini?190:140);T(P.gear<0?'R':P.gear,89,mini?300:264,'#ffd400');
 F(800,mini?170:128);T(Math.round(Math.abs(P.vf)*3.6),mini?330:270,mini?276:250,'#fff');F(600,26);T('km/h',mini?330:270,mini?368:320,'#aab2c0');
 // leituras
 const bar=g?Math.max(0,P.boost||0):P.rpm>1500?-.75:-.6,lam=g?m?m.lam:.9:P.rpm>1500?1.3:1;DG.egt+=((g&&m?m.egt:480)-DG.egt)*.02;P.egt=DG.egt;
 const alvo=phys.bar?phys.bar(P.gear):0,turbo=phys.som>0,cel=(col,lin,nome,val,cor,fr)=>{const w=mini?230:120,x=mini?506:374+col*124,y=mini?188+lin*74:188+lin*74,h=69;c.fillStyle='#1a1e26';rr(x,y,w,h,8);c.fill();F(600,mini?26:20);T(nome,x+10,y+(mini?20:16),'#aab2c0','left');F(700,mini?52:42);T(val,x+w-10,y+(mini?42:43),cor||'#fff','right');
  if(fr!==undefined){c.fillStyle='#343943';c.fillRect(x+10,y+h-7,w-20,3);c.fillStyle=cor||'#ff7a00';c.fillRect(x+10,y+h-7,(w-20)*Math.max(0,Math.min(1,fr)),3)}};
 const ruimL=g&&m&&(m.falha>.05||lam>1),corL=ruimL?'#ff5a4f':'#2fd36b',corE=DG.egt>930?'#ff5a4f':DG.egt>860?'#ffd400':'#fff';
 if(mini){cel(0,0,turbo?'bar':'MAP',vir(bar,2),'#ff9a3c');cel(0,1,'λ',vir(lam,2),corL);cel(0,2,'°C',Math.round(DG.egt),corE)}
 else{cel(0,0,turbo?'TURBO bar':'MAP bar',vir(bar,2),'#ff9a3c',turbo?bar/Math.max(.1,alvo):(bar+1));cel(1,0,'SONDA λ',vir(lam,2),corL);cel(2,0,'ESCAPE °C',Math.round(DG.egt),corE,(DG.egt-300)/700);
  cel(0,1,'PONTO',g&&m?Math.round(m.ponto)+'°':'—',P.bate>.5?'#ff5a4f':'#fff');cel(1,1,'BICOS',g&&m&&isFinite(m.uso)?Math.round(m.uso*100)+'%':'—',m&&g&&m.uso>.9?'#ff5a4f':'#fff',g&&m?m.uso:0);cel(2,1,'TORQUE kgfm',Math.max(0,(P.tMotor||0)/9.81).toFixed(0),'#fff')}
 // faixa de estado
 const cfg=phys.cfg||{},av=cfg.dano>=1?['MOTOR QUEBRADO',1]:P.two?['2-STEP ATIVO',2]:P.bate>.5?['DETONANDO: ALIVIE',1]:g&&m&&m.falha>.05?['FALHA DE IGNIÇÃO',1]:P.emb&&g?['EMBREAGEM PATINANDO',1]:P.lim?['CORTE DE GIRO',1]:P.spin>.45?['RODAS PATINANDO',2]:phys.vtec&&P.rpm>5500?['VTEC',3]:null;
 if(av){c.fillStyle=['','#e03024','#ffc21a','#2fd36b'][av[1]];rr(mini?24:24,mini?384:346,712,mini?36:62,10);c.fill();F(800,mini?34:42);T(av[0],W/2,mini?403:379,av[1]===1?'#fff':'#14161b')}
 else if(!mini){c.fillStyle='#14171d';rr(24,346,712,62,10);c.fill();c.fillStyle='#ff7a00';c.fillRect(42,364,9,26);c.fillRect(55,371,9,19);F(800,34);T('FUEL',74,378,'#fff','left');const l=c.measureText('FUEL').width;T('TECH',75+l,378,'#ff7a00','left');F(600,26);T((COMB[cfg.comb]||COMB.gas)[0]+'  ·  '+vir(P.odo/1000,2)+' km',720,379,'#aab2c0','right')}
}
const mc=$('map').getContext('2d');
function drawMap(){
 const c=mc,s=.62;c.clearRect(0,0,300,300);c.save();c.translate(150,150);c.rotate(P.h);
 const X=x=>-(x-P.x)*s,Z=z=>-(z-P.z)*s;
 c.strokeStyle='#596275';if(SC.on)SC.mapa(c,X,Z,s);else for(const v of ALL){c.lineWidth=halfW(v)*2*s;c.beginPath();c.moveTo(X(v),Z(-540));c.lineTo(X(v),Z(540));c.moveTo(X(-540),Z(v));c.lineTo(X(540),Z(v));c.stroke()}
 if(G.path){c.strokeStyle='#ffc21a';c.lineWidth=4;c.beginPath();G.path.p.forEach((p,i)=>i?c.lineTo(X(p[0]),Z(p[1])):c.moveTo(X(p[0]),Z(p[1])));if(!G.path.aberto)c.closePath();c.stroke()
  const a=pathAt(G.path,G.cp[G.ci]);c.fillStyle='#35d07f';c.beginPath();c.arc(X(a.x),Z(a.z),10,0,7);c.fill()}
 Rede.mapa(c,X,Z);
 c.fillStyle='#ff5a4f';for(const a of G.ai){c.beginPath();c.arc(X(a.x),Z(a.z),7,0,7);c.fill()}
 c.restore();
 c.fillStyle='#fff';c.beginPath();c.moveTo(150,137);c.lineTo(159,161);c.lineTo(150,155);c.lineTo(141,161);c.fill();
}
