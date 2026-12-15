export type NowPlayingTrack = { title: string; artist: string; artwork?: string }

export type NowPlayingState = {
  track: NowPlayingTrack
  listeners: number | null
  isLive: boolean
  updatedAt: number | null
}

type AzuraCastPayload = {
  now_playing?: {
    song?: { title?: string; artist?: string; art?: string }
    is_live?: boolean
    played_at?: number
  }
  listeners?: { current?: number }
  song?: { title?: string; artist?: string; art?: string }
}

const fallback: NowPlayingState = {
  track: { title: 'A frequência é sua', artist: 'XCAPE Radio' },
  listeners: null,
  isLive: false,
  updatedAt: null,
}

export async function fetchNowPlaying(endpoint: string, signal?: AbortSignal): Promise<NowPlayingState> {
  const response = await fetch(endpoint, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`AzuraCast respondeu com HTTP ${response.status}`)
  const payload = await response.json() as AzuraCastPayload
  const now = payload.now_playing
  const song = now?.song ?? payload.song
  if (!song) return fallback
  return {
    track: {
      title: song.title?.trim() || fallback.track.title,
      artist: song.artist?.trim() || fallback.track.artist,
      artwork: song.art || undefined,
    },
    listeners: Number.isFinite(payload.listeners?.current) ? payload.listeners!.current! : null,
    isLive: Boolean(now?.is_live),
    updatedAt: Number.isFinite(now?.played_at) ? now!.played_at! : null,
  }
}

export { fallback as fallbackNowPlaying }
