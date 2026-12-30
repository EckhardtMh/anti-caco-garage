'use strict';
/* ========== SANTA CRUZ DO SUL (passeio livre e multiplayer) ==========
   ruas, prédios, praças e nomes reais (js/mapa_scs.js, OpenStreetMap). A pista quadriculada de cidade.js continua para corridas e testes. */
const SC=(()=>{
 const antiga=new THREE.Group(),nova=new THREE.Group(),velhoS=[...solids],velhoC=[...circles],S2=[],C2=[];
 for(const o of[...world.children])if(!o.isLight&&o!==skyMesh&&o!==beam&&o!==sun.target)antiga.add(o);
 const {LX,LZ,nomes,ruas,esq,nos,sinais,faixas,arv,areas,pred,cat}=SCS,antes=new Set(world.children);let sd=77;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const L=o=>{const p={roughness:.9,metalness:0,...o};for(const k of['color','emissive'])if(typeof p[k]==='number')p[k]=cor(p[k]);return new THREE.MeshStandardMaterial(p)};
 const chao=(tex,off,o={})=>L({map:tex,polygonOffset:!!off,polygonOffsetFactor:off,polygonOffsetUnits:off,...o});
 const liso=L({color:0xffffff,vertexColors:true,side:THREE.DoubleSide});
 // grade de "é rua?" (asfalto + calçada)
 const GW=LX+1,GH=LZ+1,grade=new Uint8Array(GW*GH),cel=(x,z)=>{const i=Math.round((x+LX)/2),j=Math.round((z+LZ)/2);return i<0||j<0||i>=GW||j>=GH?-1:j*GW+i};
 const seg=[];for(const [n,w,mao,tipo,fx,p] of ruas)for(let i=2;i<p.length;i+=2){const ax=p[i-2],az=p[i-1],dx=p[i]-ax,dz=p[i+1]-az,len=Math.hypot(dx,dz);if(len<.3)continue;seg.push({n,w,mao,tipo,fx,ax,az,bx:p[i],bz:p[i+1],ux:dx/len,uz:dz/len,len})}
 for(const s of seg)for(let k=0;k<=s.len;k+=1.5)for(let o=-s.w/2-3;o<=s.w/2+3;o+=1.5){const c=cel(s.ax+s.ux*k-s.uz*o,s.az+s.uz*k+s.ux*o);if(c>=0)grade[c]=Math.max(grade[c],Math.abs(o)<=s.w/2+.4?2:1)}
 for(let x=12;x<=48;x+=1)for(let z=-664;z<=-632;z+=1){const c=cel(x,z);if(!grade[c])grade[c]=1} // pátio do posto
 const rua=(x,z)=>{const c=cel(x,z);return c>=0&&grade[c]>0};
 const longeNo=(x,z,f)=>!nos.some(n=>Math.abs(n[0]-x)<n[2]/2+f&&Math.abs(n[1]-z)<n[2]/2+f);
 // malha plana a partir de quadriláteros
 const plano=(qs,mt,y)=>{const p=[],u=[],n=[];for(const q of qs)for(const k of[0,2,1,0,3,2]){p.push(q[k][0],y,q[k][1]);u.push(q[k][0]/8,q[k][1]/8);n.push(0,1,0)}const g=new THREE.BufferGeometry();for(const [k,a,t] of[['position',p,3],['normal',n,3],['uv',u,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,t));mt.side=THREE.DoubleSide;const m=new THREE.Mesh(g,mt);m.receiveShadow=true;world.add(m)};
 const faixa=(s,o0,o1,a=0,b=s.len)=>[[a,o0],[b,o0],[b,o1],[a,o1]].map(([k,o])=>[s.ax+s.ux*k-s.uz*o,s.az+s.uz*k+s.ux*o]);
 const disco=(x,z,r)=>{const o=[];for(let i=0;i<8;i++){const a=i/8*6.2832,b=(i+1)/8*6.2832;o.push([[x,z],[x+Math.cos(a)*r,z+Math.sin(a)*r],[x+Math.cos(b)*r,z+Math.sin(b)*r],[x,z]])}return o};
 const poli=(p,mt,y)=>{const v=[];for(let i=0;i<p.length;i+=2)v.push(new THREE.Vector2(p[i],p[i+1]));plano(THREE.ShapeUtils.triangulateShape(v,[]).map(t=>{const q=t.map(i=>[v[i].x,v[i].y]);return[q[0],q[1],q[2],q[0]]}),mt,y)};
 const calc=TX.calcada(),asf=TX.asfalto(),grama=TX.grama();
 plano([[[-1700,-1700],[1700,-1700],[1700,1700],[-1700,1700]]],chao(grama,0),-.09);
 plano([[[-LX,-LZ],[LX,-LZ],[LX,LZ],[-LX,LZ]]],chao(calc,0,{color:0xb9b5a8}),-.06);
 plano(seg.flatMap(s=>[faixa(s,-s.w/2-3,s.w/2+3),...disco(s.bx,s.bz,s.w/2+3)]),chao(calc,-1),-.02);
 plano(seg.flatMap(s=>[faixa(s,-s.w/2,s.w/2),...disco(s.ax,s.az,s.w/2),...disco(s.bx,s.bz,s.w/2)]),chao(asf,-2,{bumpMap:asf,bumpScale:.012,roughness:.86}),0);
 for(const [k,,p] of areas)poli(p,k===1?chao(grama,-2,{color:0x9fc77a}):k===2?L({color:0x3f7f9c,roughness:.1,metalness:.3}):chao(grama,-2),k===2?.02:.012);
 { // pintura: eixo, divisão de faixas, setas de mão e faixas de pedestre
  const br=[],am=[];for(const s of seg)for(let k=2;k<s.len-3;k+=6){const x=s.ax+s.ux*(k+1.5),z=s.az+s.uz*(k+1.5);if(!longeNo(x,z,5))continue;
   if(!s.mao)am.push(faixa(s,-.07,.07,k,k+(s.tipo>1?6:3)));else{const n=Math.max(2,Math.min(4,s.fx));for(let i=1;i<n;i++){const o=-s.w/2+s.w*i/n;br.push(faixa(s,o-.06,o+.06,k,k+2.6))}
    if(k%48<6)for(let i=0;i<n;i++){const o=-s.w/2+s.w*(i+.5)/n,m=s.mao,f=(a,b)=>[s.ax+s.ux*(k+a*m)-s.uz*(o+b),s.az+s.uz*(k+a*m)+s.ux*(o+b)];br.push([f(-1.6,-.07),f(.4,-.07),f(.4,.07),f(-1.6,.07)],[f(.4,-.35),f(1.6,0),f(.4,.35),f(.4,-.35)])}}}
  for(const [x,z] of faixas){let m=null,b=9;for(const s of seg){const t=Math.max(0,Math.min(s.len,(x-s.ax)*s.ux+(z-s.az)*s.uz)),q=Math.hypot(s.ax+s.ux*t-x,s.az+s.uz*t-z);if(q<b){b=q;m=[s,t]}}if(m){const [s,t]=m;for(let o=-s.w/2+.5;o<s.w/2-.4;o+=.95)br.push(faixa(s,o,o+.48,t-1.6,t+1.6))}}
  plano(br,L({color:0xe9e9e4,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),.006);plano(am,L({color:0xe0b22c,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),.006)}
 // letreiros: placas de rua (azuis) e fachadas com o nome real
 const ehRua=new Set(ruas.map(r=>r[0])),nomesTex=canvasTex(2048,2048,c=>{c.textAlign='center';c.textBaseline='middle';nomes.forEach((n,i)=>{const x=i%8*256,y=(i>>3)*64;c.fillStyle=ehRua.has(i)?'#123f86':['#8c1d18','#1e4d2b','#20232a','#6b3b12','#0f4c5c'][i%5];c.fillRect(x,y,256,64);c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(4,4,248,56);let f=38;do{f-=2;c.font='700 '+f+'px "Barlow Condensed",sans-serif'}while(f>12&&c.measureText(n).width>236);c.fillStyle='#fff';c.fillText(n,128,33)})});
 const placaM=L({map:nomesTex,emissive:0xffffff,emissiveMap:nomesTex,emissiveIntensity:.12});
 const letreiro=(i,x,y,z,w,h,ry)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,(i%8+.01+u.getX(k)*.98)/8,1-((i>>3)+1-u.getY(k))/32);g.rotateY(ry);g.translate(x,y,z);add(placaM,g)};
 // prédios
 const parede=(mt,b,a,y0,y1,u0,u1,v0,v1,c)=>{const g=new THREE.BufferGeometry(),q=[[b,y0,u0,v0],[a,y0,u1,v0],[a,y1,u1,v1],[b,y0,u0,v0],[a,y1,u1,v1],[b,y1,u0,v1]],nx=a[1]-b[1],nz=-(a[0]-b[0]),l=Math.hypot(nx,nz)||1;g.setAttribute('position',new THREE.Float32BufferAttribute(q.flatMap(([p,y])=>[p[0],y,p[1]]),3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q.flatMap(()=>[-nx/l,0,-nz/l]),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.flatMap(t=>[t[2],t[3]]),2));add(mt,g,c)};
 const telhado=(p,h,c)=>{const v=p.map(q=>new THREE.Vector2(q[0],q[1])),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(THREE.ShapeUtils.triangulateShape(v,[]).flatMap(t=>[t[0],t[2],t[1]].flatMap(i=>[v[i].x,h,v[i].y])),3));g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);add(liso,g,c)};
 const pip=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
 const solido=p=>{const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[i][0]*p[j][1];if(Math.abs(a/2)>(x1-x0)*(z1-z0)*.93){S2.push([x0,z0,x1,z1]);return}
  for(let z=z0;z<z1;z+=2){let i=null;for(let x=x0;x<=x1+1;x+=1){const d=x<=x1&&pip(x,z+1,p);if(d&&i===null)i=x;if(!d&&i!==null){if(x-i>1)S2.push([i,z,x-.5,Math.min(z1,z+2)]);i=null}}}};
 const tons=[0xf4ecd8,0xe9d8b8,0xd9e2e4,0xf2efe9,0xe2c3a5,0xcfd8c2,0xefe2b4,0xd8c8c0,0xffffff],telhas=[0x9a4e34,0x8a4530,0xa85c3e,0x7d4434];
 pred.forEach(([lv,k,n,f],id)=>{const p=[];for(let i=0;i<f.length;i+=2)p.push([f[i],f[i+1]]);const an=Math.floor(lv),alto=an>5,loja=k===0&&lv>=1,h=k===3&&lv<=1?4.5:an*3.2+(loja?.4:0),t=alto?[0,4,1,0][id%4]:k===1?3:[3,4,0,2,3][id%5],c=t===2?0xffffff:tons[(id*7)%tons.length];let melhor=null;
  p.forEach((a,i)=>{const b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.4)return;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;const frente=rua(mx+nx*5,mz+nz*5)||rua(mx+nx*2.5,mz+nz*2.5),y0=loja&&frente&&l>4?3.6:0,m=Math.max(1,Math.round(l/3.2));
   if(y0){const q=Math.max(1,Math.round(l/8)),s=(id*3+i)%8;parede(shopMat,b,a,0,3.6,s/8,(s+q)/8,0,1,0xffffff)}
   if(h>y0+.5)parede(winMats[t],b,a,y0,h,0,m/4,0,Math.max(1,Math.round((h-y0)/3.2))/4,c);
   if(frente&&(!melhor||l>melhor.l))melhor={l,mx,mz,nx,nz}});
  const quatro=p.length===4;if(k===1||(k===0&&an<=2&&quatro&&id%3===0)){ // telhado de barro em quatro águas
   const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cz=p.reduce((s,q)=>s+q[1],0)/p.length,al=1.7,be=p.map(q=>[cx+(q[0]-cx)*1.07,cz+(q[1]-cz)*1.07]);let r=null;if(quatro){const m=(i,j)=>[(be[i][0]+be[j][0])/2,(be[i][1]+be[j][1])/2],d=(i,j)=>Math.hypot(be[i][0]-be[j][0],be[i][1]-be[j][1]),w=d(0,1)<d(1,2)?[m(0,1),m(2,3)]:[m(1,2),m(3,0)];r=w.map(q=>[cx+(q[0]-cx)*.55,cz+(q[1]-cz)*.55])}
   const v=[];be.forEach((a,i)=>{const b=be[(i+1)%be.length],q=r?r.map(x=>[x,Math.hypot(x[0]-a[0],x[1]-a[1]),Math.hypot(x[0]-b[0],x[1]-b[1])]):null,A=r?q.reduce((x,y)=>y[1]<x[1]?y:x)[0]:[cx,cz],B=r?q.reduce((x,y)=>y[2]<x[2]?y:x)[0]:A;v.push(a[0],h,a[1],A[0],h+al,A[1],b[0],h,b[1]);if(A!==B)v.push(b[0],h,b[1],A[0],h+al,A[1],B[0],h+al,B[1])});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();add(liso,g,telhas[id%4])
  }else{telhado(p,h,[0x8d8a84,0x77756f,0xa09b92][id%3]);if(alto){const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cz=p.reduce((s,q)=>s+q[1],0)/p.length;if(pip(cx,cz,p))add(liso,boxG(5,3.4,4,cx,h+1.7,cz),0xd5d1c8)}}
  if(n>=0&&melhor&&melhor.l>4){const w=Math.min(7,melhor.l*.8);letreiro(n,melhor.mx+melhor.nx*.14,loja?3.15:3,melhor.mz+melhor.nz*.14,w,w/4.6,Math.atan2(melhor.nx,melhor.nz))}
  solido(p)});
 // Catedral São João Batista: neogótica, duas torres de 82 m viradas para a Praça Getúlio Vargas
 if(cat){const p=[];for(let i=0;i<cat.length;i+=2)p.push([cat[i],cat[i+1]]);const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),cx=(x0+x1)/2,cz=(z0+z1)/2,dx=75-cx,dz=64-cz,emX=(x1-x0)>(z1-z0),s=Math.sign(emX?dx:dz)||1,C=emX?x1-x0:z1-z0,W=Math.min(emX?z1-z0:x1-x0,30)*.8,bege=0xd9cdb4,ard=0x4d5158;
  const pt=(a,b)=>emX?[cx+s*a,cz+b]:[cx+b,cz+s*a],cx3=(w,h,d,a,y,b,c)=>{const q=pt(a,b);add(liso,emX?boxG(d,h,w,q[0],y,q[1]):boxG(w,h,d,q[0],y,q[1]),c)};
  cx3(W*.56,24,C*.86,-C*.05,12,0,bege);cx3(W,12,C*.7,-C*.08,6,0,bege);
  {const v=[],A=-C*.48,B=C*.38,w=W*.3,q=(a,y,b)=>{const z=pt(a,b);return[z[0],y,z[1]]};for(const m of[1,-1])v.push(...q(A,24,m*w),...q(B,24,m*w),...q(B,35,0),...q(A,24,m*w),...q(B,35,0),...q(A,35,0));v.push(...q(B,24,w),...q(B,24,-w),...q(B,35,0));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();add(liso,g,ard)}
  for(const m of[1,-1]){const b=m*W*.36,a=C*.42;cx3(8,46,8,a,23,b,bege);for(const y of[13,24,37])cx3(2.2,6,8.3,a,y,b,0x2c3138);for(const [i,j] of[[1,1],[1,-1],[-1,1],[-1,-1]]){const q=pt(a+i*3.7,b+j*3.7);add(liso,new THREE.ConeGeometry(.8,7,6).translate(q[0],49.5,q[1]),bege)}const q=pt(a,b);add(liso,new THREE.ConeGeometry(4.6,34,8).translate(q[0],63,q[1]),ard);add(liso,boxG(.25,3,.25,q[0],81.2,q[1]),0xc9a540);add(liso,boxG(emX?.25:1.6,.25,emX?1.6:.25,q[0],81.6,q[1]),0xc9a540)}
  cx3(W*.36,30,5,C*.42,15,0,bege);cx3(4.4,8,5.3,C*.43,4,0,0x3a2a1e);{const q=pt(C*.42+2.62,0);const g=new THREE.CylinderGeometry(3.2,3.2,.3,24).rotateX(Math.PI/2);if(emX)g.rotateY(Math.PI/2);g.translate(q[0],17,q[1]);add(liso,g,0x35506e)}
  solido(p)}
 // Monumento ao Imigrante (arco de 11 m x 3 m), chafariz e a pracinha, nas posições do mapa
 {const arco=[[3,-682],[0,-681],[-4,-679],[-6,-677],[-8,-674],[-9,-671]],pedra=0xb9b2a4;for(let i=1;i<arco.length;i++){const [a,b]=[arco[i-1],arco[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);add(liso,boxG(l+.25,.5,1.5,x,.25,z,ry),0x8c867a);add(liso,boxG(l+.12,2.5,.55,x,1.75,z,ry),pedra);C2.push([x,z,l/2+.1]);
    for(let k=-1;k<=1;k++){const q=[x+(b[0]-a[0])/l*k*l*.3,z+(b[1]-a[1])/l*k*l*.3],al=1.35+((i*3+k+5)%4)*.16;for(const s of[1,-1]){const nx=(b[1]-a[1])/l*s*.33,nz=-(b[0]-a[0])/l*s*.33;add(liso,cylG(.17,.26,al,q[0]+nx,.5+al/2,q[1]+nz,8),0xa39b8b);add(liso,new THREE.SphereGeometry(.17,10,8).translate(q[0]+nx,.5+al+.13,q[1]+nz),0xa39b8b)}}}
  const [fx,fz]=[8.4,-682];add(liso,new THREE.TorusGeometry(2.4,.28,8,28).rotateX(Math.PI/2).translate(fx,.35,fz),0xa8a294);add(liso,cylG(2.4,2.4,.3,fx,.18,fz,28),0x3f8aa8);add(liso,cylG(.35,.6,1.2,fx,.7,fz,10),0xa8a294);const ag=new THREE.Mesh(new THREE.ConeGeometry(1.1,2.2,14,1,true).rotateX(Math.PI),new THREE.MeshStandardMaterial({color:0xdff2fa,transparent:true,opacity:.38,depthWrite:false,side:THREE.DoubleSide}));ag.position.set(fx,2.2,fz);world.add(ag);C2.push([fx,fz,2.6]);
  const flor=[];for(let i=0;i<150;i++){const a=i/150,x=-10+a*24,z=-668-a*13+R()*3;if(!rua(x,z)&&Math.hypot(x-fx,z-fz)>3)flor.push([x,.14,z,.7+R()*.6])}instanced(new THREE.SphereGeometry(.2,6,5),L({color:0xffffff}),flor,false,[0xd62f3a,0xf0c02c,0xf2f2f2,0xb0479a])}
 // Posto Ipiranga ao lado do monumento
 {plano([[[14,-658],[46,-658],[46,-634],[14,-634]]],L({color:0x9a9a96,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),.014);const am=0xf7c600,az=0x0a3a8c;
  add(liso,boxG(19,.9,11,26,5.6,-649),0xf4f4f2);for(const [w,d,x,z] of[[19.2,.1,26,-654.55],[19.2,.1,26,-643.45],[.1,11.2,16.45,-649],[.1,11.2,35.55,-649]]){add(liso,boxG(w,.62,d,x,5.72,z),am);add(liso,boxG(w,.26,d,x,5.27,z),az)}add(liso,boxG(17,.05,9,26,5.12,-649),0xffffff);
  for(const x of[20,32])for(const z of[-651.5,-646.5]){add(liso,boxG(.35,5.2,.35,x,2.6,z),0xe8e8e8);S2.push([x-.3,z-.3,x+.3,z+.3])}
  for(const x of[20,32]){add(liso,boxG(1.1,.18,6.6,x,.09,-649),0xd0cfc8);for(const z of[-650,-648]){add(liso,boxG(.62,1.75,.95,x,1.05,z),am);add(liso,boxG(.66,.5,.75,x,1.45,z),0x1c1f24);add(liso,boxG(.66,.22,.95,x,2.03,z),az)}S2.push([x-.55,-652.3,x+.55,-645.7])}
  add(liso,boxG(9,4,9,41,2,-645.5),0xf3efe6);add(liso,boxG(.1,2.3,7,36.45,1.35,-645.5),0x2d4150);add(liso,boxG(.2,.8,9.1,36.45,3.55,-645.5),am);S2.push([36.5,-650,45.5,-641]);
  const t=(w,h,bg,l)=>L({map:canvasTex(512,128,c=>{c.fillStyle=bg;c.fillRect(0,0,512,128);c.textAlign='center';c.textBaseline='middle';for(const [s,f,x,y,k] of l){c.fillStyle=k;c.font='800 '+f+'px "Barlow Condensed",sans-serif';c.fillText(s,x,y)}}),emissive:0xffffff,emissiveIntensity:.08}),ip=t(0,0,'#f7c600',[['IPIRANGA',96,256,68,'#0a3a8c']]),am2=t(0,0,'#0a3a8c',[['am/pm',92,256,64,'#ffffff']]);const pl=(m,w,h,x,y,z,ry)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=ry;world.add(o)};
  pl(ip,4,.62,26,5.72,-654.62,Math.PI);pl(ip,4,.62,16.38,5.72,-649,-Math.PI/2);pl(ip,4,.62,26,5.72,-643.38,0);pl(am2,3.2,.7,36.3,3.55,-645.5,-Math.PI/2);
  add(liso,boxG(.4,7.5,2,16.5,3.75,-656.4),0xe9e9e6);for(const s of[1,-1])pl(ip,2.3,1.2,16.5+s*.23,6.6,-656.4,s*Math.PI/2);S2.push([16.2,-657.4,16.8,-655.4])}
 // esquinas com placas de nome, semáforos
 for(const [x,z,a,b,w] of esq){const px=x+w/2+1.3,pz=z+w/2+1.3;if(grade[cel(px,pz)]===2)continue;add(liso,cylG(.05,.05,3,px,1.5,pz,6),0x8f949a);C2.push([px,pz,.12]);const d=n=>{const s=seg.find(s=>s.n===n&&Math.min(Math.hypot(s.ax-x,s.az-z),Math.hypot(s.bx-x,s.bz-z))<1);return s?Math.atan2(-s.uz,s.ux):0};[a,b].forEach((n,i)=>{const r=d(n);for(const q of[0,Math.PI])letreiro(n,px+Math.sin(r+q)*.03,2.95-i*.36,pz+Math.cos(r+q)*.03,1.3,.32,r+q)})}
 for(const [x,z] of sinais){let s=null,m=9;for(const q of seg){const e=Math.min(Math.hypot(q.ax-x,q.az-z),Math.hypot(q.bx-x,q.bz-z));if(e<m){m=e;s=q}}if(!s)continue;const o=s.w/2+1,px=x-s.uz*o,pz=z+s.ux*o;add(liso,cylG(.09,.12,5.6,px,2.8,pz),0x3b3f45);C2.push([px,pz,.2]);add(liso,boxG(o,.12,.12,(px+x)/2,5.5,(pz+z)/2,-Math.atan2(z-pz,x-px)),0x3b3f45);add(liso,boxG(.4,1.1,.4,x,5,z),0x17191c);for(const [c,y] of[[0xd22a22,5.33],[0xd9a21c,5],[0x27b04a,4.67]])add(liso,new THREE.SphereGeometry(.15,8,6).scale(1.5,1,1.5).translate(x,y,z),c)}
 // árvores: túnel verde da Marechal Floriano, praças e calçadas
 const T=[],tun=nomes.indexOf('Rua Marechal Floriano'),pl=(x,z,s)=>{const c=cel(x,z);if(c<0||grade[c]===2||S2.some(q=>x>q[0]-.7&&x<q[2]+.7&&z>q[1]-.7&&z<q[3]+.7))return;T.push([x,z,s]);C2.push([x,z,.3*Math.min(1.3,s)])};
 for(const s of seg)for(let k=5;k<s.len-4;k+=s.n===tun?12:19)for(const l of[1,-1]){const x=s.ax+s.ux*k-s.uz*l*(s.w/2+1.3),z=s.az+s.uz*k+s.ux*l*(s.w/2+1.3);if(!longeNo(x,z,4)||(x>12&&x<50&&z>-662&&z<-628))continue;if(s.n===tun&&z>-560&&z<420)pl(x,z,1.95+R()*.3);else if(R()<.3)pl(x,z,.75+R()*.45)}
 for(const [k,,p] of areas)if(k===0||k===3){const q=[];for(let i=0;i<p.length;i+=2)q.push([p[i],p[i+1]]);const xs=q.map(v=>v[0]),zs=q.map(v=>v[1]),a=(Math.max(...xs)-Math.min(...xs))*(Math.max(...zs)-Math.min(...zs));for(let i=0;i<Math.min(130,a/110);i++){const x=Math.min(...xs)+R()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+R()*(Math.max(...zs)-Math.min(...zs));if(pip(x,z,q)&&!rua(x,z)&&!(Math.abs(x)<24&&z<-660&&z>-692))pl(x,z,1.1+R()*.8)}}
 arv.forEach(([x,z])=>pl(x,z,1.2));
 instanced(new THREE.CylinderGeometry(.16,.3,4.2,7),L({color:0x5b4634}),T.map(([x,z,s])=>[x,2.1*s,z,s]));
 const folha=new THREE.IcosahedronGeometry(1.75,1);{const a=folha.attributes.position;for(let i=0;i<a.count;i++){const k=.85+((Math.sin(a.getX(i)*9+a.getY(i)*7+a.getZ(i)*5)+1)/2)*.3;a.setXYZ(i,a.getX(i)*k,a.getY(i)*k*.72,a.getZ(i)*k)}folha.computeVertexNormals()}
 instanced(folha,L({color:0xffffff,flatShading:true}),T.flatMap(([x,z,s],i)=>[[x,4.7*s,z,s,i],[x+1.3*s,4.2*s,z+.6*s,s*.8,i*2],[x-1.2*s,4.3*s,z-.7*s,s*.82,i*3],[x+.3*s,5.4*s,z-.4*s,s*.7,i*5]]),true,[0x4c7a35,0x5d8b3c,0x3f6b30,0x6a9444]);
 // iluminação pública, carros estacionados, morros e limite do mapa
 const lum=[];for(const s of seg)for(let k=14;k<s.len;k+=38){const l=Math.floor(k/38)%2?1:-1,o=l*(s.w/2+.7),x=s.ax+s.ux*k-s.uz*o,z=s.az+s.uz*k+s.ux*o;if(longeNo(x,z,3)&&grade[cel(x,z)]===1)lum.push([x,z])}
 instanced(new THREE.CylinderGeometry(.1,.17,7.4,7),L({color:0x8d8f8c}),lum.map(([x,z])=>[x,3.7,z]));instanced(new THREE.CylinderGeometry(.3,.2,.2,8),lampMat,lum.map(([x,z])=>[x,7.4,z]),false);lum.forEach(([x,z])=>C2.push([x,z,.2]));
 const poca=instanced(poolMesh.geometry,poolMesh.material,lum.map(([x,z])=>[x,.18,z]),false);
 const est=[];for(const s of seg)if(s.w>9&&(Math.abs(s.ux)>.995||Math.abs(s.uz)>.995))for(let k=8;k<s.len-8;k+=6.2){if(R()>(Math.hypot(s.ax,s.az+120)<330?.075:.012))continue;const l=R()<.5?1:-1,o=l*(s.w/2-1),x=s.ax+s.ux*k-s.uz*o,z=s.az+s.uz*k+s.ux*o;if(!longeNo(x,z,9)||(Math.abs(x+12)<14&&z<-480))continue;const m=s.mao||l;est.push([x,z,Math.atan2(s.ux*m,s.uz*m),Math.abs(s.uz)>.9?1:0])}
 estacionados(S2,R,est);
 for(const [raio,c,n,alt] of[[1330,0x4f6b43,30,120],[1650,0x6f8a86,28,210]])instanced(new THREE.SphereGeometry(1,18,9,0,6.3,0,1.57).scale(270,alt,200),L({color:c}),Array.from({length:n},(_,i)=>{const a=i/n*6.283+R()*.1;return[Math.cos(a)*raio,-6,Math.sin(a)*raio,.7+R()*.6,R()*6]}),false);
 for(const q of[[-LX-30,-LZ-30,-LX+2,LZ+30],[LX-2,-LZ-30,LX+30,LZ+30],[-LX,-LZ-30,LX,-LZ+2],[-LX,LZ-2,LX,LZ+30]])S2.push(q);
 for(const s of seg)for(const [x,z] of[[s.ax,s.az],[s.bx,s.bz]])if(LX-Math.abs(x)<24||LZ-Math.abs(z)<24){const v=LX-Math.abs(x)<24,X=v?Math.sign(x)*(LX-3):x,Z=v?z:Math.sign(z)*(LZ-3);for(let i=-3;i<3;i++)add(liso,boxG(v?.4:2,1,v?2:.4,X+(v?0:i*2+1),.5,Z+(v?i*2+1:0)),i%2?0xd8372c:0xf2f2f2)}
 flush();
 for(const o of[...world.children])if(!antes.has(o))nova.add(o);nova.visible=false;world.add(antiga,nova);
 // só confere colisão com o que está perto do carro
 const api={on:false,rua,
  usa(v){if(v!==api.on||!api.pronto){api.pronto=true;api.on=v;solids.length=circles.length=0;for(const q of v?S2:velhoS)solids.push(q);for(const q of v?C2:velhoC)circles.push(q)}antiga.visible=!v;nova.visible=v;poca.visible=S.set.time!=='dia';if(!v)$('rua_nome').textContent=''},
  perto(x,z,h){let b=1e9,r=null;for(const s of seg){const t=Math.max(0,Math.min(s.len,(x-s.ax)*s.ux+(z-s.az)*s.uz)),px=s.ax+s.ux*t,pz=s.az+s.uz*t,q=Math.hypot(px-x,pz-z);if(q<b){b=q;const m=s.mao||(Math.sin(h)*s.ux+Math.cos(h)*s.uz>=0?1:-1);r=[px,pz,Math.atan2(s.ux*m,s.uz*m),s.n]}}return r},
  mapa(c,X,Z,k){c.lineCap='round';for(const s of seg){if(Math.abs((s.ax+s.bx)/2-P.x)>s.len/2+260||Math.abs((s.az+s.bz)/2-P.z)>s.len/2+260)continue;c.lineWidth=s.w*k*1.1;c.beginPath();c.moveTo(X(s.ax),Z(s.az));c.lineTo(X(s.bx),Z(s.bz));c.stroke()}
   if((api.q=(api.q||0)+1)%20===1){const a=api.perto(P.x,P.z,P.h);$('rua_nome').textContent=a&&a[3]>=0?nomes[a[3]]:''}}};
 api.info={solidos:S2.length,circulos:C2.length,arvores:T.length,carros:est.length};
 return api;
})();
