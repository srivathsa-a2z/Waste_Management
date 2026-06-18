"use client";

import Link from "next/link";

export function TopBar({
  title,
  backHref = "/",
}: {
  title: string;
  backHref?: string;
}) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-black/5 bg-[#fffdf8]/90 px-4 py-3 backdrop-blur">
      <Link
        href={backHref}
        aria-label="Back"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-stone-500 shadow-sm ring-1 ring-black/5 transition hover:bg-stone-50 active:scale-90"
      >
        ←
      </Link>
      <h1 className="font-display text-lg font-bold text-stone-800">{title}</h1>
    </header>
  );
}
