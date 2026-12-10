import raw from '../data/toys.json'
import HEAD_IDS from '../data/heads.json'
import { getUniverse } from './universes'

export type Category = 'media' | 'rookies'

/** A reference backing up the claims in a toy's entry. */
export interface Source {
  /** What the reader sees, e.g. "TFWiki" — not a bare URL. */
  label: string
  url: string
}

/**
 * Not every toy has a loose-figure price. A few only ever trade sealed in
 * box, as part of a lot, or at an asking price nobody has met — and the ones
 * never released have no price at all. The grid says which, rather than
 * passing a graded figure off as a loose one.
 */
export type PriceBasis = 'raw' | 'mixed' | 'graded' | 'sealed' | 'set' | 'asking' | 'none'

/** The chip shown before the figure. 'raw' and 'none' get none. */
export const PRICE_BASIS_LABEL: Record<PriceBasis, string> = {
  raw: '',
  mixed: 'all grades',
  graded: 'graded',
  sealed: 'sealed',
  set: 'set',
  asking: 'asking',
  none: '',
}

export interface GradedPrice {
  /** As the grading company writes it, e.g. "AFA 8.5" or "UKG 85". */
  grade: string
  /** A sold price, already formatted: "$2,375". */
  price: string
  /**
   * How many sold listings the figure is a median of. Shown to the reader,
   * because a rung resting on one sale deserves less weight than one resting
   * on five, and hiding that would make a thin ladder look authoritative.
   */
  sales?: number
}

/** AFA first, then UKG, then MGA, then PGX. Anything else sorts after. */
const GRADER_ORDER = ['AFA', 'UKG', 'MGA', 'PGX']

/**
 * Graded prices, best grade first. Highest grade first, and inside one grade
 * the graders in the order collectors rank them, whatever order the data
 * happens to be in.
 */
export function sortedGradedPrices<T extends { grade: string }>(prices: T[]): T[] {
  const parse = (g: string) => {
    const [grader = '', ...rest] = g.split(/\s+/)
    const n = Number.parseFloat(rest.join(' ').replace(/[^\d.]/g, ''))
    const rank = GRADER_ORDER.indexOf(grader.toUpperCase())
    return { n: Number.isFinite(n) ? n : -1, rank: rank === -1 ? GRADER_ORDER.length : rank }
  }
  return [...prices].sort((a, b) => {
    const x = parse(a.grade)
    const y = parse(b.grade)
    return y.n - x.n || x.rank - y.rank
  })
}

/**
 * A toy as the gallery and the checklist need it.
 *
 * Six fields live in toy-details.json instead — description, funFacts,
 * estimatedValue, gradedPrices and sources. They are most of the data by
 * weight and nothing outside a toy's own page reads them. See
 * lib/toyDetails.ts, which only the toy and method routes import.
 */
