export type NowPlayingTrack = { title: string; artist: string; artwork?: string }
export type HistoryTrack = { title: string; artist: string; artwork?: string; playedAt: number | null }
export type NowPlayingState = {
  track: NowPlayingTrack
  listeners: number | null
  isLive: boolean
  isOnline: boolean | null
  updatedAt: number | null
  history: HistoryTrack[]
}
type AzuraSong = { title?: string; artist?: string; art?: string }
type AzuraCastPayload = {
  station?: { is_online?: boolean }
  now_playing?: { song?: AzuraSong; is_live?: boolean; played_at?: number }
  listeners?: { current?: number }
  song?: AzuraSong
  song_history?: { song?: AzuraSong; played_at?: number }[]
}
const fallback: NowPlayingState = {
  track: { title: 'A frequência é sua', artist: 'XCAPE Radio' },
  listeners: null,
  isLive: false,
  isOnline: null,
  updatedAt: null,
  history: [],
}
export async function fetchNowPlaying(endpoint: string, signal?: AbortSignal): Promise<NowPlayingState> {
  const response = await fetch(endpoint, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`AzuraCast respondeu com HTTP ${response.status}`)
  const payload = await response.json() as AzuraCastPayload
  const isOnline = typeof payload.station?.is_online === 'boolean' ? payload.station.is_online : null
  const now = payload.now_playing
  const song = now?.song ?? payload.song
  if (!song) return { ...fallback, isOnline, history: mapHistory(payload.song_history) }
  return {
    track: {
      title: song.title?.trim() || fallback.track.title,
      artist: song.artist?.trim() || fallback.track.artist,
      artwork: song.art || undefined,
    },
    listeners: Number.isFinite(payload.listeners?.current) ? payload.listeners!.current! : null,
    isLive: Boolean(now?.is_live),
    isOnline,
    updatedAt: Number.isFinite(now?.played_at) ? now!.played_at! : null,
    history: mapHistory(payload.song_history),
  }
}
function mapHistory(items: AzuraCastPayload['song_history']): HistoryTrack[] {
  return (items ?? []).slice(0, 8).map(item => ({
    title: item.song?.title?.trim() || 'Faixa',
    artist: item.song?.artist?.trim() || 'Artista desconhecido',
    artwork: item.song?.art || undefined,
    playedAt: Number.isFinite(item.played_at) ? item.played_at! : null,
  }))
}
export { fallback as fallbackNowPlaying }
