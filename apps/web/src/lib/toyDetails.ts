import type { GradedPrice, Source, Toy } from './toys'

/**
 * Everything about a toy that only its own page shows.
 *
 * Kept out of toys.json on purpose. These fields are most of the collection
 * by weight, and the gallery reads none of them, so bundling them together
 * meant every visitor downloaded all of it before the first tile could be
 * drawn. Importing this module is what pulls them in, and only the toy page
 * and the method page do.
 */
export interface ToyDetail {
  description: string
  funFacts: string[]
  /** The full prose valuation, shown on the toy's own page. */
  estimatedValue: string
  /**
   * Sold prices for graded copies, best grade first. Empty until the toy has
   * been through a comps pass — most entries have none.
   */
  gradedPrices: GradedPrice[]
  /** References for this entry's claims. */
  sources: Source[]
}

/** A toy with its detail folded back in, as a toy's own page wants it. */
export type FullToy = Toy & ToyDetail

/*
 * One toy's detail, fetched on its own.
 *
 * Each toy has its own file, public/toy-data/<id>.json, written at build
 * time by scripts/split-details.mjs.
 *
 * At build time, rendering pages under Node, there is no server to fetch
 * from, so the server build reads the full file instead. import.meta.env.SSR
 * is a constant, so that branch and the import inside it are dropped from
 * the browser's bundle entirely.
 */
const cache = new Map<string, ToyDetail>()
const pending = new Map<string, Promise<ToyDetail>>()

export function cachedDetail(id: string): ToyDetail | undefined {
  return cache.get(id)
}

export function loadDetail(id: string): Promise<ToyDetail> {
  const hit = cache.get(id)
  if (hit) return Promise.resolve(hit)
  const inFlight = pending.get(id)
  if (inFlight) return inFlight
  const request = (async () => {
    let detail: ToyDetail
    if (import.meta.env.SSR) {
      const all = (await import('../data/toy-details.json')).default as unknown as Record<
        string,
        ToyDetail
      >
      detail = all[id]
    } else {
      const res = await fetch(`${import.meta.env.BASE_URL}toy-data/${id}.json`)
      if (!res.ok) throw new Error(`Toy detail ${id}: HTTP ${res.status}`)
      detail = (await res.json()) as ToyDetail
    }
    cache.set(id, detail)
    pending.delete(id)
    return detail
  })()
  request.catch(() => pending.delete(id))
  pending.set(id, request)
  return request
}

export async function loadFullToy(toy: Toy): Promise<FullToy> {
  return { ...toy, ...(await loadDetail(toy.id)) }
}
