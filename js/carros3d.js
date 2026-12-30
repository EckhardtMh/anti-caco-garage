'use strict';
/* ========== GERADOR DE CARROCERIAS ==========
 Cada carro é descrito em FORMAS por poucas medidas reais (metros). O gerador monta uma superfície contínua e
 "cola" nela vidros, faróis, lanternas, frisos e vincos. Eixos: +z frente, +x esquerda, y=0 chão. */
const suave=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function curva(p){ // interpolação cúbica monotônica: passa pelos pontos sem ondular
 const n=p.length;if(n===1)return()=>p[0][1];const d=[],m=[];
 for(let i=0;i<n-1;i++)d.push((p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]));
 m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 return x=>{if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;
  const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,t2=t*t,t3=t2*t;return p[i][1]*(2*t3-3*t2+1)+m[i]*h*(t3-2*t2+t)+p[i+1][1]*(-2*t3+3*t2)+m[i+1]*h*(t3-t2)};
}
/* ----- materiais ----- */
const envGar=ambiente('#20242e','#4a5160','#8b93a3','#22242a',[[0,18,0,26,5,9],[14,12,10,10,4,7],[-16,10,-8,14,4,5],[4,9,-18,16,3,5]]);
const texFarol=canvasTex(128,64,c=>{const g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'#aab4bf');g.addColorStop(.5,'#f4f8fb');g.addColorStop(1,'#8f99a5');c.fillStyle=g;c.fillRect(0,0,128,64);
 c.strokeStyle='rgba(70,80,92,.45)';for(let x=4;x<128;x+=7){c.beginPath();c.moveTo(x,0);c.lineTo(x,64);c.stroke()}const r=c.createRadialGradient(56,32,2,56,32,30);r.addColorStop(0,'#fff');r.addColorStop(.35,'#ffffff');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,128,64);c.strokeStyle='#30363d';c.lineWidth=4;c.strokeRect(0,0,128,64)});
const texLant=canvasTex(128,64,c=>{c.fillStyle='#d8261c';c.fillRect(0,0,128,64);c.fillStyle='rgba(255,255,255,.12)';for(let y=2;y<64;y+=6)c.fillRect(0,y,128,2);c.fillStyle='rgba(60,0,0,.35)';for(let x=6;x<128;x+=9)c.fillRect(x,0,1,64);c.strokeStyle='#3a0705';c.lineWidth=4;c.strokeRect(0,0,128,64)});
const texGrade=canvasTex(64,64,c=>{c.fillStyle='#08090a';c.fillRect(0,0,64,64);c.fillStyle='#2b2e33';for(let y=4;y<64;y+=12)c.fillRect(0,y,64,5);c.fillStyle='#4a4e55';for(let y=4;y<64;y+=12)c.fillRect(0,y,64,1)});
const texColmeia=rep(canvasTex(64,64,c=>{c.fillStyle='#050506';c.fillRect(0,0,64,64);c.strokeStyle='#33363c';c.lineWidth=3;for(let y=0;y<5;y++)for(let x=0;x<5;x++){const X=x*16+(y%2)*8,Y=y*14;c.beginPath();for(let i=0;i<=6;i++)c.lineTo(X+Math.cos(i*1.047+.52)*8,Y+Math.sin(i*1.047+.52)*8);c.stroke()}}));
const texPlaca=(txt)=>canvasTex(256,84,c=>{c.fillStyle='#c9ccd0';c.fillRect(0,0,256,84);c.strokeStyle='#222';c.lineWidth=5;c.strokeRect(4,4,248,76);c.fillStyle='#17181a';c.textAlign='center';c.textBaseline='middle';c.font='600 15px Arial';c.fillText('BR · ANTI-CACO',128,17);c.font='800 50px "Arial Narrow",Arial,sans-serif';c.fillText(txt,128,52)});
const MC={preto:pbr(0x0c0d0f,.62),borracha:pbr(0x141517,.88),plast:pbr(0x23262a,.75),cromo:pbr(0xdfe3e8,.12,1),aluminio:pbr(0xaeb4bc,.35,.9),vidro:pbr(0x0b1115,.05,.2,{envMapIntensity:.85}),vinco:pbr(0x111214,.9),
 grade:pbr(0xffffff,.55,.2,{map:texGrade}),colmeia:pbr(0xffffff,.55,.2,{map:texColmeia}),ambar:pbr(0xe8790c,.25,0,{emissive:cor(0x401800)}),branca:pbr(0xe9edf0,.2,.1),disco:pbr(0x8a8e94,.35,.85),pinca:pbr(0xb21f1a,.5,.2),pneu:pbr(0x17181a,.92),fundo:pbr(0x050506,1),lentef:pbr(0xeaf2ff,.08,.6),prata:pbr(0xb9bec5,.3,.8),
 placa:pbr(0xffffff,.5,.1,{map:texPlaca('ACG-1997')})};
