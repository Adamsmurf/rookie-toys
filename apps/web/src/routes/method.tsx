import { createFileRoute, Link } from '@tanstack/react-router'
import { toys, hasOpenQuestion } from '../lib/toys'
import detailStats from '../data/detail-stats.json'
import RULES from '../data/method-rules.json'
import { METHOD_TITLE, usePageTitle } from '../lib/pageTitle'

export const Route = createFileRoute('/method')({
  component: MethodPage,
})

/**
 * How the collection was built, and what it is unsure about.
 *
 * Without this page the site's own honesty reads as confusion: some entries
 * carry a "Still unresolved" note, prices quote how many sales they rest on,
 * and some toys show no price at all. Each of those is a deliberate choice,
 * and a visitor has no way to tell unless it is written down.
 */
function MethodPage() {
  usePageTitle(METHOD_TITLE)
  const withNote = toys.filter(hasOpenQuestion).length
  const measured = toys.filter((t) => t.priceBasis === 'raw').length
  const noPrice = toys.filter((t) => t.priceBasis === 'none').length
  /* Counted at build time by scripts/split-details.mjs, so this page does not
     download every toy's prose to print it. */
  const { thin } = detailStats

  return (
    <div className="method-page">
      <Link to="/" className="back-link">
        ← Back to all toys
      </Link>

      <h1>Definition of a rookie toy</h1>

      <p className="method-lede">{RULES.lede}</p>

      <h2 id="rookie">What counts as a rookie toy</h2>
      {/* The masthead link lands on this heading, so the four tests follow it
          immediately. The background is still here — it just comes after the
          answer now. */}
      <p>{RULES.intro}</p>
      <ol className="rule-list">
        {RULES.tests.map((test) => (
          <li key={test.title}>
            <strong>{test.title}</strong> {test.body}
          </li>
        ))}
      </ol>

      <p>
        The hard cases are the ones where the toy predates the character. Optimus Prime did not
        exist in 1983, but the toy that became him did, as Takara's Diaclone Battle Convoy. The
        collection therefore keeps two entries for one object: the character's rookie (Hasbro,
        1984) and the franchise's first toy (Takara, 1983). Franchise Firsts shows the earlier
        one; Rookies shows the character. Neither fact makes the other false.
      </p>
      <p>
        First appearance and rookie toy are also different dates, and both are recorded. The
        Ninja Turtles were drawn in 1984 and not made as a toy until 1988; Mickey Mouse was
        drawn in 1928 and not licensed as a toy until 1930. An entry whose first appearance is
        far from its first toy says so rather than letting one date stand for the other.
      </p>
      <p>
        There is no agreed definition to borrow, even in sports cards where the word rookie has
        its oldest use, and the toy trade has no equivalent of a rookie-card convention at all.
        So the four tests above are the definition — published, applied to every entry, and
        changeable only in public.
      </p>

      <h2>Where the prices come from</h2>
      <p>
        Sold listings, measured on the toy the entry names, never on the line, and never on the
        character's other toys. {measured} entries carry a figure measured that way. It is the{' '}
        <strong>middle half of sold singles</strong>: the cheapest and dearest quarter are
        trimmed, because a vintage figure's price is mostly its condition and the tails are not
        a market.
      </p>
      <p>
        Sealed boxes, factory sets, lots and "you pick" listings are excluded. Each of them
        inflates the top of a band. Graded figures — AFA and the rest — are the median per
        grade, and every one shows how many sales it rests on, because one auction is an
        anecdote and five are a price.
      </p>
      <p>
        A graded ladder only runs one way: the same toy in a better holder is not worth less.
        Where one went backwards the culprit was almost always a rung resting on a single sale:
        a damaged copy, an auction nobody bid on, a mis-titled listing. Those rungs are removed.
      </p>
      <p>
        {thin} entries rest on fewer than six sales and say so. {noPrice} show no price at all
        yet: pricing a vintage toy properly means reading sold listings one figure at a time,
        and the entries ship before the pricing does. A figure for the wrong toy is worse than
        no figure.
      </p>

      <h2>What "Still unresolved" means</h2>
      <p>
        {withNote} entries carry a note saying what is open: a release date resting on a single
        source, a variant that may be older, a claim no reachable catalogue could settle. Those
        notes are the point, not an embarrassment. A collection of "firsts" that never admits
        doubt is asking to be believed on faith.
      </p>

      <h2>The photographs</h2>
      <p>
        Each toy is shown complete and assembled, as a collector would want to see it, with the
        packaging and anything else that dates it photographed alongside. Entries without a
        photograph yet say so plainly rather than filling the slot with something else. A
        photograph that does not show the toy the entry names is worse than no photograph.
      </p>

      <h2>Where it is still wrong</h2>
      <p>
        Probably in places nobody has checked yet — this collection is younger than its rule,
        and the rule is the part that is meant to survive correction. If you own a toy that
        contradicts an entry, the entry is wrong and the toy is right.
      </p>

      <Link to="/" className="not-found-link">
        Browse all {toys.length} toys
      </Link>
    </div>
  )
}
