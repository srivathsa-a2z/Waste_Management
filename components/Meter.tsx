"use client";

export function Meter({
  label,
  value,
  emoji,
}: {
  label: string;
  value: number;
  emoji: string;
}) {
  const barColor =
    value < 40
      ? "from-red-400 to-red-500"
      : value < 70
        ? "from-amber-300 to-amber-500"
        : "from-green-400 to-green-500";

  return (
    <div className="clay-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-bold text-stone-700">
          <span className="text-lg">{emoji}</span>
          {label}
        </span>
        <span className="font-display text-sm font-bold tabular-nums text-stone-500">
          {value}%
        </span>
      </div>
      <div className="h-4 w-full overflow-hidden rounded-full bg-stone-100 shadow-inner">
        <div
          className={`h-4 rounded-full bg-gradient-to-r ${barColor} transition-all duration-700 ease-out`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
