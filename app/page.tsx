"use client";

import Link from "next/link";
import { WardMap } from "@/components/WardMap";
import { useWard } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { GAMES } from "@/lib/games";
import { startMusic } from "@/lib/sound";
import { Logo } from "@/components/Logo";
import { Splash } from "@/components/Splash";

export default function Home() {
  const hydrated = useHydrated();
  const { cleanliness, satisfaction, environment, completed, scores } = useWard();

  const playable = GAMES.filter((g) => g.status === "playable");
  const solved = playable.filter((g) => completed[g.id]).length;
  const ecoPoints = Object.values(scores).reduce((a, b) => a + b, 0);

  return (
    <main
      className="flex flex-1 flex-col gap-3 px-4 py-4"
      onPointerDown={() => startMusic()}
    >
      <Splash />
      <div className="clay-card flex items-center gap-3 p-3">
        <img
          src="/assets/char/kumar-avatar.png"
          alt=""
          className="h-12 w-12 rounded-full object-cover shadow ring-2 ring-white"
        />
        <div>
          <Logo className="text-2xl" />
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#ea580c]">
            Ward 23 · Hosur · tap a problem to help
          </p>
        </div>
        <div className="ml-auto flex flex-col items-center rounded-2xl bg-[#dcfce7] px-3 py-1.5 ring-1 ring-[#86efac]">
          <span className="font-display text-lg font-bold leading-none text-[#15803d]">
            {hydrated ? ecoPoints : 0}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wide text-[#15803d]">
            🌱 pts
          </span>
        </div>
      </div>

      <div className="flex gap-2">
        <MiniMeter label="Clean" value={cleanliness} emoji="🧼" hydrated={hydrated} />
        <MiniMeter label="Happy" value={satisfaction} emoji="😊" hydrated={hydrated} />
        <MiniMeter label="Green" value={environment} emoji="🌳" hydrated={hydrated} />
      </div>

      <WardMap completed={hydrated ? completed : {}} />

      <div className="flex items-center justify-between px-1 text-sm">
        <span className="font-bold text-stone-500">
          {hydrated ? `${solved} of ${playable.length} problems solved` : " "}
        </span>
        {hydrated && solved > 0 && (
          <Link
            href="/impact"
            className="font-bold text-[#15803d] underline-offset-2 hover:underline"
          >
            See impact →
          </Link>
        )}
      </div>
    </main>
  );
}

function MiniMeter({
  label,
  value,
  emoji,
  hydrated,
}: {
  label: string;
  value: number;
  emoji: string;
  hydrated: boolean;
}) {
  const c =
    value < 40 ? "bg-red-400" : value < 70 ? "bg-amber-400" : "bg-[#16a34a]";
  return (
    <div className="clay-card flex-1 p-2">
      <div className="flex items-center justify-between text-[10px] font-bold text-stone-600">
        <span>
          {emoji} {label}
        </span>
        <span className="tabular-nums">{hydrated ? `${value}%` : ""}</span>
      </div>
      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-stone-100">
        <div
          className={`h-2 rounded-full ${c} transition-all duration-700`}
          style={{ width: `${hydrated ? value : 0}%` }}
        />
      </div>
    </div>
  );
}
