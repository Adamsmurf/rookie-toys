import { Grid } from "@/components/Grid";
import { toys } from "@/data/toys";

export const metadata = {
  title: "Case Files — Rookie Toys",
};

export default function CaseFiles() {
  const open = toys.filter((t) => t.status !== "confirmed");

  return (
    <>
      <section className="mb-10">
        <h1 className="text-2xl font-bold tracking-tight">Case Files</h1>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400">
          Entries where &ldquo;first appearance&rdquo; isn&apos;t settled yet —
          molds that crossed markets, catalog-only items, unlicensed
          predecessors. A case stays open until the evidence closes it.
        </p>
      </section>
      <Grid toys={open} showStatus />
    </>
  );
}
