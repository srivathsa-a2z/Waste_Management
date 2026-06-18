# CivicQuest: Ward 23 — Tightened V1 Spec

**Status:** V1 build spec
**Last updated:** 2026-06-16
**Goal of V1:** Validate the core gameplay framework — the **personal → community → government** learning arc — with a real room of 10–15 players.

---

## 1. What V1 actually has to prove

The novel, unproven idea in CivicQuest is the **three-stage learning journey**. Sorting-trash mechanics are already proven elsewhere; they don't need validating. So V1 is built around one question:

> Does playing the personal → community → government arc make a player *feel* why systemic change matters (not just "sort your trash")?

Everything below is scoped to answer that with the least possible build.

### Success metric (corrected)
A first-time player, on their own phone, can:
1. Finish a full session in **6–9 minutes** (revised from 5–7; the old number was impossible against the old scope).
2. Pass a **4-question reflection** at the end showing they understood:
   - How waste should be segregated
   - Why blackspots occur
   - How sanitation systems work
   - How citizens can collaborate with authorities

If players leave with those four learnings — measurably, via the reflection — V1 is a success.

---

## 2. Scope: in / out

### ✅ Build (the V1 playable set)
| # | Module | Why it's in |
|---|--------|-------------|
| **Hero** | **Blackspot Crisis — full L1 → L2 → L3** | This *is* the framework. The whole product thesis lives here. |
| Support 1 | **Waste Segregation Challenge** | The fun, fast hook that pulls people in and teaches recognition. |
| Support 2 | **Missed Collection (chat sim)** | Reinforces the same citizen↔system thesis as Blackspot L3. |

### 🔒 Parked (show as "Coming Soon" cards — built later)
- Sanitation Worker Simulator
- Recycling Challenge
- Collection Vehicle Challenge — **also off-thesis** (road safety is a *different* future vertical; if revived, reframe to route/logistics, not driving safety)

The selection screen still *shows* all six, so the room sees the platform breadth — but only three are playable. This gets the breadth signal without three extra builds.

---

## 3. Room / hosting model

**Decision:** Each player plays **independently on their own phone** via a single shared URL (QR code on the projector). No login, no backend required for the core. This is the whole point — zero-friction access for 10–15 people at once.

- Host opens the URL, displays the QR code on screen.
- Everyone scans → instantly playing. No app store, no install, no account.
- Progress + scores live in the player's own browser (localStorage).

### 🌟 Stretch (only if time permits): Shared Live Ward Dashboard
A big screen at the front shows **one Ward 23 dashboard** that every player's points roll up into, in real time — the room *collectively* heals the ward. This is on-thesis (community action) and a strong demo moment.
- Requires a lightweight realtime backend (**Supabase realtime**, ~1 table + a channel).
- **Designed as a bolt-on:** the core ships fully without it; turning it on only swaps where the dashboard reads its numbers from. Do not let this block the core.

---

## 4. Tech stack (deliberately minimal)

| Layer | Choice | Notes |
|-------|--------|-------|
| App shell | **Next.js (App Router) as a PWA** | One URL, shareable by QR, mobile-first, no install. |
| Arcade games | **Phaser 3** | For Segregation (falling objects) and Blackspot L1 (drag-to-bin). |
| Chat sim & L2/L3 | **Plain React** | Missed Collection, Blackspot L2/L3 are UI/state flows — no game engine needed. |
| State / progress | **localStorage + Zustand** | No auth, no DB for core. |
| Analytics | Anonymous event log (e.g. Plausible or a tiny `/api/event` route) | To measure the success metric across the room. |
| Stretch backend | **Supabase** (realtime + one `ward_contributions` table) | Only for the shared dashboard. |

**Explicitly NOT in V1:** user accounts, React Native / app-store build, persistent per-user DB. All premature for validation.

---

## 5. Screens (trimmed to what's needed)

1. **Home / Start** — title, "Enter Ward 23", QR-friendly landing.
2. **Ward Dashboard** — 3 meters: Cleanliness, Citizen Satisfaction, Environmental Health. Completing a game **visibly moves these** (see §7).
3. **Mini-Game Select** — 6 cards: 3 playable, 3 "Coming Soon".
4. **Waste Segregation** (Phaser).
5. **Missed Collection** chat interface (React).
6. **Blackspot Crisis** — single entry that runs the L1→L2→L3 flow.
7. **Impact Summary + 4-Q Reflection** — final screen; measures the success metric.

*(Down from 10 screens. Sanitation/Recycling/Vehicle screens removed until those games are built.)*

---

## 6. Game specs

### 6.1 Waste Segregation Challenge (Support — the hook)
- **Mechanic:** objects fall from top. **Swipe left = Wet, swipe right = Dry, let it fall = Special** (e-waste/medical/hazardous).
- **Items:** Wet (banana peel, veg waste, food scraps); Dry (newspaper, plastic bottle, cardboard); Special (battery, medicine strip, light bulb).
- **Scoring:** correct +10, wrong −5, **combo multiplier** on consecutive correct.
- **Win:** sort **20 items**, then show **accuracy %**.
- **Dashboard effect:** accuracy → Cleanliness meter bump.
- **Learning:** recognize common waste categories. *(Mobile note: support tap-zones as fallback for swipe.)*

