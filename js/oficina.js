'use strict';
/* ========== OFICINA: abas "Peças" e "Acerto" da garagem (as contas estão em motor.js) ========== */
const Oficina={ant:null,
 num:(v,c=0)=>v.toFixed(c).replace('.',','),
 muda(cur){save();wallet();draft=JSON.parse(JSON.stringify(cur))},
 // resumo e retífica, no topo das duas abas
 topo(b,id,cur){const p=picos(dino(id,cur)),o=CAR[id];b.append(el('h3','',`${this.num(p.cv.cv)} cv a ${p.cv.rpm} rpm · ${this.num(p.t.t,1)} kgfm a ${p.t.rpm} rpm`));
  b.append(el('div','lbl',`Original: ${o.hp} cv · ${this.num(o.tq,1)} kgfm · peso ${pesoCom(id,cur)} kg`));
  const d=cur.dano||0;if(d>.02){const pr=precoRetifica(id,cur),x=el('button','pri',d>=1?`Motor quebrado! Retificar · ${brl(pr)}`:`Desgaste do motor ${Math.round(d*100)}% · retificar por ${brl(pr)}`,()=>{if(S.money<pr&&d<1){toast('Faltam '+brl(pr-S.money));return}S.money=Math.max(0,S.money-pr);cur.dano=0;sfx.coin();this.muda(cur);renderGarage()});x.style.width='100%';b.append(x)}},
 avisos(b,id,cur){for(const [t,m] of avisosMotor(id,cur,dino(id,cur)))b.append(el('div','avm '+t,(t==='bom'?'✓ ':t==='ruim'?'⚠ ':'• ')+m))},
 pecas(b,id,cur){
  this.topo(b,id,cur);const av=el('div');this.avisos(av,id,cur);b.append(av);
  const ir=el('button','','🔧 Ir para o acerto',()=>{garTab='acerto';renderGarage()});ir.style.cssText='width:100%;margin-top:8px';b.append(ir);
  const fab=TURBO_FABRICA.includes(id);let gr='';
  for(const k in PECAS){const [nome,grupo]=PECAS[k],nv=niveis(k,id);if(grupo!==gr){gr=grupo;b.append(el('h3','gru',grupo))}
   const at=cur[k]||0,falta=k==='bicos'&&GICLE[id]&&!cur.ft?'Só com injeção (FuelTech).':k==='inter'&&!cur.turbo&&!fab?'Precisa de turbina.':k==='alim'&&cur.ft?'Sem efeito enquanto a FuelTech comandar o motor.':'';
   b.append(el('div','lbl',`<b>${nome}</b> — ${nv[at][2]||'original de fábrica.'}${falta?' '+falta:''}`));const g=el('div','grid');b.append(g);
   nv.forEach(([n,p,d],i)=>{const de=(CAR[id].fabrica||{})[k]===i,tem=!p||de||cur.own['p:'+k+':'+i],x=el('button',at===i?'on':'',`${n}<small>${at===i?'instalado':tem?'disponível':brl(p)}</small>`,()=>{
     if(at===i)return;if(!tem){if(S.money<p){toast('Faltam '+brl(p-S.money));return}S.money-=p;sfx.coin();cur.own['p:'+k+':'+i]=1}
     if(i)cur[k]=i;else delete cur[k];if(k==='turbo'&&cur.ac)delete cur.ac.bar;this.muda(cur);renderGarage();if(d)toast(n+': '+d)});
    x.title=d;if(falta&&i&&k!=='alim')x.disabled=true;g.append(x)})}
  const m=prep(id,cur);b.append(el('h3','gru','Som do espirro'));if(!m.som)b.append(el('div','lbl','Instale uma turbina para usar. Toque para ouvir.'));const g=el('div','grid');b.append(g);
  BOVS.forEach(([k,n,p])=>{const tem=!p||cur.own['bov:'+k],on=m.bov===k&&m.som;g.append(el('button',on?'on':'',`${n}<small>${on?'instalado':tem?'disponível':brl(p)}</small>`,()=>{sfx.init();sfx.bov(k,m.som||1);if(!m.som||on)return;if(!tem){if(S.money<p){toast('Faltam '+brl(p-S.money));return}S.money-=p;cur.own['bov:'+k]=1}cur.bov=k;this.muda(cur);renderGarage()}))});
 },
 acerto(b,id,cur){
  this.topo(b,id,cur);const N=this.num,c=CAR[id],ft=!!cur.ft,carb=!!GICLE[id]&&!ft,h=b.querySelector('h3');
  const cv=el('canvas','dino');cv.width=720;cv.height=600;b.append(cv);const av=el('div');b.append(av);
  const orig=dino(id,defCfg(id));let atual=null;
  const roda=()=>{const d=dino(id,cur),p=picos(d);if(atual)this.ant=atual;atual=d;h.textContent=`${N(p.cv.cv)} cv a ${p.cv.rpm} rpm · ${N(p.t.t,1)} kgfm a ${p.t.rpm} rpm`;this.grafico(cv,d,this.ant,orig,c.red);av.innerHTML='';this.avisos(av,id,cur)};
  const poe=(k,v)=>{cur.ac=acDe(id,cur);cur.ac[k]=v;this.muda(cur);roda()};
  const A=()=>acDe(id,cur);
  // − valor + ; segurar repete
  const passo=(ler,mexe,fmt)=>{const w=el('span','passo'),t=el('b','',fmt(ler()));const bt=(s,q)=>{const x=el('button','',s);let r=0;const f=()=>{mexe(q);t.textContent=fmt(ler())},fim=()=>{clearTimeout(r);clearInterval(r);r=0};x.onpointerdown=e=>{e.preventDefault();f();r=setTimeout(()=>{r=setInterval(f,90)},380)};x.onpointerup=x.onpointerleave=x.onpointercancel=fim;x.onclick=e=>{if(!e.detail)f()};x.setAttribute('aria-label',q>0?'Aumentar':'Diminuir');return x};w.append(bt('−',-1),t,bt('+',1));return w};
  const linha=(n,k,st,mn,mx,fmt)=>{const r=el('div','row',`<span>${n}</span>`);r.append(passo(()=>A()[k],q=>poe(k,limM(+(A()[k]+q*st).toFixed(2),mn,mx)),fmt));b.append(r)};
  const mapa=(tit,k,st,mn,mx,cd,cab)=>{b.append(el('div','lbl',tit));const g=el('div','mapa');cab.forEach((r,i)=>{const cel=el('div','',`<small>${r}</small>`);cel.append(passo(()=>A()[k][i],q=>{const l=[...A()[k]];l[i]=limM(+(l[i]+q*st).toFixed(2),mn,mx);poe(k,l)},v=>N(v,cd)));g.append(cel)});b.append(g)};
  b.append(el('h3','gru','Combustível'));{const g=el('div','grid');for(const k in COMB){const on=(cur.comb||'gas')===k;g.append(el('button',on?'on':'',COMB[k][0],()=>{if(on)return;cur.comb=k;this.muda(cur);renderGarage();toast(COMB[k][0]+': '+COMB[k][1])}))}b.append(g,el('div','lbl',COMB[cur.comb||'gas'][1]))}
  if(ft||carb){const g=el('div','grid');g.style.marginTop='8px';g.append(el('button','pri','Acerto do mecânico<small>seguro, dá para melhorar</small>',()=>{cur.ac=mapaBase(id,cur);this.muda(cur);renderGarage();toast('Acerto seguro aplicado')}),el('button','','Voltar ao de fábrica',()=>{delete cur.ac;this.muda(cur);renderGarage()}));b.append(g)}
  if(ft){const cab=PTS.map(p=>Math.round(p*c.red/100)*100);
   b.append(el('h3','gru','Mapas da FuelTech'));
   mapa('Mistura (λ) por rotação. Menor = mais combustível. Potência máxima perto de 0,87; com turbo, 0,80 a 0,84 protege o motor.','lam',.01,.6,1.3,2,cab);
   mapa('Ponto de ignição (graus) por rotação. Mais ponto dá força até começar a bater pino.','pon',1,-5,50,0,cab);
   const bm=barMax(id,cur);if(bm)mapa(`Pressão do turbo (bar) por marcha. Limite desta turbina: ${N(bm,1)} bar.`,'bar',.1,0,bm,1,['1ª','2ª','3ª em diante']);
   const [mn,mx]=limites(id,cur);linha('Corte de giro','corte',100,mn,mx,v=>v+' rpm');linha('Giro do 2-step','two',100,2000,c.red,v=>v+' rpm');
   b.append(el('div','lbl','2-step: parado, segure o freio de mão e o acelerador, depois solte o freio de mão. Nas largadas, basta acelerar na contagem.'));
  }else if(carb){
   b.append(el('h3','gru','Carburador e distribuidor'));
   linha('Giclê principal','gicle',2.5,90,280,v=>N(v,1));linha('Giclê de ar (corrige a alta)','giar',10,100,300,v=>v);linha('Giclê de lenta','gilen',2.5,30,90,v=>N(v,1));
   linha('Ponto inicial','ini',1,0,20,v=>v+'°');linha('Avanço do distribuidor','cent',1,6,36,v=>v+'°');
   b.append(el('div','lbl',`Giclê principal maior enriquece tudo (original ${N(GICLE[id],1)}). Giclê de ar maior empobrece só em alta. Lenta atua até uns 2.000 rpm. Ponto inicial + avanço = ponto total em alta. Etanol pede giclê uns 28% maior.`));
  }else b.append(el('div','lbl','A injeção original não deixa mexer em mistura e ponto. Instale a FuelTech na aba Peças para acertar tudo; o chip melhora um pouco sem ajuste.'));
  roda();
 },
 // três gráficos com o mesmo eixo de rotação: potência, torque, e λ com a faixa de detonação
 grafico(cv,d,ant,orig,red){const c=cv.getContext('2d'),W=720,X0=70,X1=706,N=this.num,max=Math.ceil(Math.max(d[d.length-1].rpm,red)/1000)*1000,X=r=>X0+(r-1000)/(max-1000)*(X1-X0);
  c.clearRect(0,0,W,600);c.font='600 23px Barlow,sans-serif';c.textBaseline='middle';
  const quadro=(y0,y1,tit,k,cor,mn,mx,cd,ticks)=>{const Y=v=>y1-(limM(v,mn,mx)-mn)/(mx-mn)*(y1-y0);
   c.strokeStyle='#2a3242';c.lineWidth=1;c.fillStyle='#9aa5b8';c.textAlign='right';for(let i=0;i<=ticks;i++){const v=mn+(mx-mn)*i/ticks;c.beginPath();c.moveTo(X0,Y(v));c.lineTo(X1,Y(v));c.stroke();c.fillText(N(v,cd),X0-8,Y(v))}
   c.textAlign='left';c.fillStyle='#eef1f6';c.fillText(tit,X0,y0-17);
   const l=(a,s,w,t)=>{if(!a)return;c.strokeStyle=s;c.lineWidth=w;c.setLineDash(t||[]);c.beginPath();a.forEach((p,i)=>i?c.lineTo(X(p.rpm),Y(p[k])):c.moveTo(X(p.rpm),Y(p[k])));c.stroke();c.setLineDash([])};
   l(orig,'#7d8798',2,[7,6]);l(ant,'#566178',2);l(d,cor,3.5);return Y};
  const teto=(k,p)=>Math.ceil(Math.max(...[d,ant||[],orig].flat().map(q=>q[k]))/p)*p;
  // fundo vermelho onde está batendo pino
  c.fillStyle='rgba(255,90,79,.2)';for(const p of d)if(p.bate>.5)c.fillRect(X(p.rpm),40,X(1100)-X(1000)+1,500);
  const pk=picos(d),t1=teto('cv',40),t2=teto('t',4);
  let Y=quadro(40,216,'Potência (cv)','cv','#ffc21a',0,t1,0,4);c.fillStyle='#ffc21a';c.beginPath();c.arc(X(pk.cv.rpm),Y(pk.cv.cv),6,0,7);c.fill();
  Y=quadro(266,404,'Torque (kgfm)','t','#4aa8ff',0,t2,0,4);c.fillStyle='#4aa8ff';c.beginPath();c.arc(X(pk.t.rpm),Y(pk.t.t),6,0,7);c.fill();
  quadro(454,540,'Mistura (λ)','lam','#35d07f',.7,1.3,1,3);
  c.fillStyle='#9aa5b8';c.textAlign='center';for(let r=1000;r<=max;r+=1000)c.fillText(r/1000,X(r),561);
  c.textAlign='right';c.fillText('mil rpm · tracejado: original'+(d.some(p=>p.bate>.5)?' · vermelho: bate pino':''),X1,587)}
};
// desgaste: só acontece com detonação, torque acima do que as peças aguentam ou giro acima do seguro
const Desgaste={t:0,som:0,
 passo(dt,gas){const cfg=phys.cfg;if(!cfg||!phys.motor)return;const m=P.mot=phys.motor(P.rpm,P.boost||0);P.bate=0;
  if(gas>.4&&P.cut<=0){let q=0;if(m.bate>.5){q+=m.bate*m.bate*.00015;P.bate=m.bate}
   if(P.tMotor>phys.tLim)q+=(P.tMotor/phys.tLim-1)*.07+.002;
   if(m.falha>.05&&(this.som-=dt)<=0){this.som=.12+Math.random()*.3;sfx.pop();P.flame=.05}
   if(q)this.soma(cfg,q*dt)}
  if(P.rpm>phys.seguro)this.soma(cfg,.03*dt)},
 soma(cfg,q){const a=cfg.dano||0;if(a>=1)return;cfg.dano=Math.min(1,a+q);this.t+=q;
  if(a<.5&&cfg.dano>=.5)toast('O motor está sofrendo: desgaste em 50%. Alivie ou corrija o acerto.');
  if(cfg.dano>=1){toast('💥 Motor quebrado! Vai na garagem fazer a retífica.');sfx.pop();P.flame=.3;refazFisica()}else if(this.t>.05)refazFisica()},
};
function refazFisica(){Desgaste.t=0;const cfg=phys.cfg;phys=physicsFor(CAR[spec.id],cfg);phys.cfg=cfg;save()}
