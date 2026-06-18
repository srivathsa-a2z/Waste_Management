"use client";

// Soft drifting clouds + gently falling leaves + a warm vignette — the "alive"
// cozy atmosphere behind every screen. Purely decorative, never interactive.
const CLOUDS = [
  { top: 5, w: 130, h: 44, o: 0.5, dur: 58, delay: 0 },
  { top: 13, w: 90, h: 32, o: 0.4, dur: 78, delay: -26 },
  { top: 25, w: 160, h: 52, o: 0.45, dur: 66, delay: -46 },
  { top: 40, w: 80, h: 28, o: 0.35, dur: 90, delay: -14 },
];
const LEAVES = [0, 1, 2, 3, 4, 5, 6];

export function AmbientLayer() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {CLOUDS.map((c, i) => (
        <div
          key={i}
          className="cq-cloud absolute rounded-full bg-white blur-xl"
          style={{
            top: `${c.top}%`,
            width: c.w,
            height: c.h,
            opacity: c.o,
            animationDuration: `${c.dur}s`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}
      {LEAVES.map((i) => (
        <span
          key={i}
          className="cq-leaf absolute"
          style={{
            left: `${8 + i * 13}%`,
            fontSize: `${12 + (i % 3) * 4}px`,
            animationDuration: `${10 + i * 1.7}s`,
            animationDelay: `${-i * 2.4}s`,
          }}
        >
          🍃
        </span>
      ))}
      <div
        className="absolute inset-0"
        style={{ boxShadow: "inset 0 0 140px 30px rgba(120, 92, 52, 0.1)" }}
      />
    </div>
  );
}
