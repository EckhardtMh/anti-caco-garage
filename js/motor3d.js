'use strict';
/* ========== RENDERIZAÇÃO E FERRAMENTAS DE DESENHO ========== */
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'})}
catch(e){document.body.innerHTML='<p style="padding:30px">Seu navegador não conseguiu iniciar o WebGL. Ative a aceleração de hardware ou use outro navegador.</p>';throw e}
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
const camera=new THREE.PerspectiveCamera(55,1,.25,2600);
// alívio automático: se ficar abaixo de ~40 quadros por segundo, baixa resolução e alcance em até 3 degraus (não mexe na qualidade Alta)
const Alivio={n:0,t:0,q:0,s:0,mede(dt){if(S.set.q==='high'||document.hidden||dt>.25){this.t=this.q=0;return}this.s+=dt;if(this.s<8)return;this.t+=dt;this.q++;if(this.t<3)return;const m=this.t/this.q;this.t=this.q=0;if(m>.025&&this.n<3){this.n++;this.s=4;resize();ajustaSombras()}}};
function resize(){
 const q=S.set.q;renderer.setPixelRatio(Math.min(devicePixelRatio||1,q==='low'?.75:q==='med'?1.25:2)*[1,.85,.7,.6][Alivio.n]);
 renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
}
addEventListener('resize',resize);
const cor=c=>new THREE.Color(c).convertSRGBToLinear();
const mat=(c,o)=>{const m=new THREE.MeshLambertMaterial({color:cor(c)});if(o){if(o.emissive!==undefined)m.emissive=cor(o.emissive);}return m};
const pbr=(c,rough=.8,metal=0,o)=>new THREE.MeshStandardMaterial(Object.assign({color:cor(c),roughness:rough,metalness:metal},o));
function canvasTex(w,h,fn,dados){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(!dados)t.encoding=THREE.sRGBEncoding;return t}
const rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const R2=(a,b)=>a+Math.random()*(b-a);
const speck=(c,w,h,n,cols,s=2)=>{for(let i=0;i<n;i++){c.fillStyle=cols[i%cols.length];c.fillRect(Math.random()*w,Math.random()*h,R2(1,s),R2(1,s))}};
const box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o};
/* reflexos: um céu simples vira mapa de ambiente para lataria, vidros e cromados */
const pmrem=new THREE.PMREMGenerator(renderer);
function ambiente(topo,meio,horiz,chao,luzes){
 const s=new THREE.Scene(),tex=canvasTex(512,256,c=>{const g=c.createLinearGradient(0,0,0,256);[[0,topo],[.36,meio],[.495,horiz],[.505,chao],[1,chao]].forEach(([a,k])=>g.addColorStop(a,k));c.fillStyle=g;c.fillRect(0,0,512,256);
  c.globalAlpha=.5;for(let i=0;i<40;i++){c.fillStyle=chao;const w=R2(6,26),h=R2(3,16);c.fillRect(R2(0,512),128-h,w,h)}c.globalAlpha=1});
 s.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({map:tex,side:THREE.BackSide})));
 for(const [x,y,z,w,h,k] of luzes||[]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k,k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 const t=pmrem.fromScene(s,.012).texture;s.traverse(o=>{if(o.geometry)o.geometry.dispose()});tex.dispose();return t;
}
/* junta muitas peças em uma malha por material (menos chamadas de desenho) */
class Saco{
 constructor(){this.m=new Map()}
 add(material,geo,mx){
  if(mx)geo.applyMatrix4(mx);let b=this.m.get(material);if(!b)this.m.set(material,b={p:[],n:[],u:[],i:[]});
  const P=geo.attributes.position,N=geo.attributes.normal,U=geo.attributes.uv,o=b.p.length/3;
  for(let i=0;i<P.count;i++){b.p.push(P.getX(i),P.getY(i),P.getZ(i));b.n.push(N.getX(i),N.getY(i),N.getZ(i));b.u.push(U?U.getX(i):0,U?U.getY(i):0)}
  if(geo.index)for(let i=0;i<geo.index.count;i++)b.i.push(o+geo.index.getX(i));else for(let i=0;i<P.count;i++)b.i.push(o+i);
  geo.dispose();return this;
 }
 em(grupo,sombra=true){
  for(const [material,b] of this.m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setIndex(b.i);
   const o=new THREE.Mesh(g,material);o.castShadow=sombra&&!material.transparent;grupo.add(o)}
  this.m.clear();return grupo;
 }
}
const MX=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
const caixa=(w,h,d,x,y,z,rx,ry,rz)=>new THREE.BoxGeometry(w,h,d).applyMatrix4(MX(x,y,z,rx,ry,rz));
const cil=(r1,r2,h,x,y,z,seg=14,rx=0,ry=0,rz=0)=>new THREE.CylinderGeometry(r1,r2,h,seg).applyMatrix4(MX(x,y,z,rx,ry,rz));
const compart=new Set(); // materiais/texturas compartilhados: nunca descartar
function disposeTree(o){o.traverse(x=>{if(x.geometry&&!compart.has(x.geometry))x.geometry.dispose();const m=x.material;if(m&&!compart.has(m)){if(m.map&&!compart.has(m.map))m.map.dispose();m.dispose()}})}
