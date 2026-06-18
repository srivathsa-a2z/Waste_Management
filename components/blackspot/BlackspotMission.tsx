"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Confetti } from "@/components/Confetti";
import { ImpactCard } from "@/components/ImpactCard";
import { useWard } from "@/lib/store";
import { sfx } from "@/lib/sound";
import {
  LocalityScene,
  TrashSortStage,
  SweepFloorStage,
  DecorateStage,
  LocalityDisplay,
  type TrashItem,
  type Plant,
  type WallItem,
} from "./LocalityScene";

const TRASH: TrashItem[] = [
  { key: "banana-peel", cat: "wet" },
  { key: "vegetable-scraps", cat: "wet" },
  { key: "apple-core", cat: "wet" },
  { key: "newspaper", cat: "dry" },
  { key: "plastic-bottle", cat: "dry" },
  { key: "cardboard-box", cat: "dry" },
  { key: "battery", cat: "special" },
  { key: "light-bulb", cat: "special" },
];

type Stage = "intro" | "sort" | "sweep" | "cutscene" | "decorate" | "report" | "resolved";

export function BlackspotMission() {
  const router = useRouter();
  const applyDelta = useWard((s) => s.applyDelta);
  const markComplete = useWard((s) => s.markComplete);
  const recordScore = useWard((s) => s.recordScore);
  const [stage, setStage] = useState<Stage>("intro");
  const [wall, setWall] = useState<WallItem[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [interventions, setInterventions] = useState<string[]>([]);

  const afterSweep = () => {
    applyDelta({ cleanliness: 18, environment: 6 });
    setStage("cutscene");
  };
  const toDecorate = () => {
    applyDelta({ cleanliness: -12, satisfaction: -4 });
    setStage("decorate");
  };
  const toReport = () => {
    applyDelta({ environment: 8, satisfaction: 4 });
    setStage("report");
  };
  const toResolved = () => {
    applyDelta({ cleanliness: 20, satisfaction: 18, environment: 18 });
    sfx.win();
    setStage("resolved");
  };
  const finish = () => {
    recordScore("blackspot", 80);
    markComplete("blackspot");
    router.push("/impact");
  };

  return (
    <main className="flex flex-1 flex-col">
      <TopBar title="Blackspot Crisis" backHref="/" />

      {stage === "intro" && <Intro onStart={() => setStage("sort")} />}

      {stage === "sort" && (
        <Phase
          badge="Level 1 · Personal Action"
          title="Clean up the blackspot"
          sub="People dump garbage against this wall. Drag each piece into the right bin."
        >
          <TrashSortStage items={TRASH} onDone={() => setStage("sweep")} />
        </Phase>
      )}

      {stage === "sweep" && (
        <Phase
          badge="Level 1 · Sweep it clean"
          title="Sweep the floor"
          sub="The big stuff is sorted — now sweep up the dust."
        >
          <SweepFloorStage onDone={afterSweep} />
        </Phase>
      )}

      {stage === "cutscene" && <ReturnCutscene onContinue={toDecorate} />}

      {stage === "decorate" && (
        <DecorateStage
          wall={wall}
          setWall={setWall}
          plants={plants}
          setPlants={setPlants}
          onDone={toReport}
        />
      )}

      {stage === "report" && (
        <ReportStage
          wall={wall}
          plants={plants}
          interventions={interventions}
          onPlace={setInterventions}
          onDone={toResolved}
        />
      )}

      {stage === "resolved" && (
        <Resolution
          wall={wall}
          plants={plants}
          interventions={interventions}
          onFinish={finish}
        />
      )}
    </main>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="self-start rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#15803d]">
      {children}
    </span>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={() => {
        if (!disabled) sfx.pop();
        onClick();
      }}
      disabled={disabled}
      className="clay-btn mt-auto px-6 py-3 text-center text-lg disabled:cursor-not-allowed"
    >
      {children}
    </button>
  );
}

function Phase({
  badge,
  title,
  sub,
  children,
}: {
  badge: string;
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <div className="cq-slide-up flex flex-1 flex-col gap-3 px-5 py-5">
      <Badge>{badge}</Badge>
      <h2 className="text-2xl font-bold text-stone-800">{title}</h2>
      <p className="text-sm text-stone-600">{sub}</p>
      {children}
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="cq-slide-up flex flex-1 flex-col gap-5 px-5 py-6">
      <Badge>Level 1 · Personal Action</Badge>
      <div className="flex flex-col items-center gap-4 text-center">
        <LocalityScene>
          <img
            src="/assets/items/cardboard-box.png"
            alt=""
            className="absolute bottom-[10%] left-[28%] h-[15%] -translate-x-1/2 drop-shadow"
          />
          <img
            src="/assets/items/plastic-bottle.png"
            alt=""
            className="absolute bottom-[8%] left-[58%] h-[15%] -translate-x-1/2 drop-shadow"
          />
          <div className="absolute bottom-[6%] left-1/2 flex -translate-x-1/2 items-end gap-0.5 text-2xl">
            🛍️🗑️🪰
          </div>
        </LocalityScene>
        <h2 className="text-2xl font-bold text-stone-800">A blackspot has formed</h2>
        <p className="max-w-xs text-stone-600">
          People dump garbage against this wall — and a conservancy worker
          clears it by hand, every week. Sort it, sweep it, and let's stop it
          for good.
        </p>
      </div>
      <PrimaryButton onClick={onStart}>Start cleaning →</PrimaryButton>
    </div>
  );
}

function ReturnCutscene({ onContinue }: { onContinue: () => void }) {
  const [phase, setPhase] = useState<"clean" | "returning" | "done">("clean");

  useEffect(() => {
    const t1 = setTimeout(() => {
      setPhase("returning");
      sfx.bad();
    }, 1500);
    const t2 = setTimeout(() => setPhase("done"), 3000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className="cq-slide-up flex flex-1 flex-col gap-5 px-5 py-6">
      <Badge>Level 1 · A few days later</Badge>
      <LocalityScene>
        <div
          className={`absolute bottom-[6%] left-1/2 flex -translate-x-1/2 items-end gap-0.5 text-2xl transition-all duration-1000 ${
            phase === "clean" ? "translate-y-6 opacity-0" : "opacity-100"
          }`}
        >
          🛍️🍌🗑️📦🪰
        </div>
      </LocalityScene>
      <p className="text-center text-stone-600">
        {phase === "clean"
          ? "The corner is spotless. Great work!"
          : "…but a few days later, the garbage is right back."}
      </p>
      {phase === "done" && (
        <>
          <div className="cq-pop-in flex flex-col items-center gap-3 text-center">
            <p className="text-xl font-bold text-stone-800">
              “Cleaning alone did not solve the problem.”
            </p>
            <p className="max-w-xs text-sm text-stone-500">
              People dump because nothing about the place has changed — and each
              week it breeds mosquitoes, draws strays, and a worker clears it
              again. So what would actually stop it?
            </p>
          </div>
          <PrimaryButton onClick={onContinue}>So what changes it? →</PrimaryButton>
        </>
      )}
    </div>
  );
}

const INTERVENTIONS = [
  { emoji: "📹", label: "CCTV" },
  { emoji: "👮", label: "Patrols" },
  { emoji: "💸", label: "Fines" },
  { emoji: "🟢", label: "Collection point" },
];

function ReportStage({
  wall,
  plants,
  interventions,
  onPlace,
  onDone,
}: {
  wall: WallItem[];
  plants: Plant[];
  interventions: string[];
  onPlace: (v: string[]) => void;
  onDone: () => void;
}) {
  const toggle = (emoji: string) => {
    if (interventions.includes(emoji)) onPlace(interventions.filter((x) => x !== emoji));
    else {
      sfx.good();
      onPlace([...interventions, emoji]);
    }
  };

  return (
    <div className="cq-slide-up flex flex-1 flex-col gap-4 px-5 py-5">
      <Badge>Level 3 · Citizen–Government</Badge>
      <h2 className="text-2xl font-bold text-stone-800">Report it with evidence</h2>
      <p className="text-sm text-stone-600">
        Your corner looks loved now — but lasting change needs the ward office.
        With your photos and dates as evidence, request what only they can
        install.
      </p>

      <LocalityDisplay wall={wall} plants={plants} extras={interventions} />

      <div className="grid grid-cols-2 gap-2">
        {INTERVENTIONS.map((it) => {
          const on = interventions.includes(it.emoji);
          return (
            <button
              key={it.emoji}
              onClick={() => toggle(it.emoji)}
              className={`flex items-center justify-center gap-2 rounded-2xl p-3 text-center shadow-sm ring-1 transition active:scale-[0.97] ${
                on ? "bg-[#16a34a] text-white ring-[#16a34a]" : "bg-white text-stone-800 ring-black/5"
              }`}
            >
              <span className="text-xl">{it.emoji}</span>
              <span className="text-sm font-bold">{it.label}</span>
            </button>
          );
        })}
      </div>

      <PrimaryButton onClick={onDone} disabled={interventions.length === 0}>
        {interventions.length === 0 ? "Pick at least one action" : "Submit report →"}
      </PrimaryButton>
    </div>
  );
}

function Resolution({
  wall,
  plants,
  interventions,
  onFinish,
}: {
  wall: WallItem[];
  plants: Plant[];
  interventions: string[];
  onFinish: () => void;
}) {
  return (
    <div className="cq-slide-up flex flex-1 flex-col gap-4 px-5 py-5">
      <Badge>Mission complete</Badge>
      <div className="relative">
        <Confetti />
        <div className="relative z-10 flex flex-col items-center gap-3 text-center">
          <LocalityDisplay wall={wall} plants={plants} extras={interventions} />
          <h2 className="text-2xl font-bold text-stone-800">
            Blackspot resolved — for good
          </h2>
          <p className="max-w-xs text-stone-600">
            With your mural, plants, monitoring and a real collection point, the
            dumping stopped for good.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-2xl bg-[#f0fdf4] p-4 text-sm ring-1 ring-black/5">
        <p className="text-stone-700">
          <strong>You alone</strong> cleaning it wasn’t enough.
        </p>
        <p className="text-stone-700">
          <strong>The community</strong> made it better, but not permanent.
        </p>
        <p className="text-stone-700">
          <strong>Citizens + government</strong> together made it last.
        </p>
      </div>

      <ImpactCard
        consequence="You didn't just clean it — you changed the place so dumping stopped inviting itself back."
        fact="Blackspots return because the spot invites dumping. Murals, plants, lighting and CCTV remove that invitation — which is why systemic fixes outlast a one-time clean-up."
      />

      <PrimaryButton onClick={onFinish}>See ward impact →</PrimaryButton>
    </div>
  );
}
