# ADR-0027: Countermine at the Horse Gate (Mission 6: Kontramina)

- **Status**: Accepted
- **Date**: 2026-11-29
- **Related**: ADR-0007 (Baroque Art Direction), ADR-0011 (Dynamic Smoke & Blast Shockwave), ADR-0021 (Modular Store), ADR-0022 (Lighting Budget), ADR-0025 (Mission 4), ADR-0026 (Mission 5)

## Context

Campaign chapter 6 concludes the historical arc of Prague's 1648 siege on the stormy night of **25 October 1648** (*Generální útok u Koňské brány*). Previous missions explored palace escort (M1), vertical gatehouse siege (M2), stealth matchcord sabotage (M3), hydro-mechanical flood/barge defense (M4), and Fog-of-War optical signaling (M5). The finale needs a distinct tactical centerpiece built around a **three-floor vertical cross-section** combining subterranean tunnel warfare (`y = 0`), a rain-lashed retrenchment wall (`y = 1`), and a bastion watchtower (`y = 2`), with a **heavy carryable objective** (bronze bell petard), **enclosed smoke vs. bulkhead venting**, and a **telegraphed evacuation blast**.

## Decision

1. **Headless Core Module (`src/core/mission6.ts`)**:
   - Pure TypeScript simulation with zero React, Three.js, or store imports.
   - Owns all Mission 6 geometry constants (`HORSE_GATE_ROOF_MASK`, `BELL_ARMORY`, `BREACH_CHAMBER`, `WEAK_BULKHEAD`, `MAIN_STAIR_P0/P1`, `ROPE_SHAFT_P0/P1/P2`), clock state (`Mission6Clock`), roster factories (`createMission6Units`, `createMission6WaveUnits`), verb resolvers (`pickUpMission6Petard`, `passMission6Petard`, `plantOrArmMission6Petard`, `braceMission6Tunnel`, `rallyMission6Ranks`, `ropeDropMission6`, `breachMission6Bulkhead`), turn closures (`closeMission6PlayerTurn`, `closeMission6SwedishTurn`), carrier mobility & death-drop synchronization (`syncMission6CarrierState`), outcome judge (`judgeMission6`), and deterministic AI (`computeMission6Ai`).

2. **Three-Floor Fortification (`RoofKind = "horse-gate"`)**:
   - `y = 0`: Enclosed timber-shored mine gallery (`x: 7..17, z: 13..15`, roofed inside `x: 6.6..18.4, z: 11.6..16.4`) separated from the rain-drenched open moat (`x: 9..17, z: 8..11`) by `WEAK_BULKHEAD` at `(13, 0, 12)`. Destroying or breaching `WEAK_BULKHEAD` vents all gallery smoke immediately (`smokeTurns = 0`) and creates a northern flanking approach to `BREACH_CHAMBER = (16, 0, 14)`.
   - `y = 1`: Open-sky retrenchment rampart (`x: 6..18, z: 9..19`) containing `BELL_ARMORY = (8, 1, 17)`, the main stairhead `(10, 1, 15)`, rope hoist `(9, 1, 14)`, tower spiral stair `(8, 1, 13)`, and the eastern breach (`x = 18`).
   - `y = 2`: Open bastion watchtower (`x: 7..10, z: 11..14`) with half-cover parapet ledges evaluated by `evalRoofParapetCover(..., "horse-gate")`.

3. **Three New Defenders & Encumbrance/Evacuation Rules**:
   - **Hejtman Kryštof z Bukova** (`player-krystof`, VIP, `commander`): `Armor 3` (immune to gallery choking), carries the bell petard with zero speed penalty, and issues *"Sevřít řady!"* (`rallyRanks`, `1 AP`, 2-turn cooldown: clears `isShaken` within 4 tiles and grants `rallyBuffTurns = 1` for `+10 %` hit accuracy).
   - **Ludvík Zvonař** (`player-ludvik`, `ranger`): Iron crowbar (`bell_crowbar`) knocks enemies back 1 tile (`Odhození`), reinforces tunnel shoring (`braceTunnel`, `mineProgress −1`, once per turn), and arms the planted petard in 1 step (`+2/2`).
   - **Dorota z Podskalí** (`player-dorota`, `sniper`): Rifled stutzen (`dorota_jaeger_stutzen`) and vertical rope loop (`ropeDrop`) traversing `(9, 2, 14) <-> (9, 1, 14) <-> (9, 0, 14)` regardless of stairhead congestion.
   - Carrying the petard imposes `−2` `movePerAp` on non-Kryštof defenders; if a carrier dies, the petard drops safely on their tile.
   - Detonating the armed petard collapses `y = 0, x >= 11` after 1 evacuation round; `(10, 0, 15)` and `(9, 0, 14)` plus all `y >= 1` tiles remain safe.

4. **Chronicle Continuity (`CampaignState.mission3SilentBattery`)**:
   - Completing Mission 3 with zero cart deliveries (`deliveries === 0`) sets `mission3SilentBattery = true` in session chronicle storage, increasing Mission 6's `mineLimit` from `4` to `5`.

5. **3D/2D Art & Lighting Budget (ADR-0007, ADR-0022)**:
   - `HorseGateBreachDressing.tsx` renders timber gallery arches, bronze bell petard, weak bulkhead, powder sacks, rope hoist, and bastion stonework with **zero `<pointLight>` JSX nodes**; all practical torch/lantern light comes from `HORSE_GATE_FIXTURES` in `src/core/diegeticLights.ts`.
   - `swedishRig2D.ts` and `UnitVisual3D.tsx` add dedicated profiles for Kryštof, Ludvík, Dorota, Swedish miners, and storm-night cuirassiers.

## Consequences

- Completing all 6 historical chapters yields a balanced 3×2 campaign selector on `TitleScreen` without altering Missions 1–5.
- All tactical logic is unit-testable headlessly via `scripts/test-mission6.ts`, and `test-diegetic-lights.ts` enforces the zero-extra-light rule on `HorseGateBreachDressing.tsx`.