export interface Toy {
  id: string
  franchise: string
  character: string
  year: number
  /**
   * The toy, as an identifier sentence: line, maker, market, variant.
   * "Takara Diaclone 'Battle Convoy' (Japan) — the exact mold Hasbro licensed
   * and rebranded as Optimus Prime the next year". An entry that names no
   * toy says so here, and that prefix is what the status functions read.
   */
  toyInfo: string
  /** Structured, because toys are filtered on them: maker and line. */
  maker: string
  toyLine: string
  /** The market this release shipped in: the JP/US split is the site's spine. */
  region: 'US' | 'JP' | 'EU' | 'AU'
  /**
   * The one-line price for the grid, always in US dollars: "$25 – $140",
   * "Under $1", "—". Authored, not parsed, so no tile ever shows a truncated
   * sentence or a foreign currency symbol.
   */
  rawPriceUsd: string
  /** What rawPriceUsd is a price for. Most are loose, unboxed figures. */
  priceBasis: PriceBasis
  /** The one price the list shows: the median of sold loose copies. */
  rawMedian?: string
  /** How many sold copies rawMedian rests on, where the notes say. */
  rawSales?: number
  rawMedianFromRange?: boolean
  /**
   * Filename in public/toys. Empty when the toy has not been photographed
   * yet. Always the FIRST picture shown, and always the best photograph of
   * the toy itself — complete, assembled, out of any packaging blur.
   */
  image: string
  /**
   * Further photographs of the same object, in the order they should be
   * read: the box, the cardback, the stamp that dates it, the alternate
   * market's packaging. Each caption says what the picture SHOWS, not what
   * it proves; the argument belongs in the entry's prose.
   */
  extraImages?: { file: string; caption: string }[]
  /** Why no toy exists. Empty when the character does have one. */
  noToyReason: string
  /** Position on Wikipedia's highest-grossing media franchises list, or null. */
  mediaRank: number | null
  /** Lifetime franchise revenue in US$ billions, or null. */
  revenueBillions: number | null
  /** Which tabs this toy appears in. */
  categories: Category[]
  /**
   * What this entry is unsure about, in its own words: a release date that
   * rests on one source, a variant that may be older, a claim that could not
   * be checked. Shown to the reader rather than kept in a tracker, because a
   * database of "firsts" that never admits doubt is asking to be believed on
   * faith. Empty when nothing is outstanding.
   */
  note: string
  /**
   * 'info' when the note explains a choice that has been settled (why this
   * entry and not its Japanese sibling, a mold shared across markets) rather
   * than asking something. Absent means an open question.
   */
  noteKind?: 'info'
  /**
   * The day this toy was released, ISO, where it is known and matters.
   * Two toys from one year competing to be their universe's first are often
   * separable only by a date.
   */
  released?: string
}

export const toys = raw as Toy[]

/**
 * The one figure a price sorts on. A range sorts on its midpoint — the only
 * point in a range that does not favour one end of it — and a lone figure
 * sorts on itself. An entry with no figure at all returns null and sorts
 * last whichever way the list is pointing.
 */
function priceFigure(toy: Toy): number | null {
  if (toy.rawMedian) return Number(toy.rawMedian.replace(/[^\d.]/g, ''))
  const figures = toy.rawPriceUsd.match(/\$[\d,]+(?:\.\d+)?/g)
  if (!figures) return null
  const numbers = figures.map((f) => Number(f.slice(1).replace(/,/g, '')))
  return numbers.reduce((total, n) => total + n, 0) / numbers.length
}

/**
 * The number printed on the toy or its packaging, where one exists. Used
 * only to order toys inside a single year. Toy numbering is far sparser than
 * card numbering — wave and figure number appear on cardbacks, not always on
 * the toy — so anything unreadable sorts after the parsed ones rather than
 * guessing.
 */
