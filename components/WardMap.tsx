"use client";

import { useRouter } from "next/navigation";
import { GAMES } from "@/lib/games";
import { sfx, startMusic } from "@/lib/sound";

// Pin positions (% of the map image) hand-placed over open spots.
const POS: Record<string, { x: number; y: number }> = {
  blackspot: { x: 27, y: 26 },
  segregation: { x: 76, y: 34 },
  "missed-collection": { x: 26, y: 70 },
  "sanitation-worker": { x: 73, y: 16 },
  recycling: { x: 14, y: 52 },
  "collection-vehicle": { x: 75, y: 82 },
};

export function WardMap({
  completed,
}: {
  completed: Record<string, boolean>;
}) {
  const router = useRouter();

  return (
    <div className="relative mx-auto w-full overflow-hidden rounded-3xl shadow-lg ring-1 ring-black/10">
      <img
        src="/assets/scenes/ward-map.png"
        alt="Map of Ward 23"
        className="block w-full"
      />

      {GAMES.map((g) => {
        const p = POS[g.id];
        if (!p) return null;
        const soon = g.status === "soon";
        const done = !!completed[g.id];
        const tone = soon
          ? { ring: "border-white", bg: "bg-stone-300 saturate-50", point: "border-t-stone-300" }
          : done
            ? { ring: "border-white", bg: "bg-[#16a34a]", point: "border-t-[#16a34a]" }
            : { ring: "border-white", bg: "bg-[#fbf7ef]", point: "border-t-[#fbf7ef]" };

        return (
          <button
            key={g.id}
            disabled={soon}
            onClick={() => {
              if (soon) return;
              startMusic();
              sfx.pop();
              router.push(`/play/${g.id}`);
            }}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className="absolute z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center focus:outline-none disabled:cursor-not-allowed"
          >
            <div
              className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-lg ${tone.ring} ${tone.bg} ${!soon && !done ? "cq-bounce" : ""}`}
            >
              {g.image ? (
                <img src={g.image} alt="" className="h-9 w-9 object-contain" />
              ) : (
                <span className="text-xl">{g.emoji}</span>
              )}
              <span
                className={`absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-white text-[10px] font-bold text-white shadow ${
                  soon ? "bg-stone-400" : done ? "bg-[#15803d]" : "bg-[#f97316]"
                }`}
              >
                {soon ? "🔒" : done ? "✓" : "!"}
              </span>
            </div>
            <div
              className={`h-0 w-0 border-x-[7px] border-t-[10px] border-x-transparent ${tone.point}`}
            />
            <span className="mt-1 max-w-[96px] truncate rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-bold text-stone-700 shadow backdrop-blur">
              {g.title}
            </span>
          </button>
        );
      })}
    </div>
  );
}
