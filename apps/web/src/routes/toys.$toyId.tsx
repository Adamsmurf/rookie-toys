import { createFileRoute, notFound } from '@tanstack/react-router'
import { toys } from '../lib/toys'
import { ToyDetail } from '../components/ToyDetail'
import { toyTitle, usePageTitle } from '../lib/pageTitle'

export const Route = createFileRoute('/toys/$toyId')({
  loader: async ({ params }) => {
    const toy = toys.find((c) => c.id === params.toyId)
    if (!toy) throw notFound()
    /* Imported here rather than at the top of the file, and that is the whole
       point of it: the module is small, and it fetches only this toy's own
       detail file (public/toy-data/<id>.json), never the whole collection's
       prose. */
    const { loadFullToy } = await import('../lib/toyDetails')
    return loadFullToy(toy)
  },
  component: ToyDetailPage,
})

/**
 * The toy's own page.
 *
 * Everything it shows lives in components/ToyDetail, because the gallery's
 * overlay shows the same thing without leaving the grid. One implementation
 * of a toy entry, rendered in two places — the alternative is two copies of
 * the same text, which is how entries drift apart.
 */
function ToyDetailPage() {
  const toy = Route.useLoaderData()
  usePageTitle(toyTitle(toy.character, toy.year))
  return <ToyDetail toy={toy} />
}
