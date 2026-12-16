import { readFile } from 'node:fs/promises'
import { relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateMusicCatalog } from '../src/lib/browser-autodj.js'
import { validateMusicFiles } from './music-catalog-files.mjs'

const repositoryRoot = fileURLToPath(new URL('../', import.meta.url))
const publicRoot = resolve(repositoryRoot, 'public')
const catalogPath = resolve(publicRoot, 'music/catalog.json')

let catalog
try {
  catalog = JSON.parse(await readFile(catalogPath, 'utf8'))
} catch (error) {
  console.error(`Unable to read or parse ${relative(repositoryRoot, catalogPath)}: ${error.message}`)
  process.exit(1)
}

const errors = validateMusicCatalog(catalog)
errors.push(...await validateMusicFiles(Array.isArray(catalog?.tracks) ? catalog.tracks : [], publicRoot))

if (errors.length) {
  for (const error of errors) console.error(error)
  process.exit(1)
}

console.log(catalog.tracks.length
  ? `Music catalog valid: ${catalog.tracks.length} track(s).`
  : 'Music catalog valid but empty; the player stays unavailable until authorized audio is added.')
