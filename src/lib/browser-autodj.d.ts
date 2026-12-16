export interface MusicTrack {
  id: string
  title: string
  artist: string
  file: string
  duration_seconds?: number
}

export interface MusicCatalog {
  tracks: MusicTrack[]
}

export function validateMusicCatalog(value: unknown): string[]
export function getNextTrackIndex(
  trackCount: number,
  currentIndex: number,
  shuffle?: boolean,
  recentIndices?: number[],
  random?: () => number,
): number
