'use strict';
/* ========== MODELOS PRONTOS (GLB) ==========
 modelos/<arq>.glb traz malhas em metros, frente em +z: c_* carroceria, r_* roda (centro na origem), f_* parte fixa da roda.
 O carro desenhado por código aparece primeiro e é trocado quando o arquivo chega (ou fica, se não chegar).
 zf/zr: eixos; x: centro da roda; vp: adesivo do para-brisa [y,z,inclinação,largura]; lado: adesivo lateral [x,y,largura]. */
const MODELOS={
 chevette:{zf:1.23,zr:-1.165,x:.685,vp:[1.18,.352,-.88,.74,'CARBUTECH'],lado:[.8,.55,1.5]},
 opala:{zf:1.332,zr:-1.332,x:.72,lado:[.87,.5,1.4]},
 royale:{farol:0x8f9ba3,zf:1.295,zr:-1.295,x:.68,lado:[.8,.55,1.5]},
 civic:{zf:1.313,zr:-1.313,x:.74,lado:[.87,.5,1.4]},
 santana:{farol:0x8f9ba3,zf:1.295,zr:-1.295,x:.68,lado:[.8,.55,1.5]},
 uno:{zf:1.08,zr:-1.24,x:.67,lado:[.79,.5,1.3]},
 fusca:{farol:0xaab6bd,aro:[.541,.695,1.815,.098,-.32],zf:1.2,zr:-1.22,x:.65,lado:[.76,.55,1.1]},
 gol:{zf:1.15,zr:-1.31,x:.685,lado:[.81,.5,1.4]},
 a3:{zf:1.2,zr:-1.35,x:.76,lado:[.86,.52,1.4]},
 saveiro:{zf:1.46,zr:-1.21,x:.685,lado:[.8,.55,1.3]},
 kadett:{zf:1.25,zr:-1.26,x:.72,lado:[.82,.5,1.4]},
 supra:{zf:1.28,zr:-1.28,x:.785,lado:[.9,.55,1.4]},
 skyline:{zf:1.32,zr:-1.32,x:.76,lado:[.9,.55,1.4]},
 mustang:{zf:1.355,zr:-1.355,x:.8,lado:[.95,.55,1.5]},
 911:{zf:1.225,zr:-1.225,x:.77,lado:[.89,.5,1.3]},
 e30:{zf:1.35,zr:-1.241,x:.709,R:.312,rodas:true,lado:[.845,.55,1.5]}
};
const modeloCache={},vidro2=MC.vidro.clone();vidro2.side=THREE.DoubleSide;compart.add(vidro2);
function comModelo(id,f){
 let e=modeloCache[id];if(e&&e.cena)return f(e.cena);if(e){if(e.fila)e.fila.push(f);return}
 if(!THREE.GLTFLoader||location.protocol==='file:')return;
 e=modeloCache[id]={fila:[f]};
 new THREE.GLTFLoader().load('modelos/'+id+'.glb'+(window.VERSAO||''),g=>{e.cena=separa(g.scene);const q=e.fila;e.fila=null;q.forEach(h=>h(e.cena))},undefined,()=>{e.fila=null});
}
function metade(geo,frente){const p=geo.attributes.position,ix=geo.index.array,r=[];for(let i=0;i<ix.length;i+=3)if((p.getZ(ix[i])+p.getZ(ix[i+1])+p.getZ(ix[i+2])>0)===frente)r.push(ix[i],ix[i+1],ix[i+2]);const g=geo.clone();g.setIndex(r);return g}
function separa(cena){const l=[];cena.updateMatrixWorld(true);
 cena.traverse(o=>{if(!o.isMesh)return;let n=o;while(n&&!/^[crf]_/.test(n.name))n=n.parent;const tipo=n?n.name[0]:'c',papel=o.material.name;o.geometry.applyMatrix4(o.matrixWorld);if(o.material.flatShading||!o.geometry.attributes.normal)o.geometry.computeVertexNormals();
  const m=o.material;for(const k of['map','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap'])if(m[k]){m[k].anisotropy=4;compart.add(m[k])}compart.add(m);
  const põe=(geo,p)=>{compart.add(geo);l.push({geo,mat:m,papel:p,tipo})};
  if(/^(luz|pisca)$|LIGHT_REFLECTOR/.test(papel)){põe(metade(o.geometry,true),papel+'+');põe(metade(o.geometry,false),papel+'-')}else põe(o.geometry,papel)});
 return l}
