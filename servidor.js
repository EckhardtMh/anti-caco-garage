// node servidor.js [porta] — serve o jogo e repassa o multiplayer. Sem dependências. Só entrega index.html, css/ e js/.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORTA=+process.argv[2]||+process.env.PORT||8420,TIPOS={'.json':'application/json','.jpg':'image/jpeg','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.glb':'model/gltf-binary'},salas=new Map();
const srv=http.createServer((q,r)=>{let u='';try{u=decodeURIComponent(q.url.split('?')[0])}catch(e){}if(u==='/')u='/index.html';
 if(!/^\/(index\.html|css\/[\w.-]+\.css|js\/[\w.-]+\.js|mapa\/[\w.-]+\.(json|jpg)|modelos\/[\w.-]+\.glb)$/.test(u)){r.writeHead(404);return r.end()}
 fs.readFile(path.join(__dirname,u),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TIPOS[path.extname(u)],'Cache-Control':'no-cache'});r.end(d)})});
const quadro=t=>{const b=Buffer.from(t),n=b.length;return Buffer.concat([n<126?Buffer.from([129,n]):Buffer.from([129,126,n>>8,n&255]),b])};
srv.on('upgrade',(q,s)=>{const m=/^\/sala\/([a-z0-9-]{1,24})$/.exec(q.url),k=q.headers['sec-websocket-key'];if(!m||!k)return s.destroy();
 const sala=salas.get(m[1])||new Map();if(sala.size>=16)return s.destroy();salas.set(m[1],sala);const id=crypto.randomBytes(5).toString('hex');
 s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(k+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');s.setNoDelay(true);
 const todos=t=>{const f=quadro(t);for(const [i,o] of sala)if(i!==id&&o.writableLength<65536)o.write(f)};sala.set(id,s);s.write(quadro(JSON.stringify({oi:id})));
 let b=Buffer.alloc(0),fim=false;const sai=()=>{if(fim)return;fim=true;sala.delete(id);todos(JSON.stringify({fora:id}));if(!sala.size)salas.delete(m[1]);s.destroy()};
 s.on('data',d=>{b=Buffer.concat([b,d]);for(;;){if(b.length<6)return;const op=b[0]&15;let n=b[1]&127,o=2;if(!(b[1]&128))return sai();if(n===126){if(b.length<8)return;n=b.readUInt16BE(2);o=4}else if(n===127)return sai();if(n>4096)return sai();if(b.length<o+4+n)return;
  const k=b.subarray(o,o+4),p=Buffer.from(b.subarray(o+4,o+4+n));for(let i=0;i<n;i++)p[i]^=k[i&3];b=b.subarray(o+4+n);if(op===8)return sai();if(op===1){try{todos(JSON.stringify({de:id,p:JSON.parse(p.toString())}))}catch(e){}}}});
 s.on('close',sai);s.on('error',sai)});
srv.listen(PORTA,()=>console.log('Anti-Caco Garage em http://localhost:'+PORTA));
