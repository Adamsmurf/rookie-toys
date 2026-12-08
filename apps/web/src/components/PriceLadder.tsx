import { sortedGradedPrices, type Toy, type GradedPrice } from '../lib/toys'

/**
 * What the toy sells for, one row per grade.
 *
 * The list shows one figure, the median loose sale. Opening the toy is where
 * the spread behind it belongs, and where a reader can see how much a grade
 * is worth: loose first, as the price the list quoted, then each grade from
 * the top. Every row says how many sales it rests on, because a rung on one
 * sale deserves less weight than a rung on twelve.
 */
export function PriceLadder({
  toy,
  graded,
}: {
  toy: Toy
  graded: GradedPrice[] | undefined
}) {
  const hasRaw = toy.priceBasis !== 'graded' && toy.priceBasis !== 'sealed' && toy.rawPriceUsd && toy.rawPriceUsd !== '—'
  const rows = sortedGradedPrices(graded ?? [])
  if (!hasRaw && rows.length === 0) return null
  const rawLabel =
    toy.priceBasis === 'asking' ? 'Asking' : toy.priceBasis === 'set' ? 'Boxed set' : 'Loose'
  const spread = toy.rawMedian && toy.rawPriceUsd !== toy.rawMedian ? toy.rawPriceUsd : null
  return (
    <div className="price-ladder">
      <dl>
        {hasRaw && (
          <div className="pl-row pl-raw">
            <dt>{rawLabel}</dt>
            <dd>
              <span className="pl-price">{toy.rawMedian ?? toy.rawPriceUsd}</span>
              {toy.rawSales !== undefined && (
                <span className="pl-n">{toy.rawSales === 1 ? '1 sale' : `${toy.rawSales} sales`}</span>
              )}
            </dd>
          </div>
        )}
        {rows.map((g) => (
          <div className="pl-row" key={g.grade}>
            <dt translate="no">{g.grade}</dt>
            <dd>
              <span className="pl-price">{g.price}</span>
              {g.sales !== undefined && (
                <span className="pl-n">{g.sales === 1 ? '1 sale' : `${g.sales} sales`}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {hasRaw && spread && (
        <p className="pl-spread">
          {toy.rawMedianFromRange
            ? `Midpoint of ${rawLabel.toLowerCase()} sales from ${spread.replace(' – ', ' to ')}.`
            : `Most ${rawLabel.toLowerCase()} copies sold between ${spread.replace(' – ', ' and ')}. The figure above is the median, in whatever condition they sold.`}
        </p>
      )}
    </div>
  )
}
