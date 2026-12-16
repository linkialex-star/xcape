const supportedAudioExtensions = new Set(['.aac', '.m4a', '.mp3', '.oga', '.ogg', '.opus', '.wav'])

export function validateMusicCatalog(value) {
  const errors = []

  if (!value || typeof value !== 'object' || Array.isArray(value) || !Array.isArray(value.tracks)) {
    return ['Catalog must be an object with a tracks array.']
  }

  const ids = new Set()
  const files = new Set()

  value.tracks.forEach((track, index) => {
    const label = `tracks[${index}]`
    if (!track || typeof track !== 'object' || Array.isArray(track)) {
      errors.push(`${label} must be an object.`)
      return
    }

    if (typeof track.id !== 'string' || !track.id.trim()) errors.push(`${label}.id must be a non-empty string.`)
    else if (ids.has(track.id)) errors.push(`${label}.id is duplicated: ${track.id}.`)
    else ids.add(track.id)

    if (typeof track.title !== 'string' || !track.title.trim()) errors.push(`${label}.title must be a non-empty string.`)
    if (typeof track.artist !== 'string' || !track.artist.trim()) errors.push(`${label}.artist must be a non-empty string.`)

    if (typeof track.file !== 'string' || !track.file.startsWith('music/')) {
      errors.push(`${label}.file must be a relative path under music/.`)
    } else {
      const segments = track.file.split('/')
      const extension = track.file.slice(track.file.lastIndexOf('.')).toLowerCase()
      if (segments.some(segment => !segment || segment === '.' || segment === '..') || /[?#%\\]/.test(track.file)) {
        errors.push(`${label}.file must not contain empty, traversal, query, fragment, or backslash segments.`)
      }
      if (!supportedAudioExtensions.has(extension)) errors.push(`${label}.file has an unsupported audio extension.`)
      if (files.has(track.file)) errors.push(`${label}.file is duplicated: ${track.file}.`)
      else files.add(track.file)
    }

    if (track.duration_seconds !== undefined &&
      (typeof track.duration_seconds !== 'number' || !Number.isFinite(track.duration_seconds) || track.duration_seconds <= 0)) {
      errors.push(`${label}.duration_seconds must be a positive number when provided.`)
    }
  })

  return errors
}

export function getNextTrackIndex(trackCount, currentIndex, shuffle = false, recentIndices = [], random = Math.random) {
  if (!Number.isInteger(trackCount) || trackCount <= 0) return -1
  const hasCurrent = Number.isInteger(currentIndex) && currentIndex >= 0 && currentIndex < trackCount
  if (!shuffle) return hasCurrent ? (currentIndex + 1) % trackCount : 0

  const current = hasCurrent ? currentIndex : -1
  const recentlyPlayed = new Set(recentIndices.filter(index => Number.isInteger(index) && index >= 0 && index < trackCount))
  if (current >= 0) recentlyPlayed.add(current)

  let candidates = Array.from({ length: trackCount }, (_, index) => index)
    .filter(index => !recentlyPlayed.has(index))
  if (!candidates.length) candidates = Array.from({ length: trackCount }, (_, index) => index).filter(index => index !== current)
  if (!candidates.length) return current >= 0 ? current : 0

  const rawRandomValue = random()
  const randomValue = Number.isFinite(rawRandomValue) ? Math.min(Math.max(rawRandomValue, 0), 0.999999999) : 0
  return candidates[Math.floor(randomValue * candidates.length)]
}
