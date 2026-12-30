'use strict';
/* ========== SALVAMENTO ========== */
const KEY='asfalto-br-save-v1';
const fresh=()=>({money:20000,xp:0,sel:'santana',cars:{santana:defCfg('santana'),fusca:defCfg('fusca')},best:{},set:{music:.4,sfx:.8,gear:'auto',q:'med',cam:0,time:'dia',diff:'normal',touch:'auto',ass:1,nome:'',sala:'garage'}});
let S=fresh(),canSave=true;
try{const r=JSON.parse(localStorage.getItem(KEY));if(r&&r.cars){S=Object.assign(S,r);S.set=Object.assign(fresh().set,r.set)}}catch(e){canSave=false}
if(!S.cars.santana){S.cars.santana=defCfg('santana');S.sel='santana'}
for(const k in S.cars)if(CAR[k])S.money+=converteCfg(S.cars[k],k);
for(const k in S.cars)if(!CAR[k]){S.money+=({maverick:68000,m3:170000,f40:650000,aventador:850000})[k]||0;delete S.cars[k]} // carro que saiu do jogo: devolve o valor
if(S.cars.royale&&S.cars.royale.color==='#2c3f35')S.cars.royale.color='#25292e'; // cor de fábrica antiga (verde) vira chumbo
if(!S.cars[S.sel])S.sel='fusca';
if(!S.set.nome)S.set.nome='Piloto '+(100+Math.floor(Math.random()*900));
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(canSave){canSave=false;toast('Este navegador bloqueou o salvamento do progresso.')}}}
const level=()=>1+Math.floor(Math.sqrt(S.xp/4000));
const brl=n=>'R$ '+Math.round(n).toLocaleString('pt-BR');
function earn(n){const l=level();S.money+=n;S.xp+=n;save();wallet();if(level()>l){toast('Nível '+level()+'! Novos carros podem ter sido liberados.');sfx.coin()}}
function wallet(){$('money').textContent=brl(S.money);const l=level();$('level').textContent=l;const a=4000*(l-1)**2,b=4000*l*l;document.querySelector('#xpbar i').style.width=((S.xp-a)/(b-a)*100)+'%'}
let toastT;function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>e.style.display='none',2600)}