function printedNumber(toyInfo: string): number | null {
  const text = toyInfo.replace(/\bComic\s*#\s*\d+/gi, '')
  const match =
    text.match(/#\s*0*(\d{1,3})\b/) ??
    text.match(/\bNo\.?\s*0*(\d{1,3})\b/i) ??
    text.match(/\bwave\s*1\b/i) ??
    null
  return match && match[0].toLowerCase().startsWith('#') || (match && /No\./i.test(match[0]))
    ? Number(match[1])
    : null
}

/**
 * What the entry knows about whether a toy exists.
 *
 * Three states:
 *   'named'        — the entry names a toy. Most entries.
 *   'unidentified' — a toy almost certainly exists, and nobody has pinned
 *                    one down.
 *   'none'         — no toy was ever made.
 *
 * The prefix marker lives in toyInfo, the field that names the toy: an entry
 * with nothing to name says so there.
 */
export type ToyStatus = 'named' | 'unidentified' | 'none'

export function toyStatus(toy: Pick<Toy, 'toyInfo'>): ToyStatus {
  if (toy.toyInfo.startsWith('No toy release')) return 'none'
  if (toy.toyInfo.startsWith('No toy identified')) return 'unidentified'
  return 'named'
}

export function toyExists(toy: Pick<Toy, 'toyInfo'>): boolean {
  return toyStatus(toy) === 'named'
}

/**
 * The first toy of each universe — what the Franchise Firsts tab shows.
 *
 * Derived from the collection rather than tagged on each entry, so it cannot
 * drift: add an older Takara toy and Transformers' first changes by itself.
 * Earliest year wins; inside one year, a release date beats everything, and
 * otherwise the lower printed number. Characters with no toy ever released
 * are not eligible.
 */
export const universeFirsts: Toy[] = (() => {
  const best = new Map<string, Toy>()
  for (const toy of toys) {
    if (!toyExists(toy)) continue
    const universe = getUniverse(toy.franchise)
    const held = best.get(universe)
    if (!held) {
      best.set(universe, toy)
      continue
    }
    if (toy.year !== held.year) {
      if (toy.year < held.year) best.set(universe, toy)
      continue
    }
    if (toy.released && held.released && toy.released !== held.released) {
      if (toy.released < held.released) best.set(universe, toy)
      continue
    }
    const a = printedNumber(toy.toyInfo) ?? Infinity
    const b = printedNumber(held.toyInfo) ?? Infinity
    if (a < b) best.set(universe, toy)
  }
  return [...best.values()]
})()

const UNIVERSE_FIRST_IDS = new Set(universeFirsts.map((t) => t.id))

/** The toys a tab shows. Only `universe` is computed rather than tagged. */
export function toysInTab(tab: Tab): Toy[] {
  if (tab === 'universe') return universeFirsts
  return toys.filter((t) => t.categories.includes(tab))
}

/** Whether this toy is the first of its universe, for the toy's own page. */
export function isUniverseFirst(toy: Toy): boolean {
  return UNIVERSE_FIRST_IDS.has(toy.id)
}

/** Parsed once: the sort runs over the whole collection on every keystroke. */
const PRICE_FIGURES = new Map(toys.map((t) => [t.id, priceFigure(t)]))

export function priceValue(toy: Toy): number | null {
  return PRICE_FIGURES.get(toy.id) ?? null
}

/**
 * Search text, accents removed.
 *
 * Typing "pokemon" has to find Pokémon, "ben10" has to find Ben 10, and
 * "ryu" the Accel World spelling if it ever lands here. The accented
 * spellings are the correct ones and stay on the entries; it is the matching
 * that has to be forgiving, not the data.
 */
export function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

/* ---------------------------------------------------------------------------
   Fuzzy search

   Three ways a query can match, tried cheapest first:

   1. Plain: the folded query appears in the folded text.
   2. Compacted: with every space and punctuation mark removed from both
      sides. "ben10" finds Ben 10, "mmpr" finds Mighty Morphin Power Rangers
      only when the text spells it out — the compact match is for joined-up
      spellings, not abbreviations.
   3. Forgiving: every word of the query is the start of some word in the
      text, allowing a typo or two in the longer ones. Words under four
      letters must match exactly, or "mew" would find "new".
   --------------------------------------------------------------------------- */

const normalise = (text: string) =>
  fold(text)
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/g, ' ')
    .trim()

interface Haystack {
  plain: string
  compact: string
  words: string[]
}

const HAYSTACKS = new Map<string, Haystack>()

/** Built once per toy, the first time it is searched. */
function haystack(toy: Toy): Haystack {
  const cached = HAYSTACKS.get(toy.id)
  if (cached) return cached
  const parts = [
    toy.character,
    toy.franchise,
    getUniverse(toy.franchise),
    toy.toyInfo,
    toy.maker,
    toy.toyLine,
    toy.region,
  ]
  const plain = normalise(parts.join(' '))
  const built = { plain, compact: plain.replace(/ /g, ''), words: [...new Set(plain.split(' '))] }
  HAYSTACKS.set(toy.id, built)
  return built
}

/** Edit distance, with a swapped pair of letters counting as one edit. */
function distance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i - 1][j - 1] + cost, d[i][j - 1] + 1)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      }
    }
  }
  return d[a.length][b.length]
}

