# Lessons Learned: Building Missions 1–6 (*Praha 1648: Víra v časech olova*)

This retrospective captures what worked well, what created friction or bugs across all six missions (**Útěk**, **Mříž**, **Doutnák**, **Jez a mlýnice**, **Zvon a čočka**, and **Kontramina**), and what to architect differently before adding Mission 7 or starting the next tactical campaign.

---

## 1. Snapshot of the Codebase After 6 Missions

Measured directly across `src/` at the completion of Mission 6 (ADRs 0001–0027):

| Area | Current Footprint | Signal |
| --- | --- | --- |
| Headless mission cores (`src/core/mission2.ts`–`mission6.ts`) | 780–1,371 lines each (~5,753 total) | Clean, pure, fast to unit-test |
| Store & combat orchestration (`useGameStore.ts`, `aiTurnRunner.ts`, `combatActions.ts`, `combatResolution.ts`, `scenarioLifecycle.ts`) | **10,756 lines** (`useGameStore.ts` alone is 4,260 lines) | High coupling; every mission adds bespoke state & actions |
| Battlefield & surroundings (`InstancedBattlefield.tsx`, `PragueSurroundings.tsx`, `pragueArchitecture.ts`) | **8,234 lines** (`InstancedBattlefield.tsx` is 4,161 lines) | Heavy per-mission branching for cutaways & palettes |
| Tactical HUD (`TacticalActionRibbon.tsx`, `MissionStatusChip.tsx`, `TacticalWorkspace.tsx`) | **3,281 lines** (`TacticalActionRibbon.tsx` is 2,132 lines) | Deep nested ternary chains & duplicated button JSX |
| Cross-cutting `scenario ===` branches | **244 occurrences across 23 files** | Main source of shotgun surgery when adding a mission |

Top `scenario ===` branching hotspots:
1. `src/store/aiTurnRunner.ts` — **34** branches
2. `src/components/canvas/InstancedBattlefield.tsx` — **33** branches
3. `src/components/ui/TacticalWorkspace.tsx` — **24** branches
4. `src/components/ui/TacticalActionRibbon.tsx` — **23** branches
5. `src/store/useGameStore.ts` — **19** branches
6. `src/store/combatActions.ts` — **19** branches

---

## 2. What Worked Well (Keep Doing)

### 2.1 Pure Headless Simulation Modules (ADR-0002)
Keeping `src/core/mission2.ts` through `src/core/mission6.ts` strictly free of React, Three.js, and Zustand paid dividends on every single mission. Complex mechanics—Mission 3's burning matchcord, Mission 4's river barge and sluice flood, Mission 5's optical telegraph and vertical courtyard light shaft, Mission 6's carryable bell petard, bulkhead smoke venting, and tunnel collapse—could all be exercised in milliseconds via `tsx` scripts before touching the browser.

### 2.2 Design-First + ADR + Glossary Discipline
Writing the tactical design document, ADR, glossary entries, and `AGENTS.md` biome/roof rules *before* coding prevented scope drift. Having exact tile coordinates, roof mask polygons, unit stats, and defeat/victory conditions written down upfront made store wiring, 3D dressing, and test assertions align cleanly.

### 2.3 Hard Lighting Budget & Zero-`<pointLight>` Dressing Rule (ADR-0015 / ADR-0022)
Centralizing real Three.js point lights into a fixed slot budget (`src/core/diegeticLights.ts`) and forbidding `<pointLight>` tags inside mission dressing components (`KlementinumDressing.tsx`, `HorseGateBreachDressing.tsx`, etc.) prevented WebGL shader recompilation spikes and uniform limits from breaking scenes as visual richness grew. Enforcing this via an automated source check in `scripts/test-diegetic-lights.ts` turned an architectural rule into a hard CI gate.

