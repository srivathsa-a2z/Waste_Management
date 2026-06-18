"use client";

import Link from "next/link";
import type { Game } from "@/lib/games";

export function GameCard({ game, done }: { game: Game; done: boolean }) {
  const soon = game.status === "soon";

  const inner = (
    <div
      className={`clay-card relative flex items-center gap-4 p-3.5 transition active:translate-y-0.5 ${
        soon ? "opacity-70 saturate-[0.6]" : ""
      } ${game.featured ? "ring-2 ring-[#4ade80]" : ""}`}
    >
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-[#f3ede0] to-[#e7ecdd] ring-1 ring-black/5">
        {game.image ? (
          <img
            src={game.image}
            alt=""
            className="h-14 w-14 object-contain drop-shadow"
          />
        ) : (
          <span className="text-3xl">{game.emoji}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-display text-lg font-bold text-stone-800">
            {game.title}
          </h3>
          {game.featured && (
            <span className="rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#15803d]">
              Featured
            </span>
          )}
        </div>
        <p className="truncate text-sm text-stone-500">{game.tagline}</p>
      </div>
      {soon ? (
        <span className="shrink-0 rounded-full bg-stone-200 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-stone-500">
          Soon
        </span>
      ) : done ? (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-sm font-bold text-white shadow">
          ✓
        </span>
      ) : (
        <span className="shrink-0 pr-1 text-xl text-[#4ade80]">›</span>
      )}
    </div>
  );

  if (soon) return <div aria-disabled>{inner}</div>;
  return <Link href={`/play/${game.id}`}>{inner}</Link>;
}
