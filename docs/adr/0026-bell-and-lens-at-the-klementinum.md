# ADR-0026: Bell and Lens at the Klementinum (Mission 5)

- **Status**: Accepted
- **Date**: 2026-11-28
- **Supersedes / Relates to**: ADR-0007 (Baroque Art Direction), ADR-0010 (Fog of War & Stairway Recon), ADR-0011 (Indoor Smoke & Through-Draft Venting), ADR-0015 (Diegetic Lights), ADR-0021 (Modular Store), ADR-0022 (Scene Performance Budget), ADR-0025 (Mission 4 Old Town Mills)

## Context

Following the dawn hydraulic defense of the Old Town Mills (Mission 4, ADR-0025), the 1648 Prague campaign returns to **Baroque Chiaroscuro night warfare** (`weather: "clear"`, `fogOfWarEnabled: true`) on St. Wenceslas Night (28 September 1648) inside the Jesuit college of the **Klementinum**. Mission 5 needed a distinct tactical loop centered on **light as both weapon and liability**, vertical courtyard fire across three true elevation levels (`P0` courtyard & printing shop, `P1` cloister library gallery around an open vertical light shaft, `P2` astronomical observatory & belfry), and simultaneous defense of a ground-floor interior asset against arsonists.

## Decision

### 1. Headless Pure Module (`src/core/mission5.ts`)
All Mission 5 map construction, hero & Swedish rosters, clock state (`Mission5Clock`), optical corridor smoke evaluation, dynamic mirror light generation, mortar telegraphing/detonation, bell lure, door barricades, copperplate salvage, and deterministic AI policies live in a pure TypeScript module with zero React or Three.js dependencies.

### 2. Three-Tier Vertical Light-Shaft Architecture (`RoofKind = "klementinum"`)
- `GridSystem.isEnclosedRoofed` recognizes `"klementinum"`:
  - `y = 0`: roofed under the cloister arcades (`x: 7..16, z: 9..17` excluding the open `6×5` central courtyard `x: 9..14, z: 11..15`) and throughout the southern Jesuit printing shop (`x: 7..16, z: 18..22`).
  - `y = 1`: roofed along the cloister gallery and south library hall (`x: 7..16, z: 9..20` excluding the open courtyard shaft `x: 9..14, z: 11..15`).
  - `y = 2`: completely open sky on the astronomical observatory and belfry platform (`x: 9..15, z: 16..19`).
- `evalRoofParapetCover` provides inward half-cover parapets around the `y = 1` courtyard rim and the `y = 2` observatory perimeter, enabling **Edge Peeking** down into the courtyard.

### 3. Ceiling-Respecting Dynamic Mirror Illumination (`FogOfWar.ts`)
- `DynamicLightSource` gains an optional `openSkyOnly?: boolean` flag.
- When `mirrorLit && !beamBlockedBySmoke`, Mission 5 supplies courtyard & gallery `DynamicLightSource`s with `openSkyOnly: true`, revealing Swedish troops across the open courtyard (`!grid.isEnclosedRoofed(...)`) and upper gallery without bleeding light through solid stone vaults into the enclosed ground-floor printing shop.
- **Magistr Tadeáš Krumlovský** (`player-tadeas`) receives a passive `+3` tile night sight bonus in `computeUnitSightRadius` representing his observatory telescope (**Optika hvězdárny**).

### 4. Risk–Reward Optical Telegraph, Mortar Retaliation, and Non-Permanent Disruption
- Lighting the parabolic mirror at `MIRROR_STAND = (12, 2, 16)` (1 step for Tadeáš, 2 steps for allies) advances `signalTurns` (`0 → 2`) at the end of each Swedish turn while the optical corridor (`x: 11..13, z: 10..15`) has fewer than `2` smoky tiles.
- Whenever the mirror is lit at the end of the player turn, the Swedish mortar battery on Letná telegraphs two `3×3` impact zones (`telegraphedMortars`: one on the `y = 2` observatory, one in the `y = 0` courtyard) that detonate at the end of the Swedish turn (`5 HP`, `−2` armor, `damageTile(..., 2)`, smoke).
- A mortar strike hitting `MIRROR_STAND` misaligns and shutters the mirror (`mirrorLit = false, mirrorAlignProgress = 0, signalTurns = 0`) rather than soft-locking the mission permanently.
- Shuttering the mirror suppresses new mortar telegraphs at the cost of plunging the courtyard back into Fog of War and pausing `signalTurns`.

### 5. Ground-Floor Arson Defense, Sandbag Clearing, and Bell Lure
- **Eliáš ben David** (`player-elias`) carries 3 **Hasící vaky s pískem a vápnem** (`throwSandbag`, `1 AP`, range `6`) clearing `smokeTurns = 0` across a `3×3` patch to reopen smoke-blocked beams and clearing `isShaken` / `choking` from defenders inside the patch.
- **Barbora Hladíková** (`player-barbora`) wields a `press_iron_bar` with 1-tile melee knockback (**Odhození**), can bolt adjacent closed printing-shop doors (`barricadedDoors`, forcing Swedish arsonists to spend a full turn breaching), and can evacuate the copperplate fortification matrices at `PRESS_B = (13, 0, 20)` (`platesSaved`, absorbing one arson strike).
- **Klementinum Bell** (`BELL_PULL = (10, 2, 17)`, `1 AP`, 2-turn cooldown) clears `isShaken` across all defenders and lures Swedish arsonists back into the open courtyard for 1 turn (`bellLureTurns = 1`).

### 6. Diegetic Light Budget & Zero Extra `<pointLight>` Discipline (`ADR-0022`)
- `KlementinumDressing.tsx` renders all composite Baroque architecture (cloister arches, astronomical cupola, brass parabolic mirror with additive volumetric signal beam, swinging belfry bell, oak printing presses, timber door barricades, and crimson-gold `3×3` mortar telegraph rings) with **zero `<pointLight>` elements**.
- Steady nocturnal lighting routes strictly through `KLEMENTINUM_FIXTURES` in `src/core/diegeticLights.ts` and the `mission5` Baroque Chiaroscuro profile in `src/components/canvas/baroqueMaterials.ts`.

## Consequences
- Expands the campaign to 5 playable historical missions with distinct weather/visibility identity (clear night with active Fog of War and player-controlled optical lighting).
- Keeps all simulation rules deterministic and unit-tested in `scripts/test-mission5.ts`, `scripts/test-scenario-lifecycle.ts`, `scripts/test-diegetic-lights.ts`, and `scripts/verify-all.ts`.
