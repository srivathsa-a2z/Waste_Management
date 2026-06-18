"use client";

import { useEffect, useRef } from "react";
import { sfx } from "@/lib/sound";

export type SegResult = {
  accuracy: number;
  score: number;
  correct: number;
  total: number;
  bestCombo: number;
};

const TOTAL = 20;

const POOL: { key: string; c: "wet" | "dry" | "special" }[] = [
  { key: "banana-peel", c: "wet" },
  { key: "vegetable-scraps", c: "wet" },
  { key: "apple-core", c: "wet" },
  { key: "newspaper", c: "dry" },
  { key: "plastic-bottle", c: "dry" },
  { key: "cardboard-box", c: "dry" },
  { key: "battery", c: "special" },
  { key: "medicine-strip", c: "special" },
  { key: "light-bulb", c: "special" },
];

export function SegregationGame({
  onComplete,
}: {
  onComplete: (r: SegResult) => void;
}) {
  const parentRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let game: { destroy: (b: boolean) => void } | null = null;
    let cancelled = false;

    (async () => {
      const Phaser = (await import("phaser")).default;
      if (cancelled || !parentRef.current) return;

      const W = 400;
      const H = 600;
      const BOTTOM = 545;

      type Sprite = Phaser.GameObjects.Image;
      let current: Sprite | null = null;
      let resolving = false;
      let score = 0;
      let combo = 0;
      let bestCombo = 0;
      let processed = 0;
      let correct = 0;
      let finished = false;
      let swiping = false;
      let sx = 0;
      let sy = 0;

      let scoreText: Phaser.GameObjects.Text;
      let comboText: Phaser.GameObjects.Text;
      let progressText: Phaser.GameObjects.Text;

      const pick = () => POOL[Math.floor(Math.random() * POOL.length)];

      function preload(this: Phaser.Scene) {
        this.load.image("sky-bg", "/assets/scenes/sky-bg.png");
        POOL.forEach((it) => this.load.image(it.key, `/assets/items/${it.key}.png`));
      }

      function create(this: Phaser.Scene) {
        const scene = this;

        const bgImg = scene.add.image(W / 2, H / 2, "sky-bg");
        bgImg.setDisplaySize(W, H);
        bgImg.setAlpha(0.9);

        // direction hints — no bins, just swipe
        const label = (x: number, y: number, t: string, color: string) =>
          scene.add
            .text(x, y, t, { fontSize: "16px", fontStyle: "bold", color })
            .setOrigin(0.5)
            .setAlpha(0.85);
        label(46, 300, "◀\nWET", "#15803d");
        label(354, 300, "DRY\n▶", "#3f6b86");
        label(W / 2, 566, "▼ SPECIAL ▼", "#a96a52");

        // HUD
        scene.add.rectangle(W / 2, 18, W, 36, 0xfbf7ef, 0.82);
        scoreText = scene.add.text(12, 8, "Score 0", {
          fontSize: "16px",
          fontStyle: "bold",
          color: "#494339",
        });
        progressText = scene.add
          .text(200, 10, `0 / ${TOTAL}`, { fontSize: "14px", color: "#6b6457" })
          .setOrigin(0.5, 0);
        comboText = scene.add
          .text(388, 8, "", { fontSize: "17px", fontStyle: "bold", color: "#a96a52" })
          .setOrigin(1, 0);

        const burst = (x: number, y: number, color: number) => {
          for (let i = 0; i < 12; i++) {
            const p = scene.add.circle(x, y, Phaser.Math.Between(3, 6), color);
            const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const dist = Phaser.Math.Between(26, 70);
            scene.tweens.add({
              targets: p,
              x: x + Math.cos(ang) * dist,
              y: y + Math.sin(ang) * dist,
              alpha: 0,
              scale: 0.2,
              duration: Phaser.Math.Between(350, 600),
              ease: "Quad.easeOut",
              onComplete: () => p.destroy(),
            });
          }
        };

        const flash = (x: number, y: number, msg: string, color: string) => {
          const t = scene.add
            .text(x, y, msg, { fontSize: "26px", fontStyle: "bold", color })
            .setOrigin(0.5);
          scene.tweens.add({
            targets: t,
            y: y - 56,
            alpha: 0,
            scale: 1.3,
            duration: 700,
            ease: "Quad.easeOut",
            onComplete: () => t.destroy(),
          });
        };

        const updateCombo = () => {
          if (combo >= 2) {
            comboText.setText(`🔥 ${combo}`);
            comboText.setScale(1.5);
            scene.tweens.add({ targets: comboText, scale: 1, duration: 200 });
          } else {
            comboText.setText("");
          }
        };

        const spawn = () => {
          if (finished) return;
          const item = pick();
          const obj = scene.add.image(200, 80, item.key);
          const base = 78 / Math.max(obj.width, obj.height);
          obj.setScale(0);
          obj.setData("cat", item.c);
          obj.setData("base", base);
          current = obj;
          resolving = false;
          scene.tweens.add({ targets: obj, scale: base, duration: 260, ease: "Back.easeOut" });
        };

        const resolve = (action: "left" | "right" | "special") => {
          if (!current || resolving || finished) return;
          resolving = true;
          const obj = current;
          current = null;
          const cat = obj.getData("cat");
          const ok =
            (cat === "wet" && action === "left") ||
            (cat === "dry" && action === "right") ||
            (cat === "special" && action === "special");

          // fly off in the chosen direction
          const fly =
            action === "left"
              ? { x: -80, y: obj.y }
              : action === "right"
                ? { x: W + 80, y: obj.y }
                : { x: obj.x, y: H + 80 };

          if (ok) {
            combo += 1;
            bestCombo = Math.max(bestCombo, combo);
            const mult = Math.min(1 + Math.floor((combo - 1) / 3), 4);
            const gain = 10 * mult;
            score += gain;
            correct += 1;
            sfx.correct(combo);
            flash(obj.x, obj.y - 10, `+${gain}`, "#15803d");
            burst(obj.x, obj.y, 0x7f9a78);
          } else {
            combo = 0;
            score = Math.max(0, score - 5);
            sfx.wrong();
            scene.cameras.main.shake(150, 0.012);
            flash(obj.x, obj.y, "✗ -5", "#c0563f");
          }
          scene.tweens.add({
            targets: obj,
            x: fly.x,
            y: fly.y,
            alpha: 0,
            duration: 240,
            ease: "Quad.easeIn",
            onComplete: () => obj.destroy(),
          });

          processed += 1;
          scoreText.setText(`Score ${score}`);
          progressText.setText(`${processed} / ${TOTAL}`);
          updateCombo();

          if (processed >= TOTAL) {
            finished = true;
            scene.time.delayedCall(450, () => {
              const accuracy = Math.round((correct / TOTAL) * 100);
              onCompleteRef.current({ accuracy, score, correct, total: TOTAL, bestCombo });
            });
          } else {
            scene.time.delayedCall(340, spawn);
          }
        };

        // swipe: left = Wet, right = Dry, down = Special; small swipe = drop back
        scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
          if (!current || resolving) return;
          swiping = true;
          sx = p.x;
          sy = p.y;
        });
        scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
          if (!swiping || !current || resolving) return;
          current.x = Phaser.Math.Clamp(p.x, 30, W - 30);
          current.y = Phaser.Math.Clamp(p.y, 60, H - 60);
        });
        scene.input.on("pointerup", (p: Phaser.Input.Pointer) => {
          if (!swiping || !current || resolving) {
            swiping = false;
            return;
          }
          swiping = false;
          const dx = p.x - sx;
          const dy = p.y - sy;
          if (Math.abs(dx) > Math.abs(dy)) {
            if (dx < -45) return void (sfx.whoosh(), resolve("left"));
            if (dx > 45) return void (sfx.whoosh(), resolve("right"));
          } else if (dy > 45) {
            return void (sfx.whoosh(), resolve("special"));
          }
          scene.tweens.add({ targets: current, x: 200, duration: 150 });
        });

        (scene as Phaser.Scene & { _resolve?: typeof resolve })._resolve = resolve;
        scene.time.delayedCall(450, spawn);
      }

      function update(this: Phaser.Scene, _t: number, delta: number) {
        if (!current || resolving || finished || swiping) return;
        const fallSpeed = 88 + processed * 5;
        current.y += (fallSpeed * delta) / 1000;
        if (current.y >= BOTTOM) {
          const r = (this as Phaser.Scene & { _resolve?: (a: "special") => void })._resolve;
          if (r) r("special");
        }
      }

      game = new Phaser.Game({
        type: Phaser.AUTO,
        width: W,
        height: H,
        parent: parentRef.current,
        backgroundColor: "#eaf2fb",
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
      style={{ aspectRatio: "400 / 600", maxHeight: "68vh" }}
    />
  );
}
