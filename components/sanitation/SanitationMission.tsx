"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Confetti } from "@/components/Confetti";
import { KumarCheer } from "@/components/KumarCheer";
import { ImpactCard } from "@/components/ImpactCard";
import { useWard } from "@/lib/store";
import { sfx } from "@/lib/sound";

const TOTAL = 8;
const CATS: Record<string, string[]> = {
  wet: ["banana-peel", "vegetable-scraps", "apple-core"],
  dry: ["newspaper", "plastic-bottle", "cardboard-box"],
  special: ["battery", "medicine-strip", "light-bulb"],
};
const CAT_KEYS = ["wet", "dry", "special"] as const;
const BIN: Record<string, string> = { wet: "bin-wet", dry: "bin-dry", special: "bin-special" };
const LABEL: Record<string, string> = { wet: "Wet", dry: "Dry", special: "Special" };
const NAME: Record<string, string> = {
  "banana-peel": "banana peel",
  "vegetable-scraps": "vegetable scraps",
  "apple-core": "apple core",
  newspaper: "newspaper",
  "plastic-bottle": "plastic bottle",
  "cardboard-box": "cardboard box",
  battery: "battery",
  "medicine-strip": "medicine strip",
  "light-bulb": "light bulb",
};

type Round = { binCat: string; items: string[]; ok: boolean; wrong: string | null };

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

function makeRound(): Round {
  const binCat = CAT_KEYS[Math.floor(Math.random() * 3)];
  const ok = Math.random() < 0.45;
  if (ok) return { binCat, items: shuffle(CATS[binCat]).slice(0, 3), ok: true, wrong: null };
  const otherCat = shuffle(CAT_KEYS.filter((c) => c !== binCat))[0];
  const wrong = shuffle(CATS[otherCat])[0];
  const items = shuffle([...shuffle(CATS[binCat]).slice(0, 2), wrong]);
  return { binCat, items, ok: false, wrong };
}

