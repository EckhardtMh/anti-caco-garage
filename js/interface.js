'use strict';
/* ========== INTERFACE ========== */
function screen(id){
 document.querySelectorAll('.screen').forEach(e=>e.classList.toggle('show',e.id===id));
 $('wallet').style.display=['menu','shop','garage','modes'].includes(id)?'flex':'none';
}
let UI='menu',shopSel=S.sel,shopF='all',garTab='carros',draft=null;
function go(id){
 sfx.stopPreview();UI=id;screen(id);wallet();
 if(id==='menu'||id==='online'||id==='modes'||id==='settings'||id==='help')show(S.sel,S.cars[S.sel]);
 if(id==='shop'){shopSel=S.sel;renderShop()}
 if(id==='garage'){draft=JSON.parse(JSON.stringify(S.cars[S.sel]));garTab='carros';renderGarage()}
 if(id==='modes')renderModes();
 if(id==='settings')renderSettings();
 if(id==='online')Rede.tela();
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
function el(tag,cls,html,fn){const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;if(fn)e.onclick=fn;return e}
function statsHTML(c){
 const r=(n,v,max,txt)=>`<div class="stat"><span>${n}</span><i><b style="width:${Math.min(100,v/max*100)}%"></b></i><span>${txt}</span></div>`;
 return `<h3 style="font-size:22px">${c.b} ${c.m}</h3><div class="lbl" style="margin:0 0 6px">${c.o==='N'?'Nacional':'Importado'} · tração ${TRACAO[c.tr]} · ${c.g} marchas · ficha aproximada${c.nota?'<br>'+c.nota:''}</div>`+
  r('Potência',c.hp,700,c.hp+' cv')+r('Velocidade',c.v,350,c.v+' km/h')+r('Peso',c.kg,1800,c.kg+' kg')+r('cv por tonelada',c.hp/c.kg*1000,450,Math.round(c.hp/c.kg*1000));
}
function renderShop(){
 const tabs=$('shopTabs');tabs.innerHTML='';
 [['all','Todos'],['N','Nacionais'],['I','Importados']].forEach(([k,n])=>tabs.append(el('button',shopF===k?'on':'',n,()=>{shopF=k;renderShop()})));
 const c=CAR[shopSel],own=S.cars[c.id];
 $('shopInfo').innerHTML=statsHTML(c)+'<div class="lbl">Modelos</div>';
 show(c.id,own||defCfg(c.id));
 const list=$('shopList');list.innerHTML='';
 CARS.filter(x=>shopF==='all'||x.o===shopF).forEach(x=>{
  const st=S.cars[x.id]?'✅ Seu':level()<x.lv?'🔒 Nível '+x.lv:brl(x.price);
  list.append(el('button','car'+(x.id===shopSel?' on':''),`<span>${x.m}<small>${x.b}</small></span><em>${st}</em>`,()=>{shopSel=x.id;renderShop();list.parentNode.scrollTop=0}));
 });
 const f=$('shopFoot');f.innerHTML='';
 f.append(el('button','','🔊 Ronco',()=>sfx.preview(carro(c.id,S.cars[c.id]||defCfg(c.id)),prep(c.id,S.cars[c.id]||defCfg(c.id)))));
 if(own){f.append(el('button','pri',S.sel===c.id?'Em uso':'Usar este carro',()=>{S.sel=c.id;save();renderShop()}))}
 else{
  const locked=level()<c.lv,poor=S.money<c.price;
  const b=el('button','pri',locked?'Libera no nível '+c.lv:poor?'Faltam '+brl(c.price-S.money):'Comprar '+brl(c.price),()=>{
   S.money-=c.price;S.cars[c.id]=defCfg(c.id);S.sel=c.id;save();wallet();sfx.coin();toast(c.m+' é seu!');renderShop()});
  b.disabled=locked||poor;f.append(b);
 }
 f.append(el('button','',own?'Testar':'Test drive',()=>{if(own){S.sel=c.id;save();start('free')}else start('free',c.id)}));
}
function cost(){ // itens do rascunho ainda não adquiridos
 const cur=S.cars[S.sel],own=cur.own,items=[];
 const chk=(kind,val,price)=>{if(draft[kind]!==cur[kind]&&!own[kind+':'+val]&&price)items.push([kind+':'+val,price])};
 chk('finish',draft.finish,(FINISH.find(f=>f[0]===draft.finish)||[])[2]);
 chk('rim',draft.rim,RIMS.find(f=>f[0]===draft.rim)[2]);
 chk('size',draft.size,1500);
 chk('stick',draft.stick,STICKERS.find(f=>f[0]===draft.stick)[2]);
 if(draft.color!==cur.color&&draft.color!==CAR[S.sel].color)items.push(['pintura',900]);
 if(draft.susp!==cur.susp)items.push(['regulagem',300]);
 return{items,total:items.reduce((a,b)=>a+b[1],0)};
}
function renderGarage(){
 const tabs=$('garTabs');tabs.innerHTML='';
 [['carros','Carros'],['pintura','Pintura'],['rodas','Rodas'],['susp','Suspensão'],['adesivos','Adesivos'],['prep','Preparação'],['ficha','Ficha']].forEach(([k,n])=>tabs.append(el('button',garTab===k?'on':'',n,()=>{garTab=k;renderGarage()})));
 const b=$('garBody'),cur=S.cars[S.sel];b.innerHTML='';
 const lbl=t=>b.append(el('div','lbl',t));
 const grid=()=>{const g=el('div','grid');b.append(g);return g};
 const item=(g,kind,val,name,price)=>{
  const have=!price||cur[kind]===val||cur.own[kind+':'+val];
  g.append(el('button',draft[kind]===val?'on':'',`${name}<small>${have?(cur[kind]===val?'instalado':'disponível'):brl(price)}</small>`,()=>{draft[kind]=val;renderGarage()}));
 };
 if(garTab==='carros'){
  CARS.filter(x=>S.cars[x.id]).forEach(x=>b.append(el('button','car'+(x.id===S.sel?' on':''),`<span>${x.m}<small>${x.b}</small></span><em>${x.id===S.sel?'Em uso':'Selecionar'}</em>`,()=>{S.sel=x.id;draft=JSON.parse(JSON.stringify(S.cars[x.id]));save();renderGarage()})));
  b.append(el('button','',`Comprar mais carros na concessionária →`,()=>go('shop')));
 }
 if(garTab==='pintura'){
  lbl(`Cor (nova cor: ${brl(900)}; cor de fábrica é grátis)`);const g=grid();g.style.gridTemplateColumns='repeat(6,1fr)';
  [CAR[S.sel].color,...PAINTS.filter(p=>p!==CAR[S.sel].color)].forEach(p=>{const x=el('button','sw'+(draft.color===p?' on':''),'',()=>{draft.color=p;renderGarage()});x.style.background=p;x.setAttribute('aria-label','Cor '+p);g.append(x)});
  lbl('Cor personalizada');const inp=el('input');inp.type='color';inp.value=draft.color;inp.oninput=()=>{draft.color=inp.value;show(S.sel,draft);garFoot()};b.append(inp);
  lbl('Acabamento');const f=grid();FINISH.forEach(([k,n,p])=>item(f,'finish',k,n,p));
 }
 if(garTab==='rodas'){
  lbl('Modelo');const g=grid();RIMS.forEach(([k,n,p])=>item(g,'rim',k,n,p));
  lbl('Tamanho do aro');const s=grid();SIZES.forEach(v=>item(s,'size',v,v+'"',1500));
 }
 if(garTab==='susp'){
  lbl('Altura da suspensão (regulagem: R$ 300)');const out=el('h3','',''),inp=el('input');inp.type='range';inp.min=-9;inp.max=8;inp.step=1;inp.value=draft.susp;
  const txt=()=>out.textContent=draft.susp===0?'Original':(draft.susp>0?'+':'')+draft.susp+' cm';txt();
  inp.oninput=()=>{draft.susp=+inp.value;txt();show(S.sel,draft);garFoot()};b.append(out,inp);
  lbl('Mais baixo: mais aderência nas curvas. Mais alto: visual aventureiro, um pouco menos de aderência.');
 }
 if(garTab==='adesivos'){lbl('Adesivos');const g=grid();STICKERS.forEach(([k,n,p])=>item(g,'stick',k,n,p))}
 if(garTab==='prep'){
  const id=S.sel,m=prep(id,cur),fab=!!motorDe(id,cur).turbo;
  const set=(k,v,price)=>{if(price){S.money-=price;sfx.coin()}cur[k]=draft[k]=v;save();wallet();renderGarage()};
  const buy=(k,name,price,desc)=>{lbl(desc);const x=el('button',cur[k]?'on':'',cur[k]?name+' instalado ✓':S.money<price?name+' · faltam '+brl(price-S.money):'Instalar '+name+' · '+brl(price),()=>{set(k,1,price)});x.disabled=!cur[k]&&S.money<price;if(cur[k])x.onclick=null;x.style.width='100%';b.append(x)};
  b.append(el('h3','',`Potência estimada: ${Math.round(m.cv)} cv · ${pesoCom(id,cur)} kg`));
  lbl('— Trocar o motor (potência sem preparação) —');{const g=grid();g.style.gridTemplateColumns='repeat(auto-fill,minmax(150px,1fr))';
   [['orig',{n:'Original',hp:CAR[id].hp,price:0}],...Object.entries(MOTORES)].forEach(([k,e])=>{const on=(cur.motor||'orig')===k,have=k==='orig'||cur.own['motor:'+k];
    g.append(el('button',on?'on':'',`${e.n}<small>${e.hp} cv · ${on?'instalado':have?'disponível':brl(e.price)}</small>`,()=>{
     if(on)return;if(!have){if(S.money<e.price){toast('Faltam '+brl(e.price-S.money));return}S.money-=e.price;sfx.coin();cur.own['motor:'+k]=draft.own['motor:'+k]=1}
     cur.motor=draft.motor=k==='orig'?null:k;delete cur.corte;delete draft.corte;save();wallet();renderGarage();sfx.preview(carro(id,cur),prep(id,cur))}))})}
  lbl('— Turbo e injeção —');
  buy('turbo','Kit turbo',12000,fab?'Este motor já é turbo de fábrica. O kit aumenta a pressão.':'Adiciona turbina, intercooler e o som de espirro.');
  buy('ft','FuelTech',8000,'Injeção programável: painel digital no lugar dos ponteiros, ajuste de pressão e 2-step com fogo no escape.');
  lbl('— Motor e tração —');
  buy('forj','Motor forjado',18000,'Pistões e bielas reforçados: libera pressão acima de 1,2 bar.');
  buy('comando','Comando bravo',6000,'+8% de potência e marcha lenta embaralhada.');
  buy('escape','Escape dimensionado',4000,'+5% de potência.');
  buy('pneu','Pneus de arrancada',5000,'Seguram melhor o carro: patina bem menos.');
  if(cur.ft&&cur.turbo){lbl('Pressão do turbo (acima de 0,7 bar o carro começa a patinar na saída)');const g=grid();[.5,.8,1.2,1.6,2,2.5].forEach(v=>{const lock=v>1.2&&!cur.forj,x=el('button',m.extra===v?'on':'',v.toFixed(1).replace('.',',')+' bar'+(lock?'<small>🔒 forjado</small>':''),()=>set('boost',v));x.disabled=lock;g.append(x)})}
  lbl('— Corte de giro —');
  if(cur.ft){const [mn,mx]=limites(id,cur),out=el('h3','',''),inp=el('input');inp.type='range';inp.min=mn;inp.max=mx;inp.step=100;inp.value=m.red;inp.id='corte';
   const txt=v=>out.textContent=v+' rpm'+(v===m.motorRed?' (padrão do motor)':'');txt(m.red);
   inp.oninput=()=>txt(+inp.value);inp.onchange=()=>set('corte',+inp.value);b.append(out,inp);
   lbl('Cortar mais alto estica as marchas e dá um pouco mais de potência'+(cur.forj?'.':'; o motor forjado libera até '+(m.motorRed+2000)+' rpm.'))}
  else lbl('Instale a FuelTech para escolher em que rotação o motor corta.');
  lbl(m.som?'Som do espirro (toque para ouvir)':'Som do espirro (instale o turbo para usar)');const g=grid();
  BOVS.forEach(([k,n,p])=>{const have=!p||cur.own['bov:'+k];g.append(el('button',m.bov===k&&m.som?'on':'',`${n}<small>${have?(m.bov===k&&m.som?'instalado':'disponível'):brl(p)}</small>`,()=>{
   sfx.init();sfx.bov(k,m.som||1);if(!m.som)return;
   if(have)set('bov',k);else if(S.money>=p){cur.own['bov:'+k]=draft.own['bov:'+k]=1;set('bov',k,p)}else toast('Faltam '+brl(p-S.money))}))});
  if(cur.ft)lbl('2-step: parado, segure o freio de mão e o acelerador, depois solte o freio de mão. Nas largadas, basta acelerar na contagem.');
 }
 if(garTab==='ficha'){
  b.innerHTML=statsHTML({...carro(S.sel,cur),hp:Math.round(prep(S.sel,cur).cv)});lbl('Seus recordes com este carro');
  [['race1','Corrida Centro','s'],['race2','Anel Viário','s'],['radar','Radar','km/h'],['drag','400 m','s'],['accel','0–100','s'],['brake','Frenagem','m'],['slalom','Slalom','s']].forEach(([k,n,u])=>{const v=S.best[k+':'+S.sel];b.append(el('div','row',`<span>${n}</span><b>${v===undefined?'—':(u==='s'?fmt(v):v+' '+u)}</b>`))});
 }
 show(S.sel,draft);garFoot();
}
function garFoot(){
 const f=$('garFoot'),cur=S.cars[S.sel],{items,total}=cost();f.innerHTML='';
 f.append(el('button','','🔊 Ronco',()=>sfx.preview(carro(S.sel,S.cars[S.sel]),prep(S.sel,S.cars[S.sel]))));
 const changed=['color','finish','rim','size','susp','stick'].some(k=>draft[k]!==cur[k]);
 if(!changed){f.append(el('button','pri','Ir para os modos de jogo',()=>go('modes')));return}
 const u=el('button','','Desfazer',()=>{draft=JSON.parse(JSON.stringify(cur));renderGarage()});
 const b=el('button','pri',total>S.money?'Faltam '+brl(total-S.money):total?'Comprar e aplicar '+brl(total):'Aplicar',()=>{
  S.money-=total;items.forEach(([k])=>{if(k!=='pintura'&&k!=='regulagem')draft.own[k]=1});
  // o que já estava instalado continua seu
  for(const k of['finish','rim','size','stick'])draft.own[k+':'+cur[k]]=1;
  S.cars[S.sel]=JSON.parse(JSON.stringify(draft));save();wallet();sfx.coin();toast('Personalização aplicada');renderGarage()});
 b.disabled=total>S.money;f.append(u,b);
}
function renderModes(){
 $('modeCar').innerHTML=`Carro: <b>${CAR[S.sel].b} ${CAR[S.sel].m}</b> (troque na garagem)`;
 const l=$('modeList');l.innerHTML='';
 MODES.forEach(([k,n,d])=>l.append(el('button','',`<b>${n}</b><small>${d}</small>`,()=>k==='online'?go('online'):start(k))));
 const t=$('timeSel');t.innerHTML='';
 [['dia','☀ Dia'],['tarde','🌇 Entardecer'],['noite','🌙 Noite']].forEach(([k,n])=>t.append(el('button',S.set.time===k?'on':'',n,()=>{S.set.time=k;save();renderModes()})));
}
let setFrom='menu';
function renderSettings(){
 const b=$('setBody');b.innerHTML='';
 const row=(n,ctrl)=>{const r=el('label','row',`<span>${n}</span>`);r.append(ctrl);b.append(r)};
 const range=(n,k)=>{const i=el('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=S.set[k];i.oninput=()=>{S.set[k]=+i.value;sfx.vol();save()};row(n,i)};
 const sel=(n,k,opts,after)=>{const s=el('select');opts.forEach(([v,t])=>{const o=el('option','',t);o.value=v;s.append(o)});s.value=S.set[k];s.onchange=()=>{S.set[k]=s.value;save();after&&after()};row(n,s)};
 range('Música','music');range('Efeitos sonoros','sfx');
 sel('Câmbio','gear',[['auto','Automático'],['manual','Manual']],()=>{if(G.state!=='menu'){$('tU').style.display=$('tD').style.display=S.set.gear==='manual'?'':'none';if(P.gear<1)P.gear=1}});
 sel('Assistências','ass',[[2,'Completas (ABS, tração, estabilidade)'],[1,'ABS e contraesterço'],[0,'Nenhuma (cru)']],()=>{S.set.ass=+S.set.ass;save()});
 sel('Gráficos','q',[['low','Leves'],['med','Médios'],['high','Altos']],()=>{resize();if(G.state!=='menu')setTime(S.set.time)});
 sel('Dificuldade dos rivais','diff',[['facil','Fácil'],['normal','Normal'],['dificil','Difícil']]);
 sel('Botões na tela','touch',[['auto','Automático'],['on','Sempre'],['off','Nunca']],()=>{if(G.state!=='menu')$('touch').style.display=useTouch()?'block':'none'});
 const cx=el('textarea');cx.readOnly=true;cx.rows=9;cx.setAttribute('aria-label','Diagnóstico');cx.style.cssText='display:none;width:100%;margin-top:8px;background:#0d1119;color:inherit;border:1px solid #2a3344;border-radius:8px;padding:8px;font:12px/1.4 monospace;user-select:text';
 const bd=el('button','','📋 Copiar diagnóstico',()=>Diag.copia(cx));bd.id='bDiag';bd.style.marginTop='14px';b.append(bd,cx,el('div','lbl','Mostra desempenho, placa de vídeo, navegador e erros. Só sai daqui se você colar em algum lugar.'));
 if(G.state==='menu'){
  let armed=false;const del=el('button','','Apagar progresso',()=>{if(!armed){armed=true;del.textContent='Confirmar: apagar tudo?';return}const set=S.set;S=fresh();S.set=set;save();showKey='';go('menu');toast('Progresso apagado')});
  del.style.marginTop='14px';b.append(del);
  b.append(el('div','lbl',canSave?'O progresso é salvo automaticamente neste navegador.':'Este navegador bloqueou o salvamento.'));
 }
}
$('setBack').onclick=()=>{if(G.state==='pause')screen('pause');else go('menu')};
$('pResume').onclick=resume;
$('pRestart').onclick=()=>start(G.mode,G.testId);
$('pSet').onclick=()=>{screen('settings');renderSettings()};
$('pQuit').onclick=quit;$('rQuit').onclick=quit;
$('rAgain').onclick=()=>start(G.mode,G.testId);
