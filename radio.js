/* XCAPE Radio — public library player + GitHub-authenticated studio.
   GitHub Pages serves files; it does not provide continuous broadcast or server-side AutoDJ. */
(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const API = 'https://api.github.com/repos/linkialex-star/xcape';
  const MUSIC_PATH = 'public/music';
  const MAX_FILE = 20 * 1024 * 1024;
  const audio = $('#xcape-audio');
  const adminAudio = $('#admin-audio');
  let publicTracks = [];
  let adminTracks = [];
  let current = -1;
  let shuffled = false;
  let token = '';
  let adminCurrent = -1;

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const fmt = (seconds) => {
    if (!Number.isFinite(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return m + ':' + s;
  };
  const size = (bytes) => bytes >= 1024 * 1024
    ? (bytes / 1024 / 1024).toFixed(1) + ' MB'
    : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  const filenameTitle = (name) => name.replace(/\.mp3$/i, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();

  async function request(path, options = {}, authToken = token) {
    const headers = { Accept: 'application/vnd.github+json', ...(options.headers || {}) };
    if (authToken) headers.Authorization = 'Bearer ' + authToken;
    if (options.body) headers['Content-Type'] = 'application/json';
    const response = await fetch(API + path, { ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data.message || ('GitHub API HTTP ' + response.status);
      throw new Error(message);
    }
    return data;
  }

  async function fetchLibrary(authToken = '') {
    const response = await fetch(API + '/contents/' + MUSIC_PATH + '?ref=main', {
      headers: { Accept: 'application/vnd.github+json', ...(authToken ? { Authorization: 'Bearer ' + authToken } : {}) }
    });
    if (response.status === 404) return [];
    const data = await response.json().catch(() => []);
    if (!response.ok) throw new Error(data.message || 'Não foi possível consultar a biblioteca.');
    return (Array.isArray(data) ? data : [])
      .filter((file) => file.type === 'file' && /\.mp3$/i.test(file.name))
      .map((file) => ({
        name: file.name,
        title: filenameTitle(file.name),
        size: file.size || 0,
        sha: file.sha,
        url: file.download_url || ('https://raw.githubusercontent.com/linkialex-star/xcape/main/' + MUSIC_PATH + '/' + encodeURIComponent(file.name))
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }

  function publicMessage(message, error = false) {
    const el = $('#player-status');
    if (el) { el.textContent = message; el.style.color = error ? '#ff7ba9' : ''; }
  }
  function renderPublic() {
    const list = $('#track-list');
    const count = $('#track-count');
    if (!list) return;
    if (count) count.textContent = publicTracks.length + ' TRACKS';
    if (!publicTracks.length) {
      list.innerHTML = '<div class="empty-state">A biblioteca ainda não tem arquivos MP3 publicados. A área está pronta para receber a programação musical.</div>';
      return;
    }
    list.innerHTML = publicTracks.map((track, index) => `
      <button class="track-row ${index === current ? 'active' : ''}" type="button" data-track-index="${index}">
        <span class="track-num">${String(index + 1).padStart(2, '0')}</span>
        <span><strong>${esc(track.title)}</strong><small>XCAPE GITHUB LIBRARY</small></span>
        <span class="track-size">${size(track.size)}</span>
      </button>`).join('');
    list.querySelectorAll('[data-track-index]').forEach((button) => {
      button.addEventListener('click', () => playPublic(Number(button.dataset.trackIndex)));
    });
  }
  function updatePublicTrack() {
    const track = publicTracks[current];
    if ($('#track-title')) $('#track-title').textContent = track?.title || 'A frequência é sua';
    if ($('#track-artist')) $('#track-artist').textContent = track ? 'XCAPE / GITHUB MUSIC' : 'Nenhuma faixa disponível';
    if ($('#library-status')) $('#library-status').textContent = publicTracks.length ? 'LIBRARY ONLINE / ' + publicTracks.length + ' FILES' : 'LIBRARY EMPTY';
    if ($('#play')) $('#play').textContent = audio && !audio.paused ? 'Ⅱ' : '▶';
    if ($('#current-time')) $('#current-time').textContent = fmt(audio?.currentTime || 0);
    if ($('#duration')) $('#duration').textContent = fmt(audio?.duration || 0);
    const fill = $('#progress-fill');
    if (fill) fill.style.width = audio?.duration ? ((audio.currentTime / audio.duration) * 100) + '%' : '0%';
  }
  async function playPublic(index) {
    if (!audio || !publicTracks.length) return;
    current = (index + publicTracks.length) % publicTracks.length;
    const track = publicTracks[current];
    audio.src = track.url;
    audio.volume = Number($('#volume')?.value ?? 75) / 100;
    renderPublic();
    updatePublicTrack();
    try {
      await audio.play();
      publicMessage('Reproduzindo: ' + track.title);
    } catch (error) {
      publicMessage('O navegador não iniciou a reprodução. Toque em Play novamente ou escolha outra faixa.', true);
    }
  }
  function nextPublic(direction = 1) {
    if (!publicTracks.length) return;
    let next = current < 0 ? 0 : (current + direction + publicTracks.length) % publicTracks.length;
    if (shuffled && publicTracks.length > 1) {
      do { next = Math.floor(Math.random() * publicTracks.length); } while (next === current);
    }
    playPublic(next);
  }
  async function loadPublic() {
    if (!$('#track-list')) return;
    try {
      publicTracks = await fetchLibrary();
      renderPublic();
      if ($('#library-status')) $('#library-status').textContent = publicTracks.length ? 'LIBRARY ONLINE / ' + publicTracks.length + ' FILES' : 'LIBRARY EMPTY';
      publicMessage(publicTracks.length ? 'Biblioteca carregada. Escolha uma faixa para começar.' : 'Nenhum MP3 encontrado em public/music/.');
    } catch (error) {
      if ($('#library-status')) $('#library-status').textContent = 'LIBRARY UNAVAILABLE';
      publicMessage('Não foi possível carregar a biblioteca do GitHub: ' + error.message, true);
      $('#track-list').innerHTML = '<div class="empty-state">Falha ao consultar o GitHub. Atualize a página para tentar novamente.</div>';
    }
    updatePublicTrack();
  }
  if (audio) {
    $('#play')?.addEventListener('click', () => {
      if (audio.paused) {
        if (current < 0) nextPublic(1);
        else audio.play().then(updatePublicTrack).catch(() => publicMessage('Toque novamente para permitir a reprodução.', true));
      } else audio.pause();
      updatePublicTrack();
    });
    $('#prev')?.addEventListener('click', () => nextPublic(-1));
    $('#next')?.addEventListener('click', () => nextPublic(1));
    $('#shuffle')?.addEventListener('click', () => {
      shuffled = !shuffled;
      $('#shuffle').style.color = shuffled ? 'var(--acid)' : '';
      publicMessage(shuffled ? 'Ordem aleatória ativada.' : 'Ordem sequencial ativada.');
    });
    $('#volume')?.addEventListener('input', (event) => { audio.volume = Number(event.target.value) / 100; });
    audio.addEventListener('timeupdate', updatePublicTrack);
    audio.addEventListener('loadedmetadata', updatePublicTrack);
    audio.addEventListener('play', updatePublicTrack);
    audio.addEventListener('pause', updatePublicTrack);
    audio.addEventListener('ended', () => nextPublic(1));
    audio.addEventListener('error', () => publicMessage('Este arquivo não pôde ser reproduzido. Verifique se o MP3 está íntegro.', true));
  }
  if ($('#year')) $('#year').textContent = String(new Date().getFullYear());
  void loadPublic();

  // Protected Studio. The token is intentionally kept only in this closure (memory).
  const loginForm = $('#github-login-form');
  const loginScreen = $('#admin-login');
  const consolePanel = $('#admin-console');
  function studioMessage(message, error = false) {
    const el = $('#admin-status') || $('#login-status');
    if (el) { el.textContent = message; el.style.color = error ? '#ff7ba9' : ''; }
  }
  function renderAdmin() {
    const list = $('#admin-track-list');
    if (!list) return;
    const query = ($('#admin-search')?.value || '').toLowerCase();
    const filtered = adminTracks.filter((track) => track.name.toLowerCase().includes(query));
    $('#library-count').textContent = String(adminTracks.length);
    $('#library-size').textContent = size(adminTracks.reduce((sum, track) => sum + track.size, 0));
    $('#admin-track-count').textContent = adminTracks.length + ' TRACKS';
    if (!filtered.length) {
      list.innerHTML = '<div class="empty-state">Nenhuma faixa encontrada. Importe arquivos MP3 para public/music/.</div>';
      return;
    }
    list.innerHTML = filtered.map((track) => `
      <div class="admin-track-row">
        <div><strong>${esc(filenameTitle(track.name))}</strong><small>${esc(track.name)}</small></div>
        <small>${size(track.size)}</small>
        <div><button type="button" data-preview="${esc(track.name)}">PLAY</button> <button type="button" data-delete="${esc(track.name)}">DEL</button></div>
      </div>`).join('');
    list.querySelectorAll('[data-preview]').forEach((button) => button.addEventListener('click', () => previewAdmin(button.dataset.preview)));
    list.querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', () => deleteAdmin(button.dataset.delete)));
  }
  async function reloadAdmin() {
    studioMessage('Consultando a biblioteca no GitHub…');
    adminTracks = await fetchLibrary(token);
    renderAdmin();
    studioMessage(adminTracks.length + ' arquivo(s) MP3 carregado(s) do repositório.');
  }
  async function authenticate(value) {
    const repo = await request('', {}, value);
    if (!repo.permissions || repo.permissions.push !== true) {
      throw new Error('Token válido, mas sem permissão de escrita no repositório. Habilite Contents: Read and write.');
    }
    token = value;
    loginScreen.hidden = true;
    consolePanel.hidden = false;
    await reloadAdmin();
  }
  loginForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const input = $('#github-token');
    const button = $('#github-connect');
    const value = input.value.trim();
    if (!value) return;
    button.disabled = true;
    $('#login-status').textContent = 'Validando token e permissão de escrita…';
    try {
      await authenticate(value);
      input.value = '';
    } catch (error) {
      token = '';
      $('#login-status').textContent = error.message;
      $('#login-status').style.color = '#ff7ba9';
    } finally { button.disabled = false; }
  });
  $('#github-disconnect')?.addEventListener('click', () => {
    token = '';
    adminTracks = [];
    if (adminAudio) { adminAudio.pause(); adminAudio.removeAttribute('src'); }
    consolePanel.hidden = true;
    loginScreen.hidden = false;
    $('#login-status').textContent = 'Sessão encerrada. O token foi descartado da memória desta página.';
    $('#github-token').value = '';
  });
  const sourceDescriptions = {
    playlist: 'Fonte selecionada: playlist pronta. O Spotify reproduz diretamente para cada ouvinte; não é possível retransmitir seu áudio pelo GitHub Pages.',
    files: 'Fonte selecionada: músicas salvas. A reprodução atual é local nesta página e não é transmitida aos ouvintes.',
    live: 'Fonte selecionada: Live. Canal indisponível até configurar um servidor de streaming.'
  };
  document.querySelectorAll('[data-source]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-source]').forEach((item) => item.classList.toggle('active', item === button));
      const description = $('#source-description');
      if (description) description.textContent = sourceDescriptions[button.dataset.source];
      if (button.dataset.source === 'playlist') window.location.href = '/xcape/#playlists';
      if (button.dataset.source === 'live') window.location.href = '/xcape/#live';
      if (button.dataset.source === 'files') window.location.href = '#deck';
    });
  });
  $('#admin-search')?.addEventListener('input', renderAdmin);
  function updateAdminDeck() {
    if (!adminAudio) return;
    $('#admin-track-title').textContent = adminTracks[adminCurrent] ? filenameTitle(adminTracks[adminCurrent].name) : 'Nenhuma faixa selecionada';
    $('#admin-track-name').textContent = adminTracks[adminCurrent]?.name || 'Escolha uma faixa na biblioteca.';
    $('#broadcast-state').textContent = adminAudio.paused ? 'STOPPED' : 'PREVIEW';
    $('#admin-play').textContent = adminAudio.paused ? '▶' : 'Ⅱ';
    $('#admin-current-time').textContent = fmt(adminAudio.currentTime);
    $('#admin-duration').textContent = fmt(adminAudio.duration);
    $('#admin-progress').style.width = adminAudio.duration ? (adminAudio.currentTime / adminAudio.duration * 100) + '%' : '0%';
  }
  function previewAdmin(name) {
    if (!adminAudio) return;
    adminCurrent = adminTracks.findIndex((track) => track.name === name);
    const track = adminTracks[adminCurrent];
    if (!track) return;
    adminAudio.src = track.url;
    adminAudio.volume = Number($('#admin-volume').value) / 100;
    adminAudio.play().then(updateAdminDeck).catch(() => studioMessage('O preview não pôde iniciar. Confira o arquivo MP3.', true));
    updateAdminDeck();
  }
  $('#admin-play')?.addEventListener('click', () => {
    if (!adminAudio) return;
    if (adminAudio.paused) {
      if (adminCurrent < 0 && adminTracks.length) previewAdmin(adminTracks[0].name);
      else adminAudio.play().then(updateAdminDeck).catch(() => studioMessage('Falha ao iniciar o preview.', true));
    } else adminAudio.pause();
    updateAdminDeck();
  });
  $('#admin-stop')?.addEventListener('click', () => { adminAudio?.pause(); if (adminAudio) adminAudio.currentTime = 0; updateAdminDeck(); });
  $('#admin-prev')?.addEventListener('click', () => { if (adminTracks.length) previewAdmin(adminTracks[(Math.max(0, adminCurrent) - 1 + adminTracks.length) % adminTracks.length].name); });
  $('#admin-next')?.addEventListener('click', () => { if (adminTracks.length) previewAdmin(adminTracks[(adminCurrent + 1) % adminTracks.length].name); });
  $('#admin-volume')?.addEventListener('input', (event) => { if (adminAudio) adminAudio.volume = Number(event.target.value) / 100; });
  adminAudio?.addEventListener('timeupdate', updateAdminDeck);
  adminAudio?.addEventListener('loadedmetadata', updateAdminDeck);
  adminAudio?.addEventListener('play', updateAdminDeck);
  adminAudio?.addEventListener('pause', updateAdminDeck);

  async function uploadFile(file) {
    if (!file.name.toLowerCase().endsWith('.mp3') || (file.type && file.type !== 'audio/mpeg')) {
      throw new Error(file.name + ': somente arquivos MP3 são aceitos.');
    }
    if (file.size > MAX_FILE) throw new Error(file.name + ': limite de 20 MB por arquivo.');
    const existing = adminTracks.find((track) => track.name.toLowerCase() === file.name.toLowerCase());
    if (existing) throw new Error(file.name + ': já existe na biblioteca. Exclua a versão anterior antes de reenviar.');
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Não foi possível ler ' + file.name));
      reader.readAsDataURL(file);
    });
    const base64 = String(dataUrl).split(',')[1];
    await request('/contents/' + MUSIC_PATH + '/' + encodeURIComponent(file.name), {
      method: 'PUT',
      body: JSON.stringify({ message: 'radio: add ' + file.name, content: base64, branch: 'main' })
    });
  }
  $('#file-input')?.addEventListener('change', async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    const input = event.target;
    input.disabled = true;
    try {
      for (const file of files) {
        studioMessage('Publicando ' + file.name + '… aguarde o commit.');
        await uploadFile(file);
      }
      await reloadAdmin();
      studioMessage('Upload concluído. O GitHub Actions iniciará a publicação do site.');
    } catch (error) { studioMessage(error.message, true); }
    finally { input.disabled = false; input.value = ''; }
  });
  async function deleteAdmin(name) {
    if (!window.confirm('Excluir ' + name + ' da biblioteca pública? O arquivo continuará no histórico Git.')) return;
    try {
      const file = await request('/contents/' + MUSIC_PATH + '/' + encodeURIComponent(name) + '?ref=main');
      await request('/contents/' + MUSIC_PATH + '/' + encodeURIComponent(name), {
        method: 'DELETE',
        body: JSON.stringify({ message: 'radio: remove ' + name, sha: file.sha, branch: 'main' })
      });
      await reloadAdmin();
    } catch (error) { studioMessage('Falha ao excluir: ' + error.message, true); }
  }
})();