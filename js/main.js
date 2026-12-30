'use strict';
/* ========== LAÇO PRINCIPAL ========== */
let last=performance.now(),acc=0;
function frame(now){
 if(G.state==='pause')lePad();
 requestAnimationFrame(frame);
 if(G.state==='play'){Alivio.mede((now-last)/1000);Diag.quadro((now-last)/1000)}
 const dt=Math.min(.05,(now-last)/1000);last=now;
 const inGame=G.state!=='menu';
 if(inGame){
  if(G.state==='play'||(G.mode==='online'&&G.state==='pause')){
   lePad();
   const n=Math.ceil(dt/(1/120));for(let i=0;i<n&&(G.state==='play'||G.mode==='online');i++)update(dt/n);
   updateCamera(dt);fxStep(dt);drawDash();drawMap();
  }
  if(car){segueSol()}renderer.render(world,camera);Rede.nomes();
 }else{
  if(orbit.auto)orbit.yaw+=dt*.25;
  const w=innerWidth,h=innerHeight,narrow=w<=700,side=UI==='shop'||UI==='garage';
  // desloca a vista para o carro ficar na área livre
  let ox=0,oy=0,dist=8;
  if(side){if(narrow){oy=h*.26;dist=Math.max(8,6.2/(w/h))}else ox=Math.min(390,w*.5)/2}
  else if(UI==='menu'){if(narrow){oy=h*.16;dist=Math.max(8,6.2/(w/h))}else ox=-w*.16}
  camera.fov=45;camera.setViewOffset(w,h,ox,oy,w,h);
  if(car){car.rotation.x=car.rotation.z=0;car.position.y=0}camera.up.set(0,1,0);const cp=Math.cos(orbit.pitch);camera.position.set(Math.sin(orbit.yaw)*cp*dist,.8+Math.sin(orbit.pitch)*dist,Math.cos(orbit.yaw)*cp*dist);camera.lookAt(0,.6,0);
  renderer.render(gar,camera);camera.clearViewOffset();
 }
}
function boot(){resize();go('menu');requestAnimationFrame(frame)}
$('logo').src=LOGO.src;
boot();Diag.carga=performance.now();