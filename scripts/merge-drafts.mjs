// Merges agent-researched draft entries into the live data files.
//
// Each apps/web/src/data/_drafts/<name>.json holds { entries: Toy[], details:
// { [id]: detail } } as produced by the research agents. This validates them
// against the schema, refuses duplicates, folds the drafts into toys.json and
// toy-details.json, and re-sorts the collection by year (then id).
//
// Run: node scripts/merge-drafts.mjs
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'apps', 'web', 'src', 'data')
const draftsDir = join(dataDir, '_drafts')

const REGIONS = new Set(['US', 'JP', 'EU', 'AU'])
const REQUIRED = ['id', 'franchise', 'character', 'year', 'toyInfo', 'maker', 'toyLine', 'region', 'rawPriceUsd', 'priceBasis', 'image', 'noToyReason', 'mediaRank', 'revenueBillions', 'categories', 'note']

let failures = 0
function die(msg) {
  failures++
  console.error(`merge-drafts: ${msg}`)
}

const toys = JSON.parse(readFileSync(join(dataDir, 'toys.json'), 'utf8'))
const details = JSON.parse(readFileSync(join(dataDir, 'toy-details.json'), 'utf8'))
const knownIds = new Set(toys.map((t) => t.id))

const draftFiles = readdirSync(draftsDir).filter((f) => f.endsWith('.json'))
let added = 0
for (const file of draftFiles) {
  const draft = JSON.parse(readFileSync(join(draftsDir, file), 'utf8'))
  for (const entry of draft.entries ?? []) {
    for (const key of REQUIRED) {
      if (!(key in entry)) die(`${file}: ${entry.id ?? '?'} missing "${key}"`)
    }
    if (knownIds.has(entry.id)) die(`${file}: duplicate id "${entry.id}"`)
    if (!REGIONS.has(entry.region)) die(`${file}: ${entry.id} bad region "${entry.region}"`)
    if (!Number.isInteger(entry.year)) die(`${file}: ${entry.id} bad year`)
    if (!Array.isArray(entry.categories) || entry.categories.length === 0) {
      die(`${file}: ${entry.id} needs at least one category`)
    }
    const detail = draft.details?.[entry.id]
    if (!detail?.description || !Array.isArray(detail.sources) || detail.sources.length < 2) {
      die(`${file}: ${entry.id} needs details with description and >=2 sources`)
    }
    for (const s of detail.sources) {
      if (!/^https:\/\//.test(s.url ?? '')) die(`${file}: ${entry.id} source not https: ${s.url}`)
    }
    knownIds.add(entry.id)
    toys.push(entry)
    details[entry.id] = {
      description: detail.description,
      funFacts: detail.funFacts ?? [],
      estimatedValue: detail.estimatedValue ?? 'Not yet priced: no sold listings gathered for this entry.',
      gradedPrices: detail.gradedPrices ?? [],
      sources: detail.sources,
    }
    added++
  }
}

if (failures > 0) {
  console.error(`merge-drafts: ${failures} problem(s) — nothing written`)
  process.exit(1)
}

toys.sort((a, b) => a.year - b.year || a.id.localeCompare(b.id))
writeFileSync(join(dataDir, 'toys.json'), JSON.stringify(toys, null, 2) + '\n')
writeFileSync(join(dataDir, 'toy-details.json'), JSON.stringify(details, null, 2) + '\n')
console.log(`merge-drafts: added ${added} from ${draftFiles.length} drafts; collection is now ${toys.length} toys`)
rmSync(draftsDir, { recursive: true, force: true })
console.log('merge-drafts: drafts folder cleared')
