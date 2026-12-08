# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Collectors of vintage toys and fans of the characters, arriving mostly to
browse and discover rather than to look something up. The primary job is
**browse and discover** — finding first toys, and stories behind them, they
did not know existed. Citation and fact-settling happen, but they are not
what brings people in.

The reader is assumed to know what an action figure is and roughly what a
"rookie card" means in sports; the site borrows that instinct and applies it
to toys. They are not assumed to know Diaclone, Zyuranger, or any of the
Japanese lines the collection leans on.

## Product Purpose

A reference database of fictional characters' first licensed toys: for each
character, the earliest toy that exists, with the line, the maker, the year,
the market (US/JP/EU), what the toy is, what it sells for, and the evidence
behind the claim.

It exists because that first toy is genuinely hard to establish. Sellers,
guides and fan wikis routinely disagree, and the answer is often a Japanese
line released years before the Western version the hobby assumes. Success is
a reader trusting an entry enough to repeat it, and finding something they
did not expect on the way.

## Positioning

The mechanism a neighbouring site could not truthfully copy is the **stated
rule plus the disclosed working**:

- One published test for what counts (see `/method`), applied consistently.
- Every entry's market (US/JP/EU) recorded, because the earliest release is
  often Japanese and the Western release is the character's invention, not
  the toy's.
- Prices measured on the named toy only, with the number of sales shown.
- Disagreements with the market written down rather than smoothed over, and
  gaps stated as gaps ("Still unresolved…") rather than filled with a guess.

## Operating Context

- Read on desktop and phone. Phone matters: the gallery is browsed in idle
  moments.
- Content is maintained by two people through a local-only admin app
  (`apps/admin`), which writes `apps/web/src/data/toys.json` and
  `toy-details.json`.
- Deployed as a static build to Vercel on push to `main`.
- Static site: no accounts, no server, no database, no personalisation.

## Capabilities and Constraints

- A gallery of all toys, split into two overlapping lists (Rookies:
  first toy per character; Franchise Firsts: earliest toy per franchise,
  derived), searchable by character, line and maker.
- A page per toy: image, line and year, description, fun facts, price,
  sources, and an optional "Still unresolved" note.
- A `/method` page stating the four tests a toy must pass.
- Outbound search links to eBay, and to Mercari for Japanese releases.
- Cross-listed JP/US pairs: the same mold sold in two markets gets two
  entries, one per identity, and Franchise Firsts resolves to the earlier.

## Terminology

- **Rookie toy** — the first licensed toy ever made for a character, by the
  site's own four tests, published on `/method`.
- **Franchise first** — the earliest toy in a franchise, which may predate
  the character it later became (Diaclone's Battle Convoy, 1983, versus
  Hasbro's Optimus Prime, 1984).
- **Price basis** — how a figure was measured: loose, graded (AFA and the
  rest), sealed, boxed set, asking, or none.
- **Still unresolved** — a disclosed gap or doubt on an entry.

## Brand Commitments

Page black, a serif for display, Inter for text, a monospace used only in
capitals for catalogue furniture, and an amber signature gradient as a
single hairline rule. Sections are divided by 1px lines rather than shadows,
and the gallery is ruled like a table rather than floated as cards, because
this is a database. The identity is the site's own, not inherited: the
starter's borrowed brand system was deliberately replaced with an amber run
(see the header of `apps/web/src/index.css`).

Voice: dry, factual, catalogue register. It states what a toy is and what is
known about it, and says plainly when something is not known. It does not
sell.

## Open Product Decisions

- **Whether the eBay links are monetised.** Currently plain searches with no
  affiliate tags — the starter's embedded eBay Partner Network campaign ID
  was stripped on purpose. Not to be resolved by assumption in either
  direction.
- **A custom domain.** Pending.
