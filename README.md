# Rookie Toys

A research archive of the **rookie toy**: the first licensed toy ever made for
a fictional character — Optimus Prime, Mickey Mouse, Lion-O — including the
Japanese lines that often predate their Western releases.

Built on the Fictional Rookie Cards starter (React + Vite + TanStack Router,
static output with prerendered pages). Two apps:

- `apps/web` — the public site. Builds to static files (`apps/web/dist`).
- `apps/admin` — a local-only editor for the data. Run `npm run dev:admin`,
  open the URL it prints, add/edit toys, "Save All Changes". It writes both
  data files, so no code is needed to add an entry.

## Run locally

```bash
npm install
npm run dev:web      # the site
npm run dev:admin    # the editor (writes apps/web/src/data/*.json)
```

## Deploy

Static output in `apps/web/dist`; Vercel config lives in `vercel.json`
(build command + output dir + redirects). Every push to `main` deploys.

## The data

- `apps/web/src/data/toys.json` — one entry per toy: id, franchise,
  character, year, toyInfo (the identifier sentence), maker, toyLine,
  region (US/JP/EU), price fields, image, note.
- `apps/web/src/data/toy-details.json` — the prose: description, funFacts,
  estimatedValue, gradedPrices, sources. Keyed by the same id.
- `apps/web/src/data/method-rules.json` — the four tests, rendered on
  `/method`.
- Image files live in `apps/web/public/toys/`; thumbnails are generated
  from them (the gallery swaps `.jpg` → `.webp` in `toys/thumbs/`).

The two JP/US pairs (Diaclone ↔ Optimus Prime, Zyuranger ↔ MMPR) are
separate entries cross-listed by universe: `lib/universes.ts` maps
franchise → universe, and Franchise Firsts derives the earliest toy per
universe automatically. Adding an older Takara toy changes Transformers'
first by itself.

## Checks

```bash
node scripts/audit.js             # data self-audit
node scripts/first-card-audit.js  # is each "first" really first?
node scripts/duplicate-images.js  # same photograph on two entries
```

## Still to do

- Fill the `[PLACEHOLDER]`s in `LEGAL-privacy.md` / `LEGAL-terms.md`.
- Photograph the nine entries (drop files into `apps/web/public/toys/`,
  set each entry's `image` field — the admin editor's upload does both).
- A 1200x630 `og.jpg` for link previews.
- Custom domain, when bought: update `SITE` in `apps/web/scripts/prerender.mjs`
  and the Vercel project's domains.
