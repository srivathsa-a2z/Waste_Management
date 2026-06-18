"use client";

import { useEffect, useState } from "react";
import { isMuted, toggleMute, subscribeMute, loadMutePref } from "@/lib/sound";

export function SoundToggle() {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    loadMutePref();
    setMuted(isMuted());
    return subscribeMute(() => setMuted(isMuted()));
  }, []);

  return (
    <button
      onClick={toggleMute}
      aria-label={muted ? "Unmute" : "Mute"}
      className="absolute right-3 top-3 z-50 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-base shadow-sm ring-1 ring-slate-200 backdrop-blur transition active:scale-90"
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}
