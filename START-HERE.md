# Start here

This is the Fictional Rookie Cards starter, adapted into **Rookie Toys** — a
rookie-toy archive built by two people as a hobby. The FRC data, photos and
research notes were removed; the site, editor, image tools and design system
were kept, and the domain layer was re-pointed at toys.

## What changed in the adaptation

- `lib/cards.ts` → `lib/toys.ts`: the Card type became Toy. Card-specific
  machinery (PSA population, cert lookups, the Pokémon list, slabs) is gone;
  toys gained `maker`, `toyLine` and `region` (US/JP/EU) as real fields,
  which drive the Mercari-Japan link and the fuzzy search.
- `cards.json` → `toys.json` (9 seed entries), `card-details.json` →
  `toy-details.json`, `method-rules.json` rewritten with the four toy tests.
- Route `/cards/$cardId` → `/toys/$toyId`; old `/toy/<id>` URLs from the
  previous Next.js site redirect to the new ones (`_redirects` + vercel.json).
- Tabs are Rookies and Franchise Firsts. Franchise Firsts is derived: the
  earliest toy per universe, where Diaclone and Transformers are one universe
  by mold — so the 1983 Takara entry wins the shelf and the 1984 Hasbro entry
  is the character's rookie. That split is the site's editorial spine; see
  `/method`.
- Easter eggs and the Pokémon dead list were removed, not adapted.
- Branding: new mark (a toy brick with RT punched out), amber signature ramp
  replacing the borrowed blue-to-red one. `DESIGN.md`'s structural rules
  (page black, 1px sections, the peek panel) are kept.
- The admin editor now splits saves correctly between toys.json and
  toy-details.json — the starter's version wrote prose into a file the site
  never read. Image uploads land in `apps/web/public/toys/`.
- eBay links are plain searches: no affiliate tags. If monetisation is ever
  decided, it is a deliberate decision (see PRODUCT.md), not a default.
- Hosting is Vercel (vercel.json carries the build command and output dir);
  the starter's Cloudflare Pages instructions still work unchanged.

## Working on it

- `npm run dev:web` / `npm run dev:admin` — see README.md.
- The `.claude/` and `.agents/` folders hold the design skills the original
  build used; they read as plain documentation if you are not in Claude Code.
- `scripts/images/` is macOS Swift tooling (autocrop, contact sheets, OG
  cards) — the image pipeline belongs to whoever is on a Mac.

## Before you publish

1. Photographs for the nine entries (the admin editor's upload, or drop
   files into `apps/web/public/toys/` and set each `image`).
2. Legal pages still carry `[PLACEHOLDER]`s — they render only when filled.
3. A correction form (tally.so) if you want one: put its ID in
   `apps/web/src/lib/submit.ts`.
4. `SITE` in `apps/web/scripts/prerender.mjs` when a domain is bought.
