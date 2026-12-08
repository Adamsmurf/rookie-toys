/**
 * The Rookie Toys mark: a toy block with the site's monogram punched out of
 * it, rebuilt as vector so it stays crisp at any size and inherits the
 * surrounding text colour. The block reads as a building brick — the one
 * object that says "toy" without a licence — and the even-odd fill keeps it
 * working on paper and on dark alike.
 *
 * Two wordings exist: the full lockup curves ROOKIE TOYS around the block,
 * and the compact mark is the block alone.
 */

interface LogoProps {
  className?: string
}

/** Full lockup: the brick, the monogram and the name curved around it. */
export function Logo({ className }: LogoProps) {
  return (
    <svg
      className={className}
      viewBox="4 -3 192 152"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path id="rt-arc-top" d="M8 68 Q100 -16 192 68" fill="none" />
        <path id="rt-arc-bottom" d="M10 80 Q100 190 190 80" fill="none" />
      </defs>

      {/* The brick: a rounded slab with two studs on top, drawn as one path
          so it fills as a single even-odd shape. */}
      <path
        fillRule="evenodd"
        d="M40 96 L40 84 Q40 78 46 78 L66 78 L66 66 Q66 60 72 60 L88 60 L88 78 L112 78 L112 66 Q112 60 118 60 L134 60 L134 78 L154 78 Q160 78 160 84 L160 96 Q160 102 154 102 L46 102 Q40 102 40 96 Z"
      />
      {/* The monogram, punched out of the brick with an even-odd hole. */}
      <text className="rt-logo-mono" x="100" y="78" textAnchor="middle" dominantBaseline="central">
        RT
      </text>

      <text className="rt-logo-arc">
        <textPath href="#rt-arc-top" startOffset="50%" textAnchor="middle">
          ROOKIE
        </textPath>
      </text>

      <text className="rt-logo-arc">
        <textPath href="#rt-arc-bottom" startOffset="50%" textAnchor="middle">
          TOYS
        </textPath>
      </text>
    </svg>
  )
}

/** Brick and monogram only — the arc lettering is illegible below about 90px. */
export function LogoMark({ className }: LogoProps) {
  return (
    <svg
      className={className}
      viewBox="30 40 140 68"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fillRule="evenodd"
        d="M40 96 L40 84 Q40 78 46 78 L66 78 L66 66 Q66 60 72 60 L88 60 L88 78 L112 78 L112 66 Q112 60 118 60 L134 60 L134 78 L154 78 Q160 78 160 84 L160 96 Q160 102 154 102 L46 102 Q40 102 40 96 Z"
      />
      <text className="rt-logo-mono" x="100" y="78" textAnchor="middle" dominantBaseline="central">
        RT
      </text>
    </svg>
  )
}
