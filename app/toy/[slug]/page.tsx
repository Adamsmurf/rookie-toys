import Link from "next/link";
import { notFound } from "next/navigation";
import { ToyImage } from "@/components/ToyImage";
import { statusLabels, toys, type Toy } from "@/data/toys";

export function generateStaticParams() {
  return toys.map((t) => ({ slug: t.slug }));
}

export default async function ToyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const toy = toys.find((t) => t.slug === slug);
  if (!toy) notFound();

  const related = (toy.related ?? [])
    .map((s) => toys.find((t) => t.slug === s))
    .filter((t): t is Toy => Boolean(t));

  const meta: [string, string][] = [
    ["Character", toy.character],
    ["Franchise", toy.franchise],
    ["Toy line", toy.toyLine],
    ["Manufacturer", toy.manufacturer],
    ["Year", String(toy.year)],
    ["Region", toy.region],
    ["Status", statusLabels[toy.status]],
  ];

  return (
    <article>
      <Link
        href="/"
        className="text-xs text-zinc-500 transition hover:text-zinc-300"
      >
        ← All toys
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-zinc-800">
          <div className="aspect-[4/3]">
            <ToyImage
              slug={toy.slug}
              character={toy.character}
              franchise={toy.franchise}
              src={toy.image}
            />
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">{toy.character}</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {toy.toyLine} · {toy.manufacturer} · {toy.year} · {toy.region}
          </p>
          {toy.status !== "confirmed" && (
            <p className="mt-3 inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-300">
              {statusLabels[toy.status]}
            </p>
          )}

          <p className="mt-4 text-sm leading-relaxed text-zinc-300">{toy.blurb}</p>

          {toy.notes && (
            <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                Editor&apos;s note
              </p>
              <p className="mt-2 text-sm text-zinc-400">{toy.notes}</p>
            </div>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {meta.map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-zinc-800/60 py-1">
                <dt className="text-zinc-500">{label}</dt>
                <dd className="text-zinc-200">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {toy.evidence && toy.evidence.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xs font-medium uppercase tracking-widest text-zinc-500">
            Evidence
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {toy.evidence.map((e) => (
              <li key={e.url}>
                <a
                  href={e.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-300 underline decoration-zinc-700 underline-offset-2 hover:text-amber-300"
                >
                  {e.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xs font-medium uppercase tracking-widest text-zinc-500">
            Same mold, other markets
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/toy/${r.slug}`}
                className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 transition hover:border-amber-500/40"
              >
                <p className="font-semibold">{r.character}</p>
                <p className="mt-1 text-xs text-zinc-400">
                  {r.toyLine} · {r.year} · {r.region}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
