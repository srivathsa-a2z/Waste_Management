"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Confetti } from "@/components/Confetti";
import { ImpactCard } from "@/components/ImpactCard";
import { useWard } from "@/lib/store";
import { sfx, isMuted } from "@/lib/sound";
import dialogue from "@/data/missed-dialogue.json";

type Option = { label: string; to: string };
type Node =
  | { kind: "ask"; text: string; options: Option[] }
  | { kind: "end"; outcome: "good" | "bad"; text: string; detail: string };

const NODES = dialogue.nodes as unknown as Record<string, Node>;
const AVATAR = "/assets/char/kumar-avatar.png";

type Phase = "report" | "incoming" | "call" | "ended";
type Msg = { who: "me" | "ward"; text: string };

const REPORTS = [
  "Hi, my bin wasn't collected today. 🗑️",
  "There's garbage piling up on my street. ♻️",
];

export function MissedCollectionChat() {
  const router = useRouter();
  const applyDelta = useWard((s) => s.applyDelta);
  const markComplete = useWard((s) => s.markComplete);
  const recordScore = useWard((s) => s.recordScore);

  const [phase, setPhase] = useState<Phase>("report");

  // ---- report phase state ----
  const [msgs, setMsgs] = useState<Msg[]>([
    { who: "ward", text: "Ward 23 grievance desk. What's the problem?" },
  ]);
  const [reported, setReported] = useState(false);
  const [wardTyping, setWardTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // ---- call phase state ----
  const [nodeId, setNodeId] = useState("start");
  const [ended, setEnded] = useState<null | "good" | "bad">(null);
  const [speaking, setSpeaking] = useState(false);
  const [lastUser, setLastUser] = useState<string | null>(null);
  const [secs, setSecs] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      timers.current.forEach(clearTimeout);
    },
    []
  );
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 9e9, behavior: "smooth" });
  }, [msgs, wardTyping]);
  useEffect(() => {
    if (phase !== "call") return;
    const iv = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(iv);
  }, [phase]);

  const sendReport = (text: string) => {
    if (reported) return;
    sfx.send();
    setReported(true);
    setMsgs((m) => [...m, { who: "me", text }]);
    setWardTyping(true);
    timers.current.push(
      setTimeout(() => {
        setWardTyping(false);
        setMsgs((m) => [
          ...m,
          {
            who: "ward",
            text: "Thanks — we've logged it. Kumar from sanitation will call you back shortly. 📞",
          },
        ]);
        sfx.message();
        timers.current.push(setTimeout(() => setPhase("incoming"), 1700));
      }, 1300)
    );
  };

  const playLine = (id: string) => {
    setSpeaking(true);
    audioRef.current?.pause();
    let fired = false;
    const done = () => {
      if (fired) return;
      fired = true;
      setSpeaking(false);
    };
    if (!isMuted()) {
      try {
        const a = new Audio(`/voice/${id}.mp3`);
        audioRef.current = a;
        a.onended = done;
        a.onerror = done;
        void a.play().catch(done);
        timers.current.push(setTimeout(done, 9000));
      } catch {
        done();
      }
    } else {
      timers.current.push(
        setTimeout(done, Math.min(6000, 1200 + NODES[id].text.length * 45))
      );
    }
  };

  const answer = () => {
    sfx.pop();
    setPhase("call");
    setNodeId("start");
    setLastUser(null);
    playLine("start");
  };

  const choose = (opt: Option) => {
    if (speaking) return;
    sfx.send();
    setLastUser(opt.label);
    const next = NODES[opt.to];
    setNodeId(opt.to);
    timers.current.push(
      setTimeout(() => {
        playLine(opt.to);
        if (next.kind === "end") {
          if (next.outcome === "good") {
            applyDelta({ cleanliness: 12, satisfaction: 14 });
            sfx.good();
          } else {
            applyDelta({ cleanliness: -8, satisfaction: -8 });
            sfx.bad();
          }
          recordScore("missed-collection", next.outcome === "good" ? 50 : 15);
          markComplete("missed-collection");
          setEnded(next.outcome);
          setPhase("ended");
        }
      }, 350)
    );
  };

  /* ---------------- REPORT (user contacts the ward) ---------------- */
  if (phase === "report") {
    return (
      <main className="flex flex-1 flex-col">
        <TopBar title="Report an issue" backHref="/" />
        <div className="flex items-center gap-3 border-b border-black/5 bg-[#fffdf8] px-4 py-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dcfce7] text-xl">
            🏢
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-stone-800">Ward 23 Office</p>
            <p className="text-xs text-[#15803d]">Grievance desk · online</p>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 space-y-2.5 overflow-y-auto bg-[#eef0e8] px-4 py-4"
        >
          {msgs.map((b, i) => (
            <div
              key={i}
              className={`flex ${b.who === "me" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`cq-slide-up max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                  b.who === "me"
                    ? "rounded-br-sm bg-[#16a34a] text-white"
                    : "rounded-bl-sm bg-white text-stone-700 ring-1 ring-black/5"
                }`}
              >
                {b.text}
              </div>
            </div>
          ))}
          {wardTyping && (
            <div className="flex justify-start">
              <div className="flex gap-1 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm ring-1 ring-black/5">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-2 w-2 animate-bounce rounded-full bg-stone-300"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-black/5 bg-[#fffdf8] px-4 py-4">
          {!reported ? (
            <div className="flex flex-col gap-2">
              <p className="mb-1 text-xs font-bold text-stone-500">
                Tap to send your report:
              </p>
              {REPORTS.map((r) => (
                <button
                  key={r}
                  onClick={() => sendReport(r)}
                  className="rounded-2xl bg-[#f0fdf4] px-4 py-3 text-left text-sm font-bold text-stone-800 ring-1 ring-black/10 transition active:scale-[0.98]"
                >
                  {r}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-center text-sm font-bold text-stone-400">
              Waiting for a callback…
            </p>
          )}
        </div>
      </main>
    );
  }

  /* ---------------- INCOMING CALL ---------------- */
  if (phase === "incoming") {
    return (
      <main className="flex flex-1 flex-col">
        <TopBar title="Incoming call" backHref="/" />
        <div className="flex flex-1 flex-col items-center justify-between bg-gradient-to-b from-[#e9ece0] to-[#dbe5d9] px-6 py-10 text-center">
          <div className="mt-6 flex flex-col items-center gap-4">
            <p className="text-sm font-bold uppercase tracking-wide text-stone-500">
              Kumar is calling back…
            </p>
            <img
              src={AVATAR}
              alt="Kumar"
              className="cq-bounce h-36 w-36 rounded-full object-cover shadow-xl ring-4 ring-white"
            />
            <div>
              <h2 className="text-2xl font-bold text-stone-800">Kumar</h2>
              <p className="text-sm font-bold text-[#15803d]">
                Ward 23 Sanitation
              </p>
            </div>
            <p className="max-w-xs text-sm text-stone-500">
              About the issue you just reported.
            </p>
          </div>
          <div className="flex w-full items-center justify-around">
            <button
              onClick={() => router.push("/")}
              className="flex flex-col items-center gap-1"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500 text-2xl text-white shadow-lg active:scale-90">
                ✕
              </span>
              <span className="text-xs font-bold text-stone-500">Decline</span>
            </button>
            <button onClick={answer} className="flex flex-col items-center gap-1">
              <span className="cq-bounce flex h-16 w-16 items-center justify-center rounded-full bg-green-500 text-2xl text-white shadow-lg">
                📞
              </span>
              <span className="text-xs font-bold text-stone-500">Answer</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  /* ---------------- CALL / ENDED ---------------- */
  const node = NODES[nodeId];
  const mmss = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(
    secs % 60
  ).padStart(2, "0")}`;

  return (
    <main className="flex flex-1 flex-col">
      <TopBar title="Call · Kumar" backHref="/" />
      <div className="relative flex flex-1 flex-col items-center bg-gradient-to-b from-[#e9ece0] to-[#dbe5d9] px-6 py-6">
        {ended === "good" && <Confetti />}
        <p className="text-xs font-bold text-stone-500">
          {mmss} · {ended ? "call ended" : "on call"}
        </p>

        <div className="relative mt-4">
          {speaking && <span className="cq-pulse absolute inset-0 rounded-full" />}
          <img
            src={AVATAR}
            alt="Kumar"
            className={`h-28 w-28 rounded-full object-cover shadow-xl ring-4 ring-white ${
              speaking ? "cq-bounce" : ""
            }`}
          />
        </div>
        <h2 className="mt-3 text-xl font-bold text-stone-800">Kumar</h2>

        <div className="mt-4 w-full max-w-sm rounded-2xl bg-white/85 px-4 py-3 text-center text-sm font-semibold text-stone-700 shadow ring-1 ring-black/5">
          <button
            onClick={() => playLine(nodeId)}
            aria-label="Replay"
            className="mr-1 text-[#15803d] active:scale-90"
          >
            🔊
          </button>
          {node.text}
        </div>

        {lastUser && (
          <p className="mt-3 text-sm italic text-stone-500">You: “{lastUser}”</p>
        )}

        <div className="mt-auto w-full max-w-sm">
          {!ended && node.kind === "ask" && (
            <div className="flex flex-col gap-2">
              {speaking && (
                <p className="text-center text-xs font-bold text-stone-400">
                  Kumar is speaking…
                </p>
              )}
              {node.options.map((opt) => (
                <button
                  key={opt.to + opt.label}
                  onClick={() => choose(opt)}
                  disabled={speaking}
                  className="clay-card px-4 py-3 text-left text-sm font-bold text-stone-800 transition active:translate-y-0.5 disabled:opacity-40"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {ended && node.kind === "end" && (
            <div className="relative z-10 flex flex-col gap-3">
              <div
                className={`rounded-2xl p-4 text-sm ring-1 ${
                  ended === "good"
                    ? "bg-green-50 text-green-800 ring-green-100"
                    : "bg-red-50 text-red-800 ring-red-100"
                }`}
              >
                <p className="mb-1 font-bold">
                  {ended === "good" ? "✅ Good outcome" : "⚠️ Bad outcome"}
                </p>
                {node.detail}
              </div>
              <ImpactCard
                consequence={
                  ended === "good"
                    ? "Reporting it — not dumping — kept your street clean."
                    : "Dumping on the street had knock-on consequences for the whole lane."
                }
                fact="Waste left out in the monsoon breeds mosquitoes within a week and draws stray dogs and cattle. Reporting to the ward is what actually gets a missed pickup fixed."
              />
              {ended === "bad" ? (
                <button
                  onClick={() => {
                    setPhase("call");
                    setEnded(null);
                    setNodeId("start");
                    setLastUser(null);
                    playLine("start");
                  }}
                  className="clay-btn px-6 py-3 text-center"
                >
                  Try the call again
                </button>
              ) : (
                <button
                  onClick={() => router.push("/")}
                  className="clay-btn px-6 py-3 text-center"
                >
                  Back to ward →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
