"use client";

import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Meter } from "@/components/Meter";
import { Confetti } from "@/components/Confetti";
import { Reflection } from "@/components/Reflection";
import { KumarCheer } from "@/components/KumarCheer";
import { useWard } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { GAMES } from "@/lib/games";
import { track, getReflectionStats } from "@/lib/analytics";
import { sfx } from "@/lib/sound";

const TAKEAWAYS = [
  "♻️ Wet, dry and special waste each go in their own bin.",
  "🗑️ Blackspots come back because the place doesn't change — not just the mess.",
  "📞 If collection is missed, engage the system instead of dumping.",
  "🤝 Lasting change takes citizens and government working together.",
];

export default function Impact() {
  const hydrated = useHydrated();
  const router = useRouter();
  const { cleanliness, satisfaction, environment, completed, reflection, setReflection, reset } =
    useWard();

  const playable = GAMES.filter((g) => g.status === "playable");
  const doneCount = playable.filter((g) => completed[g.id]).length;
  const avg = Math.round((cleanliness + satisfaction + environment) / 3);

  const stats = hydrated && reflection ? getReflectionStats() : null;

  const finishReflection = (score: number) => {
    setReflection(score, 4);
    track("reflection_completed", { score, total: 4 });
    if (score === 4) sfx.win();
  };

  return (
    <main className="flex flex-1 flex-col">
      <TopBar title="Your impact" />

      <div className="relative flex flex-1 flex-col gap-5 px-5 py-6">
        {hydrated && reflection?.score === 4 && <Confetti />}

        <div className="relative z-10 rounded-3xl bg-gradient-to-b from-[#22c55e] to-[#16a34a] px-5 py-6 text-center text-white shadow-[0_14px_30px_-12px_rgba(95,125,89,0.7)]">
          <p className="text-sm font-bold uppercase tracking-wide opacity-90">
            Ward 23 Health
          </p>
          <p className="mt-1 font-display text-6xl font-bold tabular-nums">
            {hydrated ? `${avg}%` : "—"}
          </p>
          <p className="mt-1 text-sm opacity-90">
            {hydrated ? `${doneCount} of ${playable.length} problems solved` : " "}
          </p>
        </div>

        {hydrated && (
          <KumarCheer
            message={
              doneCount === playable.length
                ? "You helped every corner of Ward 23 — thank you! 🙌"
                : "Ward 23 is looking better already. Thank you!"
            }
          />
        )}

        {/* learning check */}
        {hydrated && !reflection && (
          <Reflection onDone={finishReflection} />
        )}

        {hydrated && reflection && (
          <div className="relative z-10 clay-card flex flex-col gap-3 p-5 text-center">
            <p className="text-sm font-bold uppercase tracking-wide text-[#ea580c]">
              Learning check
            </p>
            <p className="font-display text-4xl font-bold text-stone-800">
              {reflection.score} / {reflection.total}
            </p>
            <p className="text-sm font-semibold text-stone-600">
              {reflection.score === 4
                ? "Perfect — you've got all four lessons! 🎉"
                : reflection.score >= 2
                  ? "Nicely done — revisit the missions to nail the rest."
                  : "Give the missions another go to lock these in."}
            </p>
            <div className="mt-1 flex flex-col gap-1.5 text-left">
              {TAKEAWAYS.map((t) => (
                <p key={t} className="text-sm text-stone-600">
                  {t}
                </p>
              ))}
            </div>
            {stats && (
              <p className="mt-1 text-xs font-semibold text-stone-400">
                On this device: {stats.plays} plays · avg{" "}
                {stats.avg.toFixed(1)}/4 ·{" "}
                {Math.round((stats.perfect / stats.plays) * 100)}% perfect
              </p>
            )}
          </div>
        )}

        {hydrated && (
          <section className="relative z-10 flex flex-col gap-3">
            <Meter label="Cleanliness" value={cleanliness} emoji="🧼" />
            <Meter label="Citizen Satisfaction" value={satisfaction} emoji="😊" />
            <Meter label="Environmental Health" value={environment} emoji="🌳" />
          </section>
        )}

        <div className="relative z-10 mt-auto flex flex-col gap-3">
          <button
            onClick={() => router.push("/")}
            className="clay-btn px-6 py-3 text-center"
          >
            Back to the ward
          </button>
          <button
            onClick={reset}
            className="text-center text-sm font-bold text-stone-400 transition hover:text-stone-600"
          >
            Reset ward (play again)
          </button>
        </div>
      </div>
    </main>
  );
}
