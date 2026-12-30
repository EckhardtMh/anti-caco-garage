'use strict';
/* ========== MAPA ========== */
const world=new THREE.Scene();
const hemi=new THREE.HemisphereLight(0xffffff,0x445533,.8),sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(200,300,100);world.add(hemi,sun);
const LINES=[-360,-180,0,180,360],ALL=[-540,-360,-180,0,180,360,540];
const halfW=v=>Math.abs(v)===540?14:v===0?13:8;
const solids=[],circles=[];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
let winMats=[],lampMat,poolMesh,shopMat,grassTufts,skyMesh;
/* ----- texturas desenhadas em código ----- */
const TX={
 asfalto:()=>rep(canvasTex(1024,1024,(c,w,h)=>{c.fillStyle='#4a4b4e';c.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){const x=R2(0,w),y=R2(0,h),r=R2(40,150),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%2?'rgba(24,25,27,.2)':'rgba(130,130,128,.12)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
  speck(c,w,h,70000,['#3a3b3e','#5c5d60','#434447','#6d6e70','#333437','#808082'],2.4);
  for(let i=0;i<1;i++){const x=R2(60,w-300),y=R2(60,h-300),a=R2(90,240),b=R2(60,200);c.fillStyle='rgba(28,29,31,.3)';c.fillRect(x,y,a,b);c.strokeStyle='rgba(12,12,13,.35)';c.lineWidth=4;c.strokeRect(x,y,a,b)}
  c.lineCap='round';for(let i=0;i<7;i++){let x=R2(60,w-60),y=R2(60,h-60),a=R2(0,6.3);c.strokeStyle=i%3?'rgba(16,16,18,.55)':'rgba(10,10,11,.85)';c.lineWidth=i%3?1.6:4;c.beginPath();c.moveTo(x,y);for(let k=0;k<14;k++){a+=R2(-.6,.6);x+=Math.cos(a)*18;y+=Math.sin(a)*18;c.lineTo(x,y)}c.stroke()}})),
 // paralelepípedo: fiadas de pedras de basalto com junta escura (8 m por repetição)
 pedra:()=>rep(canvasTex(1024,1024,(c,w,h)=>{c.fillStyle='#37342f';c.fillRect(0,0,w,h);const H=20.48,cs=['#77756f','#86837c','#6a6863','#7d776c','#8f8b83','#625f5a','#746b60'];
  for(let j=0;j<50;j++){let x=-R2(0,30);while(x<w){const l=R2(24,38);c.fillStyle=cs[R2(0,cs.length)|0];for(const X of[x,x+w])if(X<w&&X+l>0){c.beginPath();c.ellipse(X+l/2,j*H+H/2,l/2+1.5,H/2+1.2,0,0,7);c.save();c.clip();c.fillRect(X+1.6,j*H+1.6,l-3.2,H-3.2);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(X+3,j*H+2.5,l-7,4);c.fillStyle='rgba(0,0,0,.16)';c.fillRect(X+3,j*H+H-6,l-7,4);c.restore();c.fillStyle=cs[R2(0,cs.length)|0]}x+=l}}
  for(let i=0;i<40;i++){const x=R2(0,w),y=R2(0,h),r=R2(50,170),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%2?'rgba(20,18,15,.28)':'rgba(170,160,145,.12)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}})),
 tinta:()=>TX._t||(TX._t=rep(canvasTex(256,256,(c,w,h)=>{c.fillStyle='rgba(255,255,255,.93)';c.fillRect(0,0,w,h);c.globalCompositeOperation='destination-out';for(let i=0;i<2600;i++){c.fillStyle='rgba(0,0,0,'+R2(.2,.9)+')';c.fillRect(R2(0,w),R2(0,h),R2(1,5),R2(1,4))}}))),
 grama:()=>rep(canvasTex(512,512,(c,w,h)=>{c.fillStyle='#4d6b34';c.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){const x=R2(0,w),y=R2(0,h),r=R2(25,80),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,['rgba(120,160,60,.3)','rgba(40,85,35,.35)','rgba(150,140,70,.22)'][i%3]);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
  const cols=['#5a7d3c','#41602e','#6b8c46','#4c6f36','#86964f','#37512a'];c.lineWidth=1.3;
  for(let i=0;i<9000;i++){const x=R2(0,w),y=R2(0,h);c.strokeStyle=cols[i%6];c.beginPath();c.moveTo(x,y);c.lineTo(x+R2(-3,3),y-R2(3,9));c.stroke()}})),
 calcada:()=>rep(canvasTex(256,256,(c,w,h)=>{const n=6,s=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=Math.floor(R2(152,176));c.fillStyle=`rgb(${v},${v-2},${v-8})`;c.fillRect(i*s,j*s,s,s)}
  speck(c,w,h,2600,['#8a8880','#bab7ae','#9c9a92']);c.strokeStyle='#77756e';c.lineWidth=2;for(let i=0;i<=n;i++){c.beginPath();c.moveTo(i*s,0);c.lineTo(i*s,h);c.moveTo(0,i*s);c.lineTo(w,i*s);c.stroke()}})),
 telha:()=>rep(canvasTex(128,128,c=>{c.fillStyle='#a8492e';c.fillRect(0,0,128,128);for(let j=0;j<8;j++)for(let i=0;i<9;i++){const x=i*16-(j%2)*8,y=j*16;c.fillStyle=['#b7533340','#c4603a','#a3432a','#b85233'][(i+j*3)%4];c.beginPath();c.moveTo(x,y);c.lineTo(x+15,y);c.lineTo(x+15,y+10);c.arc(x+7.5,y+10,7.5,0,Math.PI);c.fill();c.strokeStyle='#6e2b1c';c.stroke()}})),
 concreto:()=>rep(canvasTex(128,64,c=>{c.fillStyle='#b9b7b0';c.fillRect(0,0,128,64);speck(c,128,64,700,['#9d9b95','#cfcdc6']);for(let i=0;i<4;i++){c.fillStyle=i%2?'#eee':'#c92a22';c.fillRect(i*32,0,32,18)}c.fillStyle='#8a8882';c.fillRect(0,56,128,8);c.fillRect(0,0,2,64)}))
};
// 5 estilos de fachada: 4 janelas x 4 andares. modo: 0 cor, 1 luz acesa, 2 vidro (reflexo)
function fachada(tipo,modo){
 let sd=31+tipo*97;const q=()=>(sd=(sd*16807)%2147483647)/2147483647;
 return rep(canvasTex(1024,1024,c=>{const lit=modo===1,ms=modo===2,wall=lit?'#000':ms?'#00f000':['#ece7dc','#aeb7bf','#a9573f','#f3ecdd','#d9d4c8','#f1eee6','#efe6d6'][tipo];c.fillStyle=wall;c.fillRect(0,0,1024,1024);
  if(modo===0){
   if(tipo===2)for(let y=0;y<1024;y+=14)for(let x=-40;x<1024;x+=44){c.fillStyle=['#a95a42','#9c4e38','#b5654b','#a35540'][Math.floor(q()*4)];c.fillRect(x+(y/14%2)*22,y,42,12)}
   else speck(c,1024,1024,9000,['rgba(0,0,0,.05)','rgba(255,255,255,.12)'],3);
   for(let i=0;i<46;i++){const x=q()*1024,h=60+q()*420,y=q()*1024,g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(50,45,38,.2)');g.addColorStop(1,'rgba(50,45,38,0)');c.fillStyle=g;c.fillRect(x,y,4+q()*26,h)}}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*256,y=j*256,on=q()<.42,cort=q(),tom=['#ffd9a0','#ffe9c9','#d9ecff','#ffc27a'][Math.floor(q()*4)],ar=q()<.3;
   const v=(a,b,w,h)=>{if(lit){if(on){c.fillStyle=tom;c.fillRect(a,b,w,h);c.fillStyle='rgba(0,0,0,.45)';if(cort<.6)c.fillRect(a,b,w*cort,h)}return}if(ms){c.fillStyle='#002040';c.fillRect(a,b,w,h);return}
    const g=c.createLinearGradient(a,b,a+w*.4,b+h);g.addColorStop(0,'#3d4c59');g.addColorStop(.5,'#1d2831');g.addColorStop(1,'#2b3843');c.fillStyle=g;c.fillRect(a,b,w,h);if(cort<.55&&tipo!==1){c.fillStyle='rgba(222,214,198,.55)';c.fillRect(a,b,w*(.18+cort*.5),h);c.fillRect(a+w*.86,b,w*.14,h)}c.fillStyle='rgba(0,0,0,.4)';c.fillRect(a,b,w,10);c.fillRect(a,b,7,h)};
   const f=(k,a,b,w,h)=>{if(modo===0){c.fillStyle=k;c.fillRect(a,b,w,h)}};
   if(tipo===0){f('#bdb6a8',x+34,y+34,188,170);v(x+44,y+44,168,152);f('#d8d6d0',x+124,y+44,8,152);f('#8f8a80',x+14,y+196,228,14);f('rgba(0,0,0,.28)',x+14,y+210,228,20);for(let k=18;k<240;k+=15)f('#4c4a47',x+k,y+150,3,48);f('#3f3d3b',x+14,y+147,228,6);f('#cfc9bc',x,y+246,256,10)}
   if(tipo===1){v(x+3,y+3,250,200);f('#76828d',x,y+203,256,53);f('#8e9aa5',x,y+203,256,5);f('#55606a',x+126,y+3,4,200);f('#55606a',x,y,3,256)}
   if(tipo===2){f('#e6dcc7',x+58,y+40,140,186);v(x+68,y+50,120,164);f('#e6dcc7',x+125,y+50,6,164);f('#e6dcc7',x+68,y+118,120,6);f('#cbbfa6',x+48,y+218,160,14);f('rgba(0,0,0,.3)',x+48,y+232,160,8)}
   if(tipo===3){f('#fff',x+72,y+60,112,140);v(x+80,y+68,96,124);f('#f4f4f0',x+125,y+68,6,124);f('#f4f4f0',x+80,y+126,96,5);f('#c9c0ae',x+62,y+200,132,12);f('rgba(0,0,0,.25)',x+62,y+212,132,9);for(let k=88;k<176;k+=14)f('#3b3b3d',x+k,y+68,2,124)}
   if(tipo===4){f('#b9b3a6',x,y+226,256,30);v(x+10,y+40,110,178);v(x+150,y+76,84,96);f('#5b5f63',x+62,y+40,5,178);f('#efece4',x+142,y+68,100,8);f('#efece4',x+142,y+172,100,8);f('rgba(160,190,200,.35)',x+4,y+150,124,76);f('#7b7f83',x+4,y+146,124,5)}
   if(tipo===5){f('#c9ccce',x+44,y+76,168,120);v(x+50,y+82,156,108);f('#c9ccce',x+125,y+82,6,108);f('#d8d2c5',x+36,y+196,184,10);f('rgba(0,0,0,.22)',x+36,y+206,184,8);if(q()<.5)for(let k=58;k<204;k+=12)f('#e9e9e6',x+k,y+82,2.5,108)}
   if(tipo===6){const vz=['#6b4a2e','#2f5a45','#7a3328','#4a5a6b'][i];f('#fff',x+88,y+64,80,134);v(x+94,y+70,68,122);f('#f4f4f0',x+126,y+70,4,122);f(vz,x+44,y+64,42,134);f(vz,x+170,y+64,42,134);for(let k=70;k<194;k+=9){f('rgba(0,0,0,.28)',x+48,y+k,34,3);f('rgba(0,0,0,.28)',x+174,y+k,34,3)}f('#b9ab95',x+40,y+198,176,10)}
   if(ar&&tipo!==1){f('#d9dadb',x+196,y+206,46,28);f('#8d9093',x+202,y+211,24,18);f('rgba(0,0,0,.3)',x+196,y+234,46,6)}}
 },modo===2));
}
const LOJAS=[['PADARIA','#b3541e'],['MERCADO','#1f7a3d'],['AUTO PEÇAS','#1d4e9e'],['BORRACHARIA','#222'],['AÇAÍ','#6b2a7a'],['LANCHES','#c22a2a'],['FARMÁCIA','#0f8a8a'],['OFICINA','#d18a00']];
function vitrines(lit){
 return rep(canvasTex(4096,256,c=>{c.scale(2,2);LOJAS.forEach(([n,cor],i)=>{const x=i*256;
  c.fillStyle=lit?'#000':'#cfc8bb';c.fillRect(x,0,256,128);
  c.fillStyle=lit?cor:cor;c.fillRect(x+8,6,240,30);if(!lit){speck(c,256,128,40,['rgba(0,0,0,.05)'],3)}c.fillStyle='#fff';c.font='700 24px "Barlow Condensed",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x+128,22);
  if(!lit){for(let k=0;k<8;k++){c.fillStyle=k%2?'#f4f1ea':cor;c.fillRect(x+8+k*30,40,30,14);c.beginPath();c.arc(x+23+k*30,54,15,0,Math.PI);c.fill()}}
  const g=lit?'#ffe2a8':'#4d6c86';c.fillStyle=g;c.fillRect(x+16,68,90,48);c.fillRect(x+150,68,90,48);c.fillStyle=lit?'#c9a668':'#5a3b28';c.fillRect(x+114,66,28,62);
  if(!lit){c.fillStyle='rgba(255,255,255,.25)';c.fillRect(x+22,68,14,48);c.fillRect(x+160,68,14,48);c.fillStyle='#8e887d';c.fillRect(x,120,256,8);c.fillRect(x,0,4,128)}
 })}));
}
/* ----- junta geometrias estáticas em poucas malhas ----- */
const bins=new Map();
function add(material,geo,color=0xffffff){
 const g=geo.index?geo.toNonIndexed():geo;let b=bins.get(material);if(!b)bins.set(material,b={p:[],n:[],u:[],c:[]});
 const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,col=cor(color);
 for(let i=0;i<P.count;i++){b.p.push(P.getX(i),P.getY(i),P.getZ(i));b.n.push(N.getX(i),N.getY(i),N.getZ(i));b.u.push(U?U.getX(i):0,U?U.getY(i):0);b.c.push(col.r,col.g,col.b)}
 g.dispose();if(g!==geo)geo.dispose();
}
function flush(){
 for(const [material,b] of bins){const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
  const m=new THREE.Mesh(g,material);m.receiveShadow=true;m.castShadow=!material.userData.semSombra;world.add(m)}
 bins.clear();
}
const boxG=(w,h,d,x,y,z,ry=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);g.translate(x,y,z);return g};
const cylG=(r1,r2,h,x,y,z,seg=8)=>{const g=new THREE.CylinderGeometry(r1,r2,h,seg);g.translate(x,y,z);return g};
function quads(list,material,y){ // [cx,cz,w,d]
 const p=[],uv=[],n=[],idx=[];
 list.forEach(([x,z,w,d],i)=>{p.push(x-w/2,y,z-d/2, x+w/2,y,z-d/2, x-w/2,y,z+d/2, x+w/2,y,z+d/2);uv.push((x-w/2)/8,(z-d/2)/8,(x+w/2)/8,(z-d/2)/8,(x-w/2)/8,(z+d/2)/8,(x+w/2)/8,(z+d/2)/8);for(let k=0;k<4;k++)n.push(0,1,0);const a=i*4;idx.push(a,a+2,a+1,a+1,a+2,a+3)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(idx);
 const m=new THREE.Mesh(g,material);m.receiveShadow=true;world.add(m);return m;
}
function instanced(geo,material,list,cast=true,tints){
 const m=new THREE.InstancedMesh(geo,material,list.length),d=new THREE.Object3D(),col=new THREE.Color();
 list.forEach(([x,y,z,s=1,ry=0],i)=>{d.position.set(x,y,z);d.scale.setScalar(s);d.rotation.y=ry;d.updateMatrix();m.setMatrixAt(i,d.matrix);if(tints)m.setColorAt(i,cor(tints[(i*7+3)%tints.length]))});
 m.frustumCulled=false;m.castShadow=cast;world.add(m);return m;
}
function placaTex(tipo){
 return canvasTex(128,128,c=>{c.textAlign='center';c.textBaseline='middle';c.lineWidth=10;
  if(tipo==='pare'){c.fillStyle='#c8161d';c.strokeStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;c.lineTo(64+Math.cos(a)*62,64+Math.sin(a)*62)}c.closePath();c.fill();c.lineWidth=5;c.stroke();c.fillStyle='#fff';c.font='700 38px sans-serif';c.fillText('PARE',64,67)}
  else if(tipo==='pedestre'){c.fillStyle='#f6c700';c.strokeStyle='#111';c.lineWidth=5;c.beginPath();[[64,3],[125,64],[64,125],[3,64]].forEach(p=>c.lineTo(...p));c.closePath();c.fill();c.stroke();c.fillStyle='#111';c.beginPath();c.arc(68,36,8,0,7);c.fill();c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(66,48);c.lineTo(60,74);c.lineTo(46,96);c.moveTo(60,74);c.lineTo(76,84);c.lineTo(80,98);c.moveTo(48,66);c.lineTo(64,54);c.lineTo(82,66);c.stroke()}
  else{c.fillStyle='#fff';c.beginPath();c.arc(64,64,60,0,7);c.fill();c.strokeStyle='#c8161d';c.beginPath();c.arc(64,64,54,0,7);c.stroke();c.fillStyle='#111';if(tipo==='E'){c.font='700 66px sans-serif';c.fillText('E',64,68);c.strokeStyle='#c8161d';c.beginPath();c.moveTo(26,26);c.lineTo(102,102);c.stroke()}else{c.font='700 52px sans-serif';c.fillText(tipo,64,60);c.font='700 18px sans-serif';c.fillText('km/h',64,94)}}
 });
}
const textoTex=(w,h,bg,linhas)=>canvasTex(w,h,c=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=Math.max(3,h*.03);c.strokeRect(5,5,w-10,h-10);c.textAlign='center';c.textBaseline='middle';
 for(const [t,y,s,cor] of linhas){c.fillStyle=cor||'#fff';c.font=`italic 800 ${s}px "Barlow Condensed",system-ui,sans-serif`;c.fillText(t,w/2,y,w-24)}});

// carros parados junto ao meio-fio: poucas malhas instanciadas
const ESTAC=[];
function filtraEstacionados(x,z,some){ // detalhado até 140 m; depois uma silhueta simples
 for(const q of ESTAC){let n=0;if(!some)for(const c of q.l){const d=Math.hypot(c.x-x,c.z-z);if(q.longe?d<140||d>750:d>=140)continue;q.m.setMatrixAt(n,c.mt);if(c.cor)q.m.setColorAt(n,c.cor);n++}q.m.count=n;q.m.visible=n>0;q.m.instanceMatrix.needsUpdate=true;if(q.m.instanceColor)q.m.instanceColor.needsUpdate=true}
}
function estacionados(solids,rnd,lista){
 const ids=['gol','uno','chevette','santana','fusca','civic'],cores=[0xb8bcc0,0xe8e8e6,0x1b1d20,0x6d1f22,0x24415f,0x7f858b,0xd6d2c4];
 const pos=lista||[];if(!lista)for(const v of[-360,-180,180,360])for(let p=-500;p<500;p+=9){if(ALL.some(q=>Math.abs(p-q)<30)||rnd()>.14)continue;const s=rnd()<.5?1:-1,o=v+s*(halfW(v)-1.05);pos.push(rnd()<.5?[o,p,s>0?0:Math.PI,1]:[p,o,s>0?-Math.PI/2:Math.PI/2,0])}
 const d=new THREE.Object3D();ids.forEach((id,k)=>{const L=pos.filter((_,i)=>i%ids.length===k),c=makeCar(id,{...defCfg(id),ft:0,color:'#ffffff'},false,false);c.updateMatrixWorld(true);
  c.traverse(o=>{if(!o.isMesh)return;const pint=o.material===c.userData.mats.pintura,mt=pint?new THREE.MeshStandardMaterial({color:0xffffff,roughness:.28,metalness:.2,side:o.material.side}):o.material,m=new THREE.InstancedMesh(o.geometry,mt,L.length);
   L.forEach(([x,z,h,,y=0,pt=0],i)=>{d.rotation.order='YXZ';d.position.set(x,y,z);d.rotation.set(pt,h,0);d.updateMatrix();m.setMatrixAt(i,d.matrix.clone().multiply(o.matrixWorld));if(pint)m.setColorAt(i,cor(cores[(i*5+k*3)%cores.length]))});m.frustumCulled=false;m.castShadow=!mt.transparent&&pint;m.receiveShadow=false;world.add(m);
   if(lista)ESTAC.push({m,l:L.map(([x,z],i)=>{const M=new THREE.Matrix4();m.getMatrixAt(i,M);return{x,z,mt:M,cor:pint?cor(cores[(i*5+k*3)%cores.length]):null}})})});
  if(lista){const g=new THREE.BoxGeometry(1,1,1,1,2,1),a=g.attributes.position,W=FORMAS[id].W,C=FORMAS[id].L;for(let i=0;i<a.count;i++){const y=a.getY(i)+.5,t=y>.9;a.setXYZ(i,a.getX(i)*W*(t?.74:1),y<.1?.28:t?1.38:.86,a.getZ(i)*C*(t?.5:1)-(t?.15:0))}g.computeVertexNormals();const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.4,metalness:.2}),L.length);m.frustumCulled=false;world.add(m);
   ESTAC.push({longe:true,m,l:L.map(([x,z,h,,y=0,pt=0],i)=>{d.position.set(x,y,z);d.rotation.set(pt,h,0);d.updateMatrix();return{x,z,mt:d.matrix.clone(),cor:cor(cores[(i*5+k*3)%cores.length])}})})}
  for(const [x,z,,vert] of L){const a=FORMAS[id].W/2,b=FORMAS[id].L/2-.1;solids.push(vert?[x-a,z-b,x+a,z+b]:[x-b,z-a,x+b,z+a])}});
}
(function buildWorld(){
 const L=(o)=>{const p={roughness:.9,metalness:0,...o};if(typeof p.color==='number')p.color=cor(p.color);if(typeof p.emissive==='number')p.emissive=cor(p.emissive);return new THREE.MeshStandardMaterial(p)};
 const chao=(tex,off=0)=>L({map:tex,polygonOffset:!!off,polygonOffsetFactor:off,polygonOffsetUnits:off});
 const grass=TX.grama(),walk=TX.calcada();
 quads([[0,0,1500,1500]],chao(grass),-.06);
 const walks=[],roads=[],white=[],yellow=[];
 for(const v of ALL){const h=halfW(v),len=1080+28;walks.push([v,0,h*2+8,len+8],[0,v,len+8,h*2+8])}
 quads(walks,chao(walk),-.02);
 for(const v of ALL){const h=halfW(v),len=1080+28;roads.push([v,0,h*2,len],[0,v,len,h*2])}
 {const ta=TX.asfalto(),m=chao(ta,-1);m.bumpMap=ta;m.bumpScale=.012;m.roughness=.86;quads(roads,m,0)}
 { // trilhas de roda escurecidas
  const g=[];for(const v of ALL){const h=halfW(v);for(const o of h>10?[-h*.75,-h*.25,h*.25,h*.75]:[-h/2,h/2])for(const d of[-.8,.8])for(let i=0;i<ALL.length-1;i++){const a=ALL[i]+halfW(ALL[i]),b=ALL[i+1]-halfW(ALL[i+1]);g.push([v+o+d,(a+b)/2,.55,b-a],[(a+b)/2,v+o+d,b-a,.55])}}
  quads(g,L({color:0x15161a,transparent:true,opacity:.2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),.01)}
 const guia=L({vertexColors:true});guia.userData.semSombra=true;
 for(const v of ALL)for(let i=0;i<ALL.length-1;i++){
  const a=ALL[i]+halfW(ALL[i])+3,b=ALL[i+1]-halfW(ALL[i+1])-3,h=halfW(v),mid=(a+b)/2,len=b-a;
  if(v===0){for(const o of[-.5,.5])yellow.push([v+o,mid,.22,len],[mid,v+o,len,.22])}
  for(let p=a+4;p<b-3;p+=10){
   if(v!==0)yellow.push([v,p,.22,4.5],[p,v,4.5,.22]);
   if(h>10)for(const o of[-h/2,h/2])white.push([v+o,p,.2,4],[p,v+o,4,.2]);
  }
  if(h>10)for(const o of[-h+.6,h-.6])white.push([v+o,mid,.2,len],[mid,v+o,len,.2]);
  for(const e of[a-1,b+1])for(let k=-h+1.5;k<h-1;k+=2.2)white.push([v+k,e,1,2.4],[e,v+k,2.4,1]);
  // meio-fio
  for(const s of[-1,1]){add(guia,boxG(.3,.14,len+6,v+s*(h+.15),.07,mid),0xb4b2aa);add(guia,boxG(len+6,.14,.3,mid,.07,v+s*(h+.15)),0xb4b2aa)}
 }
 const paintL=c=>L({color:c,map:TX.tinta(),transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 world.userData.marks=[quads(white,paintL(0xe4e4e0),.02),quads(yellow,paintL(0xf0b820),.02)];
 // bueiros
 const tampa=canvasTex(64,64,c=>{c.fillStyle='#25262a';c.beginPath();c.arc(32,32,30,0,7);c.fill();c.strokeStyle='#55575d';c.lineWidth=3;for(const r of[26,17,8]){c.beginPath();c.arc(32,32,r,0,7);c.stroke()}});
 const tg=new THREE.PlaneGeometry(1.1,1.1);tg.rotateX(-Math.PI/2);
 instanced(tg,L({map:tampa,transparent:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),ALL.flatMap(v=>Array.from({length:11},(_,i)=>{const p=-500+i*100+rnd()*30;return i%2?[v+3,.015,p]:[p,.015,v-3]})),false);

 // muretas de proteção
 const conc=TX.concreto(),muro=L({map:conc,vertexColors:true});
 function wall(x,z,w,d,h){
  const g=new THREE.BoxGeometry(w,h,d),U=g.attributes.uv,len=Math.max(w,d);for(let i=0;i<U.count;i++){const f=Math.floor(i/4);U.setX(i,U.getX(i)*((f<2?d:w)>2?len/8:.15))}g.translate(x,h/2,z);
  add(muro,g);add(muro,boxG(w>d?w:w+.35,.22,d>w?d:d+.35,x,.11,z),0xaaa89f);solids.push([x-w/2,z-d/2,x+w/2,z+d/2]);
 }
 const E=557;wall(0,E,E*2,1.2,1.3);wall(0,-E,E*2,1.2,1.3);wall(E,0,1.2,E*2,1.3);wall(-E,0,1.2,E*2,1.3);
 const cuts=[-523,...LINES.flatMap(v=>[v-halfW(v)-5,v+halfW(v)+5]),523];
 for(let i=0;i<cuts.length;i+=2){const a=cuts[i],b=cuts[i+1],m=(a+b)/2,l=b-a;for(const s of[-523,523]){wall(m,s,l,.7,.8);wall(s,m,.7,l,.8)}}

 // construções
 winMats=[0,1,2,3,4,5,6].map(t=>{const g=fachada(t,2),m=fachada(t,0);return L({map:m,emissiveMap:fachada(t,1),emissive:0x000000,vertexColors:true,roughness:1,metalness:1,roughnessMap:g,metalnessMap:g,bumpMap:g,bumpScale:-.05})});
 shopMat=L({map:vitrines(false),emissiveMap:vitrines(true),emissive:0x000000,vertexColors:true});
 const vidroSac=new THREE.MeshStandardMaterial({color:cor(0x8fb0b8),transparent:true,opacity:.42,roughness:.08,metalness:.3,vertexColors:true});vidroSac.userData.semSombra=true;const liso=L({vertexColors:true}),telhado=L({map:TX.telha(),vertexColors:true,side:THREE.DoubleSide});
 const trees=[],bushes=[],tufts=[],parks=[],paths=[],benches=[];
 function walls(material,x,z,w,d,y,h,col,un,vh,off=0){ // 4 paredes com textura repetida
  const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y+h/2,z);const U=g.attributes.uv,I=g.index.array,keep=[];
  for(let i=0;i<U.count;i++){const f=Math.floor(i/4),sw=f<2?d:w;U.setXY(i,(off+U.getX(i)*Math.max(1,Math.round(sw/un)))/(material===shopMat?8:4),material===shopMat?U.getY(i):U.getY(i)*Math.max(1,Math.round(h/vh))/4)}
  for(let k=0;k<I.length;k+=3){const f=Math.floor(I[k]/4);if(f!==2&&f!==3)keep.push(I[k],I[k+1],I[k+2])}
  g.setIndex(keep);add(material,g,col);
 }
 function predio(x,z,w,d,h,col,tipo){
  const loja=rnd()<.75;
  if(loja){walls(shopMat,x,z,w+.3,d+.3,0,3.6,0xffffff,6,3.6,Math.floor(rnd()*8));add(liso,boxG(w+1.1,.22,d+1.1,x,3.7,z),0x77746c)}
  walls(winMats[tipo],x,z,w,d,loja?3.6:0,h,tipo===1?[0xffffff,0xbfe6e0,0xc7d8ff,0xe8d9ff][Math.floor(rnd()*4)]:col,3.2,3.2);
  const top=(loja?3.6:0)+h;
  add(liso,boxG(w,.2,d,x,top,z),0x77747a);
  for(const s of[-1,1]){add(liso,boxG(w+.35,.7,.35,x,top+.35,z+s*d/2),0xd8d3c8);add(liso,boxG(.35,.7,d+.35,x+s*w/2,top+.35,z),0xd8d3c8)}
  if(rnd()<.7){const tx=x+(rnd()-.5)*w*.5,tz=z+(rnd()-.5)*d*.5;add(liso,cylG(1.3,1.3,1.8,tx,top+1.7,tz,12),0x2f6fc4);add(liso,cylG(.2,1.4,.5,tx,top+2.85,tz,12),0x2a62ad);for(const s of[-.8,.8])add(liso,boxG(.2,.9,1.8,tx+s,top+.5,tz),0x55565c)}
  for(let i=0;i<2;i++)if(rnd()<.6)add(liso,boxG(1.4,.8,1,x+(rnd()-.5)*w*.6,top+.5,z+(rnd()-.5)*d*.6),0xb8bcc2);
  if(h>30){add(liso,boxG(w*.5,3,d*.5,x,top+1.5,z),0xbdb8ae);add(liso,cylG(.08,.14,7,x,top+6.5,z,6),0x999999)}
  if(tipo!==1&&tipo!==2&&rnd()<.6){const lado=rnd()<.5?1:-1,n=Math.min(9,Math.floor(h/3.2)),bw=Math.min(w*.42,6.4),bx=x+(rnd()<.5?-1:1)*w*.22;for(let i=1;i<n;i++){const y=(loja?3.6:0)+i*3.2;add(liso,boxG(bw,.16,1.3,bx,y,z+lado*(d/2+.65)),0xcfcabf);add(vidroSac,boxG(bw,.95,.05,bx,y+.55,z+lado*(d/2+1.27)),0xffffff);for(const s of[-1,1])add(vidroSac,boxG(.05,.95,1.25,bx+s*bw/2,y+.55,z+lado*(d/2+.65)),0xffffff)}}
  solids.push([x-w/2,z-d/2,x+w/2,z+d/2]);
 }
 function casa(x,z,w,d,col){
  const h=rnd()<.5?3.2:6.4;walls(winMats[3],x,z,w,d,0,h,col,3.2,3.2);
  const rh=Math.min(w,d)*.3,alongX=w>d,A=(alongX?w:d)/2+.5,B=(alongX?d:w)/2+.6;
  const P=(a,y,b)=>alongX?[x+a,y,z+b]:[x+b,y,z+a],tri=(pts,uv,mat,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(mat,g,c)};
  for(const s of[-1,1]){const q=[P(-A,h,s*B),P(A,h,s*B),P(A,h+rh,0),P(-A,h+rh,0)],u=A/1.6,v=B/1.6;
   tri([q[0],q[1],q[2],q[0],q[2],q[3]],[0,0,u,0,u,v,0,0,u,v,0,v],telhado,0xffffff);
   tri([P(s*(A-.5),h,-B+.6),P(s*(A-.5),h,B-.6),P(s*(A-.5),h+rh*.86,0)],[0,0,1,0,.5,1],telhado.userData.gable||(telhado.userData.gable=L({vertexColors:true,side:THREE.DoubleSide})),col)}
  add(liso,boxG(.7,1.4,.7,x+w*.22,h+rh*.8,z+d*.15),0x9a5a45);
  const fz=rnd()<.5?1:-1;add(liso,boxG(1.3,2.3,.12,x,1.15,z+fz*(d/2+.05)),0x6b4126);add(liso,boxG(2.2,.15,1,x,2.55,z+fz*(d/2+.5)),0xa8492e);
  for(let i=0;i<5;i++)bushes.push([x+(rnd()-.5)*w,.35,z+(rnd()<.5?1:-1)*(d/2+.9),.6+rnd()*.5]);
  solids.push([x-w/2,z-d/2,x+w/2,z+d/2]);
 }
 const cols=[0xf3dfc0,0xdfe5ea,0xecd0bd,0xdde4d2,0xf6eed8,0xe4e0ea,0xe6c4a2,0xcfdfdf,0xffffff,0xf0ece2];
 const tuftArea=(x0,x1,z0,z1,n)=>{for(let i=0;i<n;i++)tufts.push([x0+rnd()*(x1-x0),0,z0+rnd()*(z1-z0),.7+rnd()*.8,rnd()*6])};
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  const x0=ALL[i]+halfW(ALL[i])+7,x1=ALL[i+1]-halfW(ALL[i+1])-7,z0=ALL[j]+halfW(ALL[j])+7,z1=ALL[j+1]-halfW(ALL[j+1])-7,mx=(x0+x1)/2,mz=(z0+z1)/2;
  const central=(i===2||i===3)&&(j===2||j===3),park=(i*3+j*5)%7===0||(i===2&&j===3);
  // canteiros de grama alta em volta da quadra
  tuftArea(x0-2.6,x1+2.6,z0-2.6,z0-1,45);tuftArea(x0-2.6,x1+2.6,z1+1,z1+2.6,45);tuftArea(x0-2.6,x0-1,z0,z1,45);tuftArea(x1+1,x1+2.6,z0,z1,45);
  if(park){parks.push([mx,mz,x1-x0,z1-z0]);paths.push([mx,mz,4,z1-z0+8],[mx,mz,x1-x0+8,4],[mx,mz,18,18]);
   for(let k=0;k<30;k++){const x=x0+4+rnd()*(x1-x0-8),z=z0+4+rnd()*(z1-z0-8);if(Math.abs(x-mx)<11||Math.abs(z-mz)<11)continue;trees.push([x,z,.8+rnd()*.7])}
   tuftArea(x0,x1,z0,z1,260);
   for(let k=0;k<40;k++){const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0);if(Math.abs(x-mx)>10&&Math.abs(z-mz)>10)bushes.push([x,.4,z,.7+rnd()*.8])}
   // chafariz e bancos
   add(liso,cylG(5,5.3,.9,mx,.45,mz,20),0xb9b4a8);add(liso,cylG(4.4,4.4,.1,mx,.93,mz,20),0x3f93c8);add(liso,cylG(.5,.8,2.4,mx,1.6,mz),0xcac5b8);add(liso,cylG(1.7,.6,.4,mx,2.9,mz,14),0xcac5b8);add(liso,cylG(.15,.45,1.3,mx,3.6,mz),0xbfe6ff);circles.push([mx,mz,5.3]);
   for(const [bx,bz,ry] of[[4,16,0],[-4,26,0],[16,4,1.57],[-26,-4,1.57],[4,-22,0]])benches.push([mx+bx,mz+bz,ry]);
   continue}
  const nx=3,nz=3,cw=(x1-x0)/nx,cd=(z1-z0)/nz;
  for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
   const cx=x0+cw*(a+.5),cz=z0+cd*(b+.5);
   if(a===1&&b===1){trees.push([cx,cz,1.3],[cx+6,cz-7,.9],[cx-8,cz+5,1]);tuftArea(cx-cw/2,cx+cw/2,cz-cd/2,cz+cd/2,70);continue}
   if(rnd()<.1){trees.push([cx,cz,1]);tuftArea(cx-cw/3,cx+cw/3,cz-cd/3,cz+cd/3,50);continue}
   const w=cw*(.6+rnd()*.28),d=cd*(.6+rnd()*.28),col=cols[Math.floor(rnd()*cols.length)];
   const resid=!central&&(i+j*2)%3===0;
   if(resid)casa(cx,cz,w*.72,d*.6,col);
   else predio(cx,cz,w,d,central?20+rnd()*45:7+rnd()*(rnd()<.2?28:11),col,central?[1,1,0,4,1][Math.floor(rnd()*5)]:[0,2,3,4,4][Math.floor(rnd()*5)]);
  }
 }
 quads(parks,chao(grass,-1),.02);quads(paths,chao(walk,-2),.03);
 for(const [x,z,ry] of benches){add(liso,boxG(2.4,.12,.7,x,.55,z,ry),0x8a5a32);add(liso,boxG(ry?.12:2.4,.6,ry?2.4:.12,x-(ry?.34:0),.95,z-(ry?0:.34)),0x8a5a32);add(liso,boxG(ry?.6:2,.5,ry?2:.6,x,.27,z),0x35373d);circles.push([x,z,1])}

 /* ----- calçadas: placas, semáforos, hidrantes, lixeiras ----- */
 const texPlacas={pare:placaTex('pare'),ped:placaTex('pedestre'),E:placaTex('E'),v60:placaTex('60'),v80:placaTex('80'),v110:placaTex('110')};
 const faces={},verso=[];
 const placa=(tipo,x,z,ry)=>{(faces[tipo]=faces[tipo]||[]).push([x,2.9,z,1,ry]);verso.push([x,2.9,z,1,ry+Math.PI]);add(liso,cylG(.07,.07,2.9,x,1.45,z,6),0x8d929c);circles.push([x,z,.12])};
 ALL.forEach((v,iv)=>{for(let i=0;i<ALL.length-1;i++){
  const h=halfW(v)+1.1,a=ALL[i]+halfW(ALL[i])+14,b=ALL[i+1]-halfW(ALL[i+1])-14,ring=Math.abs(v)===540;
  const t=ring?'v110':v===0?'v80':['v60','ped','E','v60'][(i+iv)%4],t2=ring?'v110':['ped','v60','pare','E'][(i+iv*2)%4];
  // tráfego pela direita
  if(v!==540){placa(t,v-h,a+8,Math.PI);placa(t,a+8,v+h,-Math.PI/2)}
  if(v!==-540){placa(t2,v+h,b-8,0);placa(t2,b-8,v-h,Math.PI/2)}
 }});
 const pg=new THREE.PlaneGeometry(1.15,1.15);
 for(const k in faces)instanced(pg,L({map:texPlacas[k],alphaTest:.5,emissive:0x333333,emissiveMap:texPlacas[k]}),faces[k],false);
 instanced(new THREE.CircleGeometry(.54,8),L({color:0x777b84}),verso,false);
 // nomes das ruas
 const nomes=['Anel Viário','R. das Oficinas','R. do Pistão','Av. Anti-Caco','R. da Turbina','R. do Carburador','Anel Viário'];
 const nomeMats=nomes.map(n=>new THREE.MeshBasicMaterial({map:textoTex(256,64,'#14549c',[[n,34,38]]),side:THREE.DoubleSide}));
 ALL.forEach((u,i)=>ALL.forEach((v,j)=>{if(Math.abs(u)===540||Math.abs(v)===540)return;const x=u+halfW(u)+1,z=v+halfW(v)+1;
  add(liso,cylG(.08,.08,3.6,x,1.8,z,6),0x8d929c);circles.push([x,z,.12]);
  add(nomeMats[i],boxG(.04,.45,1.8,x,3.55,z));add(nomeMats[j],boxG(1.8,.45,.04,x,3.05,z));
 }));
 // semáforos nas avenidas
 const luz=c=>new THREE.MeshBasicMaterial({color:cor(c),vertexColors:true});const verde=luz(0x35ff77),verm=luz(0xff3b30),apag=luz(0x3a3216);
 for(const u of LINES)for(const v of LINES){if(u!==0&&v!==0)continue;
  for(const [sx,sz] of[[-1,-1],[1,1]]){const x=u+sx*(halfW(u)+1.6),z=v+sz*(halfW(v)+1.6);
   add(liso,cylG(.13,.17,5.6,x,2.8,z),0x3c4048);add(liso,boxG(3.6,.14,.14,x-sx*1.8,5.45,z),0x3c4048);
   const hx=x-sx*3.5;add(liso,boxG(.5,1.35,.45,hx,5,z),0x17181b);
   const g=(dy,m)=>add(m,boxG(.26,.26,.06,hx,5+dy,z+sz*.25));g(.42,sx<0?verm:apag);g(0,apag);g(-.42,sx<0?apag:verde);circles.push([x,z,.18]);
  }}
 // hidrantes e lixeiras
 for(const v of LINES)for(let p=-470;p<=470;p+=95){if(ALL.some(q=>Math.abs(p-q)<24))continue;const h=halfW(v)+1.3;
  add(liso,cylG(.22,.26,.7,v+h,.35,p),0xd2261c);add(liso,cylG(.05,.22,.25,v+h,.82,p),0xd2261c);add(liso,boxG(.62,.16,.16,v+h,.45,p),0xd2261c);circles.push([v+h,p,.25]);
  add(liso,cylG(.34,.28,.95,p+20,.5,v+h,10),0x1f7a46);add(liso,cylG(.38,.38,.1,p+20,1,v+h,10),0x145230);circles.push([p+20,v+h,.34])}
 // outdoors (marcas fictícias)
 const ads=[['#16181d',[['ANTI-CACO GARAGE',100,92,'#ffc21a'],['PREPARAÇÃO E ARRANCADA',190,40]]],['#b3261e',[['PNEUS TORQUE',105,88],['AGARRAM ATÉ NO 2-STEP',190,36]]],['#0f5f8a',[['POSTO BOA VIAGEM',105,76],['CAFÉ QUENTE 24 H',188,40]]],['#2c6b33',[['AUTO PEÇAS ZÉ',105,84],['DO CARBURADOR AO TURBO',190,34]]],['#111',[['FUELTECH',105,96,'#ff7a00'],['INJEÇÃO PROGRAMÁVEL',190,40]]]];
 const adMats=ads.map(([bg,l])=>{const t=textoTex(512,256,bg,l);return new THREE.MeshBasicMaterial({map:t,color:0xbbbbbb,vertexColors:true})});
 let n=0;for(let k=-450;k<=450;k+=150)for(const s of[-1,1])for(const eixo of[0,1]){const m=adMats[n++%adMats.length],p=k+(eixo?60:0),dist=s*566;
  const x=eixo?dist:p,z=eixo?p:dist,ry=eixo?-s*Math.PI/2:(s>0?Math.PI:0);
  const g=new THREE.PlaneGeometry(14,7);g.rotateY(ry);g.translate(x,7,z);add(m,g);
  const back=new THREE.PlaneGeometry(14,7);back.rotateY(ry+Math.PI);back.translate(x+(eixo?s*.1:0),7,z+(eixo?0:s*.1));add(liso,back,0x55585f);
  for(const o of[-5,5])add(liso,boxG(.4,4,.4,x+(eixo?s*.25:o),1.9,z+(eixo?o:s*.25)),0x4a4d55)}

 /* ----- vegetação ----- */
 for(let k=-520;k<=520;k+=22){if(LINES.some(v=>Math.abs(k-v)<22))continue;for(const s of[-1,1])trees.push([k,s*(576+rnd()*8),1.2+rnd()*.6],[s*(576+rnd()*8),k,1.2+rnd()*.6])}
 const jitter=(g,a)=>{const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=1+a*Math.sin(x*7.1+y*3.7)*Math.cos(z*5.3+y*2.1);P.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g};
 const tf=canvasTex(256,256,c=>{for(let i=0;i<620;i++){const a=R2(0,6.3),d=Math.sqrt(Math.random())*108,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d;c.save();c.translate(x,y);c.rotate(R2(0,6.3));const v=R2(.35,1);c.fillStyle=`rgb(${120*v+60|0},${135*v+70|0},${80*v+40|0})`;c.beginPath();c.ellipse(0,0,R2(7,13),R2(3,6),0,0,7);c.fill();c.restore()}});
 const folha=L({map:tf,alphaTest:.45,side:THREE.DoubleSide,roughness:.95});
 const tufoFolhas=(r,n)=>{const S=new Saco(),K={};for(let i=0;i<n;i++){const g=new THREE.PlaneGeometry(r*1.5,r*1.5),a=i*2.4,y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),px=Math.cos(a)*q*r*.62,py=y*r*.5,pz=Math.sin(a)*q*r*.62;g.rotateX(rnd()*3);g.rotateY(rnd()*6);g.translate(px,py,pz);const N=g.attributes.normal,P=g.attributes.position;for(let j=0;j<4;j++){const v=new THREE.Vector3(P.getX(j),P.getY(j)+r*.5,P.getZ(j)).normalize();N.setXYZ(j,v.x,v.y,v.z)}S.add(K,g)}const G=new THREE.Group();S.em(G,false);return G.children[0].geometry};
 const verdes=[0x9dc07a,0x8fb56c,0xb0c987,0x7da562,0xc2cf8c];
 instanced(new THREE.CylinderGeometry(.22,.4,3,7),L({color:0x5b4634}),trees.map(([x,z,s])=>[x,1.5*s,z,s]));
 const copas=trees.flatMap(([x,z,s],i)=>[[x,3.7*s,z,s,i],[x+1.2*s,3.1*s,z+.5*s,s*.68,i*2],[x-1*s,3.3*s,z-.8*s,s*.72,i*3],[x,4.9*s,z,s*.62,i*5]]);
 instanced(tufoFolhas(1.9,16),folha,copas,true,verdes);
 instanced(tufoFolhas(.8,8),folha,bushes,false,[0x9dc07a,0x7da562,0xb0c987]);
 trees.forEach(([x,z,s])=>circles.push([x,z,.4*s]));
 // coqueiros nas avenidas
 const palms=[];for(let p=-484;p<=500;p+=30){if(ALL.some(q=>Math.abs(p-q)<20))continue;for(const s of[-1,1]){const h=s*(halfW(0)+2.8);palms.push([h,0,p,.9+rnd()*.3,rnd()*6],[p,0,h,.9+rnd()*.3,rnd()*6])}}
 const tronco=new THREE.CylinderGeometry(.18,.34,8,7,6);{const P=tronco.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i)+4;P.setY(i,y);P.setX(i,P.getX(i)+y*y*.008)}tronco.computeVertexNormals()}
 instanced(tronco,L({color:0x8a7152}),palms);
 const copa=new THREE.BufferGeometry();{const v=[];for(let i=0;i<8;i++){const a=i/8*6.283,c=Math.cos(a),s=Math.sin(a);let prev=null;
   for(let k=0;k<=5;k++){const t=k/5,r=t*3.6,y=8+Math.sin(t*2.6)*1.1-t*t*1.2,w=Math.sin(Math.max(.08,t)*3.14159)*.55+.03,cur=[[.5+c*r-s*w,y,s*r+c*w],[.5+c*r,y+.18,s*r],[.5+c*r+s*w,y,s*r-c*w]];
    if(prev)for(let q=0;q<2;q++)v.push(...prev[q],...cur[q],...prev[q+1],...prev[q+1],...cur[q],...cur[q+1]);prev=cur}}
  copa.setAttribute('position',new THREE.Float32BufferAttribute(v,3));copa.computeVertexNormals()}
 instanced(copa,L({color:0x3f7a30,side:THREE.DoubleSide,flatShading:true}),palms);
 palms.forEach(([x,,z])=>circles.push([x,z,.35]));
 // tufos de grama
 const tt=canvasTex(128,64,c=>{for(let i=0;i<60;i++){const x=R2(10,118);c.strokeStyle=['#5f9a3e','#77b04c','#47792f','#8cbc5a'][i%4];c.lineWidth=R2(1.5,3.5);c.beginPath();c.moveTo(x,64);c.quadraticCurveTo(x+R2(-6,6),40,x+R2(-16,16),R2(4,34));c.stroke()}});
 const t1=new THREE.PlaneGeometry(1.1,.55);t1.translate(0,.27,0);const t2=t1.clone();t2.rotateY(Math.PI/2);
 const tufo=new THREE.BufferGeometry();{const a=t1.toNonIndexed(),b=t2.toNonIndexed();for(const k of['position','uv'])tufo.setAttribute(k,new THREE.Float32BufferAttribute([...a.attributes[k].array,...b.attributes[k].array],k==='uv'?2:3));tufo.setAttribute('normal',new THREE.Float32BufferAttribute(Array.from({length:36},(_,i)=>i%3===1?1:0),3))}
 grassTufts=instanced(tufo,L({color:0x8f9a70,map:tt,alphaTest:.45,side:THREE.DoubleSide}),tufts,false);
 { // rede elétrica: postes de concreto, cruzetas, transformadores e fios com barriga
  const fios=[];for(const v of[-360,-180,180,360])for(const eixo of[0,1]){const o=v+halfW(v)+4.1;let ant=null;for(let p=-500;p<=500;p+=40){if(ALL.some(q=>Math.abs(p-q)<17)){continue}const x=eixo?p:o,z=eixo?o:p;add(liso,cylG(.13,.2,9.4,x,4.7,z,8),0x9a978f);add(liso,boxG(eixo?.12:2,.13,eixo?2:.12,x,8.8,z),0x6b5a48);if((p/40|0)%4===0){add(liso,cylG(.34,.34,1,x+(eixo?0:.5),7.6,z+(eixo?.5:0),10),0x7d8387)}circles.push([x,z,.22]);
    if(ant)for(const d of[-.85,-.3,.4,.85])for(const h of d===.4?[8.95,7,6.7]:[8.95]){let q=null;for(let i=0;i<=8;i++){const t=i/8,k=ant+(p-ant)*t,y=h-Math.sin(t*Math.PI)*(p-ant)*.014,P=eixo?[k,y,o+d]:[o+d,y,k];if(q)fios.push(...q,...P);q=P}}ant=p}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(fios,3));world.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x101113})))}
 // carros estacionados e pontos de ônibus
 estacionados(solids,rnd);
 for(const [x,z,ry] of[[17.2,-120,0],[-17.2,95,0],[17.2,250,0],[-17.2,-260,0]]){const s=Math.sign(x);add(liso,boxG(1.7,.12,5,x+s*.6,2.65,z),0x2b6cb0);for(const o of[-2.3,2.3])add(liso,cylG(.06,.06,2.6,x+s*1.2,1.3,z+o,6),0x55595f);add(vidroSac,boxG(.05,1.7,4.4,x+s*1.25,1.5,z),0xffffff);add(liso,boxG(.5,.08,3,x+s*.8,.55,z),0x8a5a32);circles.push([x+s*1.2,z-2.3,.1],[x+s*1.2,z+2.3,.1])}
 // morros em duas camadas
 const serra=(raio,c0,n,alt)=>instanced(jitter(new THREE.SphereGeometry(1,20,10,0,6.3,0,1.57).scale(230,alt,170),.12),L({color:c0,flatShading:false}),Array.from({length:n},(_,i)=>{const a=i/n*6.283+rnd()*.1,s=.7+rnd()*.8;return[Math.cos(a)*raio,-14,Math.sin(a)*raio,s,a*3]}),false);
 serra(980,0x5d7550,30,58);serra(1300,0x7c93a0,28,120);
 // postes e iluminação
 const lamps=[];
 for(const v of ALL)for(let p=-495;p<=495;p+=45){if(ALL.some(u=>Math.abs(p-u)<22))continue;const h=halfW(v)+2.5,s=Math.floor(p/45)%2?1:-1;
  if(Math.abs(v)===540){lamps.push([v+(v>0?h:-h),p],[p,v+(v>0?h:-h)])}else lamps.push([v+s*h,p],[p,v+s*h])}
 instanced(new THREE.CylinderGeometry(.11,.19,7,8),L({color:0x565c68}),lamps.map(([x,z])=>[x,3.5,z]));
 lampMat=new THREE.MeshBasicMaterial({color:0x99999f});
 instanced(new THREE.SphereGeometry(.42,10,6,0,6.283,0,1.75),L({color:0x3c4048}),lamps.map(([x,z])=>[x,7.1,z]),false);
 instanced(new THREE.CylinderGeometry(.3,.2,.2,10),lampMat,lamps.map(([x,z])=>[x,6.95,z]),false);
 lamps.forEach(([x,z])=>circles.push([x,z,.25]));
 const glow=canvasTex(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,215,140,.55)');g.addColorStop(1,'rgba(255,215,140,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
 const pool=new THREE.PlaneGeometry(22,22);pool.rotateX(-Math.PI/2);
 poolMesh=instanced(pool,new THREE.MeshBasicMaterial({map:glow,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),lamps.map(([x,z])=>[x,.18,z]),false);
 flush();
})();

