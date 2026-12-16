import { realpath, stat } from 'node:fs/promises'
import { isAbsolute, relative, resolve, sep } from 'node:path'

export const XCAPE_MAX_TRACK_BYTES = 50 * 1024 * 1024

export async function validateMusicFiles(tracks, publicRoot, maxTrackBytes = XCAPE_MAX_TRACK_BYTES) {
  const errors = []
  const publicRealPath = await realpath(publicRoot)

  for (const [index, track] of tracks.entries()) {
    if (typeof track?.file !== 'string') continue
    const filePath = resolve(publicRoot, track.file)
    const pathFromPublic = relative(publicRoot, filePath)
    if (isAbsolute(pathFromPublic) || pathFromPublic === '..' || pathFromPublic.startsWith(`..${sep}`)) {
      errors.push(`tracks[${index}].file resolves outside public/: ${track.file}.`)
      continue
    }

    try {
      const [fileInfo, fileRealPath] = await Promise.all([stat(filePath), realpath(filePath)])
      const realRelativePath = relative(publicRealPath, fileRealPath)
      if (isAbsolute(realRelativePath) || realRelativePath === '..' || realRelativePath.startsWith(`..${sep}`)) {
        errors.push(`tracks[${index}].file resolves outside public/: ${track.file}.`)
      } else if (!fileInfo.isFile()) {
        errors.push(`tracks[${index}].file is not a regular file: ${track.file}.`)
      } else if (!Number.isSafeInteger(fileInfo.size) || fileInfo.size <= 0) {
        errors.push(`tracks[${index}].file is empty: ${track.file}.`)
      } else if (fileInfo.size > maxTrackBytes) {
        errors.push(`tracks[${index}].file exceeds ${maxTrackBytes} bytes: ${track.file}.`)
      }
    } catch {
      errors.push(`tracks[${index}].file does not exist: ${track.file}.`)
    }
  }

  return errors
}
