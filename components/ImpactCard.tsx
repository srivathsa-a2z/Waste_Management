// A short real-world consequence + a grounded "Did you know?" shown at the end
// of each mini-game, so players leave having felt the civic lesson.
export function ImpactCard({
  consequence,
  fact,
}: {
  consequence: string;
  fact: string;
}) {
  return (
    <div className="clay-card relative z-10 flex flex-col gap-2.5 p-4 text-left">
      <p className="text-sm font-semibold text-stone-700">{consequence}</p>
      <div className="flex items-start gap-2 rounded-2xl bg-[#dcfce7] p-3 ring-1 ring-[#86efac]">
        <span className="mt-0.5 text-base">💡</span>
        <p className="text-xs text-[#166534]">
          <span className="font-bold">Did you know? </span>
          {fact}
        </p>
      </div>
    </div>
  );
}
