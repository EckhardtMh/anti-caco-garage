'use strict';
/* ========== FORMAS DE CADA CARRO ==========
 L comprimento · W largura · ee entre-eixos · fo balanço dianteiro · R raio do pneu
 top [z, altura] linha do capô/porta/porta-malas · nose/tail [altura, recuo] perfil da ponta
 cab: a0/a1 base e topo do para-brisa, c1/c0 topo e base do vidro traseiro, H altura, wb/wr meia-largura na base e no teto
 vid.b colunas entre os vidros laterais · det(k) peças. Tudo em metros. */
const FORMAS={
 fusca:{L:4.05,W:1.5,ee:2.4,fo:.8,R:.315,ra:.36,yb:.25,rs:.16,rcF:.42,rcR:.45,bowF:.3,bowR:.3,cr:.12,tum:.1,ym:.6,plan:[[-2,.62],[-1.2,.86],[-.3,.93],[.4,.92],[1.2,.7],[2.02,.5]],
  top:[[-2.02,.5],[-1.75,.72],[-1.3,.9],[-.8,.95],[.45,.95],[1,.9],[1.5,.78],[1.85,.62],[2.02,.52]],nose:[[.25,.1],[.45,0],[.7,.08],[.95,.3]],tail:[[.25,.1],[.45,0],[.8,.12],[1,.3]],
  cab:{a0:.47,a1:.2,c1:-.62,c0:-1.42,H:1.5,wb:.66,wr:.52,rF:.2,rR:.3,bf:.05,br:.12,ca:.03,cc:.2,rk:.09,re:.14,cw:.05},vid:{b:[-.38],h0:.14,h1:.84,fa:.08,fb:.09,ra:.42,rb:.2,pt:[.5,.88],tw:.35,moldura:MC.cromo},
  det(k){for(const [z,r,w] of[[k.zf,.36,.25],[k.zr,.36,.23]])k.paralama(z,r,w);
   k.par(MC.preto,.2,.05,1.55,.68,.27,.02);for(const s of[1,-1]){k.sc.add(MC.cromo,new THREE.TorusGeometry(.105,.014,8,22),MX(s*.56,.68,k.zf+.35,-.35));const g=new THREE.SphereGeometry(.1,18,10,0,6.3,0,1.5);g.rotateX(Math.PI/2);k.sc.add(k.mats.farol,g,MX(s*.56,.68,k.zf+.325,-.35,0,0,1,1,.5));k.sc.add(MC.ambar,new THREE.SphereGeometry(.04,10,8),MX(s*.56,.86,k.zf+.17,0,0,0,1,.8,1.7));
    const l=new THREE.SphereGeometry(.075,14,10);k.sc.add(k.mats.lant,l,MX(s*.56,.62,k.zr-.37,.3,0,0,.95,1.5,.7))}
   for(const e of[1,-1]){const z=e*2.02;k.caixa(MC.prata,1.3,.075,.04,0,.42,z);k.par(MC.prata,.035,.15,.045,.42,.44,z+e*.01);k.par(MC.prata,.04,.07,.2,.67,.42,z-e*.08,0,-e*.45)}
   k.topo([[-.012,.75],[.012,.75],[.012,1.85],[-.012,1.85]],MC.cromo,{off:.012});k.par(MC.preto,.3,.008,.02,.15,.84,-1.5,.6);k.caixa(MC.placa,.36,.12,.015,0,.6,-1.99,-.25);k.escape(.22,.28,.022);k.escape(-.22,.28,.022);
   k.lin([[.42,.9],[.44,.4],[.36,.3]]);k.lin([[-.4,.92],[-.42,.32]]);k.lin([[.36,.3],[-.42,.31]]);k.macaneta(-.26,.84,MC.cromo);k.l([-1.25,.785,1.1,.797],MC.cromo,{off:.008});k.retrovisor(.36,1,MC.cromo,{w:.11,h:.11})}},
 chevette:{L:4.12,W:1.57,ee:2.395,fo:.72,R:.285,rs:.07,rcF:.1,rcR:.12,bowF:.07,bowR:.06,tum:.045,top:[[-2.06,.86],[-1.2,.9],[.6,.9],[1.3,.84],[2.06,.75]],nose:[[.2,.08],[.42,0],[.52,.03],[.76,.13]],tail:[[.2,.08],[.5,0],[.86,.08]],
  cab:{a0:.74,a1:.17,c1:-.72,c0:-1.27,H:1.31,wb:.7,wr:.55,rF:.1,rR:.1,rk:.03},vid:{b:[-.42],ra:.14,rb:.1,h1:.92},carbutech:1,
  det(k){const M=k.M;k.f([-.5,.555,.5,.7],M.grade,{off:.006,n:[12,3]});k.f([-.03,.59,.03,.65],M.cromo,{off:.014,th:1,um:1});k.f([.5,.55,.72,.71],k.mats.farol,{off:.012,th:1,n:[5,4]});k.f([.725,.55,.86,.71],M.ambar,{off:.01,th:1,n:[6,3]});
   k.parachoque(1,.33,.5,M.plast,{off:.06});k.parachoque(-1,.36,.53,M.plast,{off:.06});k.t([.42,.6,.83,.8],k.mats.lant,{off:.012,th:1,n:[8,3]});k.t([.42,.66,.52,.76],M.branca,{off:.016});k.t([.7,.72,.83,.8],M.ambar,{off:.016,n:[6,2]});k.t([-.19,.62,.19,.75],M.placa,{off:.012,um:1});
   k.l([-1.98,.565,1.95,.6],M.plast,{off:.012,th:1,n:[40,1]});k.lin([[.62,.86],[.6,.38],[.52,.23]]);k.lin([[-.5,.86],[-.5,.23]]);k.macaneta(-.36,.77);k.retrovisor(.52,.99,M.preto);k.escape(.42,.24);k.texto('CHEVETTE 1.6/S',.42,.7,.3)}},
 santana:{L:4.57,W:1.7,ee:2.55,fo:.86,R:.298,ra:.345,yb:.19,rs:.05,cr:.012,rcF:.075,rcR:.07,bowF:.05,bowR:.03,tum:.035,sil:.03,ym:.6,vinco:[.74,.01],plan:[[-2.285,.96],[-1.5,.99],[-.4,1],[.9,.99],[2.285,.955]],top:[[-2.285,.965],[-1.5,.985],[-.6,.95],[.9,.925],[1.5,.875],[2.0,.81],[2.285,.76]],nose:[[.18,.09],[.28,.01],[.5,0],[.56,.03],[.76,.06]],tail:[[.2,.08],[.4,0],[.6,.02],[1,.05]],
  cab:{a0:.95,a1:.36,c1:-.93,c0:-1.52,H:1.4,wb:.775,wr:.625,rF:.08,rR:.075,bf:.06,br:.03,ca:.02,cc:.012,sb:.018,rk:.022,re:.03,cw:.018},vid:{b:[-.25],fa:.05,fb:.05,ra:.13,rb:.13,h0:.07,h1:.93,pw:.06,inc:.02,tw:.8},ft:1,
  // duas portas; proporções tiradas olhando o Santana de Ale Arts 3D (só referência visual)
  det(k){const M=k.M;k.f([-.385,.575,.385,.735],M.preto,{off:.004,n:[12,3]});for(let i=0;i<6;i++)k.f([-.385,.586+i*.025,.385,.594+i*.025],M.plast,{off:.014,th:1,n:[12,1]});k.f([-.06,.625,.06,.735],M.cromo,{off:.02,k:1,n:[10,10],um:1});k.f([-.048,.636,.048,.724],M.preto,{off:.024,k:1,n:[10,10],um:1});
   for(const [p,q,r,t]of[[-.034,.717,-.012,.66],[.034,.717,.012,.66],[-.012,.66,0,.69],[.012,.66,0,.69]])k.f([[p-.005,q],[p+.005,q],[r+.005,t],[r-.005,t]],M.cromo,{off:.028,um:1,n:[1,1]});
   k.f([.395,.57,.775,.735],k.mats.farol,{off:.01,th:1,n:[8,4]});k.f([.78,.572,.85,.73],M.ambar,{off:.009,th:1,n:[6,3]});
   k.parachoque(1,.24,.545,k.mats.pintura,{off:.05,nv:5});k.parachoque(1,.468,.482,M.preto,{off:.056});k.f([.42,.37,.62,.445],M.preto,{off:.056,n:[4,2]});k.f([.44,.38,.6,.435],k.mats.farol,{off:.06,n:[4,2]});k.f([-.2,.36,.2,.46],M.placa,{off:.062,um:1});k.f([-.62,.255,.62,.325],M.grade,{off:.056,n:[14,2]});
   k.parachoque(-1,.25,.57,k.mats.pintura,{off:.055,nv:5});k.parachoque(-1,.485,.5,M.preto,{off:.061});
   k.t([.625,.645,.88,.84],k.mats.lant,{off:.012,th:1,n:[8,4]});k.t([.625,.775,.88,.84],M.ambar,{off:.017,n:[8,1]});k.t([.335,.645,.615,.84],k.mats.lant,{off:.01,th:1,n:[5,4]});k.t([.335,.645,.615,.7],M.branca,{off:.015,n:[5,1]});
   k.t([-.325,.65,.325,.835],M.plast,{off:.004,n:[10,3]});k.t([-.2,.69,.2,.8],M.placa,{off:.012,um:1});k.t([-.035,.87,.035,.93],M.cromo,{off:.01,k:1,n:[10,10],um:1});
   k.l([-.86,.33,1.02,.4],M.plast,{off:.012,th:1,n:[24,1]});
   k.lin([[1.0,.86],[1.01,.6],[.98,.24]]);k.lin([[-.25,.9],[-.25,.24]]);k.lin([[.98,.24],[-.25,.24]]);k.macaneta(-.06,.8);k.retrovisor(.8,1.02,k.mats.pintura);k.escape(.5,.23);
   k.texto('SANTANA',.62,.9,.24);k.texto('2.0 Mi',-.68,.9,.17)}},
 uno:{L:3.64,W:1.55,ee:2.36,fo:.72,R:.28,rs:.06,rcF:.12,rcR:.08,bowF:.08,bowR:.04,tum:.04,top:[[-1.82,.93],[-.6,.91],[.75,.88],[1.3,.82],[1.82,.72]],nose:[[.18,.07],[.4,0],[.52,.03],[.74,.12]],tail:[[.2,.06],[.45,0],[.93,.06]],
  cab:{a0:.95,a1:.3,c1:-1.5,c0:-1.74,H:1.43,wb:.7,wr:.57,rF:.09,rR:.08,bf:.06,br:.03,rk:.02},vid:{b:[-.5],ra:.2,rb:.16,h1:.92,pt:[.08,.9],tw:.7},
  det(k){const M=k.M;k.f([-.36,.55,.36,.68],M.grade,{off:.005,n:[10,3]});for(let i=0;i<5;i++)k.f([[-.09+i*.035,.59],[-.07+i*.035,.59],[-.055+i*.035,.65],[-.075+i*.035,.65]],M.cromo,{off:.014,um:1,n:[1,1]});k.f([.38,.54,.66,.69],k.mats.farol,{off:.012,th:1,n:[6,4]});k.f([.665,.54,.78,.685],M.ambar,{off:.01,th:1,n:[6,3]});
   k.parachoque(1,.22,.5,k.mats.pintura,{off:.05});k.f([-.45,.26,.45,.36],M.grade,{off:.056,n:[10,2]});k.farol(.58,.32,.045,{m:M.preto,off:.06});k.parachoque(-1,.26,.52,k.mats.pintura,{off:.05});k.t([.58,.58,.74,.86],k.mats.lant,{off:.012,th:1,n:[6,5]});k.t([.58,.77,.74,.86],M.ambar,{off:.016});k.t([-.2,.6,.2,.73],M.placa,{off:.012,um:1});
   k.l([-1.72,.47,1.7,.53],M.preto,{off:.014,th:1,n:[36,1]});k.lin([[.78,.84],[.76,.4],[.66,.22]]);k.lin([[-.58,.88],[-.58,.22]]);k.macaneta(-.44,.78);k.retrovisor(.68,.99,M.preto);k.aerofolio(1.41,-1.72,1.06,M.preto,{c:.2,pe:0,i:.1});k.escape(.42,.22,.035);k.texto('TURBO i.e.',.38,.79,.24)}},
 gol:{L:3.81,W:1.6,ee:2.36,fo:.82,R:.288,rs:.06,rcF:.09,rcR:.08,bowF:.05,bowR:.05,tum:.045,vinco:[.72,.01],top:[[-1.9,.86],[-1,.9],[.5,.88],[1.2,.83],[1.9,.75]],nose:[[.18,.1],[.42,0],[.52,.03],[.76,.08]],tail:[[.2,.08],[.45,0],[.88,.1]],
  cab:{a0:.72,a1:.16,c1:-1.02,c0:-1.74,H:1.35,wb:.71,wr:.57,rF:.1,rR:.09,bf:.07,br:.05,rk:.03},vid:{b:[-.42],ra:.42,rb:.13,h1:.91,pt:[.1,.92],tw:.7},
  det(k){const M=k.M;k.f([-.44,.55,.44,.7],M.grade,{off:.005,n:[10,3]});k.f([-.05,.575,.05,.675],M.cromo,{off:.012,k:1,n:[10,10],um:1});k.f([-.44,.695,.44,.703],mat(0xb02020),{off:.01,n:[10,1]});k.f([.45,.545,.68,.71],k.mats.farol,{off:.012,th:1,n:[5,4]});k.f([.685,.545,.85,.71],M.ambar,{off:.01,th:1,n:[7,3]});
   k.parachoque(1,.2,.51,M.plast,{off:.055});k.f([-.4,.24,.4,.32],M.grade,{off:.06,n:[8,2]});k.farol(.55,.36,.055,{m:M.preto,off:.065});k.parachoque(-1,.24,.52,M.plast,{off:.055});k.t([.44,.57,.83,.79],k.mats.lant,{off:.012,th:1,n:[8,4]});k.t([.44,.6,.56,.68],M.branca,{off:.016});k.t([.66,.7,.83,.79],M.ambar,{off:.016,n:[6,2]});k.t([-.19,.62,.19,.75],M.placa,{off:.012,um:1});
   k.l([-1.8,.46,1.8,.53],M.plast,{off:.014,th:1,n:[40,1]});k.lin([[.6,.84],[.59,.4],[.5,.22]]);k.lin([[-.52,.86],[-.52,.22]]);k.macaneta(-.38,.79);k.retrovisor(.5,.98,M.preto);k.aerofolio(1.0,-1.66,1.1,M.preto,{c:.18,pe:0,i:-.25});k.escape(.45,.22,.03,1);k.texto('GTI 2000',.62,.83,.2)}},
 opala:{L:4.67,W:1.76,ee:2.67,fo:.82,R:.32,rs:.1,rcF:.12,rcR:.12,bowF:.06,bowR:.06,tum:.08,ym:.6,top:[[-2.33,.86],[-1.75,.93],[-1.1,.97],[-.3,.92],[.6,.94],[1.4,.9],[2.33,.82]],nose:[[.22,.12],[.42,.02],[.6,0],[.84,.05]],tail:[[.22,.12],[.45,.02],[.6,0],[.9,.09]],
  cab:{a0:.62,a1:.06,c1:-.8,c0:-1.72,H:1.35,wb:.74,wr:.56,rF:.12,rR:.12,rk:.04,cc:.02},vid:{b:[-.5],pw:.02,ra:.42,rb:.1,h1:.91,moldura:MC.cromo},
  det(k){const M=k.M;k.f([-.8,.53,.8,.74],M.grade,{off:.004,n:[20,3]});for(const y of[.53,.74])k.f([-.82,y-.008,.82,y+.008],M.cromo,{off:.014,um:1,n:[20,1]});k.farol(.64,.635,.085);k.f([-.05,.61,.05,.66],M.cromo,{off:.02,th:1,um:1});k.parachoque(1,.37,.49,M.cromo,{off:.09});k.parachoque(-1,.4,.52,M.cromo,{off:.09});k.f([.5,.29,.66,.35],M.ambar,{off:.01});
   for(const d of[.4,.66])k.lant(d,.66,.07);k.t([-.19,.58,.19,.71],M.placa,{off:.012,um:1});k.t([-.8,.785,.8,.8],M.cromo,{off:.01,um:1,n:[16,1]});k.topo([[.16,.75],[.46,.75],[.46,2.24],[.16,2.24]],M.preto,{off:.003,n:[4,20]});k.topo([[-.46,.75],[-.16,.75],[-.16,2.24],[-.46,2.24]],M.preto,{off:.003,n:[4,20]});
   k.l([-1.0,.3,.95,.42],M.preto,{off:.003,n:[24,2]});k.lin([[.5,.9],[.5,.22]]);k.lin([[-.72,.9],[-.72,.22]]);k.lin([[.5,.22],[-.72,.22]]);k.macaneta(-.56,.82,M.cromo);k.retrovisor(.42,1.02,M.cromo,{w:.14,h:.1});k.escape(.5,.25,.03,1);k.texto('SS-4.1',-.6,.84,.2)}},
 maverick:{L:4.58,W:1.79,ee:2.62,fo:.83,R:.32,rs:.1,rcF:.12,rcR:.16,bowF:.1,bowR:.08,tum:.08,ym:.6,top:[[-2.29,.86],[-1.6,.98],[-.9,.98],[-.2,.9],[.7,.93],[1.5,.89],[2.29,.78]],nose:[[.22,.14],[.42,.04],[.62,0],[.82,.06]],tail:[[.22,.16],[.5,.02],[.7,0],[.9,.05]],
  cab:{a0:.6,a1:-.02,c1:-.78,c0:-1.9,H:1.35,wb:.74,wr:.55,rF:.12,rR:.12,rk:.05,cc:.04},vid:{b:[-.52],pw:.03,ra:.72,rb:.16,h1:.9,moldura:MC.cromo},
  det(k){const M=k.M;k.f([-.78,.52,.78,.72],M.preto,{off:.003,n:[18,3]});k.f([-.5,.54,.5,.7],M.colmeia,{off:.006,n:[12,3]});k.farol(.64,.62,.088);k.f([.28,.6,.4,.64],M.ambar,{off:.012,k:.3});k.parachoque(1,.36,.47,M.cromo,{off:.09});k.parachoque(-1,.4,.51,M.cromo,{off:.09});
   k.t([.34,.58,.78,.72],k.mats.lant,{off:.01,th:1,n:[10,3]});k.t([.5,.6,.6,.7],M.branca,{off:.015});k.t([-.19,.58,.19,.71],M.placa,{off:.012,um:1});k.topo([[-.36,.72],[.36,.72],[.28,1.9],[-.28,1.9]],M.preto,{off:.003,n:[8,16]});k.caixa(M.preto,.5,.05,.5,0,.945,1.15,.03);
   k.l([-1.0,.71,2.1,.74],M.preto,{off:.004,n:[36,1]});k.lin([[.5,.88],[.5,.22]]);k.lin([[-.75,.9],[-.75,.22]]);k.macaneta(-.6,.83,M.cromo);k.retrovisor(.42,1.01,k.mats.pintura,{w:.15,h:.1});k.escape(.5,.25,.03,1);k.escape(-.5,.25,.03,1);k.texto('302 V8',.6,.82,.16)}},
 civic:{L:4.49,W:1.75,ee:2.7,fo:.93,R:.316,rs:.1,rcF:.3,rcR:.22,bowF:.22,bowR:.12,tum:.05,vinco:[.8,.012],top:[[-2.24,1.0],[-1.7,1.05],[-.8,.98],[.9,.95],[1.5,.86],[2.24,.68]],nose:[[.16,.14],[.35,.02],[.5,0],[.62,.08],[.72,.2]],tail:[[.2,.1],[.5,0],[1,.1]],
  cab:{a0:1.42,a1:.3,c1:-.95,c0:-1.7,H:1.43,wb:.77,wr:.56,rF:.2,rR:.16,bf:.16,ca:.05,cc:.05,rk:.06},vid:{b:[-.18],fa:.5,fb:.12,ra:.2,rb:.12,h1:.9,h0:.08},
  det(k){const M=k.M;k.f([[-.42,.56],[.42,.56],[.36,.63],[-.36,.63]],M.colmeia,{off:.004,n:[12,3]});k.f([-.4,.6,.4,.615],M.cromo,{off:.012,um:1,n:[10,1]});k.f([-.05,.565,.05,.64],mat(0xb01818),{off:.018,th:1,um:1});k.f([[.46,.55],[.98,.64],[.94,.73],[.44,.645]],k.mats.farol,{off:.008,th:1,n:[14,4]});
   k.f([-.52,.24,.52,.38],M.colmeia,{off:.006,n:[12,3]});k.f([.62,.24,.82,.36],M.preto,{off:.006,k:.4,n:[6,4]});k.farol(.7,.3,.04,{m:M.preto,off:.01});k.t([[.4,.76],[.98,.76],[1.0,.93],[.52,.93]],k.mats.lant,{off:.009,th:1,n:[14,4]});k.t([[.42,.78],[.58,.78],[.6,.83],[.44,.83]],M.branca,{off:.014});k.t([-.2,.7,.2,.83],M.placa,{off:.012,um:1});k.t([-.6,.24,.6,.33],M.preto,{off:.005,n:[12,2]});
   k.lin([[1.02,.88],[1.0,.42],[.92,.2]]);k.lin([[-.16,.95],[-.16,.2]]);k.lin([[-1.05,1],[-1.0,.72],[-.76,.45],[-.74,.2]]);k.macaneta(-.02,.86,k.mats.pintura);k.macaneta(-.88,.9,k.mats.pintura);k.retrovisor(.95,1.03,k.mats.pintura);k.aerofolio(1.17,-2.0,1.35,k.mats.pintura,{c:.2});k.escape(.52,.24,.045);k.texto('Si',.62,.9,.09)}},
 m3:{L:4.49,W:1.78,ee:2.73,fo:.77,R:.325,fl:.025,flR:.035,rs:.1,rcF:.26,rcR:.2,bowF:.16,bowR:.1,tum:.05,vinco:[.74,.01],top:[[-2.24,.94],[-1.5,.98],[-.5,.94],[.8,.92],[1.5,.87],[2.24,.71]],nose:[[.16,.1],[.35,0],[.52,.02],[.72,.14]],tail:[[.2,.08],[.5,0],[.95,.1]],
  cab:{a0:.95,a1:.16,c1:-.85,c0:-1.55,H:1.37,wb:.76,wr:.57,rF:.16,rR:.14,rk:.05,cc:.03},vid:{b:[-.5],ra:.2,rb:.12,h1:.91},
  det(k){const M=k.M;for(const s of[1]){k.f([.03,.54,.23,.67],M.cromo,{off:.01,k:.35,th:1,n:[6,5]});k.f([.05,.555,.21,.655],M.grade,{off:.018,k:.3,n:[6,5]});void s}k.f([[.32,.54],[.92,.56],[.86,.68],[.3,.67]],k.mats.farol,{off:.008,th:1,n:[14,4]});k.f([[.87,.56],[.98,.575],[.93,.67],[.84,.675]],M.ambar,{off:.012,n:[5,3]});
   k.f([-.5,.22,.5,.37],M.colmeia,{off:.008,n:[12,3]});k.f([.58,.24,.76,.36],M.preto,{off:.008,k:.4,n:[6,4]});k.farol(.67,.3,.045,{m:M.preto,off:.012});k.topo([[-.14,.95],[.14,.95],[.1,2.05],[-.1,2.05]],k.mats.pintura,{off:.014,th:1,n:[4,14]});k.t([[.44,.7],[.95,.7],[.93,.87],[.5,.87]],k.mats.lant,{off:.009,th:1,n:[12,4]});k.t([[.5,.76],[.94,.76],[.94,.8],[.5,.8]],M.branca,{off:.014,n:[10,1]});
   k.t([-.2,.7,.2,.82],M.placa,{off:.012,um:1});k.t([-.5,.22,.5,.34],M.preto,{off:.006,n:[12,2]});k.l([1.0,.62,1.16,.7],M.cromo,{off:.006,n:[3,2]});k.lin([[.84,.88],[.82,.4],[.76,.2]]);k.lin([[-.58,.9],[-.58,.2]]);k.macaneta(-.44,.82,k.mats.pintura);k.retrovisor(.72,1.02,k.mats.pintura);k.escape(.42,.25,.036,1);k.escape(-.42,.25,.036,1);k.texto('M3',.6,.91,.11)}},
 supra:{L:4.52,W:1.81,ee:2.55,fo:.95,R:.325,fl:.035,flR:.05,rs:.16,rcF:.42,rcR:.36,bowF:.3,bowR:.22,cr:.05,tum:.07,top:[[-2.26,.88],[-1.6,.95],[-.6,.9],[.6,.88],[1.3,.8],[2.0,.65],[2.26,.58]],nose:[[.14,.14],[.32,0],[.46,.04],[.6,.22]],tail:[[.2,.1],[.55,0],[.9,.12]],
  cab:{a0:.72,a1:-.08,c1:-.72,c0:-1.72,H:1.27,wb:.75,wr:.55,rF:.2,rR:.18,bf:.14,rk:.06,cc:.05,re:.1},vid:{b:[-.62],ra:.42,rb:.16,h1:.88},
  det(k){const M=k.M;k.f([-.42,.2,.42,.36],M.colmeia,{off:.006,k:.2,n:[12,4]});k.f([.54,.22,.78,.34],M.preto,{off:.006,k:.5,n:[8,5]});k.f([[.46,.5],[.95,.56],[.95,.68],[.52,.61]],k.mats.farol,{off:.009,th:1,k:.25,n:[14,6]});k.f([[.56,.4],[.9,.42],[.9,.46],[.56,.44]],M.ambar,{off:.008,n:[8,2]});
   k.t([.34,.6,.98,.8],M.preto,{off:.004,k:.3,n:[14,6]});for(const [d,m] of[[.46,k.mats.lant],[.62,k.mats.lant],[.78,k.mats.lant]])k.lant(d,.7,.062,m,{aro:M.preto});k.t([-.2,.58,.2,.71],M.placa,{off:.012,um:1});k.l([-1.0,.42,-.72,.6],M.preto,{off:.003,k:.5,n:[6,5]});
   k.lin([[.62,.84],[.62,.38],[.52,.2]]);k.lin([[-.62,.86],[-.62,.2]]);k.macaneta(-.48,.78,k.mats.pintura);k.retrovisor(.5,.98,k.mats.pintura);k.aerofolio(1.2,-1.98,1.42,k.mats.pintura,{c:.27,px:.44});k.escape(-.5,.25,.06);k.texto('SUPRA',.0,.86,.3)}},
 skyline:{L:4.6,W:1.785,ee:2.665,fo:.92,R:.33,fl:.03,flR:.04,rs:.085,rcF:.18,rcR:.14,bowF:.1,bowR:.06,tum:.05,vinco:[.72,.012],top:[[-2.3,.94],[-1.5,.96],[-.5,.92],[.75,.91],[1.4,.86],[2.3,.72]],nose:[[.13,.08],[.32,0],[.52,.03],[.72,.13]],tail:[[.2,.08],[.5,0],[.95,.05]],
  cab:{a0:.85,a1:.14,c1:-.82,c0:-1.45,H:1.36,wb:.755,wr:.57,rF:.12,rR:.12,rk:.035},vid:{b:[-.52],ra:.2,rb:.1,h1:.92},
  det(k){const M=k.M;k.f([-.4,.55,.4,.63],M.colmeia,{off:.006,n:[12,2]});k.f([[.44,.53],[.95,.56],[.92,.67],[.44,.655]],k.mats.farol,{off:.009,th:1,n:[12,4]});k.f([-.62,.2,.62,.42],M.preto,{off:.004,n:[14,4]});k.f([-.56,.22,.56,.4],M.aluminio,{off:.007,n:[14,4]});for(let i=0;i<5;i++)k.f([-.56,.235+i*.035,.56,.243+i*.035],M.preto,{off:.01,um:1,n:[12,1]});k.f([.68,.33,.82,.39],M.ambar,{off:.008,n:[5,2]});
   k.f([-.7,.135,.7,.165],M.preto,{off:.05,th:1,um:1,n:[16,1]});k.t([.32,.62,.86,.84],M.preto,{off:.003,n:[12,4]});k.lant(.45,.73,.088);k.lant(.7,.73,.068);k.t([-.2,.52,.2,.64],M.placa,{off:.012,um:1});k.t([-.5,.2,.5,.34],M.preto,{off:.005,n:[12,2]});k.l([-.9,.17,.95,.24],k.mats.pintura,{off:.03,th:1,n:[24,2]});
   k.topo([[.12,1.3],[.4,1.3],[.4,1.5],[.12,1.5]],M.preto,{off:.004});k.topo([[-.4,1.3],[-.12,1.3],[-.12,1.5],[-.4,1.5]],M.preto,{off:.004});k.lin([[.74,.87],[.72,.4],[.64,.24]]);k.lin([[-.62,.88],[-.62,.24]]);k.macaneta(-.48,.8,k.mats.pintura);k.retrovisor(.62,1,k.mats.pintura);k.aerofolio(1.24,-2.05,1.5,k.mats.pintura,{c:.26});k.aerofolio(1.17,-2.06,1.36,k.mats.pintura,{c:.14,pe:0});k.escape(-.55,.26,.06);k.texto('GT-R',.62,.89,.16)}},
 mustang:{L:4.79,W:1.92,ee:2.72,fo:.94,R:.345,fl:.03,flR:.05,rs:.12,rcF:.24,rcR:.16,bowF:.14,bowR:.08,tum:.07,vinco:[.78,.016],top:[[-2.39,.98],[-1.8,1.03],[-1.1,1.0],[-.3,.94],[.7,.98],[1.5,.94],[2.39,.8]],nose:[[.15,.12],[.35,.02],[.6,0],[.8,.1]],tail:[[.2,.12],[.5,0],[.8,.0],[1,.05]],
  cab:{a0:.8,a1:-.1,c1:-.85,c0:-1.85,H:1.38,wb:.79,wr:.58,rF:.15,rR:.15,bf:.12,rk:.05},vid:{b:[-.6],ra:.62,rb:.2,h1:.88},
  det(k){const M=k.M;k.f([[-.5,.5],[.5,.5],[.58,.7],[-.58,.7]],M.colmeia,{off:.004,n:[14,4]});k.f([-.09,.57,.09,.64],M.cromo,{off:.014,k:.4,th:1,um:1});k.f([[.62,.62],[1.0,.66],[.96,.75],[.62,.71]],k.mats.farol,{off:.009,th:1,n:[12,4]});k.f([[.62,.5],[.8,.52],[.8,.56],[.62,.54]],M.ambar,{off:.008});k.f([-.7,.18,.7,.36],M.colmeia,{off:.005,n:[14,3]});k.f([.72,.3,.88,.42],M.preto,{off:.006,k:.3});
   k.t([-.88,.68,.88,.88],M.preto,{off:.003,um:1,n:[20,4]});for(const d of[.4,.55,.7])k.t([d,.7,d+.09,.86],k.mats.lant,{off:.012,th:1,n:[3,4]});k.t([-.09,.74,.09,.83],M.cromo,{off:.012,k:1,n:[8,8],um:1});k.t([-.2,.42,.2,.55],M.placa,{off:.012,um:1});k.t([-.7,.2,.7,.34],M.preto,{off:.005,n:[14,2]});
   k.lin([[.66,.94],[.66,.4],[.6,.2]]);k.lin([[-.72,.95],[-.72,.2]]);k.macaneta(-.58,.85,k.mats.pintura);k.retrovisor(.52,1.08,k.mats.pintura);k.aerofolio(1.08,-2.2,1.4,M.preto,{c:.14});k.escape(.62,.27,.05,1);k.escape(-.62,.27,.05,1);k.topo([[-.28,1.35],[-.12,1.35],[-.12,1.6],[-.28,1.6]],M.preto,{off:.004});k.topo([[.12,1.35],[.28,1.35],[.28,1.6],[.12,1.6]],M.preto,{off:.004})}},
 911:{L:4.52,W:1.85,ee:2.45,fo:.96,R:.345,fl:.045,flR:.07,rs:.2,rcF:.42,rcR:.4,bowF:.26,bowR:.26,cr:.02,tum:.09,top:[[-2.26,.8],[-1.7,.92],[-1,.95],[-.4,.89],[.6,.89],[1.2,.84],[1.8,.71],[2.26,.56]],nose:[[.14,.12],[.32,0],[.45,.03],[.7,.26]],tail:[[.2,.12],[.45,0],[.85,.16]],
  cab:{a0:.84,a1:.12,c1:-.62,c0:-1.8,H:1.3,wb:.74,wr:.54,rF:.2,rR:.24,bf:.14,br:.12,rk:.05,cc:.1,re:.11},vid:{b:[-.56],pw:.035,ra:.62,rb:.24,h1:.88,pt:[.42,.93],tw:.4},
  det(k){const M=k.M;for(const s of[1,-1]){const g=new THREE.SphereGeometry(1,22,14);k.sc.add(k.mats.farol,g,MX(s*.66,.67,1.79,-.62,s*.22,0,.125,.155,.05));const a=new THREE.TorusGeometry(1,.06,8,26);k.sc.add(k.mats.pintura,a,MX(s*.66,.668,1.787,-.62,s*.22,0,.13,.16,.09))}
   k.f([-.4,.19,.4,.33],M.preto,{off:.005,k:.2,n:[12,3]});k.f([.5,.2,.84,.34],M.colmeia,{off:.006,k:.25,n:[10,4]});k.f([.52,.37,.84,.395],M.branca,{off:.007,n:[10,1]});k.t([-1.02,.69,1.02,.735],k.mats.lant,{off:.012,um:1,th:1,n:[30,2]});k.t([[.55,.66],[1.02,.68],[1.02,.76],[.55,.76]],k.mats.lant,{off:.01,th:1,n:[10,3]});k.t([-.2,.42,.2,.55],M.placa,{off:.012,um:1});k.t([-.72,.2,.72,.33],M.preto,{off:.005,n:[14,2]});
   for(let i=0;i<7;i++)k.topo([[-.42+i*.12,-1.98],[-.32+i*.12,-1.98],[-.32+i*.12,-1.84],[-.42+i*.12,-1.84]],M.preto,{off:.004,n:[2,3]});k.lin([[.66,.85],[.66,.4],[.6,.2]]);k.lin([[-.52,.86],[-.52,.2]]);k.macaneta(-.4,.76,k.mats.pintura);k.retrovisor(.56,.99,k.mats.pintura);k.escape(.42,.24,.042,1);k.escape(-.42,.24,.042,1);k.texto('PORSCHE',.0,.8,.42)}},
 f40:{L:4.36,W:1.97,ee:2.45,fo:.98,R:.33,fl:.02,flR:.03,yb:.15,rs:.07,rcF:.24,rcR:.12,bowF:.16,bowR:.05,tum:.04,vinco:[.5,.02],top:[[-2.18,.88],[-1.5,.9],[-.8,.86],[-.1,.76],[.7,.75],[1.25,.72],[2.18,.5]],nose:[[.12,.12],[.25,0],[.36,.04],[.52,.3]],tail:[[.2,.1],[.5,0],[.9,.02]],
  cab:{a0:.98,a1:.08,c1:-.62,c0:-1.75,H:1.12,wb:.77,wr:.52,rF:.16,rR:.1,bf:.16,rk:.03,re:.06},vid:{b:[-.42],pw:.06,ra:.85,rb:.3,h1:.86,pt:[.12,.94]},
  det(k){const M=k.M;k.topo([[.46,1.38],[.78,1.38],[.72,1.72],[.42,1.72]],k.mats.pintura,{off:.006,th:1});k.topo([[-.78,1.38],[-.46,1.38],[-.42,1.72],[-.72,1.72]],k.mats.pintura,{off:.006,th:1});k.f([.48,.33,.84,.42],k.mats.farol,{off:.008,th:1,n:[10,3]});k.f([-.32,.17,.32,.27],M.preto,{off:.005,n:[10,2]});k.f([.44,.17,.72,.27],M.preto,{off:.005,n:[8,2]});
   k.t([-.88,.52,.88,.78],M.colmeia,{off:.004,um:1,n:[18,4]});k.lant(.72,.66,.085,k.mats.lant,{aro:M.preto});k.lant(.5,.66,.085,k.mats.lant,{aro:M.preto});k.t([-.19,.36,.19,.49],M.placa,{off:.012,um:1});k.t([-.8,.18,.8,.32],M.preto,{off:.005,n:[14,2]});
   for(const s of[1,-1]){k.sc.add(k.mats.pintura,caixa(.05,.42,.5,s*.93,1.03,-1.96,.12))}k.caixa(k.mats.pintura,1.9,.045,.36,0,1.24,-2.02,-.05);k.l([[-1.0,.52],[-.62,.52],[-.7,.7],[-.95,.7]],M.preto,{off:.004,n:[6,3]});k.l([.55,.5,.82,.62],M.preto,{off:.004,n:[5,3]});k.lin([[.62,.72],[.62,.16]]);k.lin([[-.45,.76],[-.45,.16]]);
   for(let i=0;i<8;i++)k.v(-1,[-.4,.2+i*.08,.4,.225+i*.08],M.preto,{off:.008,n:[8,1]});k.retrovisor(.62,.9,k.mats.pintura,{w:.2,h:.1});for(const x of[-.09,0,.09])k.escape(x,.27,.04)}},
 aventador:{L:4.78,W:2.03,ee:2.7,fo:1.06,R:.345,ra:.385,fl:.03,flR:.05,yb:.14,rs:.06,rcF:.3,rcR:.14,bowF:.26,bowR:.08,cr:.02,tum:.07,vinco:[.52,.03],top:[[-2.39,.84],[-1.6,.94],[-.9,.9],[-.1,.78],[.8,.76],[1.35,.72],[1.9,.58],[2.39,.44]],nose:[[.1,.1],[.2,0],[.32,.03],[.46,.26]],tail:[[.2,.16],[.45,.04],[.65,0],[.86,.08]],
  cab:{a0:1.18,a1:.02,c1:-.48,c0:-1.75,H:1.14,wb:.76,wr:.5,rF:.16,rR:.1,bf:.2,rk:.03,re:.05},vid:{b:[-.42],pw:.08,ra:1,rb:.35,h1:.85,h0:.12,pt:[.1,.92],fa:.14},
  det(k){const M=k.M;k.f([[.3,.15],[.86,.13],[.95,.33],[.42,.24]],M.preto,{off:.005,n:[12,4]});k.f([[.42,.16],[.8,.15],[.84,.27],[.5,.22]],M.colmeia,{off:.009,n:[8,3]});k.f([[.52,.34],[1.02,.44],[.98,.52],[.6,.42]],k.mats.farol,{off:.008,th:1,n:[14,3]});k.f([[.6,.375],[.72,.4],[.9,.47],[.88,.45]],M.branca,{off:.014,n:[8,1]});
   k.t([-.95,.46,.95,.74],M.preto,{off:.003,um:1,n:[20,4]});for(const d of[.42,.6,.78])k.t([[d,.6],[d+.13,.6],[d+.1,.68],[d+.04,.68]],k.mats.lant,{off:.012,th:1,n:[4,2]});k.t([-.19,.5,.19,.62],M.placa,{off:.012,um:1});k.t([-.8,.16,.8,.36],M.colmeia,{off:.005,n:[14,2]});for(let i=-3;i<=3;i++)k.caixa(M.preto,.015,.16,.3,i*.2,.2,-2.24);
   k.l([[-1.05,.36],[-.35,.34],[-.6,.66],[-1.0,.72]],M.preto,{off:.004,n:[8,4]});k.lin([[.85,.72],[.8,.3],[.6,.16]]);k.lin([[-.38,.74],[-.32,.16]]);k.retrovisor(.74,.92,k.mats.pintura,{w:.24,h:.1});for(let i=0;i<5;i++)k.v(-1,[-.42,.16+i*.14,.42,.23+i*.14],k.mats.pintura,{off:.02,th:1,n:[8,1]});k.sc.add(MC.aluminio,cil(.09,.09,.14,0,.36,-2.36,6,Math.PI/2));k.sc.add(MC.fundo,cil(.075,.075,.145,0,.36,-2.363,6,Math.PI/2));k.caixa(k.mats.pintura,1.5,.03,.2,0,.93,-2.2,.12)}}
};
/* ----- rodas ----- */
const RODA_ORIG={fusca:'calota',chevette:'binno',santana:'pontas',uno:'multi',gol:'cinco',opala:'arranca',maverick:'arranca',civic:'cinco',m3:'multi',supra:'cinco',skyline:'cinco','911':'multi',f40:'cinco',aventador:'cinco',mustang:'multi'};
const RCOR={pontas:pbr(0x161719,.82,.1),binno:pbr(0x121315,.55,.2),calota:MC.prata,cinco:pbr(0xc9cdd2,.28,.85),multi:pbr(0xb4b9c0,.28,.85),turbo:pbr(0xc9cdd2,.28,.85),estrela:pbr(0xc4902a,.3,.8),off:pbr(0x34373c,.6,.3),arranca:MC.cromo};Object.values(RCOR).forEach(m=>compart.add(m));
const rodaCache={};
function geoRoda(estilo,size,R,larg,qual,pinca){ // devolve grupo pronto (clonável)
 const key=[estilo,size,R,larg,qual,pinca].join();if(rodaCache[key])return rodaCache[key];
 const rim=Math.min(R-.055,size*.0127+.012),w=larg,m=RCOR[estilo]||RCOR.cinco,sc=new Saco(),fx=new Saco(),seg=qual?40:22;
 const rev=(pts,mt,s=1)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);g.rotateZ(-Math.PI/2);g.computeVertexNormals();sc.add(mt,g)};
 rev([[rim-.004,-w*.5+.012],[rim+.012,-w*.5],[R-.035,-w*.5-.004],[R-.01,-w*.46],[R,-w*.36],[R,-w*.12],[R-.006,-w*.115],[R-.006,-w*.09],[R,-w*.085],[R,w*.085],[R-.006,w*.09],[R-.006,w*.115],[R,w*.12],[R,w*.36],[R-.01,w*.46],[R-.035,w*.5+.004],[rim+.012,w*.5],[rim-.004,w*.5-.012]],MC.pneu);
 const lip=estilo==='binno'||estilo==='arranca'?MC.cromo:estilo==='pontas'?RCOR.pontas:m,fundo=estilo==='binno'||estilo==='arranca'?.075:.03; // borda funda polida
 const o=w*.5; // face de fora = +x (as rodas do outro lado são giradas 180°)
 rev([[rim-.02,-o],[rim-.03,o-fundo-.02]],MC.plast);rev([[rim-.022,o-fundo],[rim-.012,o-.01],[rim+.008,o+.003],[rim+.014,o-.004]],lip);
 {const g=new THREE.TorusGeometry(rim+.002,.008,8,seg);g.rotateY(Math.PI/2);g.translate(o,0,0);sc.add(lip,g)}
 fx.add(MC.disco,cil(rim*.72,rim*.72,.02,o-.12,0,0,28,0,0,Math.PI/2));fx.add(MC.fundo,cil(rim*.3,rim*.3,.05,o-.11,0,0,14,0,0,Math.PI/2));if(estilo!=='calota')fx.add(pinca?MC.pinca:MC.plast,caixa(.05,.1,.075,o-.12,rim*.42,-rim*.45,.8));
 const f=o-fundo-.005,raio=(n,fn)=>{for(let i=0;i<n;i++)fn(i/n*Math.PI*2)},placa=(pts,t,x,a,mt=m)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2});g.rotateY(Math.PI/2);g.translate(x,0,0);g.rotateX(a);sc.add(mt,g)};
 const r=rim-.02,disc=(rr,t,x,mt=m,s=28)=>sc.add(mt,cil(rr,rr,t,x,0,0,s,0,0,Math.PI/2));
 const par=(rr,n,x,mt=MC.aluminio,s=.009)=>raio(n,a=>sc.add(mt,cil(s,s,.014,x,Math.cos(a)*rr,Math.sin(a)*rr,8,0,0,Math.PI/2)));
 if(estilo==='pontas'){ // 5 pontas largas com par de parafusos na ponta (roda do Santana, preto fosco)
  raio(5,a=>{placa([[-r*.3,r*.2],[-r*.17,r*.5],[-r*.225,r*.84],[-r*.17,r*.93],[r*.17,r*.93],[r*.225,r*.84],[r*.17,r*.5],[r*.3,r*.2]],.03,f-.02,a);for(const d of[-.075,.075]){const b=a+d;sc.add(MC.aluminio,cil(.0075,.0075,.012,f+.018,Math.cos(b)*r*.84,Math.sin(b)*r*.84,8,0,0,Math.PI/2))}});
  disc(r*.36,.034,f-.004);disc(r*.13,.012,f+.016,MC.plast);par(r*.25,4,f+.014,MC.plast,.014)}
 else if(estilo==='binno'){ // miolo preto recuado, borda prata
  raio(8,a=>placa([[-r*.09,r*.2],[-r*.13,r*.93],[r*.13,r*.93],[r*.09,r*.2]],.022,f-.012,a));disc(r*.34,.03,f);disc(r*.15,.03,f+.02);raio(16,a=>sc.add(MC.cromo,cil(.006,.006,.01,f+.016,Math.cos(a+.2)*r*.93,Math.sin(a+.2)*r*.93,6,0,0,Math.PI/2)));par(r*.25,4,f+.018)}
 else if(estilo==='calota'){disc(r,.02,f-.01,MC.prata);raio(10,a=>sc.add(MC.fundo,caixa(.012,.03,.045,f+.002,Math.cos(a)*r*.82,Math.sin(a)*r*.82,-a)));const g=new THREE.SphereGeometry(r*.55,20,10,0,6.3,0,1.1);g.rotateZ(-Math.PI/2);g.scale(.5,1,1);g.translate(f-.09,0,0);sc.add(MC.cromo,g)}
 else if(estilo==='turbo'){disc(r*.95,.016,f,m);raio(10,a=>sc.add(MC.fundo,caixa(.014,.04,.03,f+.004,Math.cos(a)*r*.7,Math.sin(a)*r*.7,-a)));disc(r*.2,.03,f+.01)}
 else if(estilo==='multi'){raio(10,a=>placa([[-r*.045,r*.15],[-r*.03,r*.96],[r*.03,r*.96],[r*.045,r*.15]],.02,f-.01,a));disc(r*.26,.03,f);par(r*.18,5,f+.018)}
 else if(estilo==='arranca'){raio(5,a=>placa([[-r*.16,r*.2],[-r*.1,r*.62],[-r*.17,r*.95],[r*.17,r*.95],[r*.1,r*.62],[r*.16,r*.2]],.026,f-.012,a));disc(r*.3,.03,f);disc(r*.17,.05,f+.02,MC.cromo,6);par(r*.25,5,f+.018)}
 else{const n={estrela:6,off:6}[estilo]||5,q=estilo==='off'?.15:.1;raio(n,a=>placa([[-r*q*1.7,r*.2],[-r*q*.75,r*.6],[-r*q*1.05,r*.96],[r*q*1.05,r*.96],[r*q*.75,r*.6],[r*q*1.7,r*.2]],.026,f-.012,a));disc(r*.28,.034,f);disc(r*.13,.014,f+.02,MC.preto);par(r*.21,5,f+.02)}
 const g=new THREE.Group(),sp=new THREE.Group();sc.em(sp);fx.em(g);g.add(sp);g.traverse(x=>x.geometry&&compart.add(x.geometry));return rodaCache[key]=g;
}
function decalTex(type){
 const t=canvasTex(512,128,(c)=>{
  c.textAlign='center';c.textBaseline='middle';
  if(type==='numero'){c.fillStyle='#fff';c.beginPath();c.arc(256,64,60,0,7);c.fill();c.fillStyle='#111';c.font='bold 82px sans-serif';c.fillText('27',256,68)}
  if(type==='chamas'){[['#ff3d00',1],['#ff9100',.72],['#ffe000',.45]].forEach(([col,k])=>{c.fillStyle=col;c.beginPath();c.moveTo(0,110);for(let i=0;i<4;i++){const y=110-i*28*k;c.quadraticCurveTo(152,y,(470-i*70)*k,y-6);c.quadraticCurveTo(132,y-14,12,y-24*k)}c.lineTo(0,110);c.fill()})}
  if(type==='raio'){c.fillStyle='#ffe000';c.strokeStyle='#111';c.lineWidth=5;c.beginPath();[[20,40],[230,30],[210,62],[495,45],[270,100],[292,70],[20,95]].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();c.stroke()}
  if(type==='xadrez'){for(let i=0;i<16;i++)for(let j=0;j<3;j++){c.fillStyle=(i+j)%2?'#111':'#fff';c.fillRect(i*32,34+j*24,32,24)}}
  if(type==='estrelas'){c.fillStyle='#fff';[[110,70,48],[250,54,34],[360,74,26],[440,52,18]].forEach(([x,y,r])=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.42:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.fill()})}
  if(type==='brasil'){c.fillStyle='#10a24a';c.fillRect(0,36,512,30);c.fillStyle='#ffd400';c.fillRect(0,66,512,26);c.fillStyle='#1b3f9c';c.beginPath();c.arc(256,64,34,0,7);c.fill()}
 });
 if(type==='clube')comLogo(()=>{t.image.getContext('2d').drawImage(LOGO,200,0,112,128);t.needsUpdate=true});
 return t;
}
const txtMat={};
function matTexto(t,corT='#e8ebee',fundo){const k=t+corT;if(txtMat[k])return txtMat[k];const m=new THREE.MeshStandardMaterial({map:canvasTex(512,96,c=>{c.clearRect(0,0,512,96);c.fillStyle=corT;c.font='italic 800 84px "Arial Narrow",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,256,50,500)}),transparent:true,depthWrite:false,roughness:.35,metalness:.3});compart.add(m);compart.add(m.map);return txtMat[k]=m}
const shadowTex=canvasTex(64,64,c=>{const g=c.createRadialGradient(32,32,6,32,32,32);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(.6,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});compart.add(shadowTex);
/* ----- carro completo ----- */
function makeCar(id,cfg,withDecal=true,qual=true){
 const F=FORMAS[id]||FORMAS.santana,{L,W}=F,car=new THREE.Group(),body=new THREE.Group(),sc=new Saco();car.add(body);
 const mats={pintura:paintMat(cfg),vidro:MC.vidro,farol:new THREE.MeshStandardMaterial({map:texFarol,roughness:.12,metalness:.25,emissive:0xffffff,emissiveMap:texFarol,emissiveIntensity:.12}),lant:new THREE.MeshStandardMaterial({map:texLant,roughness:.18,metalness:.05,emissive:cor(0xff1408),emissiveIntensity:.12})};
 F.fx=null;const D=F.det;
 F.det=k=>{
  k.paralama=(z0,R,w)=>{for(const s of[1,-1]){const p=[],ix=[],na=qual?22:12,nv=8;for(let i=0;i<=na;i++){const a=-.32+(Math.PI+.64)*i/na;for(let j=0;j<=nv;j++){const t=j/nv*Math.PI/2,r=R+.17*Math.cos(t)*(.75+.25*Math.sin(Math.max(0,a))),x=.46+(w+.04)*Math.sin(t);p.push(s*x,F.R+Math.sin(a)*r*(a>0?1:.7),z0+Math.cos(a)*r)}if(i)for(let j=0;j<nv;j++){const q=(i-1)*(nv+1)+j,b=q+nv+1;s<0?ix.push(q,b,q+1,q+1,b,b+1):ix.push(q,q+1,b,q+1,b+1,b)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();k.mats.pintura.side=THREE.DoubleSide;sc.add(k.mats.pintura,g)}};
  k.texto=(t,d,y,w,c)=>k.t([d-w/2,y-w*.095,d+w/2,y+w*.095],matTexto(t,c||(cor(cfg.color).getHSL({}).l>.45?'#17181a':'#e8ebee')),{off:.006,um:1,n:[6,1]});
  D.call(F,k);
  if(F.carbutech)k.v(1,[-.42,.7,.42,.86],matTexto('CARBUTECH','#ffffff'),{off:.009});
  if(cfg.ft)k.v(-1,[-.24,.18,.24,.36],matTexto('FuelTech','#ff7a00'),{off:.009,fu:true});
  if(withDecal&&cfg.stick==='faixas'){const m=mat(cor(cfg.color).getHSL({}).l>.6?0x141518:0xf6f6f6),z1=L/2-.12;
   for(const x of[-.19,.19]){k.topo([[x-.1,F.cab.a0+.02],[x+.1,F.cab.a0+.02],[x+.1,z1],[x-.1,z1]],m,{off:.006,n:[3,22]});k.topo([[x-.1,-L/2+.1],[x+.1,-L/2+.1],[x+.1,F.cab.c0-.06],[x-.1,F.cab.c0-.06]],m,{off:.006,n:[3,12]});k.teto([[x-.1,F.cab.c1+.02],[x+.1,F.cab.c1+.02],[x+.1,F.cab.a1-.02],[x-.1,F.cab.a1-.02]],m,{off:.006})}}
  else if(withDecal&&cfg.stick&&cfg.stick!=='none'){const m=new THREE.MeshStandardMaterial({map:decalTex(cfg.stick),transparent:true,depthWrite:false,roughness:.4});k.l([k.zr+.42,.36,k.zf-.42,.36+(F.ee-.84)*.24],m,{off:.02,n:[20,6]})}
  if(cfg.turbo){k.f([-.42,.2,.42,.32],MC.aluminio,{off:.05,th:1,n:[10,2]});for(let i=0;i<4;i++)k.f([-.42,.215+i*.028,.42,.22+i*.028],MC.preto,{off:.056,um:1,n:[8,1]});sc.add(MC.aluminio,cil(.055,.055,.2,-W*.27,.24,-L/2-.03,16,Math.PI/2));sc.add(MC.fundo,cil(.047,.047,.205,-W*.27,.24,-L/2-.034,14,Math.PI/2))}
 };
 montaForma(F,cfg,sc,mats,qual);F.det=D;
 if(id==='santana'||id==='uno')sc.add(MC.preto,cil(.0025,.004,.55,0,F.cab.H+.2,F.cab.c1+.12,5,-.55));
 sc.em(body);body.traverse(o=>{if(o.material===MC.fundo||o.material&&o.material.transparent)o.castShadow=false});
 let flame=null;
 if(cfg.ft){flame=new THREE.Group();flame.position.set((id==='santana'?.5:-W*.27),.24,-L/2-.12);
  const cone=(r,h,col,op)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,10,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.z=-h/2;flame.add(m)};
  cone(.12,.7,0xff5a00,.85);cone(.08,.45,0xffd23a,.95);cone(.045,.25,0x8fc8ff,1);flame.visible=false;body.add(flame)}
 // rodas: Chevette com a face alinhada ao para-lama; as outras um pouco para dentro
 const zf=L/2-F.fo,zr=zf-F.ee,est=cfg.rim==='orig'||!cfg.rim?RODA_ORIG[id]||'cinco':cfg.rim,wheels=[],lw=(CAR[id].hp>250?.255:id==='chevette'?.21:.19),R=F.R,rente=id==='chevette'?.004:id==='fusca'?.0:.03;
 for(const [z,front] of[[zf,true],[zr,false]])for(const s of[1,-1]){
  const src=geoRoda(est,Math.min(cfg.size||14,19),R,lw,qual,CAR[id].hp>250),lado=new THREE.Group(),g=new THREE.Group(),w=src.clone();if(s<0)w.rotation.y=Math.PI;lado.add(w);g.add(lado);g.position.set(s*(W/2-lw/2-rente+(F.fl||0)*.6),R,z);car.add(g);
  wheels.push({g,spin:w.children[w.children.length-1],front,sg:s});
 }
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(W*1.35,L*1.16),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.02;sh.renderOrder=1;car.add(sh);
 body.position.y=(cfg.susp||0)/100;car.userData={flame,body,wheels,L,W,baseY:body.position.y,mats,ee:F.ee,zf,zr,R};
 return car;
}
FORMAS.a3={...FORMAS.gol,L:4.15,W:1.74,ee:2.55,R:.31};FORMAS.kadett={...FORMAS.gol,L:4,W:1.68,ee:2.52,R:.29};FORMAS.saveiro={...FORMAS.gol,L:4.3,W:1.66,ee:2.67,R:.29};
// Royale: perua da mesma base do Santana (teto até a traseira)
FORMAS.royale={...FORMAS.santana,L:4.6,ft:0,cab:{...FORMAS.santana.cab,c1:-1.86,c0:-2.2,H:1.44},vid:{...FORMAS.santana.vid,b:[-.25,-1.05]},
 // frente e traseira de Ford (referência visual: Versailles 93), perua de duas portas
 det(k){const M=k.M,oval=mat(0x123a8c),az=(fn,x,y)=>{fn([x-.062,y-.026,x+.062,y+.026],M.cromo,{off:.014,k:1,n:[12,8],um:1});fn([x-.055,y-.02,x+.055,y+.02],oval,{off:.019,k:1,n:[12,8],um:1})};
  k.f([[-.4,.59],[.4,.59],[.36,.645],[-.36,.645]],M.preto,{off:.006,n:[12,2]});k.f([-.385,.612,.385,.622],M.plast,{off:.014,th:1,n:[12,1]});az(k.f,0,.69);
  k.f([[.42,.575],[.7,.575],[.7,.715],[.4,.69]],k.mats.farol,{off:.01,th:1,n:[7,4]});k.f([[.705,.575],[.86,.58],[.83,.725],[.705,.715]],M.ambar,{off:.009,th:1,n:[7,3]});
  k.parachoque(1,.24,.545,M.plast,{off:.055,nv:5});k.parachoque(1,.5,.515,M.cromo,{off:.06});k.f([-.5,.27,.5,.34],M.grade,{off:.062,n:[12,2]});k.farol(.6,.33,.045,{m:M.preto,off:.062,dom:.01});k.f([-.2,.375,.2,.475],M.placa,{off:.066,um:1});
  k.parachoque(-1,.25,.57,M.plast,{off:.06,nv:5});k.parachoque(-1,.525,.54,M.cromo,{off:.065});
  k.t([.66,.62,.88,.88],k.mats.lant,{off:.012,th:1,n:[7,5]});k.t([.66,.8,.88,.88],M.ambar,{off:.017,n:[7,1]});k.t([.66,.7,.88,.74],M.branca,{off:.017,n:[7,1]});k.t([-.2,.66,.2,.78],M.placa,{off:.012,um:1});az(k.t,0,.86);
  k.l([-1.95,.5,1.9,.56],M.plast,{off:.014,th:1,n:[44,1]});
  k.lin([[1.0,.86],[1.01,.6],[.98,.24]]);k.lin([[-.25,.9],[-.25,.24]]);k.lin([[.98,.24],[-.25,.24]]);k.macaneta(-.06,.8);k.retrovisor(.8,1.02,M.plast);k.escape(.5,.23);k.texto('ROYALE',.52,.92,.2);k.texto('GHIA',-.52,.92,.13)}};
Object.assign(RODA_ORIG,{a3:'cinco',kadett:'cinco',saveiro:'orbital',royale:'multi'});if(!RIMS.some(r=>r[0]==='orbital'))RODA_ORIG.saveiro=RODA_ORIG.gol;
FORMAS.e30={...FORMAS.m3,L:4.36,W:1.74,ee:2.59,fo:.77,R:.312};RODA_ORIG.e30='multi';
CARS.forEach(c=>{const f=FORMAS[c.id];c.L=f.L;c.W=f.W});
function luzesCarro(car,farol,freio){const m=car.userData.mats;m.farol.emissiveIntensity=farol?1.5:.12;m.lant.emissiveIntensity=freio?2.2:farol?.7:.12}
