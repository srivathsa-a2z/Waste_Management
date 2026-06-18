"use client";

/**
 * Lightweight CSS confetti burst for win / good-outcome moments.
 * Pure DOM + keyframes (see globals.css) — no canvas, no deps.
 */
const COLORS = ["#16a34a", "#f59e0b", "#2563eb", "#ec4899", "#22c55e", "#eab308"];

export function Confetti({ count = 36 }: { count?: number }) {
  const pieces = Array.from({ length: count });
  return (
    <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      {pieces.map((_, i) => {
        const left = (i / count) * 100 + (i % 3) * 4;
        const delay = (i % 7) * 0.12;
        const dur = 1.6 + (i % 5) * 0.25;
        const size = 6 + (i % 4) * 2;
        return (
          <span
            key={i}
            className="cq-confetti"
            style={{
              left: `${left}%`,
              width: `${size}px`,
              height: `${size * 1.4}px`,
              background: COLORS[i % COLORS.length],
              animationDelay: `${delay}s`,
              animationDuration: `${dur}s`,
              borderRadius: i % 2 ? "2px" : "50%",
            }}
          />
        );
      })}
    </div>
  );
}
