import test from 'node:test'
import assert from 'node:assert/strict'
import { getNextTrackIndex, validateMusicCatalog } from '../src/lib/browser-autodj.js'

test('accepts an empty catalog without inventing audio', () => {
  assert.deepEqual(validateMusicCatalog({ tracks: [] }), [])
})

test('validates required metadata, audio path, duration, and duplicates', () => {
  const catalog = {
    tracks: [
      { id: 'one', title: 'Track One', artist: 'Artist', file: 'music/one.mp3', duration_seconds: 120 },
      { id: 'one', title: 'Track Two', artist: 'Artist', file: 'music/one.mp3', duration_seconds: 0 },
      { id: 'bad', title: '', artist: '', file: '../outside.mp3' },
    ],
  }

  assert.deepEqual(validateMusicCatalog(catalog), [
    'tracks[1].id is duplicated: one.',
    'tracks[1].file is duplicated: music/one.mp3.',
    'tracks[1].duration_seconds must be a positive number when provided.',
    'tracks[2].title must be a non-empty string.',
    'tracks[2].artist must be a non-empty string.',
    'tracks[2].file must be a relative path under music/.',
  ])
})

test('advances sequentially and wraps to the first track', () => {
  assert.equal(getNextTrackIndex(3, 0), 1)
  assert.equal(getNextTrackIndex(3, 2), 0)
  assert.equal(getNextTrackIndex(0, -1), -1)
  assert.equal(getNextTrackIndex(3, Number.NaN), 0)
})

test('shuffle avoids current and recent tracks where possible', () => {
  assert.equal(getNextTrackIndex(5, 2, true, [0, 1], () => 0), 3)
  assert.equal(getNextTrackIndex(2, 0, true, [1], () => 0), 1)
  assert.equal(getNextTrackIndex(1, 0, true, [], () => 0), 0)
})