### 2.4 Procedural Geometry & Invariant Tests
`src/components/canvas/pragueArchitecture.test.ts` and `src/components/canvas/baroqueMaterials.test.ts` proved far more valuable than ad-hoc eyeballing:
- On Mission 6, `pragueArchitecture.test.ts` immediately caught two orthogonal New Town house rows intersecting (which caused a neighboring house's pilaster to bisect a portal) and caught a district style distribution skew before the browser was ever opened.
- `scripts/verify-all.ts` caught missing or mismatched Czech translation keys automatically across all six missions.

### 2.5 Mandatory Headless Browser Visual Critique Loop
Unit tests alone did not catch spatial and visual readability issues. Running live `1440×900` Playwright inspections across every floor (`P0`, `P1`, `P2`) and clicking real contextual buttons caught high-impact defects that were invisible in pure TypeScript tests:
- Ornate palace floor candelabra standing in the middle of a muddy subterranean mine gallery (`P0`).
- Floating torch flames on open rampart tiles without masonry pillars or iron brackets underneath.
- A decorative brass bell on the armory bench looking identical to the interactive Bronze Bell Petard after pickup.
- Carrier HUD text displaying the rank prefix (`"Nese: Hejtman"`) instead of the character's name (`"Nese: Kryštof"`).
- Cutaway subterranean gallery walls rendering too bright/chalky compared to the intended damp cellar chiaroscuro.
- Title screen card grid needing a balanced 3×2 layout when scaling from 5 to 6 chapters so all 6 cards fit inside `1440×900` without overflow.

---

## 3. Pain Points & Real Failure Modes Encountered

### 3.1 Shotgun Surgery When Adding a New Mission
Because scenario dispatch is implemented via `if/else` and nested ternary chains rather than a typed registry, adding Mission 6 required edits across **~30 files** spanning core simulation, store, AI, 2D rigs, 3D visuals, lighting, surroundings, battlefield cutaways, camera framing, URL routing, and 7 UI components. Missing a single file (such as `TurnSplashBanner`, `TacticalUtilitiesCapsule`, `inspectView`, or `App.tsx`) does not trigger a TypeScript error because `scenario === "mission5" ? ... : fallback` silently falls back to Mission 1 defaults.

### 3.2 Monolithic Store & Renderer Files
- `useGameStore.ts` (`4,260` lines) holds five separate nullable mission clocks (`m2`, `m3`, `m4`, `m5`, `m6`) and ~25 mission-specific action methods, most of which repeat the same boilerplate (guard `canCommand`, run pure step, update clock/units, recompute reachable tiles & visible targets, log chronicle entry, check outcome).
- `InstancedBattlefield.tsx` (`4,161` lines) mixes instanced tile/wall rendering with per-mission cutaway heuristics (`isFrontWall`) and hardcoded wall color hex ladders.
- `TacticalActionRibbon.tsx` (`2,132` lines) duplicates button markup and hover-tooltip switch cases for every single contextual verb across Missions 2–6.

### 3.3 Positional & Overloaded Function Parameters
In `CombatSystem.ts`, `evaluateVisibleTargets(grid, attacker, allUnits, weather, fromPosOrVisibleIds?, visibleEnemyIdsArg?)` uses a union-typed 5th parameter (`GridCoord | Set<string>`). In Mission 6 AI, passing `(..., undefined, bestTile.coord)` accidentally put a `GridCoord` into `visibleEnemyIdsArg` (`Set<string>`). TypeScript didn't reject it cleanly in all call contexts, and it only surfaced as a runtime `visibleEnemyIds.has is not a function` crash when `scripts/test-mission6.ts` executed `computeMission6Ai`.

### 3.4 String-Prefix Rendering Conventions & Unvalidated Fixture Anchors
In `PracticalFlames.tsx`, whether a fixture renders as a wall/pillar sconce or a standing floor candelabrum is determined by `state.id.startsWith("sconce")` rather than an explicit data field. Meanwhile, `scripts/test-diegetic-lights.ts` verified pillar/floor anchoring for Mission 1's `CANDELABRA`/`TORCHES`, but only checked fixture *counts* for Missions 4–6. As a result, Mission 6 initially placed `candelabrum-*` IDs on open floor tiles and `torch-*` IDs off-pillar.

### 3.5 Duplicated Spatial Geometry Across Layers
For every mission, the same architectural boundaries are encoded manually in 4–5 places:
1. `createMissionNGrid()` tile painting and `is*Roofed(x, y, z)` in `src/core/missionN.ts`,
2. Camera-facing front-wall cutaway coordinates in `src/components/canvas/InstancedBattlefield.tsx`,
3. `MISSIONN_BOARD_BOUNDS` and street row specs in `src/components/canvas/pragueArchitecture.ts`,
4. Decorative props in `src/components/canvas/<Mission>Dressing.tsx`,
5. Documentation in `AGENTS.md`.

Changing a room wall or stair coordinate in one file silently desynchronizes cutaways, rain masking, or surrounding houses in another.

### 3.6 Fixed Sleep Timers in Browser Automation
Using fixed `sleep 4.0` before taking initial screenshots captured the `"PRAHA 1648..."` loading screen on a cold Vite/Three.js bundle load. Waiting explicitly for a mounted interactive HUD selector (`footer[aria-label]`) before sleeping for the turn-splash fade proved completely deterministic.

---

## 4. What to Do Differently Next Time (Actionable Playbook)

### 4.1 Replace `scenario ===` Chains with an Exhaustive `MissionRegistry`
Define a single `Record<ScenarioId, MissionDefinition>` registry so TypeScript enforces compile-time exhaustiveness across the entire app. Adding a new `ScenarioId` should immediately highlight every missing hook at compile time rather than silently falling back to Mission 1.

Each `MissionDefinition<TState>` should own:
- **Metadata & UX**: briefing card config (icon, i18n keys, chapter order), weather, FoW flag, initial active floor, camera focus target/distance, floor labels (`P0`–`P2`), splash & epilogue resolvers, and status-chip segments.
- **Simulation**: `createGrid`, `createUnits`, `createInitialState(campaign)`, `computeAi`, `judgeOutcome`, and lifecycle hooks (`onPlayerMove`, `onMeleeHit`, `onExplosion`, `onPlayerTurnEnd`, `onEnemyTurnEnd`).
- **Presentation**: `getDiegeticFixtures()`, `getLightingProfile()`, `getWallPalette()`, `getCutawayPlanes()`, `getArchitectureBounds()`, `getRowSpecs()`, and lazy-loaded `DressingComponent`.

**Expected impact**: Adding Mission 7 drops from editing **~30 files** to creating **4 files** (`mission7.ts`, `Mission7Dressing.tsx`, i18n keys, `test-mission7.ts`) plus registering one entry in `MISSION_REGISTRY`.

### 4.2 Unify Contextual Verbs Behind a Generic Action Dispatcher
Instead of adding 5–7 store methods and 150 lines of JSX per mission:
- Have each mission expose `getAvailableActions(ctx): MissionActionDescriptor[]` where each descriptor contains `{ id, labelKey, ariaKey, tipKey, apCost, tone, disabledReason?, execute(ctx) }`.
- Replace 25+ per-mission store methods with a single `executeMissionAction(actionId: string)` action that handles the shared transaction boilerplate (AP guard, state transition, reachable/target recomputation, chronicle logging, victory/defeat check).
- `TacticalActionRibbon.tsx` renders any mission's contextual buttons in one generic `.map(...)` loop.

### 4.3 Derive Roof Masks, Cutaways & Surroundings from One Map Blueprint
Export a structured `MissionGeometrySpec` from each mission module defining rooms/zones (`enclosedRoofBoxes`, `openSkyCutouts`, `boardBounds`, `cutawayWalls`).
- `GridSystem.isEnclosedRoofed`, `InstancedBattlefield` wall stubbing, `PragueSurroundings` clearance checks, and `TacticalCamera` initial focus all consume that single spec.
- Geometry drift between rain masking, cutaway stubs, and surrounding Prague houses becomes structurally impossible.

### 4.4 Use Named Options Objects Instead of Overloaded Positional Arguments
Refactor multi-optional core functions (`evaluateVisibleTargets`, `calculateShot`, `findPathAStar`) from positional optional parameters to typed options objects:
```ts
evaluateVisibleTargets(grid, attacker, units, weather, { fromPos, visibleEnemyIds })
```
This eliminates entire classes of silent argument-slot bugs at compile time.

### 4.5 Make Fixture Mounts Explicit & Validate Them Across *All* Missions
- Add an explicit `mount: "pillar" | "wall" | "floor" | "brazier"` field to `FixtureDef` (retiring `id.startsWith("sconce")`).
- Extend `scripts/test-diegetic-lights.ts` to loop over **every** scenario in `MISSION_REGISTRY` and assert:
  1. Every `"pillar"` or `"wall"` fixture sits on an actual `pillar` or `high_wall` tile in that mission's grid,
  2. Every `"floor"` fixture sits off tile center (`Math.abs(offset[0]) >= 0.3 || Math.abs(offset[2]) >= 0.3`) and on a floored tile,
  3. Every mission's `*Dressing.tsx` contains zero `<pointLight>` JSX tags.

### 4.6 Enforce Visual Exclusivity for Interactive Mission Objectives
Whenever a mission introduces an interactive prop (petard, mirror, sluice wheel, windlass, cord, powder barrel):
- Never place lookalike decorative props of the same silhouette/material in background dressing.
- Always design explicit visual states for **uncollected**, **carried** (attached badge/halo on carrier), **active/armed**, and **resolved/destroyed**, and verify every state transition in the browser.
- Add a clean `shortName` field to `UnitData` (e.g., `"Kryštof"`, `"Plachý"`, `"Colloredo"`) instead of splitting `unit.name` by spaces, which breaks on titles (`"Hejtman"`, `"Páter"`, `"Maršál"`, `"Mistr"`, `"Magistr"`).

### 4.7 Keep the Title Screen & Verification Scripts Data-Driven
- Render `TitleScreen.tsx` by iterating over the mission registry so adding a chapter never requires hand-editing JSX cards or re-tuning breakpoints (`xl:grid-cols-5` → `lg:grid-cols-3`).
- Standardize a single reusable Playwright smoke script (`scripts/verify-mission-browser.sh <missionId>`) that waits on DOM readiness (`footer[aria-label]`), tests zero console errors, captures every floor (`P0`–`P2`), clicks at least one mission-specific contextual verb, and asserts visible HUD state updates.
