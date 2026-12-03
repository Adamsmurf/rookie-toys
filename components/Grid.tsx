"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ToyImage } from "./ToyImage";
import { statusLabels, type Toy } from "@/data/toys";

const regionStyles: Record<Toy["region"], string> = {
  JP: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  US: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  EU: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
};

const statusDot: Record<Toy["status"], string> = {
  confirmed: "bg-emerald-400",
  "under-research": "bg-amber-400",
  disputed: "bg-rose-400",
};

export function Grid({ toys, showStatus = false }: { toys: Toy[]; showStatus?: boolean }) {
  const [query, setQuery] = useState("");
  const [franchise, setFranchise] = useState("all");
  const [region, setRegion] = useState("all");

  const franchises = useMemo(
    () => Array.from(new Set(toys.map((t) => t.franchise))).sort(),
    [toys],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return toys
      .filter(
        (t) =>
          (franchise === "all" || t.franchise === franchise) &&
          (region === "all" || t.region === region) &&
          (!q ||
            [t.character, t.franchise, t.toyLine, t.manufacturer, String(t.year)].some(
              (v) => v.toLowerCase().includes(q),
            )),
      )
      .sort((a, b) => a.year - b.year);
  }, [toys, query, franchise, region]);

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search character, line, manufacturer, year…"
        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm placeholder:text-zinc-600 focus:border-amber-500/50 focus:outline-none"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {["all", ...franchises].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFranchise(f)}
            className={`rounded-full border px-3 py-1 transition ${
              franchise === f
                ? "border-amber-500/50 bg-amber-500/10 text-amber-300"
                : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
            }`}
          >
            {f === "all" ? "All franchises" : f}
          </button>
        ))}

        <span className="mx-1 h-4 w-px bg-zinc-800" />

        {(["all", "JP", "US", "EU"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRegion(r)}
            className={`rounded-full border px-3 py-1 transition ${
              region === r
                ? "border-amber-500/50 bg-amber-500/10 text-amber-300"
                : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
            }`}
          >
            {r === "all" ? "All regions" : r}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-center text-sm text-zinc-500">
          Nothing matches. Try clearing a filter.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((toy) => (
            <Link
              key={toy.slug}
              href={`/toy/${toy.slug}`}
              className="group overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50 transition hover:border-amber-500/40"
            >
              <div className="aspect-[4/3] border-b border-zinc-800">
                <ToyImage
                  slug={toy.slug}
                  character={toy.character}
                  franchise={toy.franchise}
                  src={toy.image}
                />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-zinc-100">{toy.character}</h3>
                  <span
                    className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium ${regionStyles[toy.region]}`}
                  >
                    {toy.region}
                  </span>
                </div>
                <p className="mt-1 text-sm text-zinc-400">
                  {toy.toyLine} · {toy.manufacturer}
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  {toy.year}
                  {showStatus && (
                    <span className="ml-2 inline-flex items-center gap-1.5 text-zinc-400">
                      <span
                        className={`inline-block h-1.5 w-1.5 rounded-full ${statusDot[toy.status]}`}
                      />
                      {statusLabels[toy.status]}
                    </span>
                  )}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
