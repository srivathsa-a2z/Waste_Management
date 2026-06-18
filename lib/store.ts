"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { track } from "./analytics";

export type Meters = {
  cleanliness: number;
  satisfaction: number;
  environment: number;
};

type WardState = Meters & {
  completed: Record<string, boolean>;
  scores: Record<string, number>;
  reflection: { score: number; total: number } | null;
  applyDelta: (delta: Partial<Meters>) => void;
  markComplete: (gameId: string) => void;
  recordScore: (gameId: string, points: number) => void;
  setReflection: (score: number, total: number) => void;
  reset: () => void;
};

/** Ward 23 starts unhealthy — the player's job is to bring it back. */
const INITIAL: Meters = { cleanliness: 38, satisfaction: 42, environment: 34 };

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export const useWard = create<WardState>()(
  persist(
    (set) => ({
      ...INITIAL,
      completed: {},
      scores: {},
      reflection: null,
      applyDelta: (delta) =>
        set((s) => ({
          cleanliness: clamp(s.cleanliness + (delta.cleanliness ?? 0)),
          satisfaction: clamp(s.satisfaction + (delta.satisfaction ?? 0)),
          environment: clamp(s.environment + (delta.environment ?? 0)),
        })),
      markComplete: (gameId) =>
        set((s) => {
          if (!s.completed[gameId]) track("game_completed", { gameId });
          return { completed: { ...s.completed, [gameId]: true } };
        }),
      recordScore: (gameId, points) =>
        set((s) => ({
          scores: { ...s.scores, [gameId]: Math.max(s.scores[gameId] ?? 0, points) },
        })),
      setReflection: (score, total) => set({ reflection: { score, total } }),
      reset: () => set({ ...INITIAL, completed: {}, scores: {}, reflection: null }),
    }),
    { name: "civicquest-ward23" }
  )
);
