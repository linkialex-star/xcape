/* XCAPE Studio — painel de playout e controle do servidor */
(() => {
  const $ = s => document.querySelector(s);
  const authKey='xcape-admin-password', serverKey='xcape-server-url';
  let password=sessionStorage.getItem(authKey)||'';
  let serverBase=localStorage.getItem(serverKey)||'';
  let audio=null,lastTrack='',lastStatus=null;
  const isAdmin=()=>document.body.dataset.page==='admin';
  const cleanBase=s=>String(s||'').trim().replace(/\/+$/,'');
  function setServer(s){serverBase=cleanBase(s);if(serverBase)localStorage.setItem(serverKey,serverBase);else localStorage.removeItem(serverKey);}
  function endpoint(path){return (serverBase||'')+path;}
  async function api(path,options={}) {
    let r;
    try { r=await fetch(endpoint(path),{cache:'no-store',...options}); }
    catch { throw new Error('Não foi possível acessar o servidor. Confira o endereço, se npm start está ativo e a conexão de rede.'); }
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(d.error||'O servidor respondeu com erro HTTP '+r.status+'.');
    return d;
  }
  const auth=()=>({'x-xcape-password':password});
  const html=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function message(s,kind=''){const e=$('#status');if(e){e.textContent=s;e.dataset.kind=kind;}}
  function renderTrack(t,playing){
    const a=$('#track-title'),b=$('#track-artist'),dot=$('#live-dot'),p=$('#play'),ds=$('#deck-state'),as=$('#autodj-state');
    if(a)a.textContent=t?.title||'A frequência é sua';
    if(b)b.textContent=t?(playing?'TRANSMITINDO AGORA':'PAUSADO'):'Aguardando conexão com o servidor';
    if(dot)dot.classList.toggle('active',!!playing);
    if(ds)ds.textContent=playing?'ON AIR':'OFF AIR';
    if(as)as.textContent=playing?'AutoDJ transmitindo':'AutoDJ parado';
    if(p)p.textContent=playing?'Ⅱ':'▶';
  }
  function renderList(list,admin=false,current=''){
    const el=admin?$('#admin-track-list'):$('#track-list');if(!el)return;
    if(!list.length){el.innerHTML='<div class="empty">Nenhuma faixa cadastrada no servidor.</div>';return;}
    el.innerHTML=list.map(t=>admin?'<div class="admin-track '+(t.id===current?'is-playing':'')+'"><span class="music-icon">♫</span><span class="track-meta"><b>'+html(t.title)+'</b><small>'+html(t.name)+' · '+(t.size/1048576).toFixed(1)+' MB</small></span><button class="small" data-play="'+encodeURIComponent(t.id)+'">TOCAR</button><button class="small danger" data-delete="'+encodeURIComponent(t.id)+'">×</button></div>':'<div class="track-row '+(t.id===current?'selected':'')+'"><span class="track-number">♫</span><span class="track-meta"><b>'+html(t.title)+'</b><small>XCAPE RADIO</small></span><span class="track-duration">'+(t.id===current?'NO AR':'NA FILA')+'</span></div>').join('');
    if(admin){
      el.querySelectorAll('[data-play]').forEach(b=>b.addEventListener('click',async()=>{try{await command('play',{id:decodeURIComponent(b.dataset.play)});await refresh();message('Faixa selecionada no deck e enviada para a transmissão.','ok');}catch(e){message(e.message,'warn');}}));
      el.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',async()=>{if(!confirm('Remover esta faixa do servidor?'))return;try{await api('/api/tracks/'+b.dataset.delete,{method:'DELETE',headers:auth()});await refresh();message('Faixa removida da biblioteca.','ok');}catch(e){message(e.message,'warn');}}));
    }
  }
  async function refresh(){
    const [s,t]=await Promise.all([api('/api/status'),api('/api/tracks')]);lastStatus=s;
    renderTrack(s.current,s.playing);renderList(t.tracks,false,s.current?.id);renderList(t.tracks,true,s.current?.id);
    const c=$('#library-count');if(c)c.textContent=t.tracks.length;
    const z=$('#library-size');if(z)z.textContent=(t.tracks.reduce((n,x)=>n+x.size,0)/1048576).toFixed(1)+' MB';
    const l=$('#listener-count');if(l)l.textContent=s.listeners;
    const st=$('#broadcast-state');if(st)st.textContent=s.playing?'TRANSMITINDO':'EM ESPERA';
    const now=$('#now-playing');if(now)now.textContent=s.current?.title||'Nenhuma faixa no ar';
    const cnt=$('#track-count');if(cnt)cnt.textContent=t.tracks.length+' faixas';
    const q=$('#queue-summary');if(q)q.textContent=t.tracks.length+' faixa(s) · '+(s.current?.title||'aguardando início');
    if(audio&&s.playing&&lastTrack!==s.current?.id){lastTrack=s.current?.id||'';audio.src=endpoint('/stream?play='+Date.now());audio.play().catch(()=>{});}
    if(audio&&!s.playing&&!audio.paused)audio.pause();if(!s.playing)lastTrack='';
    return s;
  }
  async function command(action,extra={}){return api('/api/control',{method:'POST',headers:{...auth(),'Content-Type':'application/json'},body:JSON.stringify({action,...extra})});}
  async function login(){
    password=$('#admin-password')?.value||password;
    if(!password){message('Informe a senha administrativa configurada no servidor.','warn');return false;}
    try{await api('/api/auth',{method:'POST',headers:auth()});sessionStorage.setItem(authKey,password);message('Autenticação aceita. Painel conectado.','ok');await refresh();return true;}
    catch(e){password='';sessionStorage.removeItem(authKey);message(e.message,'warn');return false;}
  }
  async function uploadFiles(files){
    const chosen=[...files||[]];if(!chosen.length)return;
    if(!password){message('Antes do upload, conecte o painel com a senha administrativa.','warn');return;}
    const valid=chosen.filter(f=>/\.mp3$/i.test(f.name));
    const rejected=chosen.filter(f=>!/\.mp3$/i.test(f.name));
    if(rejected.length)message('Formato não aceito: '+rejected.map(f=>f.name).join(', ')+'. Envie MP3.','warn');
    let done=0,failed=0;
    for(const file of valid){
      if(file.size>100*1024*1024){failed++;message(file.name+': excede o limite de 100 MB.','warn');continue;}
      try{
        message('Enviando '+file.name+' ('+(file.size/1048576).toFixed(1)+' MB)…');
        await api('/api/upload',{method:'POST',headers:{...auth(),'x-file-name':encodeURIComponent(file.name),'Content-Type':'audio/mpeg'},body:file});
        done++;
      }catch(e){failed++;message(file.name+': '+e.message,'warn');}
    }
    $('#file-input').value='';
    try{await refresh();}catch(e){message('Upload concluído, mas não foi possível atualizar a biblioteca: '+e.message,'warn');return;}
    if(failed)message('Upload finalizado: '+done+' enviado(s), '+failed+' com erro. Confira os detalhes acima.','warn');
    else if(done)message(done+' faixa(s) enviada(s) e salva(s) no servidor.','ok');
  }
  async function initPublic(){
    audio=new Audio();audio.preload='none';
    audio.addEventListener('play',()=>{const p=$('#play');if(p)p.textContent='Ⅱ';});
    audio.addEventListener('pause',()=>{const p=$('#play');if(p)p.textContent='▶';});
    $('#play')?.addEventListener('click',()=>{if(audio.paused){if(!audio.src)audio.src=endpoint('/stream');audio.play().catch(()=>message('Toque novamente para iniciar o áudio.','warn'));}else audio.pause();});
    $('#volume')?.addEventListener('input',e=>audio.volume=Number(e.target.value)/100);
    $('#prev')?.addEventListener('click',()=>message('A programação é controlada pelo DJ.'));
    $('#next')?.addEventListener('click',()=>message('A programação é controlada pelo DJ.'));
    if($('#progress'))$('#progress').disabled=true;
    try{await refresh();}catch(e){message('Servidor da rádio indisponível. '+e.message,'warn');}
    setInterval(()=>refresh().catch(()=>message('Conexão com a rádio perdida.','warn')),2500);
  }
  async function initAdmin(){
    const urlInput=$('#server-url');
    if(urlInput)urlInput.value=serverBase||(location.hostname.endsWith('github.io')?'http://localhost:8787':location.origin);
    if(!serverBase&&urlInput)setServer(urlInput.value);
    $('#save-server')?.addEventListener('click',async()=>{setServer(urlInput?.value);try{await refresh();message('Servidor conectado: '+serverBase,'ok');}catch(e){message(e.message,'warn');}});
    $('#admin-login')?.addEventListener('click',login);
    $('#admin-password')?.addEventListener('keydown',e=>{if(e.key==='Enter')login();});
    if(password){try{await api('/api/auth',{method:'POST',headers:auth()});}catch{password='';sessionStorage.removeItem(authKey);}}
    $('#file-input')?.addEventListener('change',e=>uploadFiles(e.target.files));
    const drop=$('#dropzone');
    drop?.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('drag');});
    drop?.addEventListener('dragleave',()=>drop.classList.remove('drag'));
    drop?.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('drag');uploadFiles(e.dataTransfer.files);});
    $('#start-autodj')?.addEventListener('click',async()=>{try{if(!password&&!await login())return;await command('play');await refresh();message('AutoDJ iniciado. O fluxo do servidor é compartilhado com os ouvintes.','ok');}catch(e){message(e.message,'warn');}});
    $('#stop-autodj')?.addEventListener('click',async()=>{try{await command('pause');await refresh();message('Transmissão pausada.','ok');}catch(e){message(e.message,'warn');}});
    $('#next')?.addEventListener('click',async()=>{try{await command('next');await refresh();}catch(e){message(e.message,'warn');}});
    $('#prev')?.addEventListener('click',async()=>{try{await command('previous');await refresh();}catch(e){message(e.message,'warn');}});
    $('#play')?.addEventListener('click',async()=>{try{const s=await api('/api/status');await command(s.playing?'pause':'resume');await refresh();}catch(e){message(e.message,'warn');}});
    $('#admin-repeat')?.addEventListener('change',async e=>{try{await command('repeat',{value:e.target.checked});}catch(err){message(err.message,'warn');}});
    $('#search')?.addEventListener('input',async()=>{try{const t=await api('/api/tracks');renderList(t.tracks.filter(x=>x.title.toLowerCase().includes($('#search').value.toLowerCase())),true,lastStatus?.current?.id);}catch(e){message(e.message,'warn');}});
    try{await refresh();if(!password)message('Conecte ao servidor e informe a senha administrativa.','');else message('Conectado ao motor da rádio.','ok');}
    catch(e){message(e.message,'warn');}
    setInterval(()=>refresh().catch(()=>{}),4000);
  }
  document.addEventListener('DOMContentLoaded',()=>isAdmin()?initAdmin():initPublic());
})();