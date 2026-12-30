'use strict';
/* ========== DIAGNÓSTICO: junta dados do aparelho e do jogo para o jogador copiar e mandar no grupo. Nada é enviado sozinho. ========== */
const Diag={erros:[],carga:0,n:0,soma:0,pior:0,lentos:0,hist:[],entrou:0,maxJog:1,
 erro(m){m=String(m).slice(0,200);if(this.erros.length<8&&!this.erros.includes(m))this.erros.push(m)},
 // chamado a cada quadro dirigindo; pausas acima de 1 s (aba escondida) não contam
 quadro(dt){if(document.hidden||dt>1||dt<=0)return;this.n++;this.soma+=dt;if(dt>this.pior)this.pior=dt;if(dt>.05)this.lentos++;
  this.hist.push(dt);if(this.hist.length>600)this.hist.shift();if(Rede.on)this.maxJog=Math.max(this.maxJog,Rede.carros().length+1)},
 texto(){
  const f=x=>x?Math.round(1/x):0,gl=renderer.getContext(),ex=gl.getExtension('WEBGL_debug_renderer_info');
  const h=[...this.hist].sort((a,b)=>b-a),ult=h.reduce((a,b)=>a+b,0)/(h.length||1),p1=h[Math.floor(h.length*.01)]||0,mb=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+' MB':'não informada';
  return['Anti-Caco Garage — diagnóstico','Versão: '+(window.VERSAO||'local').replace('?v=',''),
   'Placa de vídeo: '+(ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)),
   'Navegador: '+navigator.userAgent,
   'Tela: '+innerWidth+'×'+innerHeight+' (escala '+devicePixelRatio+') · toque: '+(matchMedia('(pointer:coarse)').matches?'sim':'não'),
   'Processador: '+(navigator.hardwareConcurrency||'?')+' núcleos · memória do aparelho: '+(navigator.deviceMemory?navigator.deviceMemory+' GB ou mais':'não informada')+' · em uso: '+mb,
   'Gráficos: '+S.set.q+' · alívio automático: '+Alivio.n+' de 3',
   'Abriu em: '+(this.carga/1000).toFixed(1)+' s',
   this.n?'Quadros por segundo: '+f(this.soma/this.n)+' em média, '+f(ult)+' no fim, '+f(p1)+' nos piores momentos · pior travada: '+Math.round(this.pior*1000)+' ms · travadas: '+this.lentos+' em '+Math.round(this.soma)+' s':'Quadros por segundo: ainda não dirigiu',
   'Multiplayer: '+(Rede.on?'conectado, '+(Rede.carros().length+1)+' na sala':'fora da sala')+' · máximo visto: '+this.maxJog,
   'Erros: '+(this.erros.length?this.erros.join(' | '):'nenhum')].join('\n')},
 async copia(caixa){const t=this.texto();caixa.value=t;caixa.style.display='block';
  let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){caixa.select();try{ok=document.execCommand('copy')}catch(_){}}
  toast(ok?'Diagnóstico copiado. É só colar no grupo.':'Selecione o texto e copie.');return ok}};
addEventListener('error',e=>Diag.erro(e.message?e.message+' ('+String(e.filename||'').split('/').pop().split('?')[0]+':'+e.lineno+')':'não carregou: '+((e.target&&(e.target.src||e.target.href))||'?').split('?')[0]),true);
addEventListener('unhandledrejection',e=>Diag.erro('promessa: '+((e.reason&&e.reason.message)||e.reason)));
