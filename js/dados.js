'use strict';
/* ========== DADOS DOS CARROS, RODAS E ADESIVOS ==========
 Para incluir um carro novo: 1) uma linha aqui em CARS; 2) um desenho com o mesmo id em carros3d.js (FORMAS).
 hp cv · tq kgfm · rp/rt rotação da potência/torque máximos · gb relações das marchas · fd diferencial
 v km/h · kg · tr tração (fwd, rwd, awd) · ee entre-eixos · R raio do pneu · wd fração do peso na frente · cg altura do centro de massa
 mu aderência do pneu · lsd bloqueio do diferencial (0 aberto) · cl força para baixo · aero ½ρCdA e lim limitador eletrônico de fábrica (sai com a FuelTech). Valores aproximados. */
const CARS=[
 {id:'fusca',tr:'rwd',b:'Volkswagen',m:'Fusca 1600',o:'N',hp:65,tq:12,rp:4600,rt:3000,v:140,kg:800,price:0,lv:1,color:'#2f7fd1',cyl:4,red:5200,gb:[3.8,2.06,1.32,.89],fd:4.12,ee:2.4,R:.315,wd:.41,cg:.52,mu:.84,lsd:0},
 {id:'chevette',tr:'rwd',b:'Chevrolet',m:'Chevette 1.6/S',o:'N',hp:81,tq:12.8,rp:5200,rt:3200,v:155,kg:900,price:14000,lv:1,color:'#d9c38c',cyl:4,red:6000,gb:[3.75,2.16,1.38,1,.84],fd:4.1,ee:2.395,R:.285,wd:.54,cg:.5,mu:.87,lsd:0},
 {id:'santana',tr:'fwd',b:'Volkswagen',m:'Santana 2.0 Mi (1997)',o:'N',hp:130,tq:18.9,rp:5400,rt:3200,v:194,kg:1160,price:0,lv:1,color:'#f1f2ef',cyl:4,red:6300,gb:[3.45,1.94,1.29,.97,.8],fd:4.11,ee:2.55,R:.298,wd:.6,cg:.52,mu:.93,lsd:0,
  nota:'AP 2000 Mi com FuelTech: 130 cv (original: 114 cv)',fabrica:{ft:1,rim:'orig',size:14}},
 {id:'uno',tr:'fwd',b:'Fiat',m:'Uno Turbo',o:'N',hp:118,tq:17.5,rp:5750,rt:3500,v:195,kg:975,price:32000,lv:2,color:'#d8302f',cyl:4,red:6500,gb:[3.91,2.27,1.44,1.03,.87],fd:3.56,ee:2.36,R:.28,wd:.63,cg:.5,mu:.93,lsd:0},
 {id:'gol',tr:'fwd',b:'Volkswagen',m:'Gol GTI',o:'N',hp:120,tq:18.3,rp:5600,rt:3200,v:185,kg:995,price:36000,lv:2,color:'#23476e',cyl:4,red:6200,gb:[3.45,1.94,1.29,.97,.8],fd:4.11,ee:2.36,R:.288,wd:.61,cg:.5,mu:.94,lsd:0},
 {id:'saveiro',tr:'fwd',b:'Volkswagen',m:'Saveiro 1.8 (quadrada)',o:'N',hp:99,tq:15.2,rp:5600,rt:3200,v:165,kg:940,price:22000,lv:1,color:'#c9ccd0',cyl:4,red:6200,gb:[3.45,1.94,1.29,.97,.8],fd:4.11,ee:2.67,R:0.29,wd:0.6,cg:.5,mu:.94,lsd:0},
 {id:'kadett',tr:'fwd',b:'Chevrolet',m:'Kadett GSi 2.0',o:'N',hp:121,tq:17.6,rp:5600,rt:3200,v:190,kg:1060,price:34000,lv:2,color:'#f1f1ee',cyl:4,red:6200,gb:[3.45,1.94,1.29,.97,.8],fd:4.11,ee:2.52,R:0.29,wd:.61,cg:.5,mu:.94,lsd:0},
 {id:'a3',tr:'fwd',b:'Audi',m:'A3 1.8 Turbo (8L)',o:'N',hp:180,tq:24,rp:5500,rt:2200,v:225,kg:1250,price:62000,lv:3,color:'#8d1016',cyl:4,red:6500,gb:[3.45,1.94,1.29,.97,.8],fd:3.9,ee:2.55,R:0.31,wd:.61,cg:.5,mu:0.97,lsd:0},
 {id:'royale',tr:'fwd',b:'Ford',m:'Royale Ghia 2.0 carburada',o:'N',hp:108,tq:17.2,rp:5400,rt:3400,v:175,kg:1200,price:26000,lv:1,color:'#25292e',cyl:4,red:6300,gb:[3.45,1.94,1.29,.97,.8],fd:4.11,ee:2.55,R:.298,wd:.6,cg:.52,mu:.93,lsd:0},
 {id:'opala',tr:'rwd',b:'Chevrolet',m:'Opala SS 4.1',o:'N',hp:171,tq:32.5,rp:4600,rt:2600,v:190,kg:1200,price:52000,lv:3,color:'#e3a21a',cyl:6,red:5200,gb:[3.07,2.02,1.39,1],fd:3.08,ee:2.67,R:.32,wd:.56,cg:.52,mu:.88,lsd:.25},
 {id:'maverick',tr:'rwd',b:'Ford',m:'Maverick GT V8',o:'N',hp:197,tq:39.5,rp:4600,rt:2400,v:195,kg:1400,price:68000,lv:3,color:'#1f6b45',cyl:8,red:5500,gb:[2.78,1.93,1.36,1],fd:3.07,ee:2.62,R:.32,wd:.57,cg:.53,mu:.88,lsd:.25},
 {id:'civic',tr:'fwd',b:'Honda',m:'Civic Si (2007)',o:'N',hp:192,tq:19.2,rp:7800,rt:6100,v:215,kg:1320,price:85000,lv:4,color:'#b8bec6',cyl:4,red:8000,gb:[3.27,2.13,1.52,1.15,.92,.74],fd:4.76,ee:2.7,R:.316,wd:.61,cg:.5,mu:1,lsd:.45},
 {id:'e30',aero:.36,tr:'rwd',b:'BMW',m:'M3 (E30)',o:'I',hp:200,tq:24.5,rp:6750,rt:4750,v:235,kg:1200,price:120000,lv:4,color:'#b3161c',cyl:4,red:7250,gb:[3.72,2.4,1.77,1.26,1],fd:3.25,ee:2.57,R:.312,wd:.52,cg:.48,mu:1,lsd:.4},
 {id:'m3',aero:0.41,lim:250,tr:'rwd',b:'BMW',m:'M3 (E46)',o:'I',hp:343,tq:37.2,rp:7900,rt:4900,v:250,kg:1570,price:170000,lv:5,color:'#3457a6',cyl:6,red:8000,gb:[4.23,2.53,1.67,1.23,1,.83],fd:3.62,ee:2.73,R:.325,wd:.5,cg:.48,mu:1.05,lsd:.5},
 {id:'supra',aero:0.39,lim:250,tr:'rwd',b:'Toyota',m:'Supra Turbo (A80)',o:'I',hp:330,tq:44,rp:5600,rt:4000,v:250,kg:1570,price:185000,lv:5,color:'#e86a17',cyl:6,red:7000,gb:[3.83,2.36,1.69,1.31,1,.79],fd:3.27,ee:2.55,R:.325,wd:.53,cg:.47,mu:1.04,lsd:.5},
 {id:'skyline',aero:0.43,lim:250,tr:'awd',b:'Nissan',m:'Skyline GT-R (R34)',o:'I',hp:280,tq:40,rp:6800,rt:4400,v:250,kg:1560,price:200000,lv:5,color:'#2d55c4',cyl:6,red:8000,gb:[3.83,2.36,1.69,1.31,1,.79],fd:3.55,ee:2.665,R:.33,wd:.55,cg:.48,mu:1.05,lsd:.6},
 {id:'mustang',aero:0.45,lim:250,tr:'rwd',b:'Ford',m:'Mustang GT 5.0',o:'I',hp:466,tq:56.7,rp:7000,rt:4600,v:250,kg:1750,price:240000,lv:6,color:'#a81d22',cyl:8,red:7400,gb:[3.66,2.43,1.69,1.32,1,.65],fd:3.55,ee:2.72,R:.345,wd:.54,cg:.5,mu:1.06,lsd:.5},
 {id:'911',tr:'rwd',b:'Porsche',m:'911 Carrera S',o:'I',hp:450,tq:54,rp:6500,rt:2500,v:308,kg:1515,price:390000,lv:7,color:'#e7e9ec',cyl:6,red:7500,gb:[4.89,3.17,2.15,1.56,1.18,.94,.76,.61],fd:3.39,ee:2.45,R:.345,wd:.385,cg:.45,mu:1.16,lsd:.6,cl:.25},
 {id:'f40',tr:'rwd',b:'Ferrari',m:'F40',o:'I',hp:478,tq:58.8,rp:7000,rt:4000,v:324,kg:1250,price:650000,lv:8,color:'#d0121b',cyl:8,red:7700,gb:[2.77,1.72,1.23,.96,.77],fd:2.73,ee:2.45,R:.33,wd:.42,cg:.42,mu:1.1,lsd:.6,cl:.7},
 {id:'aventador',tr:'awd',b:'Lamborghini',m:'Aventador',o:'I',hp:700,tq:70.4,rp:8250,rt:5500,v:350,kg:1575,price:850000,lv:9,color:'#f2c500',cyl:12,red:8500,gb:[3.91,2.44,1.81,1.46,1.19,.97,.84],fd:3.54,ee:2.7,R:.345,wd:.43,cg:.42,mu:1.17,lsd:.6,cl:.6}
];
CARS.forEach(c=>{c.g=c.gb.length;c.fwd=c.tr==='fwd';c.rwd=c.tr==='rwd'});
// fora do jogo por enquanto (pedido do usuário); as formas continuam no código
for(const id of['maverick','m3','f40','aventador']){const i=CARS.findIndex(c=>c.id===id);if(i>=0)CARS.splice(i,1)}
const CAR=Object.fromEntries(CARS.map(c=>[c.id,c]));
const TRACAO={fwd:'dianteira',rwd:'traseira',awd:'integral'};
const PAINTS=['#d8302f','#e86a17','#f2c500','#2f9e55','#16b8b0','#2f7fd1','#23306e','#7b3fb8','#e0518f','#f4f5f7','#9aa1ab','#141518'];
const FINISH=[['brilho','Brilhante',0],['metal','Metálica',2500],['fosco','Fosca',3000]];
const RIMS=[['orig','Original',0],['cinco','Esportiva 5 raios',2200],['multi','Multirraios',3200],['turbo','Disco turbo',2800],['estrela','Estrela dourada',5200],['off','Off-road',3000],['arranca','Arrancada polida',4800]];
const SIZES=[14,15,16,17,18,19];
const STICKERS=[['none','Nenhum',0],['clube','Anti Caco Caco Club',0],['faixas','Faixas de corrida',1800],['numero','Número 27',1200],['chamas','Chamas',2600],['raio','Raio',1500],['xadrez','Xadrez',1600],['estrelas','Estrelas',1400],['brasil','Faixa Brasil',2000]];

const BOVS=[['espirro','Espirro',0],['pssh','Alívio longo',1500],['flutter','Flutter (tu-tu-tu)',1500]];
// motor, peças de preparação e acerto ficam em motor.js
if(typeof module!=='undefined')module.exports={CARS,CAR};