/* ----- céu, sol e sombras ----- */
const ceuMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{topo:{value:new THREE.Color()},hor:{value:new THREE.Color()},solC:{value:new THREE.Color()},sol:{value:new THREE.Vector3(0,1,0)},noite:{value:0},nuv:{value:.5},t:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 topo,hor,solC,sol;uniform float noite,nuv,t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,topo,1.-exp(-y*3.2));float m=max(dot(v,sol),0.);c+=solC*(pow(m,900.)*18.+pow(m,40.)*.35+pow(m,6.)*.12)*(1.-noite*.6);
if(v.y>.015){vec2 p=v.xz/(v.y+.12)*1.5+t*.004;float k=smoothstep(.62-nuv*.2,.95,fb(p)+.12);float l=fb(p+sol.xz*.12);vec3 nc=mix(mix(hor,vec3(1.),.55)*(1.-noite*.93),solC,.25*(1.-noite))*(1.12-l*.55);c=mix(c,nc,k*smoothstep(.015,.2,v.y)*.85);if(noite>.5){vec2 g=floor(v.xz/(v.y+.3)*220.);c+=step(.9975,h(g))*h(g+3.)*(1.-k);}}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
skyMesh=new THREE.Mesh(new THREE.SphereGeometry(1900,32,20),ceuMat);skyMesh.renderOrder=-1;skyMesh.frustumCulled=false;world.add(skyMesh);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
world.add(sun.target);sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;
{const s=sun.shadow.camera;s.left=s.bottom=-75;s.right=s.top=75;s.near=20;s.far=420}
const SOL={x:70,y:130,z:45};
function ajustaSombras(){
 const q=S.set.q,size=q==='high'?2048:1024;sun.castShadow=q!=='low'&&Alivio.n<3;grassTufts.visible=q!=='low';
 if(sun.shadow.mapSize.x!==size){sun.shadow.mapSize.set(size,size);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
}
function segueSol(){ // a área de sombra acompanha o carro
 const x=Math.round(P.x/2)*2,z=Math.round(P.z/2)*2;sun.position.set(x+SOL.x,(P.y||0)+SOL.y,z+SOL.z);sun.target.position.set(x,P.y||0,z);skyMesh.position.set(camera.position.x,P.y||0,camera.position.z);ceuMat.uniforms.t.value=performance.now()/1000;
}
const envs={};
function setTime(t){
 const C={dia:{topo:0x2c69b8,hor:0xb9d2e6,fog:0xbdd2e2,hemi:.35,ceu:0xcfe2f5,chao:0x6b6758,sol:3.1,cor:0xfff0d6,env:.85,jan:0,loja:0,poste:0x99999f,sx:70,sy:130,sz:45,exp:.82,nuv:.55},
  tarde:{topo:0x33477f,hor:0xf2a56b,fog:0xe0a57f,hemi:.28,ceu:0xe8b9a0,chao:0x5a4640,sol:2.7,cor:0xff9a4d,env:.7,jan:.8,loja:.8,poste:0xffd9a0,sx:125,sy:42,sz:60,exp:.9,nuv:.75},
  noite:{topo:0x03060f,hor:0x18223c,fog:0x121a2c,hemi:.22,ceu:0x7d8fc0,chao:0x191a20,sol:.28,cor:0x9fb2ff,env:.28,jan:1.5,loja:1.6,poste:0xffe8b0,sx:70,sy:130,sz:45,exp:1.05,nuv:.35}}[t];
 const U=ceuMat.uniforms;U.topo.value=cor(C.topo);U.hor.value=cor(C.hor);U.solC.value=cor(C.cor);U.sol.value.set(C.sx,C.sy,C.sz).normalize();U.noite.value=t==='noite'?1:0;U.nuv.value=C.nuv;
 world.fog=new THREE.Fog(cor(C.fog),160,S.set.q==='low'?800:1500);renderer.toneMappingExposure=C.exp;
 world.environment=envs[t]||(envs[t]=ambiente(...{dia:['#3d74b8','#8fb6dc','#dfe9ef','#55554f'],tarde:['#33406f','#c07f72','#ffc58a','#42352f'],noite:['#05070f','#0f1626','#2a3247','#0c0d10']}[t]));
 world.userData.env=C.env;
 hemi.intensity=C.hemi;hemi.color=cor(C.ceu);hemi.groundColor=cor(C.chao);sun.intensity=C.sol;sun.color=cor(C.cor);SOL.x=C.sx;SOL.y=C.sy;SOL.z=C.sz;
 winMats.forEach(m=>m.emissive.setScalar(C.jan));shopMat.emissive.setScalar(C.loja);lampMat.color=cor(C.poste).multiplyScalar(t==='dia'?1:3);poolMesh.visible=t!=='dia';
 world.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial&&!compart.has(m)&&!m.clearcoat)m.envMapIntensity=C.env});
 beam.visible=false;beamMat.opacity=t==='noite'?1:.45;ajustaSombras();
}
const sombreia=o=>{o.traverse(x=>{if(x.isMesh&&!x.material.transparent)x.castShadow=true});return o};
// faróis: facho desenhado no asfalto (mais leve que uma luz dinâmica)
const beamMat=new THREE.MeshBasicMaterial({map:canvasTex(128,256,c=>{for(const x of[42,86]){c.save();c.translate(x,150);c.scale(1,3.4);const g=c.createRadialGradient(0,0,0,0,0,36);g.addColorStop(0,'rgba(255,240,200,.5)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.fillRect(-64,-64,128,128);c.restore()}}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});const beam=new THREE.Mesh(new THREE.PlaneGeometry(11,30),beamMat);beam.rotation.order='YXZ';beam.rotation.x=-Math.PI/2;world.add(beam);
