/* XCAPE local radio engine — browser-local edition */
(() => {
  const DB_NAME = 'xcape-radio-v1';
  const STORE = 'tracks';
  const DB_VERSION = 1;
  const $ = (s, root=document) => root.querySelector(s);
  const fmt = n => {
    if (!Number.isFinite(n)) return '—';
    const m = Math.floor(n/60), s = Math.floor(n%60);
    return m + ':' + String(s).padStart(2,'0');
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function openDB() {
    return new Promise((resolve,reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE,{keyPath:'id'});
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function allTracks() {
    const db=await openDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readonly'), req=tx.objectStore(STORE).getAll();
      req.onsuccess=()=>resolve(req.result.sort((a,b)=>a.added-b.added));
      req.onerror=()=>reject(req.error);
    });
  }
  async function saveTracks(files) {
    const db=await openDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite'), store=tx.objectStore(STORE);
      for(const file of files) {
        if(!file.type.startsWith('audio/') && !/\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i.test(file.name)) continue;
        const title=file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim();
        store.put({id:crypto.randomUUID(),title,artist:'Arquivo local',name:file.name,type:file.type||'audio/mpeg',size:file.size,duration:0,added:Date.now(),blob:file});
      }
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error);
    });
  }
  async function removeTrack(id) {
    const db=await openDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite'); tx.objectStore(STORE).delete(id);
      tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error);
    });
  }
  async function updateTrack(track) {
    const db=await openDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite'); tx.objectStore(STORE).put(track);
      tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error);
    });
  }
  const getSettings=()=>{try{return JSON.parse(localStorage.getItem('xcape-settings')||'{}')}catch{return {}}};
  const setSettings=s=>localStorage.setItem('xcape-settings',JSON.stringify(s));
  const bytes=n=>n<1048576?(n/1024).toFixed(0)+' KB':(n/1048576).toFixed(1)+' MB';
  const audio=new Audio(); audio.preload='metadata';
  let tracks=[], queue=[], current=-1, playing=false, shuffle=false, repeat=true, objectUrl=null;
  function status(text,kind='') {
    const el=$('#status'); if(el){el.textContent=text;el.dataset.kind=kind}
  }
  function updatePlayer() {
    const t=tracks.find(x=>x.id===queue[current]);
    const title=$('#track-title'), artist=$('#track-artist'), play=$('#play');
    if(title)title.textContent=t?.title||'A frequência é sua';
    if(artist)artist.textContent=t?.artist||'XCAPE Radio · Biblioteca local';
    if(play){play.textContent=playing?'Ⅱ':'▶';play.setAttribute('aria-label',playing?'Pausar':'Reproduzir')}
    const count=$('#track-count'); if(count)count.textContent=tracks.length+' faixa'+(tracks.length===1?'':'s')+' na biblioteca deste navegador';
    const currentTime=$('#current-time'), duration=$('#duration');
    if(currentTime)currentTime.textContent=fmt(audio.currentTime);
    if(duration)duration.textContent=fmt(audio.duration);
    const progress=$('#progress'); if(progress)progress.value=audio.duration?audio.currentTime/audio.duration*100:0;
    const dot=$('#live-dot'); if(dot)dot.classList.toggle('active',playing);
  }
  function buildQueue(startId) {
    const ids=tracks.map(t=>t.id);
    if(shuffle) ids.sort(()=>Math.random()-.5);
    queue=ids;
    current=startId?queue.indexOf(startId):0;
    if(current<0)current=0;
  }
  async function playIndex(index) {
    if(!tracks.length){status('Adicione músicas pela administração neste mesmo navegador.','warn');return}
    if(index<0||index>=queue.length) index=repeat?0:-1;
    if(index<0){playing=false;audio.pause();updatePlayer();status('Fila finalizada.');return}
    current=index;
    const t=tracks.find(x=>x.id===queue[current]);
    if(!t)return;
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    objectUrl=URL.createObjectURL(t.blob);
    audio.src=objectUrl;
    try{await audio.play();playing=true;status('Reproduzindo biblioteca local.','ok')}
    catch(e){playing=false;status('O navegador bloqueou a reprodução. Toque em reproduzir novamente.','warn')}
    updatePlayer(); renderTrackLists();
  }
  function renderTrackLists() {
    const list=$('#track-list'); if(!list)return;
    if(!tracks.length){list.innerHTML='<div class="empty">Sua biblioteca está vazia. Importe músicas no painel administrativo.</div>';return}
    list.innerHTML=tracks.map(t=>'<button class="track-row '+(queue[current]===t.id?'selected':'')+'" data-track="'+esc(t.id)+'"><span class="track-number">♫</span><span class="track-meta"><b>'+esc(t.title)+'</b><small>'+esc(t.artist||'Arquivo local')+'</small></span><span class="track-duration">'+(t.duration?fmt(t.duration):'ÁUDIO')+'</span></button>').join('');
    list.querySelectorAll('[data-track]').forEach(el=>el.addEventListener('click',()=>{buildQueue(el.dataset.track);playIndex(current)}));
  }
  async function refresh() {
    tracks=await allTracks(); renderTrackLists(); updatePlayer();
    const count=$('#library-count'); if(count)count.textContent=tracks.length;
    const total=$('#library-size'); if(total)total.textContent=bytes(tracks.reduce((n,t)=>n+t.size,0));
    const empty=$('#empty-library'); if(empty)empty.hidden=tracks.length>0;
    const rows=$('#admin-track-list');
    if(rows){
      const q=($('#search')?.value||'').toLowerCase();
      const visible=tracks.filter(t=>(t.title+' '+t.artist+' '+t.name).toLowerCase().includes(q));
      rows.innerHTML=visible.length?visible.map(t=>'<div class="admin-track"><span class="music-icon">♫</span><span class="track-meta"><b>'+esc(t.title)+'</b><small>'+esc(t.name)+' · '+bytes(t.size)+'</small></span><button class="small danger" data-delete="'+esc(t.id)+'">Excluir</button></div>').join(''):'<div class="empty">Nenhuma faixa encontrada.</div>';
      rows.querySelectorAll('[data-delete]').forEach(el=>el.addEventListener('click',async()=>{if(confirm('Excluir esta faixa da biblioteca local?')){if(queue[current]===el.dataset.delete){audio.pause();playing=false}await removeTrack(el.dataset.delete);await refresh();status('Faixa removida.')}}));
    }
  }
  function bindCommon() {
    $('#play')?.addEventListener('click',()=>{if(playing){audio.pause();playing=false;status('Pausado.');updatePlayer()}else if(audio.src){audio.play().then(()=>{playing=true;status('Reproduzindo.','ok');updatePlayer()}).catch(()=>status('Não foi possível iniciar a reprodução.','warn'))}else{buildQueue();playIndex(0)}});
    $('#next')?.addEventListener('click',()=>playIndex(current+1));
    $('#prev')?.addEventListener('click',()=>playIndex(Math.max(0,current-1)));
    $('#volume')?.addEventListener('input',e=>audio.volume=Number(e.target.value)/100);
    $('#progress')?.addEventListener('input',e=>{if(audio.duration)audio.currentTime=audio.duration*Number(e.target.value)/100});
    $('#shuffle')?.addEventListener('click',e=>{shuffle=!shuffle;e.currentTarget.classList.toggle('active',shuffle);if(tracks.length){const id=queue[current];buildQueue(id)}});
    $('#repeat')?.addEventListener('click',e=>{repeat=!repeat;e.currentTarget.classList.toggle('active',repeat);e.currentTarget.textContent=repeat?'REPETIR: LIGADO':'REPETIR: DESLIGADO'});
    audio.addEventListener('timeupdate',updatePlayer);
    audio.addEventListener('loadedmetadata',()=>{const t=tracks.find(x=>x.id===queue[current]);if(t){t.duration=audio.duration;updateTrack(t)}updatePlayer()});
    audio.addEventListener('ended',()=>playIndex(current+1));
    audio.addEventListener('error',()=>{playing=false;status('Falha ao decodificar este arquivo de áudio.','warn');updatePlayer()});
  }
  async function initPublic() {
    bindCommon(); await refresh();
    const saved=getSettings(); if(saved.volume!==undefined){audio.volume=saved.volume;const v=$('#volume');if(v)v.value=saved.volume*100}
    $('#volume')?.addEventListener('change',e=>{const s=getSettings();s.volume=Number(e.target.value)/100;setSettings(s)});
    if(tracks.length){buildQueue();status('Biblioteca local pronta. Pressione reproduzir.')}
    else status('Aguardando músicas importadas no painel deste navegador.','warn');
  }
  async function initAdmin() {
    await refresh();
    const input=$('#file-input'), drop=$('#dropzone');
    const importFiles=async files=>{
      if(!files?.length)return;
      try{await saveTracks(files);await refresh();status(files.length+' arquivo(s) processado(s). Biblioteca salva neste navegador.','ok')}
      catch(e){status('Não foi possível salvar os arquivos. Verifique o espaço disponível no navegador.','warn')}
      if(input)input.value='';
    };
    input?.addEventListener('change',e=>importFiles(e.target.files));
    drop?.addEventListener('click',()=>input?.click());
    drop?.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('drag')});
    drop?.addEventListener('dragleave',()=>drop.classList.remove('drag'));
    drop?.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('drag');importFiles(e.dataTransfer.files)});
    $('#search')?.addEventListener('input',refresh);
    $('#clear-library')?.addEventListener('click',async()=>{
      if(!tracks.length||!confirm('Apagar toda a biblioteca deste navegador?'))return;
      for(const t of tracks)await removeTrack(t.id);
      audio.pause();playing=false;queue=[];current=-1;await refresh();status('Biblioteca apagada.','ok');
    });
    $('#start-autodj')?.addEventListener('click',()=>{if(!tracks.length){status('Importe músicas antes de iniciar o AutoDJ.','warn');return}shuffle=$('#admin-shuffle')?.checked??false;repeat=$('#admin-repeat')?.checked??true;buildQueue();playIndex(0)});
    $('#stop-autodj')?.addEventListener('click',()=>{audio.pause();playing=false;updatePlayer();status('AutoDJ local interrompido.')});
    $('#test-storage')?.addEventListener('click',async()=>{if(navigator.storage?.estimate){const x=await navigator.storage.estimate();status('Armazenamento utilizado: '+bytes(x.usage||0)+' · disponível estimado: '+bytes(x.quota||0),'ok')}else status('Estimativa de armazenamento não disponível neste navegador.')});
  }
  document.addEventListener('DOMContentLoaded',()=>{if(document.body.dataset.page==='admin')initAdmin().catch(()=>status('Erro ao abrir a biblioteca local.','warn'));else initPublic().catch(()=>status('Erro ao iniciar o player.','warn'))});
})();