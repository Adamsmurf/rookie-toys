// Writes a real HTML file for every toy.
//
// Why: this is a single-page app, so /toys/<id> has no file behind it until
// this script writes one. Without it the route renders for a person through
// the 404 fallback while the server answers 404 — so every toy page is
// invisible to search engines, and sharing a link anywhere produces a blank
// preview. For a site whose whole value is its individual toy pages, that is
// the difference between being findable and not existing.
//
// Each file carries the app exactly as the built index.html does, plus a head
// written for that toy. The app takes over on load.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const dist = join(root, 'dist')
// TODO: swap for the site's own domain when one is bought.
const SITE = 'https://rookie-toys.vercel.app'

// The collection is stored in two files so the gallery does not have to
// download a toy page's worth of prose for all of them. Here they go back
// together: a prerendered page carries the whole entry.
const details = JSON.parse(readFileSync(join(root, 'src/data/toy-details.json'), 'utf8'))
// The method page renders these too, from the same file.
const rules = JSON.parse(readFileSync(join(root, 'src/data/method-rules.json'), 'utf8'))
const toys = JSON.parse(readFileSync(join(root, 'src/data/toys.json'), 'utf8')).map((t) => ({
  ...t,
  ...details[t.id],
}))
/** The site's base path, as vite.config.ts sets it. */
const BASE = ''

const shell = readFileSync(join(dist, 'index.html'), 'utf8')
/* The renderer is a browser build (see vite.ssg.config.ts), so it expects a
   window to exist. It only reads window.origin, and only to decide what a
   relative URL resolves against. Nothing else in the app touches the DOM
   while rendering: effects do not run under renderToString. `document` is
   deliberately left undefined, which is what keeps the router from reaching
   for browser history instead of the memory history it is handed. */
globalThis.window ??= {
  origin: SITE,
  // The gallery reads this at module scope to start fetching the prose chunk
  // early when a ?toy= link is opened. There is no such link here.
  location: { search: '', href: `${SITE}/`, pathname: '/' },
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  addEventListener() {},
  removeEventListener() {},
}

/* The app, compiled for the server by `vite build --ssr`. Every page below
   is rendered through this and written into the shell, so a deployed page is
   the real page rather than an empty div waiting for the JavaScript. The
   browser hydrates what is already there. */
const { render } = await import(pathToFileURL(join(root, 'dist-ssr/entry-server.js')).href)

/**
 * The rendered app, in the shell, with the page's own head.
 *
 * The URL passed in is the site-relative one. The router is built with
 * basepath from vite.config.ts, so the memory history it reads has to carry it
 * or nothing matches and the render comes back as an empty string with no
 * error of any kind.
 */
async function page(url, head) {
  const html = await render(`${BASE}${url}`.replace(/\/{2,}/g, '/'))
  // Every head here brings its own <title>. The shell's placeholder title,
  // which sits under the marker, came along as well, so every page had two
  // and a crawler could take the generic one.
  return shell
    .replace(/\s*<title>[^<]*<\/title>/, '')
    .replace('<!--head-->', head)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`)
}

/* The shell is read from dist/index.html and then that same file is
   overwritten with the home page's full head. Every injection below replaces
   only the <title> element, so running this script twice over an
   already-prerendered dist leaves the home page's canonical, description and
   og tags in place underneath the new ones: two canonicals on every toy
   page, each half-claiming to be the home page. vite build empties the
   directory first, which is the only reason this has never happened. Fail
   loudly rather than corrupt quietly. */
if (shell.includes('rel="canonical"')) {
  throw new Error('dist/index.html is already prerendered. Run vite build first.')
}

const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/** The toy name on its own, without the identifier tail. */
const toyName = (t) => (t.toyInfo || '').split(/\s+—\s+/)[0].trim()

/** Whether this entry names a toy at all. */
const NAMES_A_TOY = (t) => !/^(No toy release|No toy identified)/.test(t.toyInfo || '')

/** Cut at a word, never mid-token, and never mid-price. */
function clip(s, limit) {
  if (s.length <= limit) return s
  const cut = s.slice(0, limit)
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:·]$/, '') + '…'
}

/**
 * One sentence a search result or a link preview can show, leading with the
 * character and the toy, because that is the vocabulary of the search that
 * should find this page.
 */
function describe(t) {
  if (!NAMES_A_TOY(t)) {
    return clip(`${t.character} has no identified first toy. ${t.noToyReason || ''}`.trim(), 155)
  }
  const lead = `${t.character}'s first toy: ${toyName(t)}, ${t.year}.`
  const price = t.rawPriceUsd && t.rawPriceUsd !== '—' ? ` Sold copies ${t.rawPriceUsd}.` : ''
  // The entry's own opening sentence, where there is room for it.
  const first = (t.description || '').match(/^.*?[.!?](?=\s|$)/)?.[0] ?? ''
  const base = lead + price
  return base.length + 1 + first.length <= 155 ? `${base} ${first}` : clip(base, 155)
}

function head(t) {
  /* Character and year first: that is what the page is about and what gets
     read in a tab. The toy earns the next slot, because "Charlotte Clark
     sewn doll" is how a collector types this and none of those words were
     in the title. The short form is the fallback where the toy line pushes
     it past the length a result shows. */
  const withToy = `${t.character} (${t.year}) — ${toyName(t)} | Rookie Toys`
  const title =
    NAMES_A_TOY(t) && withToy.length <= 62
      ? withToy
      : `${t.character} (${t.year}) | Rookie Toys`
  const desc = describe(t)
  const url = `${SITE}/toys/${t.id}/`
  /* og:image waits for a real social card (og.jpg) or for this toy's own
     photograph; a favicon-sized fallback renders on almost no platform, so
     no image is published rather than a broken-feeling one. */
  const hasPhoto = Boolean(t.image)
  const img = hasPhoto ? `${SITE}/toys/${encodeURIComponent(t.image)}` : null
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    /* The page fetches its own detail file before it can draw (see
       src/lib/toyDetails.ts). Asked for here, it downloads alongside the
       scripts instead of after them. crossorigin matches fetch()'s mode, or
       the browser fetches it twice. */
    `<link rel="preload" href="${BASE}/toy-data/${esc(t.id)}.json" as="fetch" crossorigin="anonymous" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="Rookie Toys" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    ...(hasPhoto
      ? [
          `<meta property="og:image" content="${esc(img)}" />`,
          `<meta property="og:image:width" content="800" />`,
          `<meta property="og:image:height" content="1120" />`,
          `<meta property="og:image:alt" content="${esc(`${t.character}'s first toy: ${toyName(t)}, ${t.year}`)}" />`,
        ]
      : []),
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    `<meta property="og:locale" content="en_GB" />`,
  ].join('\n    ')
}

let written = 0
for (const t of toys) {
  const html = await page(`/toys/${t.id}`, head(t))
  const dir = join(dist, 'toys', t.id)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html)
  written++
}

// The home page gets the same treatment, and a sitemap so the toy pages are
// discoverable rather than merely reachable.
// Counted from the data at build time rather than typed in, so entries that
// name no toy are excluded from the claim. The test is toyInfo, not
// noToyReason: noToyReason carries two different facts — "no toy was ever
// made" and "a toy exists but we have no photograph of it" — the same reason
// toyExists() in src/lib/toys.ts reads the marker off toyInfo. Same rule,
// defined here, because this script cannot import from the app.
const indexed = toys.filter(NAMES_A_TOY).length
const homeDesc =
  `The first licensed toy ever made for ${indexed} fictional characters. Dated, sourced, priced from sold listings, and shown as it shipped.`
const homeHead = [
  `<title>Rookie Toys | The first toy for every character</title>`,
  `<meta name="description" content="${esc(homeDesc)}" />`,
  `<link rel="canonical" href="${SITE}/" />`,
  `<meta property="og:type" content="website" />`,
  `<meta property="og:site_name" content="Rookie Toys" />`,
  `<meta property="og:title" content="Rookie Toys" />`,
  `<meta property="og:description" content="${esc(homeDesc)}" />`,
  `<meta property="og:url" content="${SITE}/" />`,
  `<meta name="twitter:card" content="summary_large_image" />`,
  `<meta name="twitter:title" content="Rookie Toys" />`,
  `<meta name="twitter:description" content="${esc(homeDesc)}" />`,
].join('\n    ')

const home = await page('/', homeHead)
writeFileSync(join(dist, 'index.html'), home)
/* The 404 page is the home page: any path with no file behind it lands on
   the collection rather than on the host's own error page. */
writeFileSync(join(dist, '404.html'), home)

/* The two lists are paths, not query strings, so each needs a real file on
   disk. A direct hit with nothing there answers 404, and the 404.html
   fallback renders the app for a person while still telling a crawler the
   page does not exist. Each gets its own title and description, because the
   two lists are different pages. */
const LISTS = [
  {
    path: '/franchise',
    title: 'Franchise firsts | Rookie Toys',
    desc: 'The single earliest toy in each franchise. One for Transformers — the 1983 Diaclone — one for Disney, one for Power Rangers, dated and sourced.',
  },
  {
    path: '/rookies',
    title: 'Rookie toys | Rookie Toys',
    desc: `The first licensed toy ever made for ${indexed} fictional characters, dated, sourced and shown as it shipped.`,
    canonical: '/',
  },
]

for (const list of LISTS) {
  for (const view of ['', '/checklist']) {
    const url = `${list.path}${view}`
    const title = view ? list.title.replace(' | ', ' checklist | ') : list.title
    // The checklist view had the gallery's description word for word; two
    // pages with one description read to a search engine as a duplicate.
    const desc = view ? `As a sortable checklist. ${list.desc}` : list.desc
    // /rookies is the home page under another name, so its checklist is
    // /checklist under another name: one canonical for the two.
    const canonical = view
      ? (list.canonical ? `${list.canonical === '/' ? '' : list.canonical}/checklist` : url)
      : (list.canonical ?? url)
    const head = [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(desc)}" />`,
      `<link rel="canonical" href="${SITE}${canonical}${canonical === '/' ? '' : '/'}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="Rookie Toys" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(desc)}" />`,
      `<meta property="og:url" content="${SITE}${url}/" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${esc(title)}" />`,
      `<meta name="twitter:description" content="${esc(desc)}" />`,
    ].join('\n    ')
    mkdirSync(join(dist, url.slice(1)), { recursive: true })
    writeFileSync(join(dist, url.slice(1), 'index.html'), await page(url, head))
  }
}
/* The home page is the rookies gallery, so /checklist is its checklist. */
mkdirSync(join(dist, 'checklist'), { recursive: true })
writeFileSync(
  join(dist, 'checklist', 'index.html'),
  await page(
    '/checklist',
    [
      `<title>Rookie toys checklist | Rookie Toys</title>`,
      `<meta name="description" content="${esc(`As a sortable checklist. ${homeDesc}`)}" />`,
      `<link rel="canonical" href="${SITE}/checklist/" />`,
    ].join('\n    '),
  ),
)

