import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  toys,
  toyImages,
  compareChronologically,
  type Toy,
  buyQuery,
  isJapaneseIssue,
  EBAY_SEARCH,
  MERCARI_SEARCH,
} from '../lib/toys'
import type { ToyDetail as ToyDetailData } from '../lib/toyDetails'
import { getToyDisplay } from '../lib/toyDisplay'
import { SUBMISSIONS_OPEN } from '../lib/submit'
import { getUniverse } from '../lib/universes'
import { retryImage } from '../lib/retryImage'
import { PriceLadder } from './PriceLadder'

export interface ToyDetailProps {
  /**
   * The prose may not be here yet. Everything above "The toy" — the
   * photograph, the name, the toy line, the open question, the price — is in
   * the list data the page already has, so it draws immediately; the
   * description and what follows it arrive with the separate prose chunk.
   *
   * This is what stops the overlay opening as an empty sheet and filling in
   * a beat later, which reads as a flicker.
   */
  toy: Toy & Partial<ToyDetailData>
  /**
   * Set only when this is rendered inside the gallery's overlay. The page
   * navigates between toys; the overlay swaps the toy under it without
   * leaving the grid, so the prev/next pager and the arrow keys have to ask
   * rather than assume.
   */
  onOpenToy?: (id: string) => void
}

function neighbours(toy: Toy) {
  const tab = toy.categories.includes('rookies') ? 'rookies' : toy.categories[0]
  const run = toys
    .filter((t) => t.categories.includes(tab))
    .sort((a, b) => compareChronologically(a, b))
  const i = run.findIndex((t) => t.id === toy.id)
  return { prev: run[i - 1], next: run[i + 1], position: i + 1, total: run.length }
}

