# CivicQuest: Ward 23

A mobile-first, web-hosted educational game that teaches civic **waste-management** awareness through a set of quick mini-games, set in **Hosur Ward 23, Tamil Nadu**. Built to be played by **10–15 people at once**, each on their own phone, from a single shared URL (scan a QR code → play instantly, no install, no login).

> **The point of V1:** prove that playing a **personal → community → government** learning arc makes a player *feel* why systemic change matters. Success is measured by a 4-question reflection at the end of a session.

The four target learnings every player should leave with:
1. How to **segregate** waste (wet / dry / special)
2. **Why blackspots** (illegal dumping spots) keep coming back
3. How **sanitation systems** actually work
4. How **citizens collaborate with government** for lasting change

See [`V1_SPEC.md`](V1_SPEC.md) for the full product spec, scope decisions, and the success metric.

---

## Tech stack

| Layer | Choice |
|-------|--------|
| App shell | **Next.js 15** (App Router) as a mobile-first PWA |
| Arcade mini-games | **Phaser 3.90** (Segregation swipe game, Blackspot drag-to-bin) |
| UI flows & state | **React 19** + **Zustand** (persisted to `localStorage`) |
| Styling | **Tailwind CSS v4** (`@tailwindcss/postcss`) + a custom vibrant theme in `app/globals.css` |
| Sound | **WebAudio** — all SFX & ambient music are synthesized at runtime (no audio files) |
| Analytics | Anonymous event log in `localStorage` (`lib/analytics.ts`) — drives the validation metric |
| Asset generation *(dev-only)* | **ComfyUI + Flux** via `scripts/comfy-gen.mjs` |
| Voice generation *(dev-only)* | **Edge neural TTS** (`msedge-tts`) via `scripts/gen-voice.mjs` |

There is **no backend** in V1 — everything runs client-side. All progress and scores live in the player's own browser. (A shared real-time room dashboard is a planned stretch; see [What's next](#whats-next).)

---

## Getting started

Requires **Node.js 20+** (developed on Node 25).

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm run start        # serve the production build
npm run lint         # next lint
```

> **Windows / dev-server note:** if a hot-reload or a build ever leaves the dev server serving stale chunks (blank screen, "can't play any game"), clear the Next.js cache and restart:
> ```powershell
> Remove-Item -Recurse -Force .next ; npm run dev
> ```
> Then hard-refresh the browser (Ctrl+Shift+R).

---

## Project structure

```
app/                      # Next.js App Router
  page.tsx                # Landing = the Ward 23 map hub (splash, EcoPoints, mini-meters)
  play/[id]/page.tsx      # Routes all 6 games by id
  impact/page.tsx         # Ward health + 4-question reflection (the validation instrument)
  ward/page.tsx           # redirect("/") — map moved to the landing page
  globals.css             # The vibrant theme: design tokens, buttons, ambient animations

components/
  blackspot/              # HERO game — LocalityScene + BlackspotMission (sort → sweep → cutscene → decorate → report)
  segregation/            # Phaser swipe game (SegregationGame) + mission wrapper
  missed/                 # Missed Collection chat sim (report → ward replies → Kumar calls back)
  sanitation/             # Sanitation Worker route ("spot the item that doesn't belong")
  recycling/              # Recycling line (route waste to product stations)
  collection/             # POV garbage-truck driving
  WardMap.tsx, Splash.tsx, Logo.tsx, Reflection.tsx, ImpactCard.tsx, KumarCheer.tsx, ...

lib/
  store.ts                # Zustand persisted store (meters, completion, scores, EcoPoints)
  games.ts                # GAMES registry (id, title, thumbnail, reward, status)
  sound.ts                # WebAudio SFX + ambient music + mute toggle
  analytics.ts            # track() / getReflectionStats() — localStorage event log

data/
  missed-dialogue.json    # Kumar's dialogue nodes for the Missed Collection game

public/assets/            # All generated art (committed PNGs — see Asset pipeline)
  char/  items/  props/  scenes/

scripts/
  comfy-gen.mjs           # ComfyUI/Flux asset generator (dev-only)
  gen-voice.mjs           # Edge-TTS voice line generator (dev-only)
```

### The six mini-games
All six are playable. The **Blackspot Crisis** is the hero — it runs the full personal → community → government arc and is where the product thesis lives.

| id | Game | Mechanic |
|----|------|----------|
| `blackspot` | **Blackspot Crisis** (hero) | Sort the pile → sweep → *garbage returns* cutscene → decorate (mural/board/plants) → report to authorities → resolved |
| `segregation` | Waste Segregation | Swipe falling items: ◀ Wet · Dry ▶ · ▼ Special, with combo multiplier |
| `missed-collection` | Missed Collection | Chat sim: text the ward grievance desk, Kumar calls back, reach a responsible outcome |
| `sanitation-worker` | Sanitation Worker | Walk Kumar's route; tap the item that doesn't belong in each household bin |
| `recycling` | Recycling Line | Route waste on a conveyor to the right product station (bench/notebook/compost/bag) |
| `collection-vehicle` | Collection Vehicle | POV driving — collect bins, avoid hazards |

---

## Asset pipeline (dev-only)

Art is generated locally with **ComfyUI + Flux** and committed as PNGs under `public/assets/`. **You do not need ComfyUI to run or deploy the game** — the assets are already in the repo. You only need it to regenerate or add art.

```bash
# Requires ComfyUI running on 127.0.0.1:8188 with flux1-dev-fp8.safetensors
# and the BiRefNet background-removal model installed.

node scripts/comfy-gen.mjs --list                # list every asset in the manifest
node scripts/comfy-gen.mjs --only banana-peel     # regenerate one
node scripts/comfy-gen.mjs --names a,b,c           # regenerate several
node scripts/comfy-gen.mjs --cat items             # regenerate a whole category
node scripts/comfy-gen.mjs                         # regenerate everything
```

How it works: each manifest entry → a Flux text-to-image workflow → **BiRefNet** matting for a clean transparent cutout (`LoadBackgroundRemovalModel → RemoveBackground → InvertMask → JoinImageWithAlpha`) → trimmed PNG with `sharp`. Scenes skip the cutout.

**Art-direction rule (learned the hard way):** the vibrant palette is for **scenes, bins, character, and boards**. **Trash items must keep their true material colours** (a newspaper is grey, cardboard is brown, a battery is one colour) — vibrancy on items comes from gloss and lighting, *not* recolouring, or they turn into rainbow candy. The `STYLE_TRASH` constant enforces this; keep it that way when editing item prompts.

### Voice lines
```bash
node scripts/gen-voice.mjs     # regenerates Kumar's MP3s from data/missed-dialogue.json (en-IN neural voice)
```

---

## Deployment

This is a standard Next.js app and deploys cleanly to **Vercel** (recommended) or any Node host.

**Vercel (recommended):**
1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com) → *Add New Project* → import the repo.
3. Framework preset auto-detects **Next.js**. No env vars needed for V1. Deploy.
4. Share the deployment URL (generate a QR code from it) — that's the link the room scans.

**Any Node host:**
```bash
npm run build
npm run start    # serves on $PORT (default 3000)
```

---

## What's next

The deferred stretch goal from the spec, intentionally **not** built yet:

- **Shared live Ward dashboard** — a big screen at the front that every player's points roll up into in real time, so the room *collectively* heals the ward. Designed as a bolt-on: add a lightweight realtime backend (**Supabase**, ~1 table + a channel) and swap where the dashboard reads its numbers. The core ships fully without it — don't let it block anything.

Other open questions (from `V1_SPEC.md` §11): Tamil/English localization, and on-phone touch QA across a range of real devices.