function wordMatches(token: string, word: string): boolean {
  if (word.startsWith(token)) return true
  if (token.length < 4) return false
  const limit = token.length >= 8 ? 2 : 1
  return (
    distance(token, word, limit) <= limit ||
    (word.length > token.length && distance(token, word.slice(0, token.length), limit) <= limit)
  )
}

/** Whether a toy matches what was typed. */
export function matchesSearch(toy: Toy, query: string): boolean {
  const q = normalise(query)
  if (!q) return true
  const h = haystack(toy)
  if (/^[0-9]+$/.test(q)) {
    const n = String(Number(q))
    return h.words.some((w) => w === q || (/^[0-9]+$/.test(w) && String(Number(w)) === n))
  }
  if (h.plain.includes(q)) return true
  const compact = q.replace(/ /g, '')
  if (compact.length >= 2 && h.compact.includes(compact)) return true
  return q.split(' ').every((token) => h.words.some((word) => wordMatches(token, word)))
}

/**
 * Every photograph for a toy, primary first. A toy with no extras returns
 * one entry, and the viewer shows no controls for a list of one.
 */
export function toyImages(toy: Toy): { file: string; caption: string }[] {
  if (!toy.image) return []
  return [{ file: toy.image, caption: 'The toy' }, ...(toy.extraImages ?? [])]
}

/* ---------------------------------------------------------------------------
   Lists

   Rookies: the first toy ever released for each character, one entry per
   character. Franchise Firsts: the single earliest toy in each franchise —
   Transformers has one, and on this collection it is the 1983 Diaclone
   entry, not the 1984 Hasbro one. Derived, not tagged, so it cannot drift.
   --------------------------------------------------------------------------- */

export type Tab = 'rookies' | 'universe'

export const TAB_IDS: Tab[] = ['rookies', 'universe']

export const TAB_LABELS: Record<Tab, string> = {
  rookies: 'Rookies',
  universe: 'Franchise Firsts',
}

export const TAB_LABELS_SHORT: Record<Tab, string> = {
  rookies: 'Rookies',
  universe: 'Firsts',
}

export const TAB_BLURBS: Record<Tab, string> = {
  rookies: 'The first toy ever released for each character, one entry per character.',
  universe: 'The single earliest toy in each franchise. Transformers has one — the 1983 Diaclone.',
}

export const CATEGORY_LABELS: Record<Category, string> = {
  media: 'Top Grossing Media Franchises',
  rookies: 'Rookies',
}

export const CATEGORY_LABELS_SHORT: Record<Category, string> = {
  media: 'Media',
  rookies: 'Rookies',
}

/* ---------------------------------------------------------------------------
   Lists as paths

   Navigation, not filters: they choose which page you are on. Search,
   universe and sort stay in the query string.

   Rookies is the site's front page, so it is "/" rather than "/rookies".
   --------------------------------------------------------------------------- */

export type View = 'gallery' | 'checklist'

/** The address each list goes by. */
const TAB_SLUG: Record<Tab, string> = {
  rookies: 'rookies',
  universe: 'franchise',
}

export function listPath(tab: Tab, view: View): string {
  const list = tab === 'rookies' ? '' : `/${TAB_SLUG[tab]}`
  return `${list}${view === 'checklist' ? '/checklist' : ''}` || '/'
}

/**
 * Which list and view a path names, or null if it names neither.
 * Takes the pathname with the site's base already removed.
 */
export function listFromPath(path: string): { tab: Tab; view: View } | null {
  const segments = path.split('/').filter(Boolean)
  if (segments.length === 0) return { tab: 'rookies', view: 'gallery' }

  const last = segments[segments.length - 1]
  const view: View = last === 'checklist' ? 'checklist' : 'gallery'
  const head = view === 'checklist' ? segments.slice(0, -1) : segments
  if (head.length === 0) return { tab: 'rookies', view }
  if (head.length > 1) return null

  const name = head[0] === 'universe' ? 'franchise' : head[0]
  const tab = TAB_IDS.find((t) => TAB_SLUG[t] === name)
  return tab ? { tab, view } : null
}

/** Every list-and-view path, for the sitemap and the prerenderer. */
export const LIST_PATHS: { path: string; tab: Tab; view: View }[] = TAB_IDS.flatMap((tab) =>
  (['gallery', 'checklist'] as View[]).map((view) => ({ path: listPath(tab, view), tab, view })),
)

/* ---------------------------------------------------------------------------
   Prices in a list, and prices on an entry
   --------------------------------------------------------------------------- */

/**
 * Whether a list may print this toy's headline figure. A list column holds
 * one kind of number or it holds none: graded sales belong on the entry,
 * where there is room to say which grade. Sealed prices stay — they are
 * market figures like any other, and carry their own word beside them.
 */
export function listPrice(toy: Toy): string | null {
  if (toy.priceBasis === 'graded') return null
  if (!toy.rawPriceUsd || toy.rawPriceUsd === '—') return null
  return toy.rawMedian ?? toy.rawPriceUsd
}

/* ---------------------------------------------------------------------------
   Buying links
   --------------------------------------------------------------------------- */

/**
 * A search string for the toy, shaped the way sellers title their listings:
 * year, line, character. The identifier tail is dropped, because "— the
 * exact mold Hasbro licensed" matches nothing on any marketplace.
 */
export function buyQuery(toy: Toy): string {
  const head = toy.toyInfo.split(/—/)[0]
  const core = head
    .replace(/[‘’'"“”()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  const withYear = core.includes(String(toy.year)) ? core : `${toy.year} ${core}`
  return withYear.slice(0, 120)
}

/**
 * Japanese-market toys are thin on eBay and thick on Mercari and Yahoo,
 * so Japanese entries get a second link. Driven by the region field.
 */
export function isJapaneseIssue(toy: Toy): boolean {
  return toy.region === 'JP'
}

/**
 * A plain eBay search. No affiliate tags: monetisation is an open decision,
 * and a plain link makes none by accident.
 */
export const EBAY_SEARCH = (q: string) =>
  `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(q)}`

export const MERCARI_SEARCH = (q: string) =>
  `https://jp.mercari.com/search?keyword=${encodeURIComponent(q)}`

/* ---------------------------------------------------------------------------
   Headshots
   --------------------------------------------------------------------------- */

const HEADS = new Set<string>(HEAD_IDS)

/**
 * The round headshot beside a character's name, or null.
 *
 * Ruled by hand against a contact sheet: a packaging shot, a set logo, or,
 * on a toy with several figures, the wrong face. A missing headshot is an
 * absence; a wrong one tells a reader the entry is of someone else.
 */
export function headSrc(toy: Toy): string | null {
  return HEADS.has(toy.id) ? `${import.meta.env.BASE_URL}toys/heads/${toy.id}.webp` : null
}

/**
 * Chronological order, with a deliberate tiebreak. Inside one year the toy
 * line comes first — a line is the thing two toys most concretely share —
 * then the universe, the exact franchise, then the character.
 */
export function compareChronologically(a: Toy, b: Toy, newestFirst = false): number {
  const byYear = newestFirst ? b.year - a.year : a.year - b.year
  if (byYear !== 0) return byYear

  const lineA = a.toyLine.toLowerCase()
  const lineB = b.toyLine.toLowerCase()
  if (lineA !== lineB) return lineA.localeCompare(lineB)

  const universeA = getUniverse(a.franchise)
  const universeB = getUniverse(b.franchise)
  if (universeA !== universeB) return universeA.localeCompare(universeB)

  if (a.franchise !== b.franchise) return a.franchise.localeCompare(b.franchise)

  return a.character.localeCompare(b.character)
}

/** Whether the entry's note is an open question rather than an explanation. */
export const hasOpenQuestion = (t: Pick<Toy, 'note' | 'noteKind'>) =>
  Boolean(t.note) && t.noteKind !== 'info'
