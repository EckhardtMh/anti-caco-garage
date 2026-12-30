'use strict';
/* ========== MAPA GRANDE (tecla M ou toque no minimapa): clicar leva o carro para a rua mais próxima ========== */
const Mapa=(()=>{
 const cx=el('div'),cv=document.createElement('canvas'),bar=el('div'),t=cv.getContext('2d');cx.id='mapao';cv.width=cv.height=1400;bar.id='mapao_b';cx.append(bar,cv);document.body.append(cx);
 const LUG=[['⛽ Posto Imigrante',26,-646.5,1],['⛽ Petrobras',-.5,-505,1,Math.PI],['🗿 Monumento',-14.5,-655],['🏛️ Praça da Bandeira',-13,-400],['🌳 Praça Getúlio Vargas',-11,60],['⛪ Catedral',68,150]];
 const {LX,LZ,nomes,ruas,areas,pred}=SCS,k=1400/(2*LZ),X=x=>700+x*k,Z=z=>700+z*k;let ab=false,fundo=null,tm=0;
 const vai=(x,z,fixo)=>{const a=fixo?[x,z,fixo===1?-Math.PI/2:fixo]:SC.perto(x,z,P.h);place(a[0],a[1],a[2]);camPos=null;fecha()};
 LUG.forEach(([n,x,z,f,h])=>{const b=el('button');b.textContent=n;b.onclick=()=>vai(x,z,f&&(h||f));bar.append(b)});{const b=el('button');b.textContent='✕ Fechar';b.onclick=()=>fecha();bar.append(b)}
 function base(){const c=document.createElement('canvas');c.width=c.height=1400;const g=c.getContext('2d');g.fillStyle='#1a202b';g.fillRect(0,0,1400,1400);
  const pol=(p,cor)=>{g.fillStyle=cor;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(X(p[i]),Z(p[i+1]));g.fill()};
  for(const [q,,p] of areas)pol(p,q===2?'#2f6f93':'#2f5d36');for(const b of pred)pol(b[3],b[2]>=0?'#4a5468':'#343c4b');if(SCS.cat)pol(SCS.cat,'#c9a540');
  g.lineCap=g.lineJoin='round';g.strokeStyle='#97a1b5';for(const [,w,,,,p] of ruas){g.lineWidth=w*k;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(X(p[i]),Z(p[i+1]));g.stroke()}
  const m={};for(const [n,,,,,p] of ruas){if(n<0)continue;for(let i=2;i<p.length;i+=2){const l=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);if(!m[n]||l>m[n][0])m[n]=[l,(p[i]+p[i-2])/2,(p[i+1]+p[i-1])/2,Math.atan2(p[i+1]-p[i-1],p[i]-p[i-2])]}}
  g.font='700 14px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';for(const n in m){let [l,x,z,a]=m[n];if(l<45)continue;if(a>1.6)a-=Math.PI;if(a<-1.6)a+=Math.PI;g.save();g.translate(X(x),Z(z));g.rotate(a);g.lineWidth=4;g.strokeStyle='#11151d';const s=nomes[n].replace(/^Rua /,'R. ').replace('Avenida','Av.');g.strokeText(s,0,0);g.fillStyle='#fff';g.fillText(s,0,0);g.restore()}
  return c}
 function desenha(){fundo=fundo||base();t.drawImage(fundo,0,0);for(const [n,x,z] of LUG){t.font='26px sans-serif';t.textAlign='center';t.fillText(n.split(' ')[0],X(x),Z(z))}
  for(const o of Rede.carros()){t.fillStyle='#35d07f';t.beginPath();t.arc(X(o.x),Z(o.z),9,0,7);t.fill();t.font='700 16px Barlow,sans-serif';t.fillText(o.nome,X(o.x),Z(o.z)-16)}
  t.save();t.translate(X(P.x),Z(P.z));t.rotate(Math.PI-P.h);t.fillStyle='#ffc21a';t.strokeStyle='#000';t.lineWidth=3;t.beginPath();t.moveTo(0,-18);t.lineTo(12,14);t.lineTo(0,7);t.lineTo(-12,14);t.closePath();t.stroke();t.fill();t.restore()}
 function abre(){if(!SC.on||G.state!=='play'){if(G.state==='play')toast('O mapa funciona no passeio livre e no multiplayer.');return}for(const q in K)K[q]=false;ab=true;cx.style.display='flex';desenha();tm=setInterval(()=>G.state==='play'?desenha():fecha(),250)}
 function fecha(){ab=false;cx.style.display='none';clearInterval(tm)}
 cv.onclick=e=>{const r=cv.getBoundingClientRect();vai(((e.clientX-r.left)/r.width*1400-700)/k,((e.clientY-r.top)/r.height*1400-700)/k)};
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.repeat)return;if(e.code==='KeyM')ab?fecha():abre();else if(ab&&e.code==='Escape'){e.stopImmediatePropagation();fecha()}},true);
 $('map').style.pointerEvents='auto';$('map').style.cursor='pointer';$('map').onclick=()=>ab?fecha():abre();
 return{abre,fecha,vai,get aberto(){return ab}};
})();
