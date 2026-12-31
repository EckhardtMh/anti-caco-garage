'use strict';
/* ========== CORRIDA ATÉ UM PONTO: destino marcado no mapa, caminho livre, quem chegar primeiro vence ==========
 d = [x da largada, z da largada, x da chegada, z da chegada]. Todos calculam a mesma rota a partir de d. */
const Destino=(()=>{
 const MIN=400,FILA=7; // metros mínimos de corrida; fileiras do grid
 let fim=null,falta=0,mira=0,tRec=0,quadro=0,ult=0;
 function caminho(x0,z0,x1,z1){ // rota aberta com um ponto a cada ~4 m
  const V=SC.rota([[x0,z0],[x1,z1]],true);if(!V||V.length<2)return null;const p=[],n=V.length;
  const reta=(a,b)=>{const m=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4));for(let k=0;k<m;k++)p.push([a[0]+(b[0]-a[0])*k/m,a[1]+(b[1]-a[1])*k/m])};
  let de=V[0];for(let i=1;i<n-1;i++){const a=V[i-1],b=V[i],c=V[i+1],la=Math.hypot(b[0]-a[0],b[1]-a[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),R=Math.min(9,la*.45,lc*.45),u=norm(b[0]-a[0],b[1]-a[1]),v=norm(c[0]-b[0],c[1]-b[1]),A=[b[0]-u[0]*R,b[1]-u[1]*R],B=[b[0]+v[0]*R,b[1]+v[1]*R];
   reta(de,A);for(let k=0;k<8;k++){const t=k/8,q=1-t;p.push([q*q*A[0]+2*q*t*b[0]+t*t*B[0],q*q*A[1]+2*q*t*b[1]+t*t*B[1]])}de=B}
  reta(de,V[n-1]);p.push(V[n-1].slice());
  const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  return{p,s,len:s[s.length-1],aberto:true};
 }
 const nome=(x,z)=>{const a=SC.perto(x,z,0);return(a&&a[3]>=0&&RUAS.n[a[3]])||'o ponto marcado'};
 // confere o ponto escolhido; devolve d ou o motivo da recusa
 function prepara(x,z){const q=caminho(P.x,P.z,x,z);if(!q)return'Não achei caminho até aí. Escolha outra rua.';if(q.len<MIN)return'Muito perto: escolha um ponto a mais de '+MIN+' m.';const a=q.p[0],b=q.p[q.p.length-1];if(Math.hypot(b[0]-x,b[1]-z)>300)return'Não tem rua boa para correr aí perto. Escolha outra.';return[a[0],a[1],b[0],b[1]].map(v=>Math.round(v*10)/10)}
 // k = vaga no grid (0 é a primeira fila)
 function monta(d,k){
  const q=caminho(...d);if(!q)return false;const lado=k%2?-2.4:2.4,a=pathAt(q,Math.max(0,FILA-Math.floor(k/2))*8);
  G.path=G.rota=q;G.cp=[q.len];G.ci=0;G.lap=0;G.laps=1;fim=q.p[q.p.length-1];
  place(a.x+a.uz*lado,a.z-a.ux*lado,a.h);clearFx();
  const l=pathAt(q,FILA*8+4.5);gate(l.x,l.z,l.h,0xffffff,14);const c=pathAt(q,q.len);G.next=gate(c.x,c.z,c.h,0xffc21a,18);
  const f=new THREE.Mesh(new THREE.CylinderGeometry(5,5,260,20,1,true),new THREE.MeshBasicMaterial({color:0xffc21a,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false,fog:false}));f.position.set(c.x,alt(c.x,c.z)+130,c.z);f.frustumCulled=false;addExtra(f);
  quadro=0;tRec=0;ult=0;mede();G.total=falta;return true;
 }
 function mede(){const q=G.path;let b=1e9,i=0;q.p.forEach((p,j)=>{const e=(p[0]-P.x)**2+(p[1]-P.z)**2;if(e<b){b=e;i=j}});b=Math.sqrt(b);falta=b+q.len-q.s[i];ult=q.s[i];return b}
 function passo(dt){ // devolve true ao chegar
  tRec+=dt;
  if(quadro++%8===0&&mede()>35&&tRec>2){tRec=0;const q=caminho(P.x+Math.sin(P.h)*25,P.z+Math.cos(P.h)*25,fim[0],fim[1]);if(q){G.path=q;G.cp=[q.len];mede()}}
  return Math.hypot(P.x-fim[0],P.z-fim[1])<16;
 }
 function seta(){ // próxima curva do caminho sugerido
  const q=G.path,h0=pathAt(q,ult+2).h;for(let l=10;l<=260&&ult+l<q.len;l+=8){let v=pathAt(q,ult+l).h-h0;v=Math.atan2(Math.sin(v),Math.cos(v));if(Math.abs(v)>.6)return(v>0?'⬅ ':'➡ ')+Math.max(10,Math.round(l/10)*10)+' m'}return'⬆ em frente'}
 const dist=m=>m>=1000?(m/1000).toFixed(1).replace('.',',')+' km':Math.round(m/10)*10+' m';
 const premio=(m,pos)=>Math.round((1500+m*2.2)*([1,.55,.3][pos-1]||.1));
 return{prepara,monta,passo,seta,dist,premio,nome,get falta(){return falta},prog:()=>Math.max(0,G.total-falta)};
})();