function vesteCarro(car,id,cfg,pecas){
 const M=MODELOS[id],U=car.userData,B=U.body;
 for(const o of[...B.children])if(o!==U.flame){B.remove(o);disposeTree(o)}
 const novo=o=>new THREE.MeshStandardMaterial(o),farol=novo({color:M.farol||0xdfe6ea,roughness:.12,metalness:.35,emissive:0xfff4dc,emissiveIntensity:.12}),lant=novo({color:cor(0xa01210),roughness:.2,emissive:cor(0xff1408),emissiveIntensity:.12});
 const papel={pintura:U.mats.pintura,vidro:vidro2,preto:MC.preto,farol,lant,cromo:MC.cromo||MC.aluminio,'luz+':farol,'luz-':lant,'pisca-':lant,'pisca+':novo({color:cor(0xff8a1a),roughness:.25})};
 U.mats.farol=farol;U.mats.lant=lant;
 const malha=p=>{let m=papel[p.papel];if(!m){m=p.mat;if(/TAILLIGHT_REFLECTOR-|HEADLIGHT_REFLECTOR\+/.test(p.papel)){m=papel[p.papel]=p.mat.clone();const t=/TAIL/.test(p.papel);m.emissive=cor(t?0xff1408:0xfff4dc);m.emissiveMap=null;m.emissiveIntensity=.12;U.mats[t?'lant':'farol']=m}}
  const o=new THREE.Mesh(p.geo,m);o.castShadow=!m.transparent;o.receiveShadow=p.tipo==='c';return o};
 for(const p of pecas)if(p.tipo==='c')B.add(malha(p));
 const adesivo=(w,h,mt)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);o.renderOrder=2;B.add(o);return o};
 if(M.aro)for(const s of[1,-1]){const [x,y,z,r,inc]=M.aro,g=new THREE.Group();g.position.set(s*x,y,z);g.rotation.x=inc;g.add(new THREE.Mesh(new THREE.TorusGeometry(r,.011,10,36),MC.cromo||MC.aluminio));B.add(g)} // aro cromado do farol
 if(M.vp){const o=adesivo(M.vp[3],M.vp[3]*.13,matTexto(M.vp[4],'#ffffff'));o.position.set(0,M.vp[0],M.vp[1]);o.rotation.x=M.vp[2]}
 if(cfg.stick&&cfg.stick!=='none'&&cfg.stick!=='faixas')for(const s of[1,-1]){const o=adesivo(M.lado[2],M.lado[2]*.25,new THREE.MeshStandardMaterial({map:decalTex(cfg.stick),transparent:true,depthWrite:false,roughness:.4}));o.position.set(s*(M.lado[0]+.012),M.lado[1],0);o.rotation.y=s*Math.PI/2}
 const doModelo=M.rodas&&(!cfg.rim||cfg.rim==='orig');
 for(const w of U.wheels){w.g.position.x=w.sg*M.x;w.g.position.z=w.front?M.zf:M.zr;
  if(doModelo){w.g.position.y=M.R;const lado=w.g.children[0];lado.clear();const gr=new THREE.Group(),sp=new THREE.Group();if(w.sg<0)gr.rotation.y=Math.PI;for(const p of pecas)if(p.tipo==='r')sp.add(malha(p));else if(p.tipo==='f')gr.add(malha(p));gr.add(sp);lado.add(gr);w.spin=sp}}
 U.zf=M.zf;U.zr=M.zr;U.ee=M.zf-M.zr;if(doModelo)U.R=M.R;
}
const makeCarBase=makeCar;
makeCar=function(id,cfg,withDecal,qual){const car=makeCarBase(id,cfg,withDecal,qual);if(MODELOS[id])comModelo(id,p=>vesteCarro(car,id,cfg,p));return car};