// The method page explains how the collection was built; it is the page that
// makes the "Still unresolved" notes read as rigour rather than confusion, so
// it gets a real head of its own too. The four tests are read from the same
// method-rules.json the page itself renders rather than transcribed beside
// it, and written into the page's own markup by the app.
const methodDesc =
  'How Rookie Toys decides what counts as a first toy, where the prices come from, and what it is still unsure about.'
const methodHead = [
  `<title>Definition of a rookie toy | Rookie Toys</title>`,
  `<meta name="description" content="${esc(methodDesc)}" />`,
  `<link rel="canonical" href="${SITE}/method/" />`,
  `<meta property="og:type" content="article" />`,
  `<meta property="og:site_name" content="Rookie Toys" />`,
  `<meta property="og:title" content="Definition of a rookie toy" />`,
  `<meta property="og:description" content="${esc(methodDesc)}" />`,
  `<meta property="og:url" content="${SITE}/method/" />`,
  `<meta name="twitter:card" content="summary_large_image" />`,
  `<meta name="twitter:title" content="Definition of a rookie toy" />`,
  `<meta name="twitter:description" content="${esc(methodDesc)}" />`,
].join('\n    ')
mkdirSync(join(dist, 'method'), { recursive: true })
writeFileSync(join(dist, 'method', 'index.html'), await page('/method', methodHead))

/* The contribute page only exists when there is somewhere for a submission to
   go, and that is decided by one constant in src/lib/submit.ts. Read it here
   rather than keeping a second switch in sync: a prerendered page for a route
   that renders "not open yet" is a dead end for a crawler to find. */
const submitSrc = readFileSync(join(root, 'src/lib/submit.ts'), 'utf8')
const submissionsOpen = [/TALLY_FORM_ID\s*:\s*string\s*=\s*'([^']*)'/, /SUBMIT_ENDPOINT\s*:\s*string\s*=\s*'([^']*)'/]
  .some((re) => (submitSrc.match(re)?.[1] ?? '') !== '')

if (submissionsOpen) {
  const contributeDesc =
    'Send a correction or a suggestion: a fix, a missing toy, or a photograph. Evidence required: a link, a scan, or the toy in your hand.'
  const contributeHead = [
    '<title>Send correction/suggestion | Rookie Toys</title>',
    `<meta name="description" content="${esc(contributeDesc)}" />`,
    `<link rel="canonical" href="${SITE}/contribute/" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:title" content="Send correction/suggestion | Rookie Toys" />',
    `<meta property="og:description" content="${esc(contributeDesc)}" />`,
    `<meta property="og:url" content="${SITE}/contribute/" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="Send correction/suggestion | Rookie Toys" />',
    `<meta name="twitter:description" content="${esc(contributeDesc)}" />`,
  ].join('\n    ')
  mkdirSync(join(dist, 'contribute'), { recursive: true })
  writeFileSync(
    join(dist, 'contribute', 'index.html'),
    await page('/contribute', contributeHead),
  )
}

const today = new Date().toISOString().slice(0, 10)
const urls = [
  `  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>`,
  `  <url><loc>${SITE}/method/</loc><lastmod>${today}</lastmod><priority>0.8</priority></url>`,
  // The lists. Checklist views are the same toys in a table, so they are
  // left out rather than offered to a crawler as separate pages.
  `  <url><loc>${SITE}/franchise/</loc><lastmod>${today}</lastmod><priority>0.9</priority></url>`,
]
  .concat(
    submissionsOpen
      ? [`  <url><loc>${SITE}/contribute/</loc><lastmod>${today}</lastmod><priority>0.5</priority></url>`]
      : [],
  )
  .concat(toys.map((t) => `  <url><loc>${SITE}/toys/${t.id}/</loc><lastmod>${today}</lastmod></url>`))
writeFileSync(join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

console.log(
  `prerendered ${written} toy pages, home page, sitemap (${urls.length} urls) and robots.txt`,
)
