import { Link } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toys } from '../lib/toys'
import { retryImage } from '../lib/retryImage'

/**
 * The front page's introduction, told through its most surprising entries.
 *
 * The site's idea is easier to show than to state: before the film, the game
 * or the cartoon anyone remembers, there was a toy, and it is usually not the
 * toy they would guess — or not the year they would guess. Transformers has a
 * first toy a year older than Transformers itself. Optimus Prime's first toy
 * is not Transformers' first toy, and both facts sit in the same pair of
 * entries. So the introduction is those toys, one at a time, in the order
 * they were printed, each with the single fact that makes it surprising.
 *
 * Every line below is taken from the entry it points at. None of it is
 * written for the hero and true only here.
 *
 * Motion is one moment, the change from one toy to the next: a crossfade
 * between two toys already laid out in the same place. It rotates on its own
 * every few seconds, stops for good the moment a reader picks one, pauses
 * while a mouse or focus is inside it or the tab is hidden, and never moves
 * at all under prefers-reduced-motion.
 */
const SLIDES = [
  {
    id: 'diaclone-battle-convoy-1983',
    // The surprise is the year: this is a Transformers toy from before
    // Transformers, selling in Japan under a different name.
    fact: 'Transformers has a first toy from 1983 — a year before Transformers existed.',
  },
  {
    id: 'optimus-prime-hasbro-1984',
    // The surprise is the pair: the same mold, a different character.
    fact: 'Optimus Prime is this same Takara mold, rebranded by Hasbro with a new story.',
  },
  {
    id: 'mickey-mouse-charlotte-clark-1930',
    // The surprise is the gap: the cartoon is 1928, the toy 1930.
    fact: 'Mickey Mouse was two years old before his first licensed toy existed.',
  },
  {
    id: 'daizyuzin-bandai-1992',
    // The surprise is the import: the Megazord is Japanese, and older.
    fact: 'The Mighty Morphin Megazord first shipped in Japan, a year early, as Daizyuzin.',
  },
  {
    id: 'leonardo-playmates-1988',
    // The surprise is the gap between comic and toy.
    fact: 'The Ninja Turtles waited four years — comic 1984, first toy 1988 — and it paid off.',
  },
] as const

/** How long each toy stays before the next, when nobody has touched it. */
const DWELL_MS = 6500

/** The longest a change waits for its picture to decode before going anyway. */
const DECODE_CAP_MS = 600

export function Hero() {
  const slides = SLIDES.map((s) => ({ ...s, toy: toys.find((c) => c.id === s.id)! })).filter(
    (s) => s.toy,
  )
  const [at, setAt] = useState(0)
  /* Once a reader picks a toy, the rotation is theirs to drive. Starting it
     again behind their back would take away the one they chose. */
  const [chosen, setChosen] = useState(false)
  const [paused, setPaused] = useState(false)
  const root = useRef<HTMLElement>(null)
  const imgs = useRef<(HTMLImageElement | null)[]>([])
  const pending = useRef(0)
  const atRef = useRef(0)
  atRef.current = at

  /* Every slide is in the page at once, stacked in the same place. Changing
     the visible one is a class swap, and the class is what fades. */
  const show = useCallback(async (i: number) => {
    const img = imgs.current[i]
    const { promise, resolve } = Promise.withResolvers<void>()
    const timer = setTimeout(resolve, DECODE_CAP_MS)
    const done = () => {
      clearTimeout(timer)
      resolve()
    }
    if (img?.complete) {
      done()
    } else {
      img?.addEventListener('load', done, { once: true })
      img?.addEventListener('error', done, { once: true })
    }
    await promise
    if (pending.current !== i) return
    setAt(i)
  }, [])

  useEffect(() => {
    if (chosen || paused) return
    if (document.hidden) return
    const next = (atRef.current + 1) % slides.length
    const timer = setTimeout(() => {
      pending.current = next
      void show(next)
    }, DWELL_MS)
    return () => clearTimeout(timer)
  }, [at, chosen, paused, slides.length, show])

  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const toy = slides[at]?.toy
  const slide = slides[at]
  const base = import.meta.env.BASE_URL

  if (!toy || !slide) return null

  return (
    <section className="hero" ref={root}>
      <div className="hero-copy">
        <p className="hero-kicker">A rookie toy</p>
        <h1 className="hero-title">
          is the first licensed toy a character ever had — and it is rarely the one you would
          guess.
        </h1>
        <p className="hero-fact">{slide.fact}</p>
        <p className="hero-link-row">
          <Link to="/" className="hero-link">
            Browse {toys.length} rookies
          </Link>
          <Link to="/method" className="hero-link hero-link-quiet">
            How a first is decided
          </Link>
        </p>
      </div>
      <div className="hero-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
        {slides.map((s, i) => (
          <Link
            key={s.id}
            to="/toys/$toyId"
            params={{ toyId: s.id }}
            className={`hero-slide${i === at ? ' is-on' : ''}`}
            aria-hidden={i !== at}
            onClick={() => setChosen(true)}
          >
            <div className="hero-art-frame">
              {s.toy.image ? (
                <img
                  ref={(el) => {
                    imgs.current[i] = el
                  }}
                  className="hero-art"
                  src={`${base}toys/${s.toy.image}`}
                  onError={retryImage}
                  alt={s.toy.character}
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
              ) : (
                <div className="no-card-art hero-no-art">
                  <span className="no-card-mark">?</span>
                  <span className="no-card-label">{s.toy.year}</span>
                </div>
              )}
            </div>
            <div className="hero-caption">
              <span className="hero-franchise">{s.toy.franchise}</span>
              <span className="hero-name">{s.toy.character}</span>
              <span className="hero-year">{s.toy.year}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
