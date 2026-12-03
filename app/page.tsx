import Link from "next/link";
import { Grid } from "@/components/Grid";
import { toys } from "@/data/toys";

export default function Home() {
  return (
    <>
      <section className="mb-10">
        <h1 className="text-2xl font-bold tracking-tight">
          First toys, first appearances.
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400">
          A research archive of the{" "}
          <span className="text-zinc-200">rookie toy</span>: the first
          mass-market retail toy depicting a fictional character — Optimus
          Prime, Mickey Mouse, Lion-O, and the Japanese lines that often
          predate their Western releases.
        </p>
        <p className="mt-3 max-w-2xl text-xs italic text-zinc-500">
          Not sure a first is a first? That&apos;s what{" "}
          <Link href="/case-files" className="underline decoration-zinc-600 underline-offset-2 hover:text-zinc-300">
            Case Files
          </Link>{" "}
          is for.
        </p>
      </section>
      <Grid toys={toys} />
    </>
  );
}
