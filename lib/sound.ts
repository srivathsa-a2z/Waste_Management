"use client";

/**
 * Tiny WebAudio sound engine — all SFX and ambient music are synthesized at
 * runtime, so there are no audio files to ship and it works fully offline.
 * One mute toggle (persisted) gates everything. Audio is created lazily on the
 * first call so it respects browser autoplay rules (first call must follow a
 * user gesture, e.g. tapping "Enter Ward 23").
 */

const KEY = "cq-muted";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let chordIdx = 0;
const listeners = new Set<() => void>();

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

type BlipOpts = {
  freq: number;
  to?: number;
  type?: OscillatorType;
  dur?: number;
  vol?: number;
  delay?: number;
};

function blip(o: BlipOpts) {
  if (muted) return;
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime + (o.delay ?? 0);
  const dur = o.dur ?? 0.12;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(o.freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.vol ?? 0.3, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

function noise(dur: number, vol: number, hp = 800) {
  if (muted) return;
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime;
  const frames = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, frames, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = hp;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t);
}

export const sfx = {
  correct(combo = 1) {
    const base = 523.25;
    const f = base * Math.pow(2, Math.min(combo - 1, 14) / 12);
    blip({ freq: f, to: f * 1.5, type: "triangle", dur: 0.12, vol: 0.22 });
    blip({ freq: f * 2, to: f * 3, type: "sine", dur: 0.1, vol: 0.08, delay: 0.01 });
  },
  wrong() {
    blip({ freq: 200, to: 80, type: "sawtooth", dur: 0.22, vol: 0.18 });
    noise(0.12, 0.05, 400);
  },
  pop() {
    blip({ freq: 680, to: 920, type: "sine", dur: 0.06, vol: 0.16 });
  },
  whoosh() {
    noise(0.16, 0.06, 1200);
  },
  star(i = 0) {
    blip({ freq: 660 * Math.pow(1.26, i), type: "triangle", dur: 0.18, vol: 0.24 });
  },
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      blip({ freq: f, type: "triangle", dur: 0.22, vol: 0.22, delay: i * 0.09 })
    );
  },
  good() {
    blip({ freq: 587.33, type: "triangle", dur: 0.16, vol: 0.22 });
    blip({ freq: 880, type: "triangle", dur: 0.22, vol: 0.2, delay: 0.12 });
  },
  bad() {
    blip({ freq: 160, to: 70, type: "sawtooth", dur: 0.4, vol: 0.2 });
    noise(0.25, 0.06, 300);
  },
  message() {
    blip({ freq: 440, to: 560, type: "sine", dur: 0.08, vol: 0.13 });
  },
  send() {
    blip({ freq: 760, to: 600, type: "sine", dur: 0.07, vol: 0.13 });
  },
  thud() {
    blip({ freq: 120, to: 60, type: "sine", dur: 0.18, vol: 0.2 });
  },
};

const PROG = [
  [220.0, 277.18, 329.63], // Am-ish
  [174.61, 220.0, 261.63], // F
  [261.63, 329.63, 392.0], // C
  [196.0, 246.94, 293.66], // G
];

function pad(freqs: number[]) {
  if (muted) return;
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.04, t + 0.9);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 3.7);
  g.connect(master);
  freqs.forEach((f) => {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    o.connect(g);
    o.start(t);
    o.stop(t + 3.8);
  });
}

// gentle melodic motif layered over the pad for a cosy soundtrack
const MELODY = [659.25, 587.33, 523.25, 783.99];

function bell(freq: number, when = 0, vol = 0.05) {
  if (muted) return;
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.06);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + 1.8);
}

function tick() {
  pad(PROG[chordIdx % PROG.length]);
  bell(MELODY[chordIdx % MELODY.length]);
  bell(MELODY[(chordIdx + 2) % MELODY.length] * 1.5, 1.75, 0.03);
  chordIdx += 1;
}

export function startMusic() {
  if (musicTimer) return;
  ensure();
  chordIdx = 0;
  tick();
  musicTimer = setInterval(tick, 3500);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function isMuted() {
  return muted;
}

export function loadMutePref() {
  if (typeof window === "undefined") return;
  muted = localStorage.getItem(KEY) === "1";
  listeners.forEach((l) => l());
}

export function toggleMute() {
  muted = !muted;
  if (typeof window !== "undefined") localStorage.setItem(KEY, muted ? "1" : "0");
  if (muted) stopMusic();
  else startMusic();
  listeners.forEach((l) => l());
}

export function subscribeMute(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
