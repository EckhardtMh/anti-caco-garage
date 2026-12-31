'use strict';
/* ========== MAPA GRANDE (tecla M ou toque no minimapa): clicar leva o carro para a rua mais próxima ========== */
const Mapa=(()=>{
 const cx=el('div'),cv=document.createElement('canvas'),bar=el('div'),t=cv.getContext('2d');cx.id='mapao';cv.width=cv.height=1400;bar.id='mapao_b';cx.append(bar,cv);document.body.append(cx);
 const LUG=[['⛽ Posto Imigrante',26,-646.5,1],['⛽ Petrobras',-.5,-505,1,Math.PI],['🗿 Monumento',-14.5,-655],['🏛️ Praça da Bandeira',-13,-400],['🌳 Praça Getúlio Vargas',-11,60],['⛪ Catedral',68,150]];
 // V: centro da vista (metros) e escala (pontos por metro). Roda do mouse aproxima; arrastar move; clicar teleporta
 const V={x:0,z:0,k:.9},X=x=>700+(x-V.x)*V.k,Z=z=>700+(z-V.z)*V.k,{n:nomes,r:ruas}=RUAS;let ab=false,tm=0,marca=false;
 const sat=new Image(),cx4=ruas.map(r=>{const p=r[6];let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);c=Math.max(c,p[i]);b=Math.min(b,p[i+1]);d=Math.max(d,p[i+1])}return[a,b,c,d]});
 const vai=(x,z,fixo)=>{if(marca){const d=Destino.prepara(x,z);if(typeof d==='string')return toast(d);fecha();if(G.mode==='online')Rede.corre(d);else{G.dest=d;start('ponto',G.testId)}return}if(SC.corrida)return toast('Sem teleporte durante a corrida.');const a=fixo?[x,z,fixo===1?-Math.PI/2:fixo]:SC.perto(x,z,P.h);place(a[0],a[1],a[2]);camPos=null;fecha()};
 LUG.forEach(([n,x,z,f,h])=>{const b=el('button');b.textContent=n;b.onclick=()=>vai(x,z,f&&(h||f));bar.append(b)});const bM=el('button');bM.onclick=()=>modo(!marca);bar.append(bM);const modo=v=>{marca=v;bM.textContent=v?'📍 Voltar ao teleporte':'🏁 Marcar corrida';bM.classList.toggle('pri',v);bM.style.display=SC.corrida?'none':'';if(ab)desenha()};
 {const b=el('button');b.textContent='✕ Fechar';b.onclick=()=>fecha();bar.append(b)}
 function desenha(){t.fillStyle='#1a202b';t.fillRect(0,0,1400,1400);if(sat.naturalWidth){t.globalAlpha=.55;t.drawImage(sat,X(-6900),Z(-5200),13400*V.k,13200*V.k);t.globalAlpha=1}
  const w=700/V.k,vis=[];ruas.forEach((r,i)=>{const c=cx4[i];if(c[2]>V.x-w&&c[0]<V.x+w&&c[3]>V.z-w&&c[1]<V.z+w)vis.push(r)});
  t.lineCap=t.lineJoin='round';for(const g of[0,1]){t.strokeStyle=g?'#f0d48a':'#c3cbd9';for(const r of vis){if((r[3]>1)!==!!g)continue;t.lineWidth=Math.max(g?2:1,r[1]*V.k);t.beginPath();const p=r[6];for(let i=0;i<p.length;i+=2)t.lineTo(X(p[i]),Z(p[i+1]));t.stroke()}}
  const m={};for(const [n,,,tp,,,p] of vis){if(n<0||(V.k<.45&&tp<2))continue;for(let i=2;i<p.length;i+=2){const x=(p[i]+p[i-2])/2,z=(p[i+1]+p[i-1])/2;if(Math.abs(x-V.x)>w||Math.abs(z-V.z)>w)continue;const l=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);if(!m[n]||l>m[n][0])m[n]=[l,x,z,Math.atan2(p[i+1]-p[i-1],p[i]-p[i-2])]}}
  if(V.k>.2){t.font='700 15px Barlow,sans-serif';t.textAlign='center';t.textBaseline='middle';const pos=[];for(const n in m){let [,x,z,a]=m[n];x=X(x);z=Z(z);if(pos.some(q=>Math.abs(q[0]-x)<90&&Math.abs(q[1]-z)<20))continue;pos.push([x,z]);if(a>1.6)a-=Math.PI;if(a<-1.6)a+=Math.PI;t.save();t.translate(x,z);t.rotate(a);t.lineWidth=4;t.strokeStyle='#11151d';const s=nomes[n].replace(/^Rua /,'R. ').replace('Avenida','Av.');t.strokeText(s,0,0);t.fillStyle='#fff';t.fillText(s,0,0);t.restore()}}
  for(const [n,x,z] of LUG){t.font='26px sans-serif';t.textAlign='center';t.fillStyle='#fff';t.fillText(n.split(' ')[0],X(x),Z(z))}
  for(const o of Rede.carros()){t.fillStyle='#35d07f';t.beginPath();t.arc(X(o.x),Z(o.z),9,0,7);t.fill();t.font='700 16px Barlow,sans-serif';t.fillText(o.nome,X(o.x),Z(o.z)-16)}
  if(G.path&&G.path.aberto){t.strokeStyle='#ff5a4f';t.lineWidth=6;t.beginPath();for(const p of G.path.p)t.lineTo(X(p[0]),Z(p[1]));t.stroke();const q=G.path.p[G.path.p.length-1];t.font='34px sans-serif';t.textAlign='center';t.fillText('🏁',X(q[0]),Z(q[1]))}
  t.save();t.translate(X(P.x),Z(P.z));t.rotate(Math.PI-P.h);t.fillStyle='#ffc21a';t.strokeStyle='#000';t.lineWidth=3;t.beginPath();t.moveTo(0,-18);t.lineTo(12,14);t.lineTo(0,7);t.lineTo(-12,14);t.closePath();t.stroke();t.fill();t.restore();
  t.font='700 25px Barlow,sans-serif';t.textAlign='center';t.fillStyle='#fff';t.strokeStyle='#11151d';t.lineWidth=4;const aj=SC.corrida?'Corrida em andamento: aqui dá só para ver o caminho':marca?'Clique na rua da CHEGADA · a largada é onde você está':'Clique numa rua para ir até ela · roda do mouse aproxima · arraste para mover';t.strokeText(aj,700,1378);t.fillText(aj,700,1378)}
 function abre(m){if(!SC.on||G.state!=='play'){if(G.state==='play')toast('O mapa funciona no passeio livre e no multiplayer.');return}for(const q in K)K[q]=false;ab=true;modo(m===true&&!SC.corrida);if(!sat.src)sat.src='mapa/satelite.jpg'+(window.VERSAO||'');V.x=P.x;V.z=P.z;cx.style.display='flex';desenha();tm=setInterval(()=>G.state==='play'?desenha():fecha(),250)}
 function fecha(){ab=false;marca=false;cx.style.display='none';clearInterval(tm)}
 const pt=e=>{const r=cv.getBoundingClientRect();return[((e.clientX-r.left)/r.width*1400-700)/V.k+V.x,((e.clientY-r.top)/r.height*1400-700)/V.k+V.z]},ded=new Map();let ini=null,andou=false,pin=0;cv.style.touchAction='none';
 const zoom=(f,q)=>{const k=Math.max(.1,Math.min(3,V.k*f)),g=V.k/k;V.x=q[0]+(V.x-q[0])*g;V.z=q[1]+(V.z-q[1])*g;V.k=k;desenha()};
 cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.25:.8,pt(e))};
 cv.onpointerdown=e=>{ded.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);if(ded.size===1){ini=[e.clientX,e.clientY,V.x,V.z];andou=false}else andou=true;pin=0};
 cv.onpointermove=e=>{if(!ded.has(e.pointerId))return;ded.set(e.pointerId,[e.clientX,e.clientY]);if(ded.size===2){const [a,b]=[...ded.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zoom(d/pin,[V.x,V.z]);pin=d;return}
  const r=1400/cv.getBoundingClientRect().width/V.k,dx=e.clientX-ini[0],dy=e.clientY-ini[1];if(Math.hypot(dx,dy)>6)andou=true;if(andou){V.x=ini[2]-dx*r;V.z=ini[3]-dy*r;desenha()}};
 cv.onpointerup=e=>{ded.delete(e.pointerId);if(!andou&&!ded.size)vai(...pt(e));else if(ded.size===1){const q=[...ded.values()][0];ini=[q[0],q[1],V.x,V.z]}};cv.onpointercancel=e=>ded.delete(e.pointerId);
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.repeat)return;if(e.code==='KeyM')ab?fecha():abre();else if(ab&&e.code==='Escape'){e.stopImmediatePropagation();fecha()}},true);
 $('map').style.pointerEvents='auto';$('map').style.cursor='pointer';$('map').onclick=()=>ab?fecha():abre();
 return{abre,fecha,vai,get aberto(){return ab}};
})();
