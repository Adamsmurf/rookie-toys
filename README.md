# Rookie Toys

A research archive of the **rookie toy**: the first mass-market retail toy
depicting a fictional character — Optimus Prime, Mickey Mouse, Lion-O, and the
Japanese lines that often predate their Western releases.

Built with Next.js (App Router) + Tailwind v4. No database; all content lives
in `data/toys.ts`.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
```

## Deploy checklist (first time)

1. **GitHub account** — sign up at github.com (free).
2. **Git identity** (once per machine):

   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "you@example.com"
   ```

3. **Create an empty repo** — github.com/new, name it `rookie-toys`,
   **do not** initialize with a README.
4. **Push:**

   ```bash
   cd "C:/AI HOME/rookie-toys"
   git push https://github.com/<your-username>/rookie-toys.git main
   ```

   (If the local `origin` remote isn't set yet: `git remote add origin https://github.com/<your-username>/rookie-toys.git`, then `git push -u origin main`.)
5. **Vercel account** — vercel.com, **Continue with GitHub** (free Hobby plan).
6. **Import** — Vercel dashboard → *Add New… → Project* → pick `rookie-toys` →
   Deploy. Every future `git push` to `main` auto-deploys; other branches get
   preview URLs.
7. **Custom domain (optional)** — Vercel → Project → *Settings → Domains*.
   Buy it at any registrar (~$10/yr) and point it there.

## Adding a toy entry

Fast path — `npm run add` (prompts for anything you leave out, appends a
valid entry, blocks duplicate slugs):

```bash
npm run add -- --character "Skeletor" --franchise "Masters of the Universe" \
  --toyLine "MOTU (Mattel)" --manufacturer "Mattel" --year 1982 --region US \
  --blurb "Mattel launched MOTU in 1982; Skeletor shipped with wave 1." \
  --evidence "Masters of the Universe — Wikipedia=https://en.wikipedia.org/wiki/Masters_of_the_Universe" \
  --deploy
```

Other flags: `--slug`, `--status`, `--notes`, `--image`,
`--related "slug1,slug2"`. Drop the `--deploy` flag to just append locally
(check localhost:3210, commit and push yourself).

Manual path (worth doing once to learn the schema):

1. Open `data/toys.ts`, copy an entry, fill in the fields.
2. `npm run dev` to check it — card appears in the grid automatically,
   detail page is generated from the slug.
3. Commit and push. Vercel deploys.

### Fields

| Field | Notes |
|---|---|
| `slug` | URL name, unique: `optimus-prime-hasbro-1984` |
| `character`, `franchise`, `toyLine`, `manufacturer` | Displayed as-is |
| `year` | Retail year of the toy, not the character's debut |
| `region` | `US` \| `JP` \| `EU` |
| `status` | `confirmed` \| `under-research` \| `disputed` — non-confirmed entries also show up on **Case Files** |
| `image` | Optional. `/images/<file>.jpg` (drop the file into `public/images/`) **or** any `https://` URL. Missing → placeholder card |
| `blurb` | 1–3 sentences, the story of the first |
| `notes` | Open questions, caveats, JP/US context |
| `evidence` | Source links (Wikipedia, TFWiki, catalogs, archives) |
| `related` | Slugs to cross-link (JP/US pairs, mold siblings) |

## Sourcing images

No images ship with the repo by design. Options in rough order of preference:

- **Your own photos** — cleanest legally, best looking.
- **Wikimedia Commons** — some toy photos are Creative Commons; check each
  license, credit where required.
- **Collector forums / archives** — ask permission; catalog scans (Hasbro,
  Takara, Kenner year-books) are the gold standard evidence anyway.
- **Hotlinking an image URL** — works (paste the URL into `image`), but links
  break over time. Prefer downloading into `public/images/`.
- Stock-photo sites: generic toy shots won't match specific figures — skip.

Keep the footer disclaimer ("fan-made research archive") — it's part of
standard fan-site practice. Not legal advice.

## Naming / cutoff rule

> **Rookie toy (n.):** the first *mass-market retail* toy depicting a
> character, sold *as a character product* (not generic merch), *licensed*
> where licensing applies.

Edge cases (Diaclone Battle Convoy vs. Optimus Prime, Zyuranger vs. MMPR) get
**two entries cross-linked by `related`**, not one entry with a footnote.
Unresolved ones go to Case Files with `status: "under-research"`.