### 6.2 Missed Collection (Support — chat sim)
- **Trigger:** "You missed today's waste collection."
- **Flow:** branching conversation with a sanitation worker / ward rep. Worker asks: Is it segregated? Is someone home? Can you store it safely? Want directions to a collection point? Player picks responses.
- **Outcomes:**
  - **Good** → waste stored safely / collection point used / alternate pickup planned.
  - **Bad** → dumped outside → dogs scatter it → Cleanliness drops (shown visually).
- **Win:** reach a responsible solution.
- **Dashboard effect:** good outcome → Citizen Satisfaction up.
- **Learning:** citizens can engage civic systems instead of defaulting to improper disposal.

### 6.3 Blackspot Crisis — **THE HERO** (full arc)
See §7 for the detailed beat sheet. This is where the polish budget goes.

---

## 7. Blackspot Crisis — the hero arc (build in detail)

This single mission demonstrates the entire CivicQuest framework. Three stages, played in sequence.

### Stage 1 — Personal Action *(playable, polished)*
- **Mechanic:** drag waste items from a garbage pile into correct bins (Wet/Dry/Special). Phaser drag-and-drop.
- **Result:** area becomes clean → satisfying "cleaned!" beat.
- **THE KEY MOMENT — do not cut corners here:** a short cutscene shows garbage **returning** later. Message: *"Cleaning alone did not solve the problem."*
- This negative-feedback beat is the emotional core of the whole product. It's the "aha" that justifies Stages 2 and 3. Spend disproportionate polish on it — it's the thing players will describe to others.

### Stage 2 — Community Action *(playable, lighter fidelity ok)*
- **Mechanic:** beautify the area — pick from **Mural / Awareness Board / Plants**.
- **Result:** dumping **reduces but persists**. Message reinforces: better, but not solved.
- **Dashboard effect:** Environmental Health up, but blackspot not gone.

### Stage 3 — Citizen–Government Collaboration *(playable, the payoff)*
- **Mechanic:** report the issue to authorities + provide evidence. Choose interventions: **CCTV / Patrols / Fines / Additional Collection Point**.
- **Result:** **permanent solution** — blackspot resolved for good. Big positive dashboard swing across all three meters.
- **Learning:** long-term change requires systemic solutions + citizen–government collaboration.

> Stages 2 and 3 can be lower-fidelity (choice screens with strong visual feedback) — fidelity belongs in Stage 1's clean→return loop and Stage 3's resolution payoff.

---

## 8. Dashboard feedback loop (don't skip)

The three meters (Cleanliness, Citizen Satisfaction, Environmental Health) must **visibly react** to each completed activity, or the "your actions heal the ward" message is hollow.

| Activity | Moves |
|----------|-------|
| Segregation accuracy | Cleanliness |
| Missed Collection good outcome | Citizen Satisfaction |
| Blackspot L1 (temporary) | Cleanliness ↑ then partial ↓ (it comes back!) |
| Blackspot L2 | Environmental Health |
| Blackspot L3 | All three ↑↑ (permanent) |

The L1 "↑ then ↓" on the dashboard mirrors the cutscene — the dashboard itself teaches the lesson.

---

## 9. Learning measurement (the validation instrument)

On the **Impact Summary** screen, a 4-question reflection maps 1:1 to the success metric:
1. Which bin does a battery go in? *(segregation)*
2. Why did the blackspot keep coming back after cleaning? *(why blackspots occur)*
3. What does a sanitation worker check at each house? *(how systems work)*
4. What finally solved the blackspot for good? *(citizen–government collaboration)*

Log results anonymously. **% of players answering all 4 correctly = the V1 validation number.** Without this, "validation" is unmeasurable.

---

## 10. Build plan / milestones

**Milestone 1 — Skeleton (playable spine)**
Next.js PWA shell · Home → Dashboard → Select → Impact routing · localStorage state · dashboard meters wired (fake data).

**Milestone 2 — The Hero**
Blackspot L1 drag-to-bin (Phaser) + the clean→return cutscene · L2 beautify choices · L3 report/intervene + resolution. Get the full arc playable end to end.

**Milestone 3 — Supporting games**
Waste Segregation (Phaser falling/swipe) · Missed Collection chat sim.

**Milestone 4 — Validation polish**
4-Q reflection + anonymous analytics · dashboard reactions tuned · QR landing + mobile/touch QA on real phones.

**Milestone 5 — Stretch (only if time)**
Supabase shared live Ward dashboard for the room.

---

## 11. Open questions
- Visual style / asset source for waste items (illustrated set vs icons vs photos)? Affects build time most.
- Languages — English only for V1, or Tamil/English given Hosur Ward 23 context?
- Is there a projector/shared screen in the room (needed for QR + the stretch dashboard)?
