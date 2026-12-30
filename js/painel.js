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
 const cv=$('gauges'),w=phys.ft?520:860;if(cv.width!==w){cv.width=w;cv.height=phys.ft?440:360;$('dash').classList.toggle('digital',!!phys.ft)}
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
function drawDigital(){
 const c=gx,kmh=Math.abs(P.vf)*3.6,red=phys.red,rmax=Math.ceil((red+500)/1000)*1000,N=30;
 c.clearRect(0,0,520,440);
 const rr=(x,y,w,h,k)=>{c.beginPath();c.moveTo(x+k,y);c.arcTo(x+w,y,x+w,y+h,k);c.arcTo(x+w,y+h,x,y+h,k);c.arcTo(x,y+h,x,y,k);c.arcTo(x,y,x+w,y,k);c.closePath()};
 c.fillStyle='#17181b';rr(3,3,514,434,38);c.fill();c.strokeStyle='#4a4d54';c.lineWidth=4;c.stroke();
 c.fillStyle='#030304';rr(20,20,480,400,16);c.fill();
 // marca FuelTech e hodômetro parcial
 c.textBaseline='middle';c.fillStyle='#ff7a00';c.fillRect(40,36,10,22);c.fillRect(54,42,10,16);
 c.textAlign='left';c.fillStyle='#fff';c.font='700 30px "Barlow Condensed",sans-serif';c.fillText('FUEL',74,48);const lw=c.measureText('FUEL').width;c.fillStyle='#ff7a00';c.fillText('TECH',76+lw,48);
 c.textAlign='right';c.fillStyle='#c9c9cc';c.font='600 20px Barlow,sans-serif';c.fillText((P.odo/1000).toFixed(2).replace('.',',')+' km',482,48);
 c.save();c.translate(0,40);
 c.textAlign='center';c.textBaseline='middle';
 // conta-giros horizontal em blocos
 const x0=40,bw=440/N;
 for(let i=0;i<N;i++){const v=(i+1)/N*rmax,lit=P.rpm>=v-rmax/N*.5;
  c.fillStyle=v>red*.92?(lit?'#ff2a1f':'#3d100c'):lit?(v>red*.75?'#ffd400':'#ff7a00'):'#2a1d10';c.fillRect(x0+i*bw,36,bw-4,48)}
 c.fillStyle='#c9c9cc';c.font='600 18px Barlow,sans-serif';
 for(let k=0;k<=rmax/1000;k++)c.fillText(k,x0+k*1000/rmax*440,104);
 c.fillStyle='#fff';c.font='800 italic 112px "Barlow Condensed",sans-serif';c.fillText(Math.round(kmh),260,177);
 c.fillStyle='#c9c9cc';c.font='600 20px Barlow,sans-serif';c.fillText('km/h',260,237);
 c.fillStyle=P.two?'#ffd400':P.bate>.5||P.lim||P.spin>.45?'#ff2a1f':'#ff7a00';c.font='700 34px "Barlow Condensed",sans-serif';
 c.fillText(P.two?'● 2-STEP ●':phys.cfg&&phys.cfg.dano>=1?'MOTOR QUEBRADO':P.bate>.5?'DETONANDO':P.gas&&P.mot&&P.mot.falha>.05?'FALHANDO':P.emb&&P.gas?'EMBREAGEM':P.lim?'CORTE DE GIRO':P.spin>.45?'PATINANDO':phys.vtec&&P.rpm>5500?'VTEC':Math.round(P.rpm/10)*10+' rpm',260,264);
 c.fillStyle='#ffd400';c.font='800 italic 92px "Barlow Condensed",sans-serif';c.fillText(P.gear<0?'R':P.gear,80,326);
 const tile=(x,w,label,val,bg)=>{c.fillStyle=bg;rr(x,292,w,74,8);c.fill();c.fillStyle='#000';c.font='700 16px Barlow,sans-serif';c.fillText(label,x+w/2,307);c.font='700 40px "Barlow Condensed",sans-serif';c.fillText(val,x+w/2,340)};
 const solto=!P.gas&&P.rpm>1500,map=P.gas?Math.max(0,P.boost||0):solto?-.75:-.6; // relativa à atmosfera: aspirado no fundo = 0
 tile(140,148,'PRESSÃO bar',map.toFixed(2).replace('.',','),'#ff7a00');
 tile(296,90,'λ',(P.gas?P.mot?P.mot.lam:.9:solto?1.3:1).toFixed(2).replace('.',','),'#19b34a');
 P.egt=(P.egt||500)+((P.gas&&P.mot?P.mot.egt:480)-(P.egt||500))*.02;tile(394,90,'ESCAPE °C',Math.round(P.egt),P.egt>930?'#ff5a4f':'#19b34a');
 c.restore();
}
const mc=$('map').getContext('2d');
function drawMap(){
 const c=mc,s=.62;c.clearRect(0,0,300,300);c.save();c.translate(150,150);c.rotate(P.h);
 const X=x=>-(x-P.x)*s,Z=z=>-(z-P.z)*s;
 c.strokeStyle='#596275';if(SC.on)SC.mapa(c,X,Z,s);else for(const v of ALL){c.lineWidth=halfW(v)*2*s;c.beginPath();c.moveTo(X(v),Z(-540));c.lineTo(X(v),Z(540));c.moveTo(X(-540),Z(v));c.lineTo(X(540),Z(v));c.stroke()}
 if(G.path){c.strokeStyle='#ffc21a';c.lineWidth=4;c.beginPath();G.path.p.forEach((p,i)=>i?c.lineTo(X(p[0]),Z(p[1])):c.moveTo(X(p[0]),Z(p[1])));c.closePath();c.stroke()
  const a=pathAt(G.path,G.cp[G.ci]);c.fillStyle='#35d07f';c.beginPath();c.arc(X(a.x),Z(a.z),10,0,7);c.fill()}
 Rede.mapa(c,X,Z);
 c.fillStyle='#ff5a4f';for(const a of G.ai){c.beginPath();c.arc(X(a.x),Z(a.z),7,0,7);c.fill()}
 c.restore();
 c.fillStyle='#fff';c.beginPath();c.moveTo(150,137);c.lineTo(159,161);c.lineTo(150,155);c.lineTo(141,161);c.fill();
}
