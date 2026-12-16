import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import fs from 'node:fs';
import { promises as fsp } from 'node:fs';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(ROOT, 'data');
const MUSIC = path.join(DATA, 'music');
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';
const PASSWORD = process.env.ADMIN_PASSWORD || '';
const MAX_UPLOAD = 100 * 1024 * 1024;
if (PASSWORD.length < 16) {
  console.error('Defina ADMIN_PASSWORD com pelo menos 16 caracteres antes de iniciar.');
  process.exit(1);
}
await fsp.mkdir(MUSIC, { recursive: true });

const clients = new Set();
let tracks = [];
let queue = [];
let current = -1;
let playing = false;
let repeat = true;
let source = null;
let generation = 0;

const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.ico':'image/x-icon' };
const safeName = s => path.basename(String(s || 'musica.mp3')).replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(0, 120) || 'musica.mp3';
const originalName = s => path.basename(s).replace(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i, '');
const titleOf = s => path.basename(originalName(s), path.extname(s)).replace(/[_-]+/g, ' ').trim();
const json = (res, code, data) => { res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type,X-Xcape-Password,X-File-Name'}); res.end(JSON.stringify(data)); };
const authorized = req => {
  const got = Buffer.from(String(req.headers['x-xcape-password'] || ''));
  const want = Buffer.from(PASSWORD);
  return got.length === want.length && timingSafeEqual(got, want);
};
function requireAdmin(req,res) { if (!authorized(req)) { json(res,401,{error:'Senha administrativa inválida.'}); return false; } return true; }
async function refreshTracks() {
  const keepId = queue[current] || null;
  const files = await fsp.readdir(MUSIC);
  tracks = [];
  for (const name of files) {
    if (!/\.mp3$/i.test(name)) continue;
    const stat = await fsp.stat(path.join(MUSIC,name));
    if (stat.isFile()) tracks.push({id:name,name:originalName(name),title:titleOf(name),size:stat.size,added:stat.mtimeMs});
  }
  tracks.sort((a,b)=>a.added-b.added || a.name.localeCompare(b.name,'pt-BR'));
  queue = tracks.map(t=>t.id);
  current = keepId ? queue.indexOf(keepId) : -1;
}
function currentTrack() { return tracks.find(t=>t.id===queue[current]) || null; }
function status() { return {playing, repeat, current:currentTrack(), queue:queue.map(id=>tracks.find(t=>t.id===id)).filter(Boolean), listeners:clients.size, trackCount:tracks.length}; }
function broadcast(chunk) {
  for (const res of clients) {
    if (!res.destroyed) { try { if(!res.write(chunk)){clients.delete(res);res.destroy();} } catch { clients.delete(res); } }
  }
}
function stopSource() {
  generation++;
  if (source) { source.destroy(); source=null; }
}
function startSource() {
  stopSource();
  const t=currentTrack();
  if (!playing || !t) return;
  const token=generation;
  source=fs.createReadStream(path.join(MUSIC,t.id));
  source.on('data',chunk=>{ if(token===generation) broadcast(chunk); });
  source.on('error',err=>{ console.error('Erro lendo faixa:',err.message); advance(1); });
  source.on('end',()=>{ if(token===generation && playing) advance(1); });
}
function advance(step) {
  if (!queue.length) { playing=false; stopSource(); return; }
  let next=current+step;
  if (next>=queue.length) next=repeat?0:-1;
  if (next<0) next=repeat?queue.length-1:-1;
  if (next<0) { playing=false; stopSource(); return; }
  current=next; startSource();
}
async function body(req, limit=1024*1024) {
  const chunks=[]; let size=0;
  for await (const chunk of req) { size+=chunk.length; if(size>limit) throw new Error('Corpo excede o limite permitido.'); chunks.push(chunk); }
  return Buffer.concat(chunks);
}
async function serveFile(req,res,file) {
  try {
    const stat=await fsp.stat(file);
    if(!stat.isFile()) throw new Error('not file');
    res.writeHead(200,{'Content-Type':mime[path.extname(file).toLowerCase()] || 'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-cache'});
    fs.createReadStream(file).pipe(res);
  } catch { json(res,404,{error:'Arquivo não encontrado.'}); }
}
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='OPTIONS') { res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type,X-Xcape-Password,X-File-Name','Access-Control-Max-Age':'86400'}); return res.end(); }
  if(req.method==='GET' && url.pathname==='/api/status') return json(res,200,status());
  if(req.method==='GET' && url.pathname==='/api/tracks') return json(res,200,{tracks});
  if(req.method==='GET' && url.pathname==='/stream') {
    res.writeHead(200,{'Content-Type':'audio/mpeg','Cache-Control':'no-store, no-cache, must-revalidate','Connection':'keep-alive','Access-Control-Allow-Origin':'*'});
    res.flushHeaders?.(); clients.add(res);
    res.on('close',()=>clients.delete(res));
    return;
  }
  if(req.method==='POST' && url.pathname==='/api/auth') {
    if(!requireAdmin(req,res)) return;
    return json(res,200,{ok:true});
  }
  if(req.method==='POST' && url.pathname==='/api/upload') {
    if(!requireAdmin(req,res)) return;
    try {
      const name=safeName(decodeURIComponent(String(req.headers['x-file-name']||'musica.mp3')));
      if(!/\.mp3$/i.test(name)) return json(res,415,{error:'Para a transmissão contínua, envie arquivos MP3.'});
      const data=await body(req,MAX_UPLOAD);
      if(!data.length) return json(res,400,{error:'Arquivo vazio.'});
      const id=randomUUID()+'-'+name;
      await fsp.writeFile(path.join(MUSIC,id),data,{flag:'wx'});
      await refreshTracks(); queue=tracks.map(t=>t.id);
      return json(res,201,{ok:true,track:tracks.find(t=>t.id===id),status:status()});
    } catch(e) { return json(res,400,{error:e.message||'Falha no upload.'}); }
  }
  if(req.method==='DELETE' && url.pathname.startsWith('/api/tracks/')) {
    if(!requireAdmin(req,res)) return;
    const id=decodeURIComponent(url.pathname.slice('/api/tracks/'.length));
    if(path.basename(id)!==id || !id.endsWith('.mp3')) return json(res,400,{error:'Faixa inválida.'});
    if(queue[current]===id) { playing=false; stopSource(); }
    try { await fsp.unlink(path.join(MUSIC,id)); await refreshTracks(); return json(res,200,{ok:true,status:status()}); }
    catch { return json(res,404,{error:'Faixa não encontrada.'}); }
  }
  if(req.method==='POST' && url.pathname==='/api/control') {
    if(!requireAdmin(req,res)) return;
    try {
      const data=JSON.parse((await body(req)).toString('utf8'));
      if(data.action==='play') {
        const idx=data.id ? queue.indexOf(data.id) : (current<0?0:current);
        if(idx<0) return json(res,404,{error:'Faixa não encontrada na fila.'});
        current=idx; playing=true; startSource();
      } else if(data.action==='pause') { playing=false; stopSource(); }
      else if(data.action==='resume') { if(!currentTrack()) current=0; playing=!!currentTrack(); startSource(); }
      else if(data.action==='stop') { playing=false; stopSource(); current=-1; }
      else if(data.action==='next') { playing=true; advance(1); }
      else if(data.action==='previous') { playing=true; advance(-1); }
      else if(data.action==='repeat') { repeat=!!data.value; }
      else return json(res,400,{error:'Comando desconhecido.'});
      return json(res,200,{ok:true,status:status()});
    } catch(e) { return json(res,400,{error:e.message||'Comando inválido.'}); }
  }
  if(req.method==='GET' || req.method==='HEAD') {
    let file;
    if(url.pathname==='/' || url.pathname==='/index.html') file=path.join(ROOT,'index.html');
    else if(url.pathname==='/adm.html') file=path.join(ROOT,'public','adm.html');
    else if(['/radio.js','/radio.css'].includes(url.pathname)) file=path.join(ROOT,'public',path.basename(url.pathname));
    else return json(res,404,{error:'Rota não encontrada.'});
    return serveFile(req,res,file);
  }
  return json(res,404,{error:'Rota não encontrada.'});
});
const certPath=process.env.TLS_CERT, keyPath=process.env.TLS_KEY;
if (Boolean(certPath) !== Boolean(keyPath)) throw new Error('TLS_CERT e TLS_KEY devem ser configurados juntos.');
const listener=certPath&&keyPath ? https.createServer({cert:await fsp.readFile(certPath),key:await fsp.readFile(keyPath)},(req,res)=>server.emit('request',req,res)) : server;
await refreshTracks();
listener.listen(PORT,HOST,()=>console.log(`XCAPE server em ${certPath&&keyPath?'https':'http'}://${HOST}:${PORT} — ${tracks.length} MP3(s)`));
