"use client";

import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sound";

export type TrashItem = { key: string; cat: "wet" | "dry" | "special" };
export type Plant = { id: number; x: number; grown: boolean };
export type WallItem = {
  id: number;
  kind: "mural" | "board";
  src: string;
  x: number;
  y: number;
};

const BINS = [
  { cat: "wet", x: 22, key: "bin-wet", label: "WET" },
  { cat: "dry", x: 50, key: "bin-dry", label: "DRY" },
  { cat: "special", x: 78, key: "bin-special", label: "SPECIAL" },
] as const;

const BOARD_KEYS = ["board-clean", "board-segregate", "board-green", "board-water"];
const PLANT_SLOTS = [14, 33, 67, 86];

/** Shared wall + floor backdrop used by every Blackspot phase. */
export function LocalityScene({
  sceneRef,
  children,
}: {
  sceneRef?: React.Ref<HTMLDivElement>;
  children?: React.ReactNode;
}) {
  return (
    <div
      ref={sceneRef}
      className="relative mx-auto aspect-[4/5] w-full max-w-[440px] select-none overflow-hidden rounded-2xl shadow-md ring-1 ring-black/10"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#bcd3d6] to-[#d2dccb]" />
      <div className="absolute inset-x-0 top-[6%] h-[46%] bg-gradient-to-b from-[#d8c2a4] to-[#cba988] shadow-inner" />
      <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-b from-[#ddd6c7] to-[#cdc5b2]" />
      {children}
    </div>
  );
}

const pct = (el: HTMLDivElement | null, cx: number, cy: number) => {
  const r = el?.getBoundingClientRect();
  if (!r) return { x: 50, y: 50 };
  return { x: ((cx - r.left) / r.width) * 100, y: ((cy - r.top) / r.height) * 100 };
};

/* ---------------- PHASE 1: pick up & sort the trash ---------------- */
type Piece = TrashItem & { id: number; x: number; y: number; hx: number; hy: number; gone: boolean };

export function TrashSortStage({
  items,
  onDone,
}: {
  items: TrashItem[];
  onDone: () => void;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [pieces, setPieces] = useState<Piece[]>(() =>
    items.map((it, i) => {
      const x = 15 + (i % 4) * 24;
      const y = 56 + Math.floor(i / 4) * 13;
      return { ...it, id: i, x, y, hx: x, hy: y, gone: false };
    })
  );
  const [dragId, setDragId] = useState<number | null>(null);
  const remaining = pieces.filter((p) => !p.gone).length;

  useEffect(() => {
    if (remaining === 0) {
      const t = setTimeout(onDone, 700);
      return () => clearTimeout(t);
    }
  }, [remaining, onDone]);

  const onMove = (e: React.PointerEvent) => {
    if (dragId === null) return;
    const { x, y } = pct(sceneRef.current, e.clientX, e.clientY);
    setPieces((ps) =>
      ps.map((p) =>
        p.id === dragId
          ? { ...p, x: Math.max(4, Math.min(96, x)), y: Math.max(40, Math.min(98, y)) }
          : p
      )
    );
  };
  const onUp = () => {
    if (dragId === null) return;
    const p = pieces.find((x) => x.id === dragId);
    setDragId(null);
    if (!p) return;
    const bin = BINS.find((b) => Math.abs(p.x - b.x) < 16 && p.y > 76);
    if (bin && bin.cat === p.cat) {
      sfx.correct();
      setPieces((ps) => ps.map((x) => (x.id === p.id ? { ...x, gone: true } : x)));
    } else {
      if (bin) sfx.wrong();
      setPieces((ps) => ps.map((x) => (x.id === p.id ? { ...x, x: x.hx, y: x.hy } : x)));
    }
  };

  return (
    <div onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={() => setDragId(null)}>
      <LocalityScene sceneRef={sceneRef}>
        {pieces.map(
          (p) =>
            !p.gone && (
              <img
                key={p.id}
                src={`/assets/items/${p.key}.png`}
                alt=""
                draggable={false}
                onPointerDown={(e) => {
                  e.preventDefault();
                  setDragId(p.id);
                }}
                style={{ left: `${p.x}%`, top: `${p.y}%`, touchAction: "none" }}
                className={`absolute h-[12%] w-auto -translate-x-1/2 -translate-y-1/2 cursor-grab drop-shadow-md transition-transform ${
                  dragId === p.id ? "scale-110" : ""
                }`}
              />
            )
        )}
        {BINS.map((b) => (
          <div
            key={b.cat}
            style={{ left: `${b.x}%` }}
            className="pointer-events-none absolute bottom-[1%] flex -translate-x-1/2 flex-col items-center"
          >
            <img src={`/assets/props/${b.key}.png`} alt="" className="h-20 w-auto drop-shadow" />
            <span className="text-[10px] font-bold text-stone-600">{b.label}</span>
          </div>
        ))}
      </LocalityScene>
      <p className="mt-2 text-center text-sm text-stone-500">
        {remaining > 0
          ? `${remaining} pieces of trash — drag each into the right bin`
          : "Locality cleared! ✨"}
      </p>
    </div>
  );
}

/* ---------------- PHASE 2: sweep the floor ---------------- */
export function SweepFloorStage({ onDone }: { onDone: () => void }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [specks, setSpecks] = useState(() =>
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      x: 10 + ((i * 47) % 80),
      y: 60 + ((i * 29) % 34),
      gone: false,
    }))
  );
  const [broom, setBroom] = useState({ x: 50, y: 76 });
  const remaining = specks.filter((s) => !s.gone).length;

  useEffect(() => {
    if (remaining === 0) {
      sfx.good();
      const t = setTimeout(onDone, 800);
      return () => clearTimeout(t);
    }
  }, [remaining, onDone]);

  const sweepAt = (cx: number, cy: number) => {
    const { x, y } = pct(sceneRef.current, cx, cy);
    setBroom({ x, y });
    setSpecks((ps) => {
      let hit = false;
      const n = ps.map((s) =>
        !s.gone && Math.hypot(s.x - x, s.y - y) < 11 ? ((hit = true), { ...s, gone: true }) : s
      );
      if (hit) sfx.pop();
      return n;
    });
  };

  return (
    <div
      className="touch-none"
      onPointerDown={(e) => {
        dragging.current = true;
        sweepAt(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => dragging.current && sweepAt(e.clientX, e.clientY)}
      onPointerUp={() => (dragging.current = false)}
      onPointerLeave={() => (dragging.current = false)}
    >
      <LocalityScene sceneRef={sceneRef}>
        {specks.map(
          (s) =>
            !s.gone && (
              <span
                key={s.id}
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-base"
              >
                🟤
              </span>
            )
        )}
        <img
          src="/assets/props/broom.png"
          alt=""
          style={{ left: `${broom.x}%`, top: `${broom.y}%` }}
          className="pointer-events-none absolute h-[26%] -translate-x-1/2 -translate-y-1/2 drop-shadow-md"
        />
      </LocalityScene>
      <p className="mt-2 text-center text-sm text-stone-500">
        {remaining > 0 ? `${remaining} specks — drag the broom over them` : "Spotless! ✨"}
      </p>
    </div>
  );
}

/* ---------------- static display for report / finale ---------------- */
export function LocalityDisplay({
  wall,
  plants,
  extras = [],
}: {
  wall: WallItem[];
  plants: Plant[];
  extras?: string[];
}) {
  return (
    <LocalityScene>
      <div className="absolute right-2 top-2 flex gap-1 text-xl">
        {extras.map((e, i) => (
          <span key={i} className="cq-pop-in">
            {e}
          </span>
        ))}
      </div>
      {wall.map((w) => (
        <img
          key={w.id}
          src={w.src}
          alt=""
          style={{ left: `${w.x}%`, top: `${w.y}%` }}
          className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 drop-shadow-md ${
            w.kind === "mural"
              ? "h-[30%] w-auto rounded ring-2 ring-white/80"
              : "h-[24%] w-auto"
          }`}
        />
      ))}
      {plants.map((p) => (
        <img
          key={p.id}
          src={`/assets/props/${p.grown ? "plant" : "sapling"}.png`}
          alt=""
          style={{ left: `${p.x}%` }}
          className="pointer-events-none absolute bottom-[3%] h-[20%] -translate-x-1/2 drop-shadow-md"
        />
      ))}
    </LocalityScene>
  );
}

/* ---------------- PHASE 3: decorate the wall ---------------- */
type Drag =
  | { mode: "new"; kind: "board"; src: string; cx: number; cy: number }
  | { mode: "move"; id: number; cx: number; cy: number }
  | null;

export function DecorateStage({
  wall,
  setWall,
  plants,
  setPlants,
  onDone,
}: {
  wall: WallItem[];
  setWall: (v: WallItem[]) => void;
  plants: Plant[];
  setPlants: (v: Plant[]) => void;
  onDone: () => void;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);
  const [drag, setDrag] = useState<Drag>(null);
  const done = wall.length > 0 || plants.length > 0;
  const unwatered = plants.filter((p) => !p.grown);

  const addMural = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      sfx.good();
      setWall([
        ...wall.filter((w) => w.kind !== "mural"),
        { id: idRef.current++, kind: "mural", src: reader.result as string, x: 50, y: 28 },
      ]);
    };
    reader.readAsDataURL(f);
  };

  const plantSapling = () => {
    if (plants.length >= PLANT_SLOTS.length) return;
    sfx.pop();
    setPlants([...plants, { id: idRef.current++, x: PLANT_SLOTS[plants.length], grown: false }]);
  };
  const water = (id: number) => {
    sfx.correct();
    setPlants(plants.map((p) => (p.id === id ? { ...p, grown: true } : p)));
  };

  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    if (drag.mode === "move") {
      const { x, y } = pct(sceneRef.current, e.clientX, e.clientY);
      setWall(
        wall.map((w) =>
          w.id === drag.id
            ? { ...w, x: Math.max(8, Math.min(92, x)), y: Math.max(10, Math.min(50, y)) }
            : w
        )
      );
    } else {
      setDrag({ ...drag, cx: e.clientX, cy: e.clientY });
    }
  };
  const onUp = (e: React.PointerEvent) => {
    if (!drag) {
      return;
    }
    if (drag.mode === "new") {
      const { x, y } = pct(sceneRef.current, e.clientX, e.clientY);
      if (x >= 4 && x <= 96 && y >= 4 && y <= 56) {
        sfx.good();
        setWall([
          ...wall,
          {
            id: idRef.current++,
            kind: "board",
            src: drag.src,
            x: Math.round(x),
            y: Math.round(Math.min(y, 50)),
          },
        ]);
      }
    }
    setDrag(null);
  };

  return (
    <div
      className="cq-slide-up flex flex-1 flex-col gap-4 px-5 py-5"
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={() => drag?.mode === "new" && setDrag(null)}
    >
      <span className="self-start rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#15803d]">
        Level 2 · Community Action
      </span>
      <h2 className="text-2xl font-bold text-stone-800">Make the wall yours</h2>
      <p className="text-sm text-stone-600">
        Drag a mural and boards onto the wall (move them anywhere), and grow
        plants on the ground.
      </p>

      <LocalityScene sceneRef={sceneRef}>
        {wall.map((w) => (
          <img
            key={w.id}
            src={w.src}
            alt=""
            draggable={false}
            onPointerDown={(e) => {
              e.preventDefault();
              setDrag({ mode: "move", id: w.id, cx: e.clientX, cy: e.clientY });
            }}
            style={{ left: `${w.x}%`, top: `${w.y}%`, touchAction: "none" }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-grab drop-shadow-md ${
              w.kind === "mural" ? "h-[30%] w-auto rounded ring-2 ring-white/80" : "h-[24%] w-auto"
            }`}
          />
        ))}
        {plants.map((p) => (
          <img
            key={p.id}
            src={`/assets/props/${p.grown ? "plant" : "sapling"}.png`}
            alt=""
            style={{ left: `${p.x}%` }}
            className="pointer-events-none absolute bottom-[3%] h-[20%] -translate-x-1/2 drop-shadow-md transition-all duration-500"
          />
        ))}
        {unwatered.map((p) => (
          <button
            key={p.id}
            onClick={() => water(p.id)}
            style={{ left: `${p.x}%` }}
            className="absolute bottom-[22%] -translate-x-1/2 animate-bounce text-lg"
            aria-label="Water"
          >
            💧
          </button>
        ))}
      </LocalityScene>

      {unwatered.length > 0 && (
        <p className="-mt-2 text-center text-xs font-bold text-[#15803d]">
          Tap 💧 to water your sapling so it grows!
        </p>
      )}

      <div className="flex gap-2">
        <label className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-[#4ade80] bg-[#dcfce7] px-2 py-2.5 text-center text-xs font-bold text-[#15803d] active:scale-[0.98]">
          🖼️ {wall.some((w) => w.kind === "mural") ? "Change mural" : "Add mural photo"}
          <input type="file" accept="image/*" className="hidden" onChange={addMural} />
        </label>
        <button
          onClick={plantSapling}
          disabled={plants.length >= PLANT_SLOTS.length}
          className="flex-1 rounded-2xl bg-[#dcfce7] px-2 py-2.5 text-xs font-bold text-[#15803d] ring-1 ring-[#86efac] active:scale-[0.98] disabled:opacity-40"
        >
          🌱 Plant a sapling
        </button>
      </div>

      <div>
        <p className="mb-1 text-xs font-bold text-stone-500">Drag a board onto the wall:</p>
        <div className="flex gap-2">
          {BOARD_KEYS.map((k) => (
            <div
              key={k}
              onPointerDown={(e) => {
                e.preventDefault();
                setDrag({ mode: "new", kind: "board", src: `/assets/props/${k}.png`, cx: e.clientX, cy: e.clientY });
              }}
              style={{ touchAction: "none" }}
              className="flex h-14 flex-1 cursor-grab items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-black/5 active:cursor-grabbing"
            >
              <img src={`/assets/props/${k}.png`} alt="" className="h-full w-auto object-contain" />
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={onDone}
        disabled={!done}
        className="clay-btn mt-auto px-6 py-3 text-center text-lg disabled:cursor-not-allowed"
      >
        {done ? "Bring in the system →" : "Add a mural, plant or board"}
      </button>

      {drag?.mode === "new" && (
        <img
          src={drag.src}
          alt=""
          style={{ left: drag.cx, top: drag.cy }}
          className="pointer-events-none fixed z-50 h-20 w-20 -translate-x-1/2 -translate-y-1/2 object-contain opacity-90 drop-shadow-xl"
        />
      )}
    </div>
  );
}
