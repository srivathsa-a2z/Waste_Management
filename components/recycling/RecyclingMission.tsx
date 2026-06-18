"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Confetti } from "@/components/Confetti";
import { KumarCheer } from "@/components/KumarCheer";
import { ImpactCard } from "@/components/ImpactCard";
import { useWard } from "@/lib/store";
import { sfx } from "@/lib/sound";

type Station = { id: string; product: string; name: string; waste: string };

const STATIONS: Station[] = [
  { id: "bottle", product: "prod-bench", name: "Bench", waste: "plastic-bottle" },
  { id: "paper", product: "prod-notebook", name: "Notebook", waste: "newspaper" },
  { id: "food", product: "prod-compost", name: "Compost", waste: "vegetable-scraps" },
  { id: "card", product: "prod-bag", name: "Paper bag", waste: "cardboard-box" },
];
const WASTE: Record<string, string> = Object.fromEntries(
  STATIONS.map((s) => [s.id, s.waste])
);
const TOTAL = 12;

const randId = () => STATIONS[Math.floor(Math.random() * STATIONS.length)].id;

export function RecyclingMission() {
  const router = useRouter();
  const applyDelta = useWard((s) => s.applyDelta);
  const markComplete = useWard((s) => s.markComplete);
  const recordScore = useWard((s) => s.recordScore);

  const [phase, setPhase] = useState<"intro" | "play" | "result">("intro");
  const [queue, setQueue] = useState<string[]>([]);
  const [pos, setPos] = useState(0);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [flash, setFlash] = useState<{ id: string; ok: boolean } | null>(null);

  const start = () => {
    sfx.pop();
    setQueue(Array.from({ length: TOTAL }, randId));
    setPos(0);
    setScore(0);
    setWrong(0);
    setFlash(null);
    setPhase("play");
  };

  const route = (stationId: string) => {
    if (flash) return;
    const ok = stationId === queue[pos];
    if (ok) {
      setScore((s) => s + 10);
      sfx.correct();
    } else {
      setScore((s) => Math.max(0, s - 5));
      setWrong((w) => w + 1);
      sfx.wrong();
    }
    setFlash({ id: stationId, ok });
    setTimeout(() => {
      setFlash(null);
      const next = pos + 1;
      if (next >= TOTAL) {
        applyDelta({ environment: 14, cleanliness: 4 });
        recordScore("recycling", ok ? score + 10 : score);
        markComplete("recycling");
        setPhase("result");
      } else {
        setPos(next);
      }
    }, 420);
  };

  const current = queue[pos];
  const upcoming = queue.slice(pos + 1, pos + 5);

  return (
    <main className="flex flex-1 flex-col">
      <TopBar title="Recycling Challenge" backHref="/" />

      {phase === "intro" && (
        <div className="cq-slide-up flex flex-1 flex-col gap-5 px-5 py-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="cq-float text-7xl">♻️</div>
            <h2 className="text-2xl font-bold text-stone-800">The recycling line</h2>
            <p className="max-w-xs text-stone-600">
              Waste comes down the belt. Send each piece to the right recycler
              and watch it become something useful.
            </p>
          </div>
          <button onClick={start} className="clay-btn cq-pulse mt-auto px-6 py-3 text-center text-lg">
            Start the line →
          </button>
        </div>
      )}

      {phase === "play" && (
        <div className="flex flex-1 flex-col gap-3 px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-stone-600 shadow-sm ring-1 ring-black/5">
              ♻️ {pos}/{TOTAL}
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#15803d] shadow-sm ring-1 ring-black/5">
              ⭐ {score}
            </span>
          </div>

          {/* conveyor belt of upcoming waste */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#cfc7b6] to-[#bfb6a2] p-2 ring-1 ring-black/10">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-stone-500">
              incoming ⟶
            </p>
            <div className="flex items-center justify-end gap-3">
              {upcoming
                .slice()
                .reverse()
                .map((id, i) => (
                  <img
                    key={`${pos}-${i}`}
                    src={`/assets/items/${WASTE[id]}.png`}
                    alt=""
                    className="h-9 w-9 object-contain"
                    style={{ opacity: 0.35 + i * 0.18 }}
                  />
                ))}
            </div>
          </div>

          {/* current item to route */}
          <div className="flex flex-col items-center gap-1">
            <p className="text-xs font-bold text-stone-500">
              Send this to its recycler:
            </p>
            <img
              key={pos}
              src={`/assets/items/${WASTE[current]}.png`}
              alt=""
              className="cq-pop-in h-24 object-contain drop-shadow"
            />
          </div>

          {/* recycler stations */}
          <div className="mt-1 grid grid-cols-2 gap-2.5">
            {STATIONS.map((s) => {
              const isFlash = flash?.id === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => route(s.id)}
                  className={`flex items-center gap-2 rounded-2xl p-2.5 text-left shadow-sm ring-1 transition active:scale-[0.97] ${
                    isFlash
                      ? flash!.ok
                        ? "bg-green-100 ring-2 ring-green-400"
                        : "bg-red-100 ring-2 ring-red-400"
                      : "bg-white ring-black/10"
                  }`}
                >
                  <img
                    src={`/assets/props/${s.product}.png`}
                    alt=""
                    className={`h-12 w-12 object-contain ${isFlash && flash!.ok ? "cq-pop-in" : ""}`}
                  />
                  <div className="leading-tight">
                    <p className="text-sm font-bold text-stone-800">{s.name}</p>
                    <p className="flex items-center gap-1 text-[10px] text-stone-500">
                      from
                      <img src={`/assets/items/${s.waste}.png`} alt="" className="h-4 w-4 object-contain" />
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === "result" && (
        <Result
          wrong={wrong}
          score={score}
          onReplay={start}
          onExit={() => router.push("/")}
        />
      )}
    </main>
  );
}

function Result({
  wrong,
  score,
  onReplay,
  onExit,
}: {
  wrong: number;
  score: number;
  onReplay: () => void;
  onExit: () => void;
}) {
  const correct = TOTAL - wrong;
  useEffect(() => {
    if (wrong === 0) sfx.win();
  }, [wrong]);

  return (
    <div className="relative flex flex-1 flex-col gap-5 px-5 py-6">
      {wrong <= 2 && <Confetti />}
      <div className="cq-pop-in relative z-10 rounded-3xl bg-gradient-to-b from-[#22c55e] to-[#16a34a] px-5 py-6 text-center text-white shadow-[0_14px_30px_-12px_rgba(95,125,89,0.7)]">
        <p className="text-sm font-bold uppercase tracking-wide opacity-90">Recycled</p>
        <p className="mt-1 font-display text-6xl font-bold tabular-nums">
          {correct}/{TOTAL}
        </p>
        <p className="mt-1 text-sm opacity-90">
          {wrong === 0 ? "perfect line!" : `${wrong} sent to the wrong recycler`} · score {score}
        </p>
      </div>
      <p className="relative z-10 text-center text-stone-600">
        {wrong === 0
          ? "Flawless line — you know the value chain! ♻️🎉"
          : "Nice work keeping the line moving."}
      </p>
      <KumarCheer message="See? Every piece you sort right becomes something new!" />
      <ImpactCard
        consequence="Sorted dry waste has real value — a bottle becomes a bench, food scraps become compost."
        fact="The kabadiwala is part of India's recycling backbone. Clean, segregated dry waste is worth money; mixed waste just ends up in landfill."
      />
      <div className="relative z-10 mt-auto flex flex-col gap-3">
        <button onClick={onReplay} className="clay-btn-ghost px-6 py-3 text-center">
          Run it again
        </button>
        <button onClick={onExit} className="clay-btn px-6 py-3 text-center">
          Back to ward →
        </button>
      </div>
    </div>
  );
}
