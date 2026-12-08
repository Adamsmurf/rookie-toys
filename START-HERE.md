# Start here

This is a starter copy of the Fictional Rookie Cards website (fictionalrookiecards.com),
given to you so you can build the same kind of site for toys. All of FRC's data, photos and
research notes have been taken out. What's left is the website, the local editor, the
image tools and the design system.

## What's in it

- `apps/web`: the public website (React, Vite, TanStack Router). It builds to static
  files, so any static host works. FRC uses Cloudflare Pages.
- `apps/admin`: a local-only editor for the data.
- `apps/web/src/data/cards.json`: one entry per item. **The 9 entries in it are FRC card
  examples, there to show the format.** Replace them with toys.
- `apps/web/src/data/card-details.json`: the longer text for each entry (description,
  fun facts, sources), keyed by the same id.
- `apps/web/src/data/method-rules.json`: the "how we decide what counts" page. It's FRC's
  rules for cards; rewrite it for toys.
- `scripts/images/`: tools that crop and resize photos into the site's tiles (macOS).
- `scripts/audit.js`: a checker that catches broken data.
- `DESIGN.md`: the visual design system.
- `PRODUCT.md`: FRC's product brief. Rewrite it for the toy site.

## Run it

You need Node.js 20 or later.

```bash
npm install
npm run dev:web
```

Open the address it prints. `npm run build:web` makes the finished site in `apps/web/dist`.

## Things to change before you publish

1. **Name and branding.** The site still says "Fictional Rookie Cards" and "FRC". Search
   the code for both (`apps/web/index.html`, `src/components/Logo.tsx`, `Hero.tsx`,
   `src/lib/pageTitle.ts`, `scripts/prerender.mjs`, the logo SVGs in `apps/web/public`).
2. **Your domain.** Set `SITE` at the top of `apps/web/scripts/prerender.mjs`.
3. **The correction form.** It's off. To turn it on, make a free form at tally.so and put
   its ID in `TALLY_FORM_ID` in `apps/web/src/lib/submit.ts`.
4. **Legal pages.** `LEGAL-privacy.md` and `LEGAL-terms.md` are drafts with [PLACEHOLDERS].
   Fill them in, and have them checked, before you publish.
5. **The data fields.** Entries are shaped for cards (`setInfo`, PSA population, grading,
   a "rookie card"). For toys you'll want fields like maker, toy line, wave and scale. The
   type is `Card` in `apps/web/src/lib/cards.ts`.
6. **The lists.** The tabs are Rookies, Franchise Firsts and Trading Card Games
   (`TAB_IDS` in `lib/cards.ts`). FRC's Pokémon list is still in the code but switched
   off; delete it or reuse it for a toy line.
7. **Easter eggs and hero slides.** `src/lib/eggs.ts` and `src/components/Hero.tsx` point at
   FRC example entries by id. Swap in your own or remove them.
8. **The guide in `apps/web/src/routes/method.tsx` and the home page copy** talk about
   cards throughout.

## Putting it online (Cloudflare Pages, free)

1. Make a new GitHub repository and push this folder to it.
2. In Cloudflare, go to Workers & Pages, then Create, then Pages, and connect the repository.
3. Build command `npm run build:web`, output folder `apps/web/dist`.
4. Every push to `main` then rebuilds and publishes the site. Add your domain under the
   project's Custom domains.

## Working with Claude

The site was built with Claude Code, and the `.claude/` folder holds design skills it
uses. Opening this folder in Claude Code and asking it to "adapt this site for toys,
starting with START-HERE.md" is a good first step.
