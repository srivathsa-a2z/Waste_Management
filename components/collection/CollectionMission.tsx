"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Confetti } from "@/components/Confetti";
import { KumarCheer } from "@/components/KumarCheer";
import { ImpactCard } from "@/components/ImpactCard";
import { useWard } from "@/lib/store";
import { sfx } from "@/lib/sound";

const TOTAL = 18;

type Res = { collected: number; totalBins: number; hits: number; score: number };

function RouteGame({ onComplete }: { onComplete: (r: Res) => void }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const cbRef = useRef(onComplete);
  cbRef.current = onComplete;

  useEffect(() => {
    let game: { destroy: (b: boolean) => void } | null = null;
    let cancelled = false;

    (async () => {
      const Phaser = (await import("phaser")).default;
      if (cancelled || !parentRef.current) return;

      const W = 400;
      const H = 600;
      const HORIZON = 200;
      const BOTTOM = 566;
      const TRUCK_Y = 506;
      const HX = 200; // vanishing-point x
      const LANE_X = [110, 200, 290]; // lane x at the bottom (near)

      type Obj = {
        lane: number;
        t: number;
        isBin: boolean;
        full: number;
        go: Phaser.GameObjects.Image | Phaser.GameObjects.Text;
        done?: boolean;
      };

      let lane = 1;
      let truck: Phaser.GameObjects.Image;
      let hud: Phaser.GameObjects.Text;
      const objects: Obj[] = [];
      let spawned = 0;
      let collected = 0;
      let totalBins = 0;
      let hits = 0;
      let score = 0;
      let finished = false;
      let spawnTimer = 0;
      let spawn: () => void = () => {};

      function preload(this: Phaser.Scene) {
        this.load.image("pov-road", "/assets/scenes/pov-road.png");
        this.load.image("truck", "/assets/props/truck.png");
        this.load.image("route-bin", "/assets/props/bin-dry.png");
      }

      function create(this: Phaser.Scene) {
        const scene = this;
        const bg = scene.add.image(W / 2, H / 2, "pov-road");
        bg.setDisplaySize(W, H);

        scene.add.rectangle(W / 2, 18, W, 36, 0xfbf7ef, 0.8);
        hud = scene.add.text(12, 8, "Collected 0", {
          fontSize: "16px",
          fontStyle: "bold",
          color: "#494339",
        });

        truck = scene.add.image(LANE_X[lane], TRUCK_Y, "truck");
        truck.setScale(108 / Math.max(truck.width, truck.height));
        truck.setDepth(99999);

        let sx = 0;
        scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => (sx = p.x));
        scene.input.on("pointerup", (p: Phaser.Input.Pointer) => {
          const dx = p.x - sx;
          const dir = dx < -28 ? -1 : dx > 28 ? 1 : p.x < W / 2 ? -1 : 1;
          lane = Phaser.Math.Clamp(lane + dir, 0, 2);
          scene.tweens.add({ targets: truck, x: LANE_X[lane], duration: 140 });
        });

        spawn = () => {
          if (finished || spawned >= TOTAL) return;
          const isBin = Math.random() < 0.6;
          if (isBin) totalBins += 1;
          const l = Math.floor(Math.random() * 3);
          let go: Phaser.GameObjects.Image | Phaser.GameObjects.Text;
          let full: number;
          if (isBin) {
            const img = scene.add.image(HX, HORIZON, "route-bin");
            full = 60 / Math.max(img.width, img.height);
            go = img;
          } else {
            const txt = scene.add
              .text(HX, HORIZON, Math.random() < 0.5 ? "🚧" : "🚗", { fontSize: "52px" })
              .setOrigin(0.5);
            full = 1;
            go = txt;
          }
          go.setScale(full * 0.16);
          objects.push({ lane: l, t: 0, isBin, full, go });
          spawned += 1;
        };

        scene.time.delayedCall(500, spawn);
      }

      function update(this: Phaser.Scene, _t: number, delta: number) {
        if (finished) return;
        const d = delta / 1000;
        spawnTimer += delta;
        if (spawnTimer > 820 && spawned < TOTAL) {
          spawnTimer = 0;
          spawn();
        }

        for (let i = objects.length - 1; i >= 0; i--) {
          const o = objects[i];
          if (o.done) continue;
          o.t += d * (0.26 + o.t * 0.55); // accelerate as it nears
          const tt = o.t;
          o.go.x = Phaser.Math.Linear(HX, LANE_X[o.lane], tt);
          o.go.y = Phaser.Math.Linear(HORIZON, BOTTOM, tt);
          o.go.setScale(o.full * (0.16 + tt * 0.95));
          o.go.setDepth(Math.floor(o.go.y));

          if (tt >= 0.9) {
            o.done = true;
            const same = o.lane === lane;
            if (o.isBin && same) {
              collected += 1;
              score += 10;
              sfx.correct();
            } else if (!o.isBin && same) {
              hits += 1;
              score = Math.max(0, score - 5);
              sfx.wrong();
              this.cameras.main.shake(160, 0.012);
            }
            hud.setText(`Collected ${collected}`);
            o.go.destroy();
            objects.splice(i, 1);
          }
        }

        if (spawned >= TOTAL && objects.length === 0) {
          finished = true;
          this.time.delayedCall(500, () =>
            cbRef.current({ collected, totalBins, hits, score })
          );
        }
      }

      game = new Phaser.Game({
        type: Phaser.AUTO,
        width: W,
        height: H,
        parent: parentRef.current,
        backgroundColor: "#cdd9c9",
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        scene: { preload, create, update },
      });
    })();

    return () => {
      cancelled = true;
      if (game) game.destroy(true);
    };
  }, []);

  return (
    <div
      ref={parentRef}
      className="mx-auto w-full overflow-hidden rounded-2xl shadow-md ring-1 ring-slate-200"
      style={{ aspectRatio: "400 / 600", maxHeight: "70vh" }}
    />
  );
}

