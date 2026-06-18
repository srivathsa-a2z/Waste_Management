"use client";

import { TopBar } from "@/components/TopBar";
import { GameCard } from "@/components/GameCard";
import { GAMES } from "@/lib/games";
import { useWard } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";

export default function GameSelect() {
  const hydrated = useHydrated();
  const completed = useWard((s) => s.completed);

  return (
    <main className="flex flex-1 flex-col">
      <TopBar title="Choose a mission" />
      <div className="flex flex-col gap-3 px-5 py-5">
        {GAMES.map((game, i) => (
          <div
            key={game.id}
            className="cq-slide-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <GameCard game={game} done={hydrated ? !!completed[game.id] : false} />
          </div>
        ))}
      </div>
    </main>
  );
}
