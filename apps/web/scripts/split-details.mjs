// Splits toy-details.json into one small file per toy.
//
// The toy page used to import the whole of toy-details.json: every
// description, fun fact and source list in the collection, to draw one toy.
// Each page now fetches public/toy-data/<id>.json, a few KB.
//
// The method page only needs the thin-price count from the details, so it is
// written to src/data/detail-stats.json rather than shipping the file to it.
//
// Both outputs are generated, not edited: toy-details.json stays the one
// place the prose lives. Runs before every dev and build (see package.json).
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const details = JSON.parse(readFileSync(join(root, 'src/data/toy-details.json'), 'utf8'))
const out = join(root, 'public/toy-data')

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
for (const [id, d] of Object.entries(details)) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`Unsafe toy id for a file name: ${id}`)
  writeFileSync(join(out, `${id}.json`), JSON.stringify(d))
}

const all = Object.values(details)
const stats = {
  thin: all.filter((d) => /too (few|thin)/i.test(d.estimatedValue ?? '')).length,
}
writeFileSync(join(root, 'src/data/detail-stats.json'), JSON.stringify(stats, null, 2) + '\n')
console.log(`toy-data: ${all.length} files; stats ${JSON.stringify(stats)}`)
