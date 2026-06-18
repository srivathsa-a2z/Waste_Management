"use client";

import { useState } from "react";
import { sfx } from "@/lib/sound";

type Q = { q: string; options: string[]; correct: number; why: string };

// Each question maps to one of the four V1 learnings.
const QUESTIONS: Q[] = [
  {
    q: "Which bin does a used battery go in?",
    options: ["Wet", "Dry", "Special"],
    correct: 2,
    why: "Batteries, medicines and bulbs are Special (hazardous) waste — never wet or dry.",
  },
  {
    q: "You cleaned a blackspot but the garbage came back. Why?",
    options: [
      "It rained",
      "People kept dumping because nothing about the place changed",
      "The bins were too small",
    ],
    correct: 1,
    why: "Cleaning alone doesn't last — the place itself has to change (murals, plants, monitoring).",
  },
  {
    q: "Your bin gets missed for collection. What's the best move?",
    options: [
      "Leave the bags on the street",
      "Store it safely and use a collection point",
      "Burn it",
    ],
    correct: 1,
    why: "Engage the system — store waste safely, use a collection point, and talk to the ward.",
  },
  {
    q: "What finally fixed the blackspot for good?",
    options: [
      "Cleaning it again and again",
      "Citizens and the ward office working together",
      "Ignoring it",
    ],
    correct: 1,
    why: "Lasting change needs citizens + government: CCTV, fines, and a real collection point.",
  },
];

export function Reflection({ onDone }: { onDone: (score: number) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const q = QUESTIONS[i];
  const answered = picked !== null;
  const last = i + 1 >= QUESTIONS.length;

  const pick = (idx: number) => {
    if (answered) return;
    setPicked(idx);
    if (idx === q.correct) {
      setScore((s) => s + 1);
      sfx.correct();
    } else {
      sfx.wrong();
    }
  };

  const next = () => {
    if (last) {
      onDone(score);
    } else {
      setI(i + 1);
      setPicked(null);
    }
  };

  return (
    <div className="clay-card flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between text-xs font-bold text-stone-500">
        <span>📝 Quick check · {i + 1}/{QUESTIONS.length}</span>
        <span>{score} correct</span>
      </div>

      <h3 className="font-display text-lg font-bold text-stone-800">{q.q}</h3>

      <div className="flex flex-col gap-2">
        {q.options.map((opt, idx) => {
          const state = !answered
            ? "idle"
            : idx === q.correct
              ? "right"
              : idx === picked
                ? "wrong"
                : "idle";
          return (
            <button
              key={idx}
              onClick={() => pick(idx)}
              disabled={answered}
              className={`rounded-2xl px-4 py-3 text-left text-sm font-bold ring-1 transition active:scale-[0.99] ${
                state === "right"
                  ? "bg-green-100 text-green-800 ring-green-300"
                  : state === "wrong"
                    ? "bg-red-100 text-red-800 ring-red-300"
                    : "bg-white text-stone-800 ring-black/10 disabled:opacity-60"
              }`}
            >
              {state === "right" ? "✓ " : state === "wrong" ? "✗ " : ""}
              {opt}
            </button>
          );
        })}
      </div>

      {answered && (
        <>
          <p className="rounded-2xl bg-[#f0fdf4] p-3 text-sm text-stone-600 ring-1 ring-black/5">
            {q.why}
          </p>
          <button onClick={next} className="clay-btn px-6 py-3 text-center">
            {last ? "See my result" : "Next →"}
          </button>
        </>
      )}
    </div>
  );
}
