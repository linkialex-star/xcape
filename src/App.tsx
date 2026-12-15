import { useEffect, useState } from 'react'
import { Activity, AudioLines, Disc3, Headphones, Menu, Mic2, Radio, RadioTower, Signal, Volume2, VolumeX, Waves } from 'lucide-react'
import { isSupabaseConfigured } from './lib/supabase'
import { fetchNowPlaying, fallbackNowPlaying } from './lib/nowplaying'

type Track = { title: string; artist: string; artwork?: string }

const fallbackTrack: Track = { title: 'A frequência é sua', artist: 'XCAPE Radio' }

export default function App() {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(75)
  const [track, setTrack] = useState<Track>(fallbackTrack)
  const [listenerCount, setListenerCount] = useState<number | null>(null)
  const [isLive, setIsLive] = useState(false)
  const nowPlayingUrl = import.meta.env.VITE_AZURACAST_NOWPLAYING_URL as string | undefined
  const [menuOpen, setMenuOpen] = useState(false)
  const streamUrl = import.meta.env.VITE_RADIO_STREAM_URL as string | undefined
  const [audio] = useState(() => typeof Audio !== 'undefined' ? new Audio() : null)

  useEffect(() => {
    if (!audio) return
    audio.src = streamUrl || ''
    audio.preload = 'none'
    audio.volume = volume / 100
    audio.muted = muted
    return () => { audio.pause(); audio.src = '' }
  }, [audio, streamUrl])

  useEffect(() => {
    if (!nowPlayingUrl) return
    let active = true
    const controller = new AbortController()
    const refresh = async () => {
      try {
        const state = await fetchNowPlaying(nowPlayingUrl, controller.signal)
        if (!active) return
        setTrack(state.track)
        setListenerCount(state.listeners)
        setIsLive(state.isLive)
      } catch {
        if (active) {
          setTrack(fallbackNowPlaying.track)
          setListenerCount(null)
          setIsLive(false)
        }
      }
    }
    void refresh()
    const timer = window.setInterval(() => { void refresh() }, 15000)
    return () => { active = false; controller.abort(); window.clearInterval(timer) }
  }, [nowPlayingUrl])

  useEffect(() => { if (audio) audio.volume = volume / 100 }, [audio, volume])
  useEffect(() => { if (audio) audio.muted = muted }, [audio, muted])

  async function togglePlayback() {
    if (!audio || !streamUrl) return
    if (playing) { audio.pause(); setPlaying(false); return }
    try { await audio.play(); setPlaying(true) } catch { setPlaying(false) }
  }

  return <main className="min-h-screen overflow-hidden bg-ink text-white">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-7 lg:px-10">
      <a href="#" className="flex items-center gap-3" aria-label="XCAPE início">
        <span className="brand-mark"><Waves size={23} strokeWidth={2.4} /></span>
        <span className="text-xl font-black tracking-[.22em]">XCAPE<span className="text-violet-400">.</span></span>
      </a>
      <nav className="hidden items-center gap-9 text-sm text-white/55 md:flex">
        <a className="nav-link active" href="#inicio">Início</a><a className="nav-link" href="#programacao">Programação</a><a className="nav-link" href="#sobre">Sobre</a>
      </nav>
      <div className="flex items-center gap-3">
        <a href="#painel" className="hidden rounded-full border border-white/10 px-5 py-2.5 text-xs font-semibold tracking-wide text-white/75 transition hover:border-violet-400/50 hover:text-white sm:block">ÁREA DO LOCUTOR</a>
        <button onClick={() => setMenuOpen(!menuOpen)} className="rounded-xl border border-white/10 p-2 md:hidden" aria-label="Abrir menu"><Menu size={19}/></button>
      </div>
    </header>
    {menuOpen && <nav className="relative z-10 mx-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-panel p-5 text-sm md:hidden"><a href="#programacao" onClick={() => setMenuOpen(false)}>Programação</a><a href="#sobre" onClick={() => setMenuOpen(false)}>Sobre</a><a href="#painel" onClick={() => setMenuOpen(false)}>Área do locutor</a></nav>}

    <section id="inicio" className="relative z-[1] mx-auto grid min-h-[670px] max-w-7xl items-center gap-12 px-6 pb-20 pt-12 lg:grid-cols-[1.03fr_.97fr] lg:px-10 lg:pb-28">
      <div className="max-w-2xl">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[.07] px-4 py-2 text-[10px] font-bold tracking-[.22em] text-violet-200"><span className="live-dot"/> TRANSMITINDO O QUE MOVE VOCÊ</div>
        <h1 className="text-6xl font-black leading-[.98] tracking-[-.065em] sm:text-7xl lg:text-[92px]">SINTA A<br/><span className="gradient-text">FREQUÊNCIA.</span></h1>
        <p className="mt-8 max-w-md text-base leading-7 text-white/45">Uma experiência sonora sem pausa. Música, vozes e descobertas conectadas em uma só estação.</p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <button onClick={togglePlayback} disabled={!streamUrl} className="play-cta flex items-center gap-3 rounded-full px-7 py-4 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60"><span className="grid h-8 w-8 place-items-center rounded-full bg-white/15">{playing ? 'Ⅱ' : '▶'}</span>{playing ? 'PAUSAR TRANSMISSÃO' : 'OUVIR AGORA'}</button>
          <span className="text-xs text-white/30">{streamUrl ? 'Áudio ao vivo' : 'Player aguardando configuração do stream'}</span>
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-[510px]">
        <div className="visual-orbit orbit-a"/><div className="visual-orbit orbit-b"/>
        <div className="player-card relative z-[1]">
          <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-[10px] font-bold tracking-[.2em] text-white/45"><RadioTower size={14}/> XCAPE RADIO</span><span className="flex items-center gap-2 rounded-full bg-red-400/10 px-3 py-1.5 text-[9px] font-bold tracking-[.18em] text-red-300"><span className="live-dot red"/> {isLive ? "AO VIVO" : "XCAPE"}</span></div>
          <div className="artwork mt-8"><div className="art-glow"/><div className="art-ring ring-one"/><div className="art-ring ring-two"/><div className="art-center"><AudioLines size={58} strokeWidth={1.2}/></div><span className="art-label">SOUND WITHOUT LIMITS</span></div>
          <div className="mt-7 flex items-center gap-4"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-violet-400/10 text-violet-300"><Disc3 size={23}/></div><div className="min-w-0 flex-1"><p className="truncate font-bold">{track.title}</p><p className="mt-1 truncate text-xs text-white/40">{track.artist}</p></div><Signal className="text-violet-300" size={18}/></div>
          <div className="mt-7 flex items-center gap-3"><div className="equalizer" aria-label="Visualizador de áudio"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><span className="text-[9px] tracking-[.16em] text-white/30">XCAPE • {listenerCount === null ? "24/7" : `${listenerCount} OUVINTES`}</span></div>
          <div className="mt-6 flex items-center gap-4 border-t border-white/[.07] pt-5"><button onClick={togglePlayback} disabled={!streamUrl} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-ink transition hover:scale-105 disabled:opacity-40" aria-label={playing ? 'Pausar' : 'Reproduzir'}>{playing ? 'Ⅱ' : '▶'}</button><div className="flex flex-1 items-center gap-3"><button onClick={() => setMuted(!muted)} aria-label="Alternar mudo" className="text-white/45">{muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}</button><input aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))} className="volume-range w-full"/><span className="w-8 text-right text-[10px] tabular-nums text-white/40">{volume}%</span></div></div>
          {!streamUrl && <p className="mt-4 text-[10px] leading-5 text-amber-200/70">Configure VITE_RADIO_STREAM_URL para conectar o player ao seu servidor Icecast/AzuraCast.</p>}
        </div>
      </div>
    </section>

    <section className="relative z-[1] border-y border-white/[.06] bg-white/[.015]"><div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 md:grid-cols-4 lg:px-10"><Metric icon={<Radio/>} value="24/7" label="NO AR, SEM PAUSA"/><Metric icon={<Headphones/>} value="∞" label="MÚSICA E DESCOBERTAS"/><Metric icon={<Activity/>} value="LIVE" label="CONEXÃO EM TEMPO REAL"/><Metric icon={<Mic2/>} value="VOICE" label="ESPAÇO PARA SUA VOZ"/></div></section>
    <section id="programacao" className="relative z-[1] mx-auto max-w-7xl px-6 py-24 lg:px-10"><div className="flex flex-wrap items-end justify-between gap-6"><div><p className="eyebrow">A GRADE XCAPE</p><h2 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Sempre tem algo <span className="text-violet-300">no ar.</span></h2></div><span className="text-xs text-white/35">PROGRAMAÇÃO EM CONFIGURAÇÃO</span></div><div className="mt-12 grid gap-4 md:grid-cols-3"><Program icon={<AudioLines/>} title="AutoDJ" time="24 horas" description="Seleção musical contínua, com playlists e programação automatizada."/><Program icon={<Mic2/>} title="Ao vivo" time="Transmissões especiais" description="Locutores e convidados conectados à frequência XCAPE."/><Program icon={<Disc3/>} title="Especiais" time="Em breve" description="Programas temáticos, novidades e sessões especiais."/></div></section>
    <section id="sobre" className="relative z-[1] mx-auto max-w-7xl px-6 pb-24 lg:px-10"><div className="about-panel grid gap-8 rounded-[28px] p-8 md:grid-cols-[1fr_auto] md:items-center md:p-12"><div><p className="eyebrow">MAIS QUE UMA ESTAÇÃO</p><h2 className="mt-4 max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl">Sua trilha. Seu momento. <span className="gradient-text">Sua XCAPE.</span></h2><p className="mt-4 max-w-xl text-sm leading-7 text-white/45">Uma rádio feita para aproximar pessoas por meio da música, da conversa e da experiência de ouvir.</p></div><div className="grid h-24 w-24 place-items-center rounded-3xl border border-violet-300/20 bg-violet-400/10 text-violet-200"><Waves size={42}/></div></div></section>
    <footer id="painel" className="relative z-[1] border-t border-white/[.06]"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 text-xs text-white/30 sm:flex-row lg:px-10"><span className="font-bold tracking-[.2em] text-white/60">XCAPE RADIO</span><span>© {new Date().getFullYear()} XCAPE. Todos os direitos reservados.</span><span className="flex items-center gap-2"><span className={isSupabaseConfigured ? 'live-dot' : 'status-dot'}/>{isSupabaseConfigured ? 'SERVIÇOS CONECTADOS' : 'AMBIENTE NÃO CONFIGURADO'}</span></div></footer>
  </main>
}

function Metric({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) { return <div className="flex items-center gap-3"><span className="text-violet-300">{icon}</span><div><p className="text-2xl font-black tracking-tight">{value}</p><p className="mt-1 text-[9px] font-bold tracking-[.15em] text-white/35">{label}</p></div></div> }
function Program({ icon, title, time, description }: { icon: React.ReactNode; title: string; time: string; description: string }) { return <article className="program-card rounded-2xl p-6"><div className="flex items-center justify-between"><span className="text-violet-300">{icon}</span><span className="text-[9px] font-bold tracking-[.13em] text-white/30">{time.toUpperCase()}</span></div><h3 className="mt-8 text-xl font-bold">{title}</h3><p className="mt-3 text-sm leading-6 text-white/40">{description}</p></article> }
