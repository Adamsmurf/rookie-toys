import { Link } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toys } from '../lib/toys'

/**
 * The front page's introduction, told through five of its most surprising
 * entries.
 *
 * The site's idea is easier to show than to state: before the film, the game
 * or the cartoon anyone remembers, there was a toy — and it is usually not
 * the toy they would guess, or not the year. Transformers has a first toy a
 * year older than Transformers. The Megazord is Japanese and predates Power
 * Rangers. So the hero is those toys, one at a time, in the order they were
 * printed, each with the single fact that makes it surprising.
 *
 * Every line below is taken from the entry it points at. None of it is
 * written for the hero and true only here.
 *
 * Motion is one moment, the change from one toy to the next: a crossfade
 * between things already laid out in the same place. It rotates on its own
 * every few seconds, stops for good the moment a reader picks one, pauses
 * while a mouse or focus is inside it or the tab is hidden, and never moves
 * at all under prefers-reduced-motion.
 */
const SLIDES = [
  {
    id: 'diaclone-battle-convoy-1983',
    story: 'Transformers has a first toy from 1983 — a year before Transformers existed, selling in Japan under another name.',
  },
  {
    id: 'optimus-prime-hasbro-1984',
    story: 'Optimus Prime is that same Takara mold, rebranded by Hasbro with a new story around it.',
  },
  {
    id: 'mickey-mouse-charlotte-clark-1930',
    story: 'Mickey Mouse was two years old before his first licensed toy existed — a doll sewn by Charlotte Clark.',
  },
  {
    id: 'daizyuzin-bandai-1992',
    story: 'The Mighty Morphin Megazord first shipped in Japan, a year early, as Daizyuzin.',
  },
  {
    id: 'leonardo-playmates-1988',
    story: 'The Ninja Turtles waited four years — comic 1984, first toy 1988 — and it paid off.',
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
  const imgs = useRef<(HTMLImageElement | null)[]>([])
  const pending = useRef(0)
  const atRef = useRef(0)
  atRef.current = at

  /* A change waits for its picture to decode — or for the cap, whichever
     comes first — then swaps, so the crossfade is one frame rather than a
     jump onto a half-loaded image. With no photographs yet there is nothing
     to wait for and this resolves immediately. */
  const show = useCallback(async (i: number) => {
    const img = imgs.current[i]
    const { promise, resolve } = Promise.withResolvers<void>()
    const timer = setTimeout(resolve, DECODE_CAP_MS)
    const done = () => {
      clearTimeout(timer)
      resolve()
    }
    if (!img || img.complete) {
      done()
    } else {
      img.addEventListener('load', done, { once: true })
      img.addEventListener('error', done, { once: true })
    }
    await promise
    if (pending.current !== i) return
    setAt(i)
  }, [])

  useEffect(() => {
    if (chosen || paused || document.hidden) return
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

  const pick = (i: number) => {
    setChosen(true)
    pending.current = i
    void show(i)
  }

  const base = import.meta.env.BASE_URL

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <h1 className="hero-title">
        Before the film, the game or the cartoon, there was a toy — and it is rarely the one you
        would guess.
      </h1>

      {/* The frame the five toys share. With no photographs yet, each slide
          is the same honest placeholder; when a photograph lands, its img
          fades in over the placeholder, same grid cell. */}
      <div className="hero-card" aria-hidden="true">
        {slides.map((s, i) => (
          <div key={s.id} className={`no-card-art hero-ph${i === at ? ' is-on' : ''}`}>
            {s.toy.image ? (
              <img
                ref={(el) => {
                  imgs.current[i] = el
                }}
                src={`${base}toys/${s.toy.image}`}
                alt=""
                width={800}
                height={1120}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            ) : (
              <>
                <span className="no-card-mark">?</span>
                <span className="no-card-label">Photograph still to come</span>
              </>
            )}
          </div>
        ))}
      </div>

      {/* The cell the five specimens share: year, name, the one surprising
          fact, and the toy the entry names. */}
      <div className="hero-stage">
        {slides.map((s, i) => (
          <div key={s.id} className={`hero-specimen${i === at ? ' is-on' : ''}`}>
            <p className="hero-year">{s.toy.year}</p>
            <p className="hero-name">
              <Link to="/toys/$toyId" params={{ toyId: s.toy.id }} viewTransition>
                {s.toy.character}
              </Link>
            </p>
            <p className="hero-story">{s.story}</p>
            <p className="hero-set" translate="no">
              {s.toy.toyInfo}
            </p>
          </div>
        ))}
      </div>

      {/* The picker: the five toys themselves, small, as a hand. */}
      <div className="hero-picker" role="group" aria-label="Pick a toy">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`hero-pick${i === at ? ' on' : ''}`}
            aria-label={`Show ${s.toy.character}`}
            aria-pressed={i === at}
            onClick={() => pick(i)}
          >
            {s.toy.image ? (
              <img
                src={`${base}toys/thumbs/${s.toy.image.replace(/\.jpg$/, '.webp')}`}
                alt=""
                width={40}
                height={56}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span className="hero-pick-ph" aria-hidden="true">
                {s.toy.year}
              </span>
            )}
          </button>
        ))}
      </div>
    </section>
  )
}
