'use strict';
/* ========== GARAGEM 3D ========== */
const gar=new THREE.Scene();gar.background=cor(0x11141b);gar.fog=new THREE.Fog(cor(0x11141b),22,48);gar.environment=envGar;
gar.add(new THREE.HemisphereLight(0xdfe8ff,0x20222a,.35));
{const d=new THREE.DirectionalLight(0xffffff,1.5);d.position.set(4,9,5);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.camera.left=d.shadow.camera.bottom=-4;d.shadow.camera.right=d.shadow.camera.top=4;d.shadow.bias=-.0005;d.shadow.normalBias=.02;gar.add(d);const d2=new THREE.DirectionalLight(0x88aaff,.35);d2.position.set(-6,3,-4);gar.add(d2);
}
/* cenário da oficina */
{const t=(w,h,f)=>{const x=canvasTex(w,h,f);x.wrapS=x.wrapT=THREE.RepeatWrapping;return x};
 const parede=t(2048,512,(c,w,h)=>{c.fillStyle='#4a2a22';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=18)for(let x=-40;x<w;x+=46){c.fillStyle=['#6e3a2c','#7a4332','#5f3327','#734030'][(x*7+y*3)%4&3];c.fillRect(x+((y/18)%2)*23,y,43,15)}
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.45,'rgba(0,0,0,.15)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(const ox of[0,1024]){c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ffae00';c.shadowBlur=28;c.fillStyle='#ffd35a';c.font='italic 800 70px "Barlow Condensed",system-ui,sans-serif';c.fillText('ANTI-CACO GARAGE',ox+270,190);c.fillRect(ox+80,245,380,6);c.shadowBlur=0;
   c.fillStyle='#23272f';c.fillRect(ox+600,150,330,190);c.strokeStyle='#cfd5de';c.lineWidth=9;c.lineCap='round';
   for(let i=0;i<6;i++){const x=ox+630+i*52;c.beginPath();c.moveTo(x,185);c.lineTo(x,250+i*9);c.stroke();c.beginPath();c.arc(x,180,11,0,7);c.stroke()}}});
 const piso=t(256,256,c=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#2b2f38':'#373c47';c.fillRect(i*64,j*64,64,64)}speck(c,256,256,900,['rgba(255,255,255,.06)','rgba(0,0,0,.2)']);c.strokeStyle='#15171c';c.lineWidth=2;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,256);c.moveTo(0,i*64);c.lineTo(256,i*64);c.stroke()}});
 piso.repeat.set(9,9);
 const floor=new THREE.Mesh(new THREE.CircleGeometry(18,56),pbr(0xffffff,.32,.1,{map:piso}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;gar.add(floor);
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(17,17,8,64,1,true),new THREE.MeshBasicMaterial({map:(comLogo(()=>{const c=parede.image.getContext('2d');for(const ox of[0,1024])c.drawImage(LOGO,ox+475,90,115,128);parede.needsUpdate=true}),parede),side:THREE.BackSide,color:0xbbbbbb,fog:false}));wall.position.y=4;parede.repeat.set(-2,1);gar.add(wall);
 const disc=new THREE.Mesh(new THREE.CylinderGeometry(3.3,3.4,.08,64),pbr(0x2c313b,.25,.5));disc.position.y=-.045;disc.receiveShadow=floor.receiveShadow=true;gar.add(disc);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(3.32,.028,6,100),new THREE.MeshBasicMaterial({color:cor(0xffc21a)}));ring.rotation.x=Math.PI/2;gar.add(ring);
 const borracha=mat(0x141518),aro=mat(0x9aa0aa),verm=mat(0xb02a22),metal=mat(0x8b919c);
 const no=(a,r,o,y)=>{o.position.set(Math.sin(a)*r,y,Math.cos(a)*r);o.rotation.y=a;gar.add(o)};
 for(const [a,n] of[[.5,4],[.62,3],[3.5,5],[5.2,3]])for(let i=0;i<n;i++){const p=new THREE.Group(),p1=new THREE.Mesh(new THREE.TorusGeometry(.48,.19,8,18),borracha),p2=new THREE.Mesh(new THREE.TorusGeometry(.3,.04,6,18),aro);p1.rotation.x=p2.rotation.x=Math.PI/2;p.add(p1,p2);no(a,15,p,.2+i*.39)}
 for(const a of[1.6,4.3]){const g=new THREE.Group();g.add(box(2.6,1.6,.9,verm,0,.8,0),box(2.8,.12,1,metal,0,1.66,0),box(.8,.5,.5,borracha,-.6,1.97,0));for(let i=0;i<4;i++)g.add(box(2.3,.05,.04,metal,0,.3+i*.36,-.47));no(a,15.4,g,0)}
 for(let i=0;i<6;i++){const l=box(3,.1,.3,new THREE.MeshBasicMaterial({color:0xeaf2ff}),0,0,0);no(i/6*6.283+.3,11,l,6)}
}
let showCar=null,showKey='',orbit={yaw:.8,pitch:.22,auto:true};
function show(id,cfg){
 const k=id+JSON.stringify([cfg.color,cfg.finish,cfg.rim,cfg.size,cfg.susp,cfg.stick,cfg.turbo,cfg.ft,S.set.q]);if(k===showKey)return;showKey=k;
 if(showCar){gar.remove(showCar);disposeTree(showCar)}showCar=makeCar(id,cfg);gar.add(showCar);
}
{let drag=null;const c=$('gl');
 c.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];orbit.auto=false;c.setPointerCapture(e.pointerId)});
 c.addEventListener('pointermove',e=>{if(!drag)return;orbit.yaw-=(e.clientX-drag[0])*.008;orbit.pitch=Math.max(.04,Math.min(.9,orbit.pitch+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]});
 c.addEventListener('pointerup',()=>drag=null);c.addEventListener('pointercancel',()=>drag=null);
}