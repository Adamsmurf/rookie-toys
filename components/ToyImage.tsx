// Renders the toy's image if one is set (local /images path or any https URL),
// otherwise a deterministic, tinted placeholder so the grid never looks broken
// while images are being sourced.

type Props = {
  slug: string;
  character: string;
  franchise: string;
  src?: string;
};

function initialsOf(name: string): string {
  const letters = name
    .split(/\s+/)
    .map((word) => word.replace(/[^A-Za-z]/g, "")[0])
    .join("")
    .slice(0, 2);
  return letters ? letters.toUpperCase() : "??";
}

export function ToyImage({ slug, character, franchise, src }: Props) {
  if (src) {
    return (
      <img
        src={src}
        alt={`${character} — ${franchise}`}
        loading="lazy"
        className="h-full w-full object-cover"
      />
    );
  }

  const hash = [...slug].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const hue = hash % 360;
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center"
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 35% 14%), #09090b 75%)`,
      }}
    >
      <span className="text-3xl font-black tracking-tighter text-zinc-300/80">
        {initialsOf(character)}
      </span>
      <span className="mt-2 text-[10px] uppercase tracking-widest text-zinc-500">
        image pending
      </span>
    </div>
  );
}
