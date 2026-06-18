"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Confetti } from "@/components/Confetti";
import { KumarCheer } from "@/components/KumarCheer";
import { ImpactCard } from "@/components/ImpactCard";
import { useWard } from "@/lib/store";
import { sfx } from "@/lib/sound";
import { SegregationGame, type SegResult } from "./SegregationGame";

type Phase = "intro" | "playing" | "results";

const stars = (acc: number) => (acc >= 90 ? 3 : acc >= 75 ? 2 : acc >= 50 ? 1 : 0);

export function SegregationMission() {
  const router = useRouter();
  const applyDelta = useWard((s) => s.applyDelta);
  const markComplete = useWard((s) => s.markComplete);
  const recordScore = useWard((s) => s.recordScore);
  const [phase, setPhase] = useState<Phase>("intro");
  const [result, setResult] = useState<SegResult | null>(null);

  const onComplete = (r: SegResult) => {
    setResult(r);
    applyDelta({ cleanliness: Math.round(6 + (r.accuracy / 100) * 12) });
    recordScore("segregation", r.score);
    markComplete("segregation");
    setPhase("results");
  };

  return (
    <main className="flex flex-1 flex-col">
      <TopBar title="Waste Segregation" backHref="/" />

      {phase === "intro" && (
        <div className="flex flex-1 flex-col gap-5 px-5 py-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="cq-float text-7xl">♻️</div>
            <h2 className="cq-slide-up text-2xl font-extrabold text-slate-800">
              Sort the falling waste
            </h2>
            <p className="max-w-xs text-slate-600">
              Items drop one by one. Send each to the right place before it
              lands.
            </p>
          </div>
          <div className="flex flex-col gap-2 rounded-2xl bg-slate-50 p-4 text-sm ring-1 ring-slate-100">
            <p className="text-slate-700">
              👈 <strong>Swipe left</strong> — Wet (food &amp; garden)
            </p>
            <p className="text-slate-700">
              👉 <strong>Swipe right</strong> — Dry (paper, plastic, card)
            </p>
            <p className="text-slate-700">
              👇 <strong>Swipe down</strong> — Special (battery, medicine, bulb)
            </p>
            <p className="mt-1 text-slate-500">
              20 items · keep a streak for a 🔥 combo bonus — it speeds up!
            </p>
          </div>
          <button
            onClick={() => {
              sfx.pop();
              setPhase("playing");
            }}
            className="clay-btn cq-pulse mt-auto px-6 py-3 text-center text-lg"
          >
            Start sorting →
          </button>
        </div>
      )}

      {phase === "playing" && (
        <div className="flex flex-1 flex-col px-4 py-5">
          <SegregationGame onComplete={onComplete} />
        </div>
      )}

      {phase === "results" && result && (
        <Results
          result={result}
          onReplay={() => {
            setResult(null);
            setPhase("playing");
          }}
          onExit={() => router.push("/")}
        />
      )}
    </main>
  );
}

function Results({
  result,
  onReplay,
  onExit,
}: {
  result: SegResult;
  onReplay: () => void;
  onExit: () => void;
}) {
  const earned = stars(result.accuracy);
  const [shown, setShown] = useState(0);
  const [count, setCount] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    // count up the accuracy number
    const dur = 800;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / dur, 1);
      setCount(Math.round(p * result.accuracy));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    // reveal stars one by one with sound
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < earned; i++) {
      timers.push(
        setTimeout(() => {
          setShown(i + 1);
          sfx.star(i);
        }, 900 + i * 320)
      );
    }
    timers.push(setTimeout(() => sfx.win(), 900 + earned * 320 + 150));
    return () => timers.forEach(clearTimeout);
  }, [earned, result.accuracy]);

  const msg =
    result.accuracy >= 90
      ? "Flawless sorting! You're a segregation pro. 🎉"
      : result.accuracy >= 75
        ? "Great work — you really know your bins."
        : result.accuracy >= 50
          ? "Good start — special waste trips up a lot of people."
          : "Tricky! Batteries, medicine and bulbs are Special — never wet or dry.";

  return (
    <div className="relative flex flex-1 flex-col gap-5 px-5 py-6">
      {result.accuracy >= 50 && <Confetti />}

      <div className="cq-pop-in relative z-10 rounded-2xl bg-green-600 px-5 py-6 text-center text-white shadow-lg shadow-green-600/30">
        <p className="text-sm font-semibold uppercase tracking-wide opacity-90">
          Accuracy
        </p>
        <p className="mt-1 text-6xl font-extrabold tabular-nums">{count}%</p>

        <div className="mt-3 flex justify-center gap-2 text-4xl">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={i < shown ? "cq-pop-in" : "opacity-25 grayscale"}
            >
              ⭐
            </span>
          ))}
        </div>

        <p className="mt-3 text-sm opacity-90">
          {result.correct} / {result.total} correct · score {result.score} · best
          streak 🔥 {result.bestCombo}
        </p>
      </div>

      <p className="relative z-10 text-center text-slate-600">{msg}</p>

      <KumarCheer
        message={
          result.accuracy >= 80
            ? "Spotless sorting — you make my round easy!"
            : "Good effort! Sorting gets easier each time."
        }
      />

      <ImpactCard
        consequence="Sorted right, your wet waste can become compost — and the special items stay out of a worker's bare hands."
        fact="One battery or medicine strip in the wet bin can injure the conservancy worker who sorts it by hand, and leaches toxins into the compost."
      />

      <div className="relative z-10 mt-auto flex flex-col gap-3">
        <button onClick={onReplay} className="clay-btn-ghost px-6 py-3 text-center">
          Play again
        </button>
        <button onClick={onExit} className="clay-btn px-6 py-3 text-center">
          Back to ward →
        </button>
      </div>
    </div>
  );
}