Object.values(MC).forEach(m=>{compart.add(m);if(m.map)compart.add(m.map)});compart.add(texFarol);compart.add(texLant);
function paintMat(cfg){
 const f=cfg.finish,q=S.set.q;const o={color:cor(cfg.color),metalness:f==='metal'?.6:f==='fosco'?.05:0,roughness:f==='fosco'?.72:f==='metal'?.38:.42};
 return q==='low'?new THREE.MeshStandardMaterial({...o,roughness:f==='fosco'?.72:.2}):new THREE.MeshPhysicalMaterial({...o,clearcoat:f==='fosco'?0:1,clearcoatRoughness:.05,envMapIntensity:1.05});
}
/* ----- monta a carroceria a partir de uma forma ----- */
function montaForma(F,cfg,sc,mats,qual){
 const {L,W}=F,hW=W/2,zf=L/2-F.fo,zr=zf-F.ee,Rw=F.R,Ra=F.ra||Rw+.065,rs=F.rs||.09,yb=F.yb||.2,rcF=F.rcF||.16,rcR=F.rcR||.13,ym=F.ym||.55;
 const top=curva(F.top),plan=curva(F.plan||[[-L/2,.93],[-L*.28,1],[L*.2,1],[L/2,.92]]),nose=curva(F.nose),tail=curva(F.tail),bF=F.bowF===undefined?.12:F.bowF,bR=F.bowR===undefined?.07:F.bowR,cr=F.cr||.03,sil=F.sil||.04,tum=F.tum||.05,fl=F.fl||0;
 const canto=(z,r)=>{const d=L/2-Math.abs(z);return d<r?r-Math.sqrt(Math.max(0,r*r-(r-d)**2)):0};
 const yT=z=>top(z)-canto(z,.06)*.8;
 const rsz=z=>{let q=rs;for(const zw of[zf,zr]){const m=Math.max(.03,yT(z)-(Rw+Ra)-.03);if(m<q)q+=(m-q)*suave(Ra+.4,Ra+.02,Math.abs(z-zw))}return q};
 const base=(z,y)=>{let x=hW*plan(z);x-=y>ym?tum*((y-ym)/.4)**2:sil*((ym-y)/(ym-yb))**2;
  if(fl)for(const zw of[zf,zr]){const d=Math.hypot(z-zw,y-Rw);x+=(zw===zr&&F.flR||fl)*Math.exp(-(((d-Ra)/.13)**2))*suave(Rw-.25,Rw+.05,y)}
  if(F.vinco){const [vy,vd]=F.vinco;x-=vd*suave(vy+.012,vy-.012,y)*suave(-L/2,-L/2+.5,z)*suave(L/2,L/2-.5,z)}
  return x};
 const zA=zf+Ra+.02,zB=zr-Ra-.02,nx=x=>(x/hW)**2;
 const disp=(x,y,z)=>z>zA?suave(zA,L/2-.03,z)*(-nose(y)-bF*nx(x)):z<zB?suave(zB,-L/2+.03,z)*(tail(y)+bR*nx(x)):0;
 const larg=(z,y)=>base(z,y)-canto(z,z>0?rcF:rcR);
 // funções de superfície usadas para colar peças
 const lado=s=>(z,y)=>{const x=larg(z,y);return[s*x,y,z+disp(x,y,z)]};
 const ponta=e=>(d,y)=>{const s=d<0?-1:1,rc=e>0?rcF:rcR,a=Math.abs(d),hb=base(e*(L/2-.001),y),f=hb-rc;let x,z;
  if(a<=f){x=a;z=L/2}else{const t=(a-f)/rc;if(t<Math.PI/2){x=f+rc*Math.sin(t);z=L/2-rc+rc*Math.cos(t)}else{z=L/2-rc-(a-f-rc*Math.PI/2);x=base(e*z,y)}}
  return[s*x,y,e*z+disp(x,y,e*z)]};
 const capo=(x,z)=>{const xe=Math.max(.2,larg(z,yT(z)-rsz(z))-rsz(z));return[x,yT(z)+cr*Math.max(0,1-(x/xe)**2),z+disp(x,yT(z),z)]};
 /* casco inferior */
 const zs=new Set(),N=qual?1:.55;const put=z=>zs.add(+Math.max(-L/2,Math.min(L/2,z)).toFixed(4));
 for(let i=0;i<=26*N;i++)put(-L/2+L*i/(26*N));for(let i=0;i<=7;i++){const k=1-Math.cos(i/7*Math.PI/2);put(L/2-rcF*k);put(-L/2+rcR*k)}
 for(const zw of[zf,zr]){const n=qual?18:10;for(let i=0;i<=n;i++)put(zw+Math.cos(i/n*Math.PI)*(Ra-.0005));put(zw+Ra+.0015);put(zw-Ra-.0015)}
 const Z=[...zs].sort((a,b)=>a-b),nl=qual?12:8,ns=5,nt=qual?6:4,np=2*(nl+ns+nt)+1,pos=[],idx=[];
 for(const z of Z){
  let yl=yb;for(const zw of[zf,zr]){const d=Math.abs(z-zw);if(d<Ra)yl=Math.max(yl,Rw+Math.sqrt(Ra*Ra-d*d))}
  const yt=yT(z),rz=rsz(z),yS=yt-rz;yl=Math.min(yl,yS-.015);const half=[];
  for(let i=0;i<=nl;i++){const y=yl+(yS-yl)*i/nl;half.push([larg(z,y),y])}
  const xS=larg(z,yS);for(let i=1;i<=ns;i++){const t=i/ns*Math.PI/2;half.push([xS-rz*(1-Math.cos(t)),yS+rz*Math.sin(t)])}
  const xe=xS-rz;for(let i=1;i<=nt;i++){const x=xe*(1-i/nt);half.push([x,yt+cr*(1-(x/xe)**2)])}
  const full=[...half.map(p=>[p[0],p[1]]),...half.slice(0,-1).reverse().map(p=>[-p[0],p[1]])];
  for(const [x,y] of full)pos.push(x,y,z+disp(Math.abs(x),y,z));
 }
 for(let i=0;i<Z.length-1;i++)for(let j=0;j<np-1;j++){const a=i*np+j,b=a+np;idx.push(a,b,a+1,a+1,b,b+1)}
 for(const e of[0,Z.length-1]){ // tampas da frente e de trás
  const hN=(np-1)/2,K=10,s=e?1:-1,g=[];
  for(let j=0;j<=hN;j++){const a=e*np+j,b=e*np+np-1-j,x0=pos[a*3],y0=pos[a*3+1],row=[a];
   if(j<hN)for(let k=1;k<K;k++){const x=x0*(1-2*k/K),y=y0;row.push(pos.length/3);pos.push(x,y,s*L/2+disp(Math.abs(x),y,s*L/2))}else for(let k=1;k<K;k++)row.push(a);
   row.push(b);g.push(row)}
  for(let j=0;j<hN;j++)for(let k=0;k<K;k++){const a=g[j][k],b=g[j][k+1],c=g[j+1][k],d=g[j+1][k+1];e?idx.push(a,b,c,b,d,c):idx.push(a,c,b,b,c,d)}
 }
 const malha=(p,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();return g};
 // orientação das faces do casco: normal da lateral esquerda precisa apontar para +x
 {const g=malha(pos,idx);const k=(Math.floor(Z.length/2)*np+3);if(g.attributes.normal.getX(k)<0){for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}g.setIndex(idx);g.computeVertexNormals()}sc.add(mats.pintura,g)}
 // assoalho e caixas de roda
 sc.add(MC.fundo,caixa(W-.62,.3,L-1.05,0,yb+.17,0));sc.add(MC.fundo,caixa(W-.16,.05,F.ee-2*Ra-.04,0,yb+.03,(zf+zr)/2));
 for(const zw of[zf,zr])for(const s of[-1,1]){const g=new THREE.CylinderGeometry(Ra+.004,Ra+.004,.34,18,1,true,0,Math.PI);g.rotateZ(Math.PI/2);
  const v=[],id=[],n=18;for(let i=0;i<=n;i++){const a=i/n*Math.PI,y=Rw+Math.sin(a)*(Ra+.002),z=zw+Math.cos(a)*(Ra+.002),xo=s*(larg(z,Math.max(yb,y))-.004);v.push(xo,y,z,xo-s*.36,y,z);if(i){const q=(i-1)*2;id.push(q,q+1,q+2,q+1,q+3,q+2,q,q+2,q+1,q+1,q+2,q+3)}}
  g.dispose();const w=malha(v,id);sc.add(MC.fundo,w);sc.add(MC.fundo,caixa(.02,Rw+Ra-yb-.03,Ra*1.96,s*(hW-.38),(Rw+Ra+yb)/2,zw))}
 /* ----- cabine ----- */
 const C=Object.assign({rF:.13,rR:.13,bf:.1,br:.06,ca:.02,cc:.02,sb:.03,rk:.035,re:.045,cw:.03},F.cab),{a0,a1,c1,c0,H}=C,zm=(a1+c1)/2,ha=(a1-c1)/2;
 const rfY=z=>H-C.cw-C.rk*Math.min(1.6,((z-zm)/ha)**2),teto=(x,z)=>rfY(z)+C.cw*(1-(x/C.wr)**2);
 const zfh=h=>a0+(a1-a0)*h+C.ca*4*h*(1-h),zrh=h=>c0+(c1-c0)*h-C.cc*4*h*(1-h),wh=h=>C.wb+(C.wr-C.wb)*h+.018*4*h*(1-h);
 const by=z=>yT(Math.max(c0-.05,Math.min(a0+.05,z)))-.012,cy=(x,z,h)=>{const b=by(z);return b+(teto(x,Math.max(c1,Math.min(a1,z)))-C.re-b)*h};
 const xl=(z,h)=>wh(h)-C.sb*((z-(zfh(h)+zrh(h))/2)/((zfh(h)-zrh(h))/2))**2;
 const cabP=e=>(d,h)=>{const s=d<0?-1:1,a=Math.abs(d),r=e>0?C.rF:C.rR,b=e>0?C.bf:C.br,w=wh(h)-C.sb,f=w-r,z0=e>0?zfh(h):zrh(h);let x,z;
  if(a<=f){x=a;z=0}else{const t=Math.min(Math.PI/2,(a-f)/r);x=f+r*Math.sin(t);z=-r+r*Math.cos(t)}
  z=z0+e*(z-b*(x/C.wb)**2);return[s*x,cy(x,z,h),z]};
 const cabL=s=>(z,h)=>{const x=xl(z,h);return[s*x,cy(x,z,h),z]};
 {const p=[],id=[],outline=h=>{const o=[],w=wh(h)-C.sb,ff=w-C.rF,fr=w-C.rR,A=cabP(1),B=cabP(-1),Lf=cabL(1);
   const nf=6,na=5,nS=qual?12:7;for(let i=0;i<=nf;i++)o.push(A(ff*i/nf,h));for(let i=1;i<=na;i++)o.push(A(ff+C.rF*Math.PI/2*i/na,h));
   const z0=o[o.length-1][2],zb=B(fr+C.rR*Math.PI/2,h)[2];for(let i=1;i<nS;i++)o.push(Lf(z0+(zb-z0)*i/nS,h));
   for(let i=na;i>=1;i--)o.push(B(fr+C.rR*Math.PI/2*i/na,h));for(let i=nf;i>=0;i--)o.push(B(fr*i/nf,h));
   const n=o.length;for(let i=n-2;i>0;i--)o.push([-o[i][0],o[i][1],o[i][2]]);return o};
  const rows=[];const nh=qual?9:5;for(let i=0;i<=nh;i++)rows.push(outline(i/nh));const T=rows[nh],zc=(zfh(1)+zrh(1))/2-.02,n=T.length;
  for(let k=1;k<=4;k++){const t=k/4*Math.PI/2,ins=C.re*(1-Math.cos(t));rows.push(T.map(([x,,z])=>{const X=x*(1-ins/C.wr),Zz=zc+(z-zc)*(1-ins/ha);return[X,teto(X,Zz)-C.re*(1-Math.sin(t)),Zz]}))}
  const U=rows[rows.length-1];for(const s of[.82,.6,.35,.02])rows.push(U.map(([x,,z])=>{const X=x*s,Zz=zc+(z-zc)*s;return[X,teto(X,Zz),Zz]}));
  rows.forEach(r=>r.forEach(q=>p.push(...q)));for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;id.push(a,b,c,b,d,c)}
  sc.add(F.tetoPreto?MC.preto:mats.pintura,malha(p,id))}
 /* ----- colagem de peças sobre a superfície ----- */
 // q: 4 cantos [a,b] no espaço da função · o: off (distância), k (arredondamento 0..1), th (espessura com bordas), n [colunas,linhas]
 function cola(fn,q,material,o={}){
  const nu=(o.n||[8,3])[0],nv=(o.n||[8,3])[1],off=o.off===undefined?.004:o.off,k=o.k||0,p=[],nn=[],uv=[],id=[],bd=o.th?1:0,cu=nu+1+2*bd,cv=nv+1+2*bd;
  const map=(u,v)=>{if(k){const U=u*2-1,V=v*2-1,X=U*Math.sqrt(1-V*V/2),Y=V*Math.sqrt(1-U*U/2);u=((U+(X-U)*k)+1)/2;v=((V+(Y-V)*k)+1)/2}
   const A=(1-u)*(1-v),B=u*(1-v),D=u*v,E=(1-u)*v;return[q[0][0]*A+q[1][0]*B+q[2][0]*D+q[3][0]*E,q[0][1]*A+q[1][1]*B+q[2][1]*D+q[3][1]*E]};
  const dentro=o.ref||[0,.6,0];
  for(let j=0;j<cv;j++)for(let i=0;i<cu;i++){const borda=bd&&(i===0||j===0||i===cu-1||j===cv-1),u=Math.max(0,Math.min(1,(i-bd)/nu)),v=Math.max(0,Math.min(1,(j-bd)/nv)),[a,b]=map(u,v),P=fn(a,b),e=.004,Pa=fn(a+e,b),Pb=fn(a,b+e);
   let x=(Pa[1]-P[1])*(Pb[2]-P[2])-(Pa[2]-P[2])*(Pb[1]-P[1]),y=(Pa[2]-P[2])*(Pb[0]-P[0])-(Pa[0]-P[0])*(Pb[2]-P[2]),z=(Pa[0]-P[0])*(Pb[1]-P[1])-(Pa[1]-P[1])*(Pb[0]-P[0]);
   const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;const hint=o.dir;if(x*hint[0]*(hint[0]?Math.sign(P[0])*Math.sign(hint[0]):1)+y*hint[1]+z*hint[2]<0){x=-x;y=-y;z=-z}
   const f=borda?-.012:off+(o.dom?o.dom*(1-((u*2-1)**2+(v*2-1)**2)/2):0);p.push(P[0]+x*f,P[1]+y*f,P[2]+z*f);nn.push(x,y,z);uv.push(o.fu?1-u:u,v)}
  for(let j=0;j<cv-1;j++)for(let i=0;i<cu-1;i++){const a=j*cu+i;id.push(a,a+1,a+cu,a+1,a+cu+1,a+cu)}
  const m=(Math.floor(cv/2)*cu+Math.floor(cu/2)),V=(i)=>[p[i*3],p[i*3+1],p[i*3+2]],A=V(m),B=V(m+1>=p.length/3?m-1:m+1),D=V(m-cu>=0?m-cu:m+cu),sg=m-cu>=0?-1:1;
  const c=[(B[1]-A[1])*(D[2]-A[2])-(B[2]-A[2])*(D[1]-A[1]),(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2]),(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])].map(x=>x*sg);
  if(c[0]*nn[m*3]+c[1]*nn[m*3+1]+c[2]*nn[m*3+2]<0)for(let i=0;i<id.length;i+=3){const t=id[i];id[i]=id[i+1];id[i+1]=t}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(id);
  if(o.th||o.dom)g.computeVertexNormals();else g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));sc.add(material,g);
 }
 const quad=a=>a.length===4&&!Array.isArray(a[0])?[[a[0],a[1]],[a[2],a[1]],[a[2],a[3]],[a[0],a[3]]]:a;
 const PF=ponta(1),PT=ponta(-1),neg=q=>q.map(([a,b])=>[-a,b]);
 const k={F,L,W,hW,zf,zr,yT,sc,mats,M:MC,
  // frente e traseira: [d0,y0,d1,y1] em metros a partir do centro; com d0>=0 sai espelhado dos dois lados
  f(a,m,o={}){const q=quad(a);cola(PF,q,m,{...o,dir:[.2,.1,1]});if(q[0][0]>=0&&!o.um)cola(PF,neg(q),m,{...o,dir:[.2,.1,1]})},
  t(a,m,o={}){const q=quad(a);cola(PT,q,m,{...o,dir:[.2,.1,-1],fu:o.um||q[0][0]<0});if(q[0][0]>=0&&!o.um)cola(PT,neg(q),m,{...o,dir:[.2,.1,-1]})},
  l(a,m,o={}){for(const s of[1,-1])cola(lado(s),quad(a),m,{n:[14,2],...o,dir:[1,0,0],fu:s>0})},
  c(a,m,o={}){for(const s of[1,-1])cola(cabL(s),quad(a),m,{n:[8,4],...o,dir:[1,.2,0]})},
  v(e,a,m,o={}){cola(cabP(e),quad(a),m,{n:[16,6],...o,dir:[0,.5,e]})},
  topo(a,m,o={}){cola((x,z)=>capo(x,z),quad(a),m,{n:[4,14],...o,dir:[0,1,0]})},
  teto(a,m,o={}){cola((x,z)=>[x,teto(x,z),z],quad(a),m,{n:[4,10],...o,dir:[0,1,0]})},
  lin(pts,w=.0045,m=MC.vinco){for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*w,ny=dx/l*w;k.l([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]],m,{n:[Math.max(2,Math.ceil(l*8)),1],off:.0015})}},
  caixa(m,w,h,d,x,y,z,rx,ry,rz){sc.add(m,caixa(w,h,d,x,y,z,rx,ry,rz))},
  par(m,w,h,d,x,y,z,rx=0,ry=0,rz=0){for(const s of[1,-1])sc.add(m,caixa(w,h,d,s*x,y,z,rx,s*ry,s*rz))},
  farol(d,y,r,o={}){const M=o.m||MC.cromo;const q=(R)=>[d-R,y-R,d+R,y+R];k.f(q(r*1.14),M,{k:1,n:[10,10],off:o.off||.01,th:1});k.f(q(r),mats.farol,{k:1,n:[10,10],off:(o.off||.01)+.004,dom:o.dom===undefined?.03:o.dom})},
  lant(d,y,r,m=mats.lant,o={}){k.t([d-r*1.12,y-r*1.12,d+r*1.12,y+r*1.12],o.aro||MC.cromo,{k:1,n:[10,10],off:.008,th:1});k.t([d-r,y-r,d+r,y+r],m,{k:1,n:[10,10],off:.012,dom:.015})},
  // para-choque envolvente: vai de roda a roda contornando a ponta
  parachoque(e,y0,y1,m,o={}){const d=o.d||(hW-.02+(L/2-(e>0?zf:-zr)-Ra)-.05),fn=e>0?PF:PT;cola(fn,[[-d,y0],[d,y0],[d,y1],[-d,y1]],m,{n:[qual?44:26,o.nv||3],off:o.off||.035,th:1,dir:[.6,.05,e],k:0,dom:0})},
  escape(x,y,r=.03,dup){for(const o of dup?[-r*1.2,r*1.2]:[0]){sc.add(MC.aluminio,cil(r,r,.14,x+o,y,-L/2-.0,14,Math.PI/2));sc.add(MC.fundo,cil(r*.8,r*.8,.145,x+o,y,-L/2-.002,12,Math.PI/2))}},
  retrovisor(z,y,m,o={}){const w=o.w||.2,x=larg(z,y-.08);for(const s of[1,-1]){const g=new THREE.SphereGeometry(.5,14,10);sc.add(m,g,MX(s*(x+w*.5),y,z,0,s*.12,0,w,o.h||.125,.13));sc.add(MC.vidro,caixa(w*.78,(o.h||.125)*.72,.012,s*(x+w*.5),y,z-.062,0,s*.12,0));sc.add(MC.preto,caixa(.12,.03,.05,s*(x-.0),y-.045,z+.01))}},
  macaneta(z,y,m=MC.preto,w=.15){k.l([z-w/2,y-.014,z+w/2,y+.014],m,{th:1,off:.018,n:[3,1]})},
  aerofolio(y,z,w,m,o={}){const c=o.c||.24;sc.add(m,caixa(w,.03,c,0,y,z,o.i||-.08));for(const s of[1,-1]){sc.add(m,caixa(.03,(o.pl||.05),c,s*w/2,y,z));if(o.pe!==0)sc.add(o.mp||m,caixa(.045,y-yT(z)+.03,.13,s*w*(o.px||.36),(y+yT(z))/2-.01,z))}},
  portas(zs,y0,y1){zs.forEach(([a,b,c,d])=>k.lin([[a,y1===undefined?yT(a)-.05:y1],[b,y0+.1],[b,y0]]))}
 };
 /* ----- vidros automáticos ----- */
 const V=Object.assign({h0:.07,h1:.95,fa:.07,fb:.07,ra:.12,rb:.12,b:[],pw:.05,moldura:MC.preto},F.vid),fr=h=>zfh(h)-C.bf*.95-C.rF*.75,tr=h=>zrh(h)+C.br*.95+C.rR*.75;
 if(F.vid.h1)V.h1=Math.min(.955,F.vid.h1+.035);
 const wF=(h,m)=>wh(h)-C.sb-C.rF+C.rF*m,wR=(h,m)=>wh(h)-C.sb-C.rR+C.rR*m,pb=V.pb||[.06,.97],pt=V.pt||[.09,.95];
 k.v(1,[[-wF(pb[0],.75),pb[0]],[wF(pb[0],.75),pb[0]],[wF(pb[1],.75),pb[1]],[-wF(pb[1],.75),pb[1]]],V.moldura,{off:.002});
 k.v(1,[[-wF(pb[0],.62),pb[0]+.03],[wF(pb[0],.62),pb[0]+.03],[wF(pb[1],.62),pb[1]-.03],[-wF(pb[1],.62),pb[1]-.03]],mats.vidro,{off:.0045});
 if(!V.semTras){k.v(-1,[[-wR(pt[0],V.tw||.6),pt[0]],[wR(pt[0],V.tw||.6),pt[0]],[wR(pt[1],V.tw||.6),pt[1]],[-wR(pt[1],V.tw||.6),pt[1]]],V.moldura,{off:.002});
 k.v(-1,[[-wR(pt[0],V.tw||.6)+.025,pt[0]+.04],[wR(pt[0],V.tw||.6)-.025,pt[0]+.04],[wR(pt[1],V.tw||.6)-.025,pt[1]-.04],[-wR(pt[1],V.tw||.6)+.025,pt[1]-.04]],mats.vidro,{off:.0045})}
 {const cort=[null,...V.b,null];for(let i=0;i<cort.length-1;i++){
   const zF0=cort[i]===null?fr(V.h0)-V.fa:cort[i]-V.pw/2,zF1=cort[i]===null?fr(V.h1)-V.fb:cort[i]-V.pw/2-(V.inc||0),zT0=cort[i+1]===null?tr(V.h0)+V.ra:cort[i+1]+V.pw/2,zT1=cort[i+1]===null?tr(V.h1)+V.rb:cort[i+1]+V.pw/2-(V.inc||0);
   const e=.014,eh=.035;k.c([[zT0-e,V.h0-eh],[zF0+e,V.h0-eh],[zF1+e*.6,V.h1+eh*.8],[zT1-e*.6,V.h1+eh*.8]],V.moldura,{off:.002});
   k.c([[zT0,V.h0],[zF0,V.h0],[zF1,V.h1],[zT1,V.h1]],mats.vidro,{off:.0045})}}
 k.caixa(MC.preto,.5,.012,.018,.28,by(a0)+.035,a0+.0-C.bf*.15,0,.08,0);k.caixa(MC.preto,.5,.012,.018,-.32,by(a0)+.035,a0-C.bf*.15,0,.08,0);
 F.det&&F.det(k);
 return k;
}
