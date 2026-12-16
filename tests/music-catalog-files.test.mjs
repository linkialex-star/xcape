import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { validateMusicFiles } from '../scripts/music-catalog-files.mjs'

test('requires every catalog file to exist under the public directory', async t => {
  const publicRoot = await mkdtemp(join(tmpdir(), 'xcape-music-catalog-'))
  t.after(() => rm(publicRoot, { recursive: true, force: true }))
  await mkdir(join(publicRoot, 'music'))
  await writeFile(join(publicRoot, 'music', 'present.mp3'), 'audio bytes')

  const errors = await validateMusicFiles([
    { file: 'music/present.mp3' },
    { file: 'music/missing.mp3' },
    { file: '../outside.mp3' },
  ], publicRoot)

  assert.deepEqual(errors, [
    'tracks[1].file does not exist: music/missing.mp3.',
    'tracks[2].file resolves outside public/: ../outside.mp3.',
  ])
})
