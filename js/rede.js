'use strict';
/* ========== MULTIPLAYER ==========
 Três transportes com a mesma interface (envia estado, recebe a lista de jogadores):
 1. claude: quando a página está publicada no claude.ai (sala da própria página);
 2. ws: servidor.js deste projeto (rede local ou hospedagem com Node);
 3. mqtt: hospedagem estática (GitHub Pages etc.), por um servidor público de mensagens.
 Cada um transmite só apelido, carro e posição. Tudo que chega é conferido antes de usar. */
const Rede=(()=>{
 const N=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):d,txt=(v,n)=>String(v===undefined||v===null?'':v).replace(/[\u0000-\u001f<>]/g,'').slice(0,n);
 const outros=new Map();let tr=null,on=false,acc=0,msg=null,corrida=null,feita=new Set(),entrada=Date.now(),meuId='';
 const slug=s=>txt(s,24).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'garage';
 /* ---- transportes ---- */
 async function tClaude(sala){
  if(!window.claude||!claude.use)return null;
  const room=await Promise.race([claude.use('room'),new Promise(r=>setTimeout(()=>r(null),15000))]);if(!room)return null;
  let r=room;try{r=await room.join('acg-'+sala)}catch(e){if(e&&(e.code==='not_granted'||e.code==='revoked'))return null}
  const un=r.onPeers(c=>{for(const p of c.peers)if(p.sameTab)meuId=p.peer;else if(p.kind==='viewer'&&p.presence&&p.presence.e)recebe(p.peer,p.presence);for(const p of c.left)perde(p.peer)},()=>cai());
  return{hz:15,envia:d=>r.presence(d).catch(()=>{}),fecha(){un();r.presence({e:null,c:null,m:null,r:null}).catch(()=>{});if(r.leave)r.leave().catch(()=>{})}};
 }
 function tWs(sala){return new Promise(ok=>{
  if(!/^https?:$/.test(location.protocol))return ok(null);
  let ws,ab=false;try{ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/sala/'+sala)}catch(e){return ok(null)}
  const t=setTimeout(()=>{if(!ab){ws.close();ok(null)}},2500);
  ws.onmessage=m=>{let d;try{d=JSON.parse(m.data)}catch(e){return}if(d.oi){ab=true;clearTimeout(t);meuId=d.oi;ok({hz:20,envia:x=>ws.readyState===1&&ws.send(JSON.stringify(x)),fecha(){ws.onclose=null;ws.close()}})}else if(d.fora)perde(d.fora);else if(d.de)recebe(d.de,d.p)};
  ws.onerror=()=>{};ws.onclose=()=>{clearTimeout(t);if(ab)cai();else ok(null)};
 })}
 let lib=null;const mqttLib=()=>lib||(lib=new Promise(ok=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';s.onload=()=>ok(true);s.onerror=()=>{lib=null;ok(false)};document.head.append(s)}));
 function tMqtt(sala){return new Promise(ok=>{
  mqttLib().then(tem=>{if(!tem)return ok(null);const id=Math.random().toString(36).slice(2,10),base='anticacogarage/v1/'+sala+'/';let ab=false;meuId=id;
   const c=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{clientId:'acg-'+id,connectTimeout:8000,reconnectPeriod:3000,will:{topic:base+id,payload:'{"fora":1}',qos:0}});
   setTimeout(()=>{if(!ab){c.end(true);ok(null)}},10000);
   c.on('connect',()=>{c.subscribe(base+'+');if(!ab){ab=true;ok({hz:10,envia:x=>c.publish(base+id,JSON.stringify(x)),fecha(){c.publish(base+id,'{"fora":1}');c.end()}})}});
   c.on('message',(t,m)=>{const de=t.slice(base.length);if(de===id)return;let d;try{d=JSON.parse(m.toString())}catch(e){return}d.fora?perde(de):recebe(de,d)})});
 })}
 /* ---- estado dos outros ---- */
 function recebe(id,p){
  if(!on||!p||!Array.isArray(p.e))return;if(!outros.has(id)&&outros.size>=15)return;
  const e=p.e,agora=performance.now();let o=outros.get(id);if(!o){o={id,buf:[],x:0,z:0,h:0,v:0,nome:'',m:null,ck:''};outros.set(id,o)}
  const s={t:agora,x:N(e[0],-9000,9000),z:N(e[1],-9000,9000),h:N(e[2],-1e6,1e6),vx:N(e[3],-130,130),vz:N(e[4],-130,130),st:N(e[5],-1,1),f:N(e[6],0,255)|0,r:N(e[7],-20,20),sk:N(e[8],0,1),n:N(e[9],0,1e9)};
  const u=o.buf[o.buf.length-1];if(!u||u.n!==s.n){o.buf.push(s);if(o.buf.length>12)o.buf.shift()}o.visto=agora;
  const c=p.c||{},k=JSON.stringify(c);if(k!==o.ck){o.ck=k;o.nome=txt(c.n,18)||'Piloto';
   const cfg={color:/^#[0-9a-f]{6}$/i.test(c.cor)?c.cor:'#cccccc',finish:FINISH.some(f=>f[0]===c.ac)?c.ac:'brilho',rim:RIMS.some(f=>f[0]===c.ro)?c.ro:'orig',size:N(c.ta,14,19,15),susp:N(c.su,-9,8),stick:STICKERS.some(f=>f[0]===c.ad)?c.ad:'none',turbo:c.tu?1:0,ft:c.ft?1:0};
   if(o.m){world.remove(o.m);disposeTree(o.m)}const idc=typeof c.id==='string'&&Object.prototype.hasOwnProperty.call(CAR,c.id)?c.id:'santana';o.car=idc;o.m=makeCar(idc,cfg,true,outros.size<5);world.add(o.m);lista()}
  if(Array.isArray(p.m)&&p.m[0]!==o.mt){const nova=o.mt!==undefined||N(p.m[2],0,1e9)<6;o.mt=p.m[0];if(nova){diz(o.nome,txt(p.m[1],80));o.fala=[txt(p.m[1],80),agora+5000]}}
  if(p.r&&typeof p.r==='object'){o.prog=N(p.r.d,0,1e6);o.fim=N(p.r.t,0,1e5);if(p.r.c&&G.state!=='menu')convida(p.r.c,o)}else{o.prog=0;o.fim=0}
 }
 function perde(id){const o=outros.get(id);if(!o)return;if(o.m){world.remove(o.m);disposeTree(o.m)}outros.delete(id);diz('',o.nome+' saiu');lista()}
 function cai(){if(!on)return;toast('Conexão da sala perdida');limpa();lista()}
 function limpa(){for(const id of[...outros.keys()]){const o=outros.get(id);if(o.m){world.remove(o.m);disposeTree(o.m)}}outros.clear();$('nomes').innerHTML=''}
 function meuCarro(){const c=S.cars[S.sel];return{n:txt(S.set.nome,18),id:S.sel,cor:c.color,ac:c.finish,ro:c.rim,ta:c.size,su:c.susp,ad:c.stick,tu:c.turbo?1:0,ft:c.ft?1:0}}
 let seq=0;
 function manda(){ // estado absoluto: perder um pacote não acumula erro
  const q=(v,k=100)=>Math.round(v*k)/k;
  const d={e:[q(P.x),q(P.z),q(P.h,1000),q(P.vx),q(P.vz),q(P.steer),(P.brk?1:0)|(P.two?2:0)|(S.set.time!=='dia'?4:0)|(P.flame>0?8:0),q(P.r||0),q(P.skid||0),++seq],c:meuCarro(),m:msg?[msg[0],msg[1],Math.round((Date.now()-msg[2])/1000)]:null,
   r:corrida?{c:corrida.minha&&Date.now()-corrida.t0<5000?{i:corrida.id,p:corrida.pista,d:corrida.d||undefined}:null,d:Math.round(corrida.prog||0),t:corrida.fim?q(corrida.fim):0}:null};
  tr.envia(d);
 }
 /* ---- corrida combinada ---- */
 function convida(c,o){const i=txt(c.i,24);if(!i||feita.has(i)||corrida)return;let d=null;if(c.p==='ponto'){if(!Array.isArray(c.d)||c.d.length!==4||!c.d.every(v=>typeof v==='number'&&Math.abs(v)<9000))return;d=c.d}else if(!Object.prototype.hasOwnProperty.call(ROUTES,c.p))return;feita.add(i);toast(o.nome+(d?' chamou uma corrida até '+Destino.nome(d[2],d[3])+'!':' chamou uma corrida!'));larga(i,c.p,false,d)}
 function larga(id,pista,minha,d){
  SC.corrida=true;corrida={id,pista,minha,d,t0:Date.now(),prog:0,fim:0,rel:0,cheg:new Set(),velho:new Set([...outros.values()].filter(o=>o.fim).map(o=>o.id))};Mapa.fecha();
  if(d){if(!Destino.monta(d,api.vaga())){fimCorrida();return toast('Não achei caminho para essa corrida.')}G.countdown=5;G.lastBeep=9;G.t=0;camPos=null;return lista()}
  const R=ROUTES[pista],path=G.path=buildPath(R),k=api.vaga(),a=pathAt(path,-Math.floor(k/2)*8);
  place(a.x+a.uz*(k%2?-2.4:2.4),a.z-a.ux*(k%2?-2.4:2.4),a.h);clearFx();G.laps=R.laps;G.total=path.len*R.laps;G.cp=makeCheckpoints(path);G.ci=0;G.lap=0;G.next=gate(0,0,0,0xffc21a,13);moveGate();G.countdown=5;G.lastBeep=9;G.t=0;camPos=null;lista();
 }
 // quem já chegou fica anotado: a corrida dele termina 6 s depois e ele some da conta
 const lugar=c=>1+c.cheg.size+[...outros.values()].filter(o=>!c.cheg.has(o.id)&&o.prog>c.prog).length;
 function chega(c,pr){c.fim=G.t;c.prog=G.total;earn(pr);sfx.coin();$('big').textContent=c.pos+'º lugar!';setTimeout(()=>{$('big').textContent='';if(corrida===c)fimCorrida()},6000)}
 function fimCorrida(){corrida=null;SC.corrida=false;if(G.path){G.extra.forEach(o=>{world.remove(o);disposeTree(o)});G.extra=[];G.path=null}lista()}
 /* ---- textos ---- */
 function diz(n,t){const e=document.createElement('div'),b=document.createElement('b');b.textContent=n?n+': ':'';e.append(b,t);$('falas').append(e);while($('falas').children.length>5)$('falas').firstChild.remove();setTimeout(()=>e.remove(),9000)}
 function lista(){const l=$('lista');l.style.display=on?'block':'none';$('bHorn').style.display=on&&useTouch()?'block':'none';if(!on)return;l.innerHTML='';l.append(el('b','',''));l.firstChild.textContent='Sala '+slug(S.set.sala)+' · '+(outros.size+1);
  for(const n of[S.set.nome+' (você)',...[...outros.values()].map(o=>o.nome)]){const d=document.createElement('div');d.textContent=n;l.append(d)}
  if(corrida)l.append(el('button','','Sair da corrida',e=>{fimCorrida();e.target.blur&&e.target.blur()}));
  else l.append(el('button','','🏁 Corrida até um ponto',()=>Mapa.abre(true)));
  if(!corrida)for(const [p,n] of[['race1','🏁 Corrida no Centro'],['race2','🏁 Anel Viário']])l.append(el('button','',n,()=>{const i=meuId.slice(0,8)+Date.now().toString(36);feita.add(i);larga(i,p,true)}));
  l.append(el('button','','💬 Conversar',()=>abreChat()))}
 const api={
  get on(){return on},mqttLib,carros:()=>on?[...outros.values()].filter(o=>o.m):[],
  vaga(){return[meuId,...outros.keys()].sort().indexOf(meuId)},
  tela(){const b=$('onBody');b.innerHTML='';const campo=(n,k,max)=>{b.append(el('div','lbl',n));const i=el('input');i.type='text';i.id='on_'+k;i.maxLength=max;i.value=S.set[k];i.setAttribute('aria-label',n);i.oninput=()=>{S.set[k]=i.value;save()};b.append(i)};
   campo('Seu apelido','nome',18);campo('Nome da sala (quem usar o mesmo nome cai junto)','sala',24);
   const a=el('button','pri','Entrar na sala',async()=>{a.disabled=true;a.textContent='Conectando...';const ok=await api.entra();a.disabled=false;a.textContent='Entrar na sala';if(!ok)av.textContent=window.claude?'Não consegui conectar a sala. Aqui no Claude é preciso estar logado e ter sido convidado para esta página.':location.protocol==='file:'?'Sem conexão com o servidor de mensagens. Confira a internet.':'Não consegui conectar. Tente de novo em instantes.'});a.style.cssText='width:100%;margin-top:14px;font-size:18px';b.append(a);
   const av=el('div','lbl','Os outros veem seu apelido, seu carro e sua posição na cidade. Lá dentro, na lista da sala, qualquer um pode conversar (T) e chamar corrida. Buzina: H ou 📯.');b.append(av)},
  corre(d){if(!on||corrida)return;const i=meuId.slice(0,8)+Date.now().toString(36);feita.add(i);larga(i,'ponto',true,d)},
  async entra(){const sala=slug(S.set.sala);on=true;entrada=Date.now();msg=null;corrida=null;seq=0;
   try{tr=await tClaude(sala)||(window.claude&&claude.use?null:await tWs(sala)||await tMqtt(sala))}catch(e){tr=null}
   if(!tr){on=false;limpa();return false}
   await new Promise(r=>setTimeout(r,700));if(UI!=='online'||G.state!=='menu'){api.sai();return true}start('online');manda();lista();return true},
  sai(){if(!on)return;on=false;try{tr&&tr.fecha()}catch(e){}tr=null;corrida=null;limpa();$('lista').style.display='none';$('falas').innerHTML=''},
  fala(t){t=txt(t,80);if(!t||!on)return;msg=[(msg?msg[0]:0)+1,t,Date.now()];diz(S.set.nome,t)},
  jogo(dt,info){
   if(!corrida){info.innerHTML='';G.pend+=Math.abs(P.vf)*dt*.35;if(G.pend>=250){earn(Math.round(G.pend));G.pend=0}return}
   const c=corrida;for(const o of outros.values())if(o.fim){if(!c.velho.has(o.id))c.cheg.add(o.id)}else c.velho.delete(o.id);
   if(G.countdown>0){if(c.d)Destino.passo(0);return}if(!c.fim)G.t+=dt;
   if(!c.fim&&c.d){const ch=Destino.passo(dt);c.prog=Destino.prog();c.pos=lugar(c);if(ch)chega(c,Destino.premio(G.rota.len,c.pos=1+c.cheg.size))}
   else if(!c.fim){const a=pathAt(G.path,G.cp[G.ci]);if(Math.hypot(P.x-a.x,P.z-a.z)<18){G.ci++;sfx.beep(true);if(G.ci>=G.cp.length){G.ci=0;G.lap++}if(G.lap<G.laps)moveGate()}
    const cur=pathAt(G.path,G.cp[G.ci]),seg=G.cp[G.ci]-(G.ci?G.cp[G.ci-1]:0);c.prog=Math.max(0,G.lap*G.path.len+G.cp[G.ci]-Math.min(seg,Math.hypot(P.x-cur.x,P.z-cur.z)));
    c.pos=lugar(c);
    if(G.lap>=G.laps)chega(c,[6000,3500,2000][(c.pos=1+c.cheg.size)-1]||1000)}
   info.innerHTML=c.d?`<b>${c.pos||1}º</b> de ${outros.size+1} · ${fmt(G.t)}<br>${c.fim?'Chegou!':'Faltam '+Destino.dist(Destino.falta)+' · '+Destino.seta()}`:`<b>${c.pos||1}º</b> · Volta ${Math.min(G.lap+1,G.laps)}/${G.laps}<br>${fmt(G.t)}`},
  desenha(dt){
   if(!on)return;const t=performance.now(),atraso=tr?1500/tr.hz+40:150;acc+=dt;if(tr&&acc>=1/tr.hz){acc=0;manda()}
   for(const o of outros.values()){if(!o.m||!o.buf.length)continue;if(t-o.visto>12000){perde(o.id);continue}
    const T=t-atraso,b=o.buf;let i=b.length-1;while(i>0&&b[i].t>T)i--;const a=b[i],n=b[i+1];let x,z,h;
    if(n&&T>=a.t){const k=(T-a.t)/Math.max(1,n.t-a.t),d=(n.t-a.t)/1000,k2=k*k,k3=k2*k,H=(p,v,q,w)=>p*(2*k3-3*k2+1)+v*d*(k3-2*k2+k)+q*(3*k2-2*k3)+w*d*(k3-k2);
     const salto=Math.hypot(n.x-a.x,n.z-a.z)>25;x=salto?n.x:H(a.x,a.vx,n.x,n.vx);z=salto?n.z:H(a.z,a.vz,n.z,n.vz);h=a.h+(n.h-a.h)*k}
    else{const e=Math.max(0,Math.min(.35,(T-a.t)/1000));x=a.x+a.vx*e;z=a.z+a.vz*e;h=a.h+a.r*e}
    const s=n||a,v=s.vx*Math.sin(h)+s.vz*Math.cos(h),U=o.m.userData;o.x=x;o.z=z;o.h=h;o.v=v;inclina(o.m,x,z,h);
    U.wheels.forEach(w=>{w.spin.rotation.x+=w.sg*Math.max(-34,Math.min(34,v/U.R))*dt;if(w.front)w.g.rotation.y=s.st});luzesCarro(o.m,s.f&4,s.f&1);if(U.flame)U.flame.visible=!!(s.f&8);
    if(s.sk>.3&&Math.random()<dt*22){const u=smoke[smokeI++%smoke.length];u.position.set(x-Math.sin(h)*1.3+R2(-.6,.6),.25,z-Math.cos(h)*1.3+R2(-.6,.6));u.userData.life=.8;u.userData.v=[0,0];u.visible=true}}},
  nomes(){const w=$('nomes');if(!on){if(w.firstChild)w.innerHTML='';return}const t=performance.now(),v=new THREE.Vector3();
   for(const o of outros.values()){if(!o.m)continue;let e=o.et;if(!e||!e.parentNode){e=o.et=document.createElement('div');w.append(e)}v.set(o.x,o.m.position.y+1.95,o.z).project(camera);const d=Math.hypot(o.x-P.x,o.z-P.z);
    if(v.z>1||d>220){e.style.display='none';continue}e.style.display='';e.style.left=(v.x*.5+.5)*innerWidth+'px';e.style.top=(-v.y*.5+.5)*innerHeight+'px';const f=o.fala&&o.fala[1]>t?o.fala[0]:'',k=o.nome+f;if(e.dataset.k!==k){e.dataset.k=k;e.textContent='';if(f){const b=document.createElement('b');b.textContent=f;e.append(b)}e.append(o.nome)}}
   for(const e of[...w.children])if(![...outros.values()].some(o=>o.et===e))e.remove()},
  mapa(c,X,Z){if(!on)return;c.fillStyle='#4fb3ff';for(const o of outros.values()){c.beginPath();c.arc(X(o.x),Z(o.z),8,0,7);c.fill()}}
 };
 return api;
})();
function abreChat(){const c=$('chat'),i=$('chatTxt');c.style.display='block';i.value='';i.focus();for(const k in K)K[k]=false}
$('chatTxt').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape'){if(e.key==='Enter')Rede.fala(e.target.value);$('chat').style.display='none';e.target.blur()}});
$('chatTxt').addEventListener('blur',()=>$('chat').style.display='none');
addEventListener('pagehide',()=>Rede.sai());

/* contagem de jogadores com o jogo aberto: cada aba manda um sinal anônimo (número aleatório) a cada 15 s */
(()=>{
 if(window.claude&&claude.use)return; // no claude.ai o servidor externo é bloqueado
 const vistos=new Map(),id=Math.random().toString(36).slice(2,12),base='anticacogarage/v1/_online/';let c=null,resp=0;
 const estou=()=>c&&c.connected&&c.publish(base+id,Rede.on?'2':'1');
 const mostra=()=>{const t=Date.now();for(const [k,v] of vistos)if(t-v.t>40000)vistos.delete(k);const n=vistos.size+1,j=[...vistos.values()].filter(v=>v.m).length+(Rede.on?1:0);
  $('online_n').textContent=c&&c.connected?'🟢 '+n+(n===1?' jogador online':' jogadores online')+(j?' · '+j+' no multiplayer':''):''};
 const liga=()=>{c=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{clientId:'acgn-'+id,connectTimeout:8000,reconnectPeriod:15000,will:{topic:base+id,payload:'0',qos:0}});
  c.on('connect',()=>{c.subscribe(base+'+');estou();setTimeout(mostra,1500)});c.on('close',mostra);
  c.on('message',(t,m)=>{const de=t.slice(base.length,base.length+12),v=m.toString().slice(0,1);if(de===id)return;if(v==='0')vistos.delete(de);else{const novo=!vistos.has(de);if(novo&&vistos.size>=500)return;vistos.set(de,{t:Date.now(),m:v==='2'});if(novo&&Date.now()-resp>3000){resp=Date.now();setTimeout(estou,Math.random()*800)}}mostra()});
  setInterval(()=>{estou();mostra()},15000);addEventListener('pagehide',()=>{if(c.connected)c.publish(base+id,'0')})};
 setTimeout(()=>Rede.mqttLib().then(ok=>ok&&liga()),1500);
})();

$('lista').addEventListener('click',()=>$('lista').classList.toggle('aberta')); // no celular abre e fecha os botões da sala
