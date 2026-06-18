"use client";

/**
 * Anonymous, local analytics — no PII, no network. Events are appended to
 * localStorage so the validation metric (reflection scores) can be read back
 * on-device. A future version can POST these to Supabase for the room-wide
 * aggregate, but nothing here depends on a backend.
 */
const KEY = "cq-events";

type Event = Record<string, unknown> & { event: string; ts: number };

export function track(event: string, data: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  try {
    const arr: Event[] = JSON.parse(localStorage.getItem(KEY) || "[]");
    arr.push({ event, ...data, ts: Date.now() });
    localStorage.setItem(KEY, JSON.stringify(arr.slice(-300)));
  } catch {
    /* ignore */
  }
}

export type ReflectionStats = {
  plays: number;
  perfect: number;
  avg: number;
};

export function getReflectionStats(): ReflectionStats | null {
  if (typeof window === "undefined") return null;
  try {
    const arr: Event[] = JSON.parse(localStorage.getItem(KEY) || "[]");
    const refs = arr.filter((e) => e.event === "reflection_completed");
    if (!refs.length) return null;
    const plays = refs.length;
    const perfect = refs.filter((e) => e.score === e.total).length;
    const avg =
      refs.reduce((s, e) => s + (e.score as number), 0) / plays;
    return { plays, perfect, avg };
  } catch {
    return null;
  }
}