export function CollectionMission() {
  const router = useRouter();
  const applyDelta = useWard((s) => s.applyDelta);
  const markComplete = useWard((s) => s.markComplete);
  const recordScore = useWard((s) => s.recordScore);
  const [phase, setPhase] = useState<"intro" | "play" | "result">("intro");
  const [res, setRes] = useState<Res | null>(null);

  const onComplete = (r: Res) => {
    setRes(r);
    const rate = r.totalBins ? r.collected / r.totalBins : 0;
    applyDelta({ cleanliness: Math.round(6 + rate * 10) - r.hits });
    recordScore("collection-vehicle", r.score);
    markComplete("collection-vehicle");
    setPhase("result");
  };

  return (
    <main className="flex flex-1 flex-col">
      <TopBar title="Collection Route" backHref="/" />

      {phase === "intro" && (
        <div className="cq-slide-up flex flex-1 flex-col gap-5 px-5 py-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="cq-float text-7xl">🚛</div>
            <h2 className="text-2xl font-bold text-stone-800">Run the route</h2>
            <p className="max-w-xs text-stone-600">
              You're behind the wheel. Swipe (or tap a side) to steer down the
              road — drive over the bins to collect them and dodge the 🚧 and 🚗.
            </p>
          </div>
          <button
            onClick={() => {
              sfx.pop();
              setPhase("play");
            }}
            className="clay-btn cq-pulse mt-auto px-6 py-3 text-center text-lg"
          >
            Start driving →
          </button>
        </div>
      )}

      {phase === "play" && (
        <div className="flex flex-1 flex-col px-4 py-5">
          <RouteGame onComplete={onComplete} />
          <p className="mt-2 text-center text-sm text-stone-500">
            Steer to collect bins · dodge 🚧 &amp; 🚗
          </p>
        </div>
      )}

      {phase === "result" && res && (
        <Result res={res} onReplay={() => setPhase("play")} onExit={() => router.push("/")} />
      )}
    </main>
  );
}

function Result({
  res,
  onReplay,
  onExit,
}: {
  res: Res;
  onReplay: () => void;
  onExit: () => void;
}) {
  const clean = res.hits === 0;
  useEffect(() => {
    if (clean) sfx.win();
  }, [clean]);

  return (
    <div className="relative flex flex-1 flex-col gap-5 px-5 py-6">
      {clean && <Confetti />}
      <div className="cq-pop-in relative z-10 rounded-3xl bg-gradient-to-b from-[#22c55e] to-[#16a34a] px-5 py-6 text-center text-white shadow-[0_14px_30px_-12px_rgba(95,125,89,0.7)]">
        <p className="text-sm font-bold uppercase tracking-wide opacity-90">Bins collected</p>
        <p className="mt-1 font-display text-6xl font-bold tabular-nums">
          {res.collected}/{res.totalBins}
        </p>
        <p className="mt-1 text-sm opacity-90">
          {res.hits === 0 ? "clean run, no hazards hit!" : `${res.hits} hazard${res.hits > 1 ? "s" : ""} hit`} · score {res.score}
        </p>
      </div>
      <p className="relative z-10 text-center text-stone-600">
        {clean
          ? "Smooth route — that's how collection keeps the ward clean. 🎉"
          : "Collection routes are a daily balancing act of speed and safety."}
      </p>
      <KumarCheer message="Every bin collected keeps Ward 23 clean. Great driving!" />
      <ImpactCard
        consequence="Segregated streets are collected faster and cleaner."
        fact="When homes don't sort, trucks make extra trips — more fuel, more time, and bins overflow before the next round."
      />
      <div className="relative z-10 mt-auto flex flex-col gap-3">
        <button onClick={onReplay} className="clay-btn-ghost px-6 py-3 text-center">
          Drive again
        </button>
        <button onClick={onExit} className="clay-btn px-6 py-3 text-center">
          Back to ward →
        </button>
      </div>
    </div>
  );
}
