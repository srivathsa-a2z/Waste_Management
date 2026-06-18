"use client";

import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { startMusic, sfx } from "@/lib/sound";

// Cosy one-time title screen that fades into the ward map (once per session).
export function Splash() {
  const [show, setShow] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && !sessionStorage.getItem("cq-splash")) {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  const begin = () => {
    startMusic();
    sfx.pop();
    setClosing(true);
    sessionStorage.setItem("cq-splash", "1");
    setTimeout(() => setShow(false), 450);
  };

  return (
    <div
      onClick={begin}
      className={`absolute inset-0 z-40 flex flex-col items-center justify-center gap-6 px-6 text-center transition-opacity duration-500 ${
        closing ? "opacity-0" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(120% 60% at 50% 18%, #fdf4e6 0%, #eef0e2 45%, #dde6d6 100%)",
      }}
    >
      <img
        src="/assets/char/kumar.png"
        alt=""
        className="cq-float h-44 object-contain drop-shadow-xl"
      />
      <div className="cq-slide-up">
        <Logo className="text-5xl drop-shadow-sm" />
        <p className="mt-2 font-display text-lg font-semibold text-[#ea580c]">
          Ward 23 · Hosur
        </p>
      </div>
      <p className="max-w-xs font-semibold text-stone-600">
        Clean up the ward, one quest at a time.
      </p>
      <button className="clay-btn cq-pulse px-10 py-4 text-xl">
        Tap to begin →
      </button>
      <p className="text-xs font-semibold text-stone-400">tap anywhere</p>
    </div>
  );
}
