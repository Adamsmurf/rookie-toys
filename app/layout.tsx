import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rookie Toys — first toy appearances",
  description:
    "A research archive tracking the first mass-market retail toy of fictional characters, including the Japanese lines that often predate their Western releases.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="border-b border-zinc-800">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-black tracking-tight">
              ROOKIE <span className="text-amber-400">TOYS</span>
            </Link>
            <nav className="flex gap-6 text-sm text-zinc-400">
              <Link href="/" className="transition hover:text-zinc-100">
                Toys
              </Link>
              <Link href="/case-files" className="transition hover:text-zinc-100">
                Case Files
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
        <footer className="border-t border-zinc-800 py-6 text-center text-xs text-zinc-500">
          Fan-made research archive. Not affiliated with any manufacturer or licensor.
        </footer>
      </body>
    </html>
  );
}
