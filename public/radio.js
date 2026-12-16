/* XCAPE GitHub Edition: public MP3 library + browser-local AutoDJ. No radio server. */
(() => {
 const $=s=>document.querySelector(s),OWNER='linkialex-star',REPO='xcape',BRANCH='main',MUSIC='public/music';
 const API='https://api.github.com/repos/'+OWNER+'/'+REPO,RAW='https://raw.githubusercontent.com/'+OWNER+'/'+REPO+'/'+BRANCH+'/'+MUSIC+'/';
 const MAX_FILE=20*1024*1024,MAX_LIBRARY=500*1024*1024;
 let token='',tracks=[],audio=null,current=-1,repeat=true,playing=false;
 const admin=()=>document.body.dataset.page==='admin';
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function msg(s,k=''){const e=$('#status');if(e){e.textContent=s;e.dataset.kind=k;}}
 function headers(body=false){const h={Accept:'application/vnd.github+json'};if(token)h.Authorization='Bearer '+token;if(body)h['Content-Type']='application/json';return h;}
 async function gh(path,opt={}){const r=await fetch(API+path,{...opt,headers:{...headers(!!opt.body),...(opt.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||'GitHub API HTTP '+r.status);return d;}
 function clean(s){return String(s||'music.mp3').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100)||'music.mp3';}
 async function load(){
  let data;try{data=await gh('/contents/'+MUSIC+'?ref='+BRANCH);}catch(e){if(String(e.message).includes('404')){tracks=[];render();return tracks;}throw e;}
  tracks=(Array.isArray(data)?data:[]).filter(x=>x.type==='file'&&/\.mp3$/i.test(x.name)).map(x=>({id:x.name,name:x.name,title:x.name.replace(/\.mp3$/i,'').replace(/[-_]+/g,' '),size:x.size||0,url:x.download_url||RAW+encodeURIComponent(x.name)})).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  render();return tracks;
 }
 function renderTrack(){
  const t=tracks[current],set=(id,v)=>{const e=$(id);if(e)e.textContent=v;};
  set('#track-title',t?.title||'A frequência é sua');set('#track-artist',t?(playing?'REPRODUZINDO NESTE NAVEGADOR':'PRONTO PARA REPRODUZIR'):'Nenhuma faixa disponível');
  set('#deck-state',playing?'PLAYING':'STOPPED');set('#now-playing',t?.name||'Nenhuma faixa em reprodução');set('#broadcast-state',playing?'REPRODUZINDO':'PARADO');set('#autodj-state',playing?'AutoDJ ativo nesta aba':'AutoDJ parado');
  $('#live-dot')?.classList.toggle('active',playing);const p=$('#play');if(p)p.textContent=playing?'Ⅱ':'▶';
 }
 function render(){
  const list=$('#admin-track-list')||$('#track-list');
  if(list){list.innerHTML=tracks.length?tracks.map((t,i)=>admin()?'<div class="admin-track '+(i===current&&playing?'is-playing':'')+'"><span class="music-icon">♫</span><span class="track-meta"><b>'+esc(t.title)+'</b><small>'+esc(t.name)+' · '+(t.size/1048576).toFixed(1)+' MB</small></span><button class="small" data-play="'+i+'">TOCAR</button><button class="small danger" data-delete="'+i+'">×</button></div>':'<button class="track-row public-track '+(i===current?'selected':'')+'" data-play="'+i+'"><span class="track-number">'+String(i+1).padStart(2,'0')+'</span><span class="track-meta"><b>'+esc(t.title)+'</b><small>XCAPE · GITHUB MUSIC</small></span><span class="track-duration">'+(i===current&&playing?'TOCANDO':'PLAY')+'</span></button>').join(''):'<div class="empty">Ainda não há MP3 na biblioteca public/music.</div>';
   list.querySelectorAll('[data-play]').forEach(b=>b.addEventListener('click',()=>playAt(Number(b.dataset.play))));
   list.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>removeTrack(Number(b.dataset.delete))));
  }
  const set=(id,v)=>{const e=$(id);if(e)e.textContent=v;};set('#library-count',tracks.length);set('#library-size',(tracks.reduce((n,t)=>n+t.size,0)/1048576).toFixed(1)+' MB');set('#track-count',tracks.length+' faixas');set('#queue-summary',tracks.length+' faixa(s) · '+(tracks[current]?.title||'fila pronta'));renderTrack();
 }
 function getAudio(){if(audio)return audio;audio=new Audio();audio.preload='none';audio.addEventListener('ended',()=>advance(1));audio.addEventListener('play',()=>{playing=true;render();});audio.addEventListener('pause',()=>{playing=false;render();});audio.addEventListener('error',()=>msg('Não foi possível reproduzir este arquivo. Verifique se o MP3 está publicado no GitHub.','warn'));return audio;}
 async function playAt(i){if(!tracks.length){msg('Biblioteca vazia. Adicione MP3 no painel.','warn');return;}current=(i+tracks.length)%tracks.length;const a=getAudio();a.src=tracks[current].url;try{await a.play();playing=true;render();msg('Reproduzindo '+tracks[current].title+'.','ok');}catch(e){playing=false;render();msg('O navegador bloqueou a reprodução ou o arquivo não está disponível. Toque em Play para tentar novamente.','warn');}}
 function advance(step){if(!tracks.length)return;let n=current+step;if(n>=tracks.length)n=repeat?0:-1;if(n<0){playing=false;render();return;}playAt(n);}
 function toggle(){if(!tracks.length){msg('Nenhuma música cadastrada.','warn');return;}if(audio&&!audio.paused){audio.pause();return;}if(current<0)playAt(0);else getAudio().play().catch(()=>msg('Toque novamente para liberar o áudio.','warn'));}
 function bind(){getAudio();$('#play')?.addEventListener('click',toggle);$('#next')?.addEventListener('click',()=>advance(1));$('#prev')?.addEventListener('click',()=>advance(-1));$('#volume')?.addEventListener('input',e=>getAudio().volume=Number(e.target.value)/100);$('#admin-repeat')?.addEventListener('change',e=>repeat=e.target.checked);$('#start-autodj')?.addEventListener('click',()=>{repeat=$('#admin-repeat')?.checked!==false;playAt(current<0?0:current);});$('#stop-autodj')?.addEventListener('click',()=>{if(audio)audio.pause();playing=false;render();msg('Reprodução interrompida nesta aba.');});}
 function base64(buf){const b=new Uint8Array(buf);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,Math.min(i+32768,b.length)));return btoa(s);}
 async function connect(){const t=$('#github-token')?.value.trim();if(!t){msg('Cole o token fine-grained do GitHub.','warn');return;}token=t;try{await gh('/contents/README.md?ref='+BRANCH);$('#github-auth-state').textContent='GITHUB CONECTADO';$('#github-token').value='';msg('Conexão autorizada. Token mantido somente na memória desta aba.','ok');await load();}catch(e){token='';$('#github-auth-state').textContent='GITHUB DESCONECTADO';msg('Falha na autenticação: '+e.message,'warn');}}
 function disconnect(){token='';$('#github-token').value='';$('#github-auth-state').textContent='GITHUB DESCONECTADO';msg('Token removido da memória desta aba.');}
 async function upload(files){
  if(!token){msg('Conecte ao GitHub antes de enviar músicas.','warn');return;}let done=0,failed=0,total=tracks.reduce((n,t)=>n+t.size,0);
  for(const f of [...files||[]]){if(!/\.mp3$/i.test(f.name)){failed++;msg(f.name+': envie somente MP3.','warn');continue;}if(f.size>MAX_FILE){failed++;msg(f.name+': limite de 20 MB por faixa.','warn');continue;}if(total+f.size>MAX_LIBRARY){failed++;msg('Limite operacional da biblioteca: 500 MB.','warn');continue;}
   try{msg('Enviando '+f.name+' ao GitHub…');const name=Date.now()+'-'+clean(f.name),content=base64(await f.arrayBuffer());await gh('/contents/'+MUSIC+'/'+encodeURIComponent(name),{method:'PUT',body:JSON.stringify({message:'radio: add music '+name,content,branch:BRANCH})});done++;total+=f.size;}catch(e){failed++;msg(f.name+': '+e.message,'warn');}
  }
  $('#file-input').value='';try{await load();}catch(e){msg('Enviadas: '+done+'. Falha ao atualizar biblioteca: '+e.message,'warn');return;}
  if(failed)msg('Upload: '+done+' enviado(s), '+failed+' com erro.','warn');else if(done)msg(done+' música(s) gravada(s) no GitHub. O Actions publicará as alterações.','ok');
 }
 async function removeTrack(i){if(!token){msg('Conecte ao GitHub para excluir arquivos.','warn');return;}const t=tracks[i];if(!t||!confirm('Excluir '+t.name+' do repositório? O histórico Git mantém o arquivo anterior.'))return;try{const path=MUSIC+'/'+t.name,item=await gh('/contents/'+path+'?ref='+BRANCH);await gh('/contents/'+path,{method:'DELETE',body:JSON.stringify({message:'radio: remove music '+t.name,sha:item.sha,branch:BRANCH})});if(current===i&&audio)audio.pause();current=-1;await load();msg('Arquivo removido da versão atual. O histórico Git mantém o blob anterior.','ok');}catch(e){msg('Falha ao excluir: '+e.message,'warn');}}
 function initPublic(){bind();load().then(()=>msg(tracks.length?'Biblioteca XCAPE carregada. Toque em Play para iniciar.':'Biblioteca vazia. Aguardando músicas no GitHub.')).catch(e=>msg('Falha ao carregar biblioteca: '+e.message,'warn'));}
 function initAdmin(){bind();$('#github-connect')?.addEventListener('click',connect);$('#github-token')?.addEventListener('keydown',e=>{if(e.key==='Enter')connect();});$('#github-disconnect')?.addEventListener('click',disconnect);$('#file-input')?.addEventListener('change',e=>upload(e.target.files));const d=$('#dropzone');d?.addEventListener('dragover',e=>{e.preventDefault();d.classList.add('drag');});d?.addEventListener('dragleave',()=>d.classList.remove('drag'));d?.addEventListener('drop',e=>{e.preventDefault();d.classList.remove('drag');upload(e.dataTransfer.files);});$('#search')?.addEventListener('input',e=>{const q=e.target.value.toLowerCase();$('#admin-track-list')?.querySelectorAll('.admin-track').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(q));});load().catch(e=>msg('Falha ao ler biblioteca pública: '+e.message,'warn'));}
 document.addEventListener('DOMContentLoaded',()=>admin()?initAdmin():initPublic());
})();