export function ToyDetail({ toy, onOpenToy }: ToyDetailProps) {
  const display = getToyDisplay(toy)
  const universe = getUniverse(toy.franchise)
  const navigate = useNavigate()
  const { prev, next, position, total } = useMemo(() => neighbours(toy), [toy])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const el = document.activeElement
      if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) return
      const to = e.key === 'ArrowLeft' ? prev : e.key === 'ArrowRight' ? next : undefined
      if (!to) return
      e.preventDefault()
      if (onOpenToy) onOpenToy(to.id)
      else navigate({ to: '/toys/$toyId', params: { toyId: to.id } })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [prev, next, navigate, onOpenToy])

  return (
    <div className="detail-page">
      <Link to="/" className="back-link" viewTransition>
        ← Back to all toys
      </Link>

      <div className="detail-layout">
        {toy.image ? (
          <ToyPhotos toy={toy} />
        ) : (
          <div className="no-card-art">
            <span className="no-card-mark">?</span>
          </div>
        )}

        <div className="detail-info">
          <div className="year-line">
            <span className="year">{toy.year}</span>
          </div>
          <h1>{display.title}</h1>
          {/* The universe leads, but the exact franchise is the more useful fact
              — Diaclone reads "Transformers · Diaclone" — so keep both here. */}
          {(universe || SUBMISSIONS_OPEN) && (
            <div className="franchise-row">
              {universe && (
                <div className="franchise">
                  {universe}
                  {toy.franchise.trim() !== universe && ` · ${toy.franchise.trim()}`}
                </div>
              )}
              {SUBMISSIONS_OPEN && (
                <Link
                  to="/contribute"
                  search={{ toy: toy.id, kind: 'correction' }}
                  className="fix-link"
                >
                  Send correction/suggestion
                </Link>
              )}
            </div>
          )}
          {/* A toy name is an identifier, not prose: it has to survive a
              reader's auto-translate intact or the line stops naming the toy
              it describes. */}
          <div className="meta" translate="no">
            {toy.toyInfo}
          </div>
          <div className="meta meta-maker" translate="no">
            {toy.maker} · {toy.toyLine} · {toy.region}
          </div>

          {toy.noToyReason && <div className="no-card-note">{toy.noToyReason}</div>}

          {toy.note && (
            <aside className="card-note">
              <span className="card-note-label">
                {toy.noteKind === 'info' ? 'Note' : 'Still unresolved'}
              </span>
              <p>{toy.note}</p>
            </aside>
          )}

          {toy.description !== undefined && (
            <>
              <h2 className="field-label">The toy</h2>
              {/* A blank line in the data breaks the paragraph. */}
              <div className="field-value">
                {toy.description!.split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {toy.funFacts && toy.funFacts.length > 0 && (
                <>
                  <h2 className="field-label">Notes</h2>
                  <ul className="fact-list">
                    {toy.funFacts!.map((fact, i) => (
                      <li key={i}>{fact}</li>
                    ))}
                  </ul>
                </>
              )}

              <h2 className="field-label">{toy.image ? 'Estimated value' : 'Collectibility'}</h2>
              {/* One row per grade: the median loose sale the list quotes,
                  then each grade from the top. The prose that qualifies it
                  follows. */}
              <PriceLadder toy={toy} graded={toy.gradedPrices} />
              <div className="value-badge">{toy.estimatedValue}</div>

              {/* Somewhere to go next. The site values the toy; the obvious
                  question after that is where one is, and a search link answers
                  it without this collection pretending to be a shop or vouching
                  for any particular seller. Japanese releases barely appear on
                  eBay, so those get Mercari too. */}
              {toy.image && (
                <>
                  <h2 className="field-label">Find one</h2>
                  <p className="buy-row">
                    <a
                      className="buy-link"
                      href={EBAY_SEARCH(buyQuery(toy))}
                      target="_blank"
                      rel="noreferrer nofollow"
                    >
                      Search eBay
                    </a>
                    {isJapaneseIssue(toy) && (
                      <a
                        className="buy-link"
                        href={MERCARI_SEARCH(buyQuery(toy))}
                        target="_blank"
                        rel="noreferrer nofollow"
                      >
                        Search Mercari Japan
                      </a>
                    )}
                  </p>
                </>
              )}

              {toy.sources && toy.sources.length > 0 && (
                <>
                  <h2 className="field-label">Sources</h2>
                  <ul className="source-list">
                    {toy.sources!.map((source) => (
                      <li key={source.url}>
                        <a href={source.url} target="_blank" rel="noreferrer">
                          {source.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <nav className="card-pager" aria-label="Browse toys">
        {prev ? (
          <Link
            to="/toys/$toyId"
            params={{ toyId: prev.id }}
            className="pager-link prev"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
              if (!onOpenToy) return
              e.preventDefault()
              onOpenToy(prev.id)
            }}
          >
            <span className="pager-dir">← Previous</span>
            <span className="pager-name">
              {prev.character} <span className="pager-year">{prev.year}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}

        <span className="pager-position">
          {position} / {total}
        </span>

        {next ? (
          <Link
            to="/toys/$toyId"
            params={{ toyId: next.id }}
            className="pager-link next"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
              if (!onOpenToy) return
              e.preventDefault()
              onOpenToy(next.id)
            }}
          >
            <span className="pager-dir">Next →</span>
            <span className="pager-name">
              {next.character} <span className="pager-year">{next.year}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  )
}

/**
 * The toy, and whatever else was photographed with it.
 *
 * Almost every entry has one picture, and for those this is exactly one
 * <img>, priority-hinted, no controls, no extra bytes. The controls appear
 * only when there is somewhere to go.
 */
function ToyPhotos({ toy }: { toy: Toy }) {
  const photos = useMemo(() => toyImages(toy), [toy])
  const [at, setAt] = useState(0)

  /* A different toy under the same component — the overlay's pager swaps it
     without unmounting — must start at its own first photograph. */
  useEffect(() => setAt(0), [toy.id])

  const show = Math.min(at, photos.length - 1)
  const photo = photos[show]
  const many = photos.length > 1
  const step = (by: number) => setAt((i) => (i + by + photos.length) % photos.length)

  /* Quarter turns, for reading a toy photographed sideways, a cardback, or
     the stamp that dates it. Each photograph starts upright. */
  const [turn, setTurn] = useState(0)
  useEffect(() => setTurn(0), [toy.id, show])

  return (
    <div className={`card-photos${many ? ' has-more' : ''}`}>
      <div className="photo-stage">
        <img
          style={turn ? { transform: `rotate(${turn * 90}deg)${turn % 2 ? ' scale(0.714)' : ''}` } : undefined}
          src={`${import.meta.env.BASE_URL}toys/${photo.file}`}
          onError={retryImage}
          alt={show === 0 ? toy.character : `${toy.character} — ${photo.caption}`}
          width={800}
          height={1120}
          fetchPriority={show === 0 ? 'high' : 'auto'}
          decoding="async"
        />
        <button
          type="button"
          className="photo-rotate"
          onClick={() => setTurn((t) => t + 1)}
          aria-label="Rotate the toy a quarter turn"
          title="Rotate"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M20 11a8 8 0 1 0-2.34 5.66" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M20 4v7h-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {many && (
        <>
          <div
            className="photo-controls"
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault()
                step(-1)
              }
              if (e.key === 'ArrowRight') {
                e.preventDefault()
                step(1)
              }
            }}
          >
            <button type="button" className="photo-step" onClick={() => step(-1)} aria-label="Previous photograph">
              ←
            </button>
            <div className="photo-dots" role="group" aria-label="Photographs">
              {photos.map((p, i) => (
                <button
                  key={p.file}
                  type="button"
                  className={`photo-dot${i === show ? ' on' : ''}`}
                  aria-current={i === show}
                  aria-label={`${i + 1}. ${p.caption}`}
                  onClick={() => setAt(i)}
                />
              ))}
            </div>
            <button type="button" className="photo-step" onClick={() => step(1)} aria-label="Next photograph">
              →
            </button>
          </div>
          <div className="photo-caption-cell">
            {photos.map((p, i) => (
              <p key={p.file} className="photo-caption photo-caption-ghost" aria-hidden="true">
                <span className="photo-count">
                  {i + 1}/{photos.length}
                </span>{' '}
                {p.caption}
              </p>
            ))}
            <p className="photo-caption" role="status">
              <span className="photo-count">
                {show + 1}/{photos.length}
              </span>{' '}
              {photo.caption}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