export function SanitationMission() {
  const router = useRouter();
  const applyDelta = useWard((s) => s.applyDelta);
  const markComplete = useWard((s) => s.markComplete);
  const recordScore = useWard((s) => s.recordScore);

  const [phase, setPhase] = useState<"intro" | "play" | "result">("intro");
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [round, setRound] = useState<Round | null>(null);
  const [verdict, setVerdict] = useState<null | boolean>(null);

  const start = () => {
    sfx.pop();
    setIdx(0);
    setScore(0);
    setCorrect(0);
    setRound(makeRound());
    setVerdict(null);
    setPhase("play");
  };

  const answer = (choice: string) => {
    if (verdict !== null || !round) return;
    const right = choice === "all" ? round.ok : !round.ok && choice === round.wrong;
    if (right) {
      setScore((s) => s + 10);
      setCorrect((c) => c + 1);
      sfx.correct();
    } else {
      setScore((s) => Math.max(0, s - 5));
      sfx.wrong();
    }
    setVerdict(right);
  };

  const next = () => {
    if (idx + 1 >= TOTAL) {
      const accuracy = Math.round((correct / TOTAL) * 100);
      applyDelta({ satisfaction: Math.round(6 + (accuracy / 100) * 12) });
      recordScore("sanitation-worker", score);
      markComplete("sanitation-worker");
      setPhase("result");
    } else {
      setIdx((i) => i + 1);
      setRound(makeRound());
      setVerdict(null);
    }
  };

  const feedback = (() => {
    if (!round || verdict === null) return "";
    if (round.ok)
      return verdict
        ? `Right — every item is ${LABEL[round.binCat].toLowerCase()} waste.`
        : `Actually this bin was fine — all ${LABEL[round.binCat].toLowerCase()} waste.`;
    return verdict
      ? `Spotted it! The ${NAME[round.wrong!]} doesn't belong in the ${LABEL[round.binCat]} bin.`
      : `Look closer — the ${NAME[round.wrong!]} is the one that doesn't belong.`;
  })();

  return (
    <main className="flex flex-1 flex-col">
      <TopBar title="Sanitation Worker" backHref="/" />

      {phase === "intro" && (
        <div className="cq-slide-up flex flex-1 flex-col gap-5 px-5 py-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <img src="/assets/char/kumar.png" alt="" className="cq-float h-36 object-contain drop-shadow-xl" />
            <h2 className="text-2xl font-bold text-stone-800">Walk Kumar's route</h2>
            <p className="max-w-xs text-stone-600">
              At each house, check the bin. <strong>Tap the item that doesn't
              belong</strong> — or hit "All sorted" if the household got it right.
            </p>
          </div>
          <button onClick={start} className="clay-btn cq-pulse mt-auto px-6 py-3 text-center text-lg">
            Start the round →
          </button>
        </div>
      )}

      {phase === "play" && round && (
        <div className="flex flex-1 flex-col gap-4 px-5 py-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-stone-600 shadow-sm ring-1 ring-black/5">
              🏠 House {idx + 1}/{TOTAL}
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#15803d] shadow-sm ring-1 ring-black/5">
              ⭐ {score}
            </span>
          </div>

          <div
            key={idx}
            className="cq-slide-up relative overflow-hidden rounded-2xl shadow-md ring-1 ring-black/10"
            style={{ aspectRatio: "4 / 3" }}
          >
            <img src="/assets/scenes/pov-street.png" alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-x-2 bottom-2 rounded-2xl bg-white/85 p-3 shadow ring-1 ring-black/5 backdrop-blur">
              <p className="text-center text-xs font-semibold text-stone-600">
                In their <span className="font-bold text-stone-800">{LABEL[round.binCat]}</span> bin —
                tap what doesn't belong:
              </p>
              <div className="mt-2 flex items-end justify-center gap-3">
                <img src={`/assets/props/${BIN[round.binCat]}.png`} alt="" className="h-20 object-contain drop-shadow" />
                <div className="flex flex-wrap justify-center gap-1.5">
                  {round.items.map((it, i) => {
                    const reveal = verdict !== null && round.wrong === it;
                    return (
                      <button
                        key={i}
                        onClick={() => answer(it)}
                        disabled={verdict !== null}
                        className={`rounded-xl p-1 transition active:scale-90 ${
                          reveal ? "bg-red-100 ring-2 ring-red-400" : "ring-1 ring-transparent hover:ring-stone-200"
                        }`}
                      >
                        <img src={`/assets/items/${it}.png`} alt="" className="h-11 w-11 object-contain" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {verdict === null ? (
            <button
              onClick={() => answer("all")}
              className="mt-auto rounded-2xl bg-[#16a34a] px-4 py-4 text-center font-bold text-white shadow-md active:scale-[0.98]"
            >
              ✓ This bin's all sorted
            </button>
          ) : (
            <div className="mt-auto flex flex-col gap-3">
              <div
                className={`rounded-2xl p-4 text-sm font-semibold ring-1 ${
                  verdict ? "bg-green-50 text-green-800 ring-green-100" : "bg-red-50 text-red-800 ring-red-100"
                }`}
              >
                {verdict ? "✓ " : "✗ "}
                {feedback}
              </div>
              <button onClick={next} className="clay-btn px-6 py-3 text-center text-lg">
                {idx + 1 >= TOTAL ? "See result" : "Next house →"}
              </button>
            </div>
          )}
        </div>
      )}

      {phase === "result" && (
        <Result
          accuracy={Math.round((correct / TOTAL) * 100)}
          correct={correct}
          score={score}
          onReplay={start}
          onExit={() => router.push("/")}
        />
      )}
    </main>
  );
}

function Result({
  accuracy,
  correct,
  score,
  onReplay,
  onExit,
}: {
  accuracy: number;
  correct: number;
  score: number;
  onReplay: () => void;
  onExit: () => void;
}) {
  useEffect(() => {
    if (accuracy >= 80) sfx.win();
  }, [accuracy]);

  return (
    <div className="relative flex flex-1 flex-col gap-5 px-5 py-6">
      {accuracy >= 80 && <Confetti />}
      <div className="cq-pop-in relative z-10 rounded-3xl bg-gradient-to-b from-[#22c55e] to-[#16a34a] px-5 py-6 text-center text-white shadow-[0_14px_30px_-12px_rgba(95,125,89,0.7)]">
        <p className="text-sm font-bold uppercase tracking-wide opacity-90">Accuracy</p>
        <p className="mt-1 font-display text-6xl font-bold tabular-nums">{accuracy}%</p>
        <p className="mt-1 text-sm opacity-90">
          {correct} / {TOTAL} bins called right · score {score}
        </p>
      </div>
      <p className="relative z-10 text-center text-stone-600">
        {accuracy >= 80
          ? "Sharp eye! You'd make a great sanitation supervisor. 🎉"
          : "Mixed waste is sneaky — a worker faces this at every house, every day."}
      </p>
      <KumarCheer message="Now you know what my day looks like. Thanks for walking with me!" />
      <ImpactCard
        consequence="Every wrong item you caught is one a worker would otherwise sort by hand."
        fact="Broken glass, sharps and medical waste in mixed bins injure conservancy workers every day. Sorting at home is the single biggest thing that keeps them safe."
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
