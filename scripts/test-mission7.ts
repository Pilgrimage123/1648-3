/**
 * Comprehensive headless test suite for Mission 7 — Knihovna věků (ADR-0028).
 * Run with: npx --yes tsx scripts/test-mission7.ts
 */

import assert from "node:assert";
import {
  ARCHIVE_VAULT_E,
  ARCHIVE_VAULT_W,
  BALBIN_ID,
  boltMission7Door,
  canDropMission7Chandelier,
  canInspireMission7Scholars,
  canOpenMission7Window,
  canPickUpMission7Codex,
  canSecureMission7Codex,
  CHANDELIER_IMPACT,
  CHANDELIER_WINCH,
  closeMission7PlayerTurn,
  closeMission7SwedishTurn,
  computeMission7Ai,
  countCodicesByStatus,
  createMission7Grid,
  createMission7Units,
  dropMission7Chandelier,
  findMission7BoltableDoor,
  findMission7PassRecipient,
  GLOBE_COORDS,
  initialMission7Clock,
  inspireMission7Scholars,
  judgeMission7,
  KASPAR_ID,
  KLEMENTINUM_LIBRARY_GEOMETRY,
  knockbackDropMission7Codex,
  NORTH_PORTAL_W,
  openMission7Window,
  passMission7Codex,
  pickUpMission7Codex,
  secureMission7Codex,
  syncMission7CarrierState,
  VERONIKA_ID,
  WEST_CLOISTER_DOOR,
  WINDOW_VALVE_E,
  WINDOW_VALVE_W,
} from "../src/core/mission7.ts";
import { sameCoord } from "../src/core/GridSystem.ts";
import { useGameStore } from "../src/store/useGameStore.ts";

console.log("=== TEST MISSION 7: KNIHOVNA VĚKŮ (BAROQUE LIBRARY OF KLEMENTINUM) ===");

// 1. Grid Topology, Roof Mask & Gallery Balustrade Parapet Cover
const grid = createMission7Grid();
assert.strictEqual(grid.getRoofKind(), "klementinum-library");

// North Portal court (z <= 4) and exterior cloister landings (x <= 2 || x >= 21) are open to weather
assert.strictEqual(grid.isEnclosedRoofed(11, 0, 3), false, "North Portal exterior court is unroofed");
assert.strictEqual(grid.isEnclosedRoofed(2, 0, 12), false, "West cloister landing is unroofed");
assert.strictEqual(grid.isEnclosedRoofed(21, 0, 12), false, "East cloister landing is unroofed");

// Interior Baroque Library Hall (x: 4..19, z: 6..23) across all 3 floors (y: 0..2) is enclosed under Trompe-l'œil fresco vault
assert.strictEqual(grid.isEnclosedRoofed(11, 0, 12), true, "P0 Great Nave is roofed");
assert.strictEqual(grid.isEnclosedRoofed(5, 1, 13), true, "P1 Scholars' Gallery is roofed");
assert.strictEqual(grid.isEnclosedRoofed(11, 2, 13), true, "P2 Ceiling Catwalk is roofed");

// Gallery balustrade parapet cover around central light-well (x: 8..15, z: 8..19)
const westGalleryEdge = grid.getTile({ x: 7, y: 1, z: 12 });
assert.ok(westGalleryEdge?.hasFloor, "West P1 gallery edge tile has floor");
assert.strictEqual(
  westGalleryEdge?.cover.E,
  "half",
  "West P1 gallery inner edge (x=7) has half cover toward East light-well",
);
const eastGalleryEdge = grid.getTile({ x: 16, y: 1, z: 12 });
assert.strictEqual(
  eastGalleryEdge?.cover.W,
  "half",
  "East P1 gallery inner edge (x=16) has half cover toward West light-well",
);
const catwalkTile = grid.getTile(CHANDELIER_WINCH);
assert.ok(catwalkTile?.hasFloor, "P2 chandelier winch tile has floor");
assert.strictEqual(
  grid.getTile({ x: 11, y: 2, z: 12 })?.cover.N,
  "half",
  "P2 catwalk North edge (z=12) has North railing cover",
);
assert.strictEqual(
  grid.getTile({ x: 11, y: 2, z: 14 })?.cover.S,
  "half",
  "P2 catwalk South edge (z=14) has South railing cover",
);

// Open nave light-well has no floor on P1
assert.strictEqual(
  grid.getTile({ x: 11, y: 1, z: 12 })?.hasFloor,
  false,
  "Central nave light-well on P1 is open void down to P0 globes",
);

// 4 Baroque globes exist on P0 central nave
for (const globeCoord of GLOBE_COORDS) {
  const tile = grid.getTile(globeCoord);
  assert.strictEqual(tile?.obstacle, "low_wall", `Globe at (${globeCoord.x},${globeCoord.z}) provides half cover`);
}

// 2. Roster & Chronicle Continuity Bonus (mission6CountermineHeld)
const baseClock = initialMission7Clock();
const bonusClock = initialMission7Clock({
  oath: { havel: "accept", ondrej: "accept" },
  mission1SurvivorId: "player-colloredo",
  mission6CountermineHeld: true,
});
assert.strictEqual(baseClock.chroniclePrepared, false);
assert.strictEqual(
  bonusClock.chroniclePrepared,
  true,
  "Mission 6 countermine victory marks Mission 7 chroniclePrepared = true and pre-bolts side cloister doors",
);
assert.strictEqual(bonusClock.boltedDoors.length, 2);

// 3. Codex Pickup, Encumbrance (-1 movePerAp for non-Balbín), Pass, and Archive Vault Sealing
let clock = initialMission7Clock();
let units = createMission7Units();
const vysehradPos = clock.codices.find((c) => c.id === "codex-vysehrad")!.pos;

// Move Kašpar onto the Vyšehrad Codex lectern (8,0,11)
units = units.map((u) =>
  u.id === KASPAR_ID ? { ...u, pos: { ...vysehradPos }, ap: 2 } : u,
);
const kasparAtLectern = units.find((u) => u.id === KASPAR_ID)!;
const pickable = canPickUpMission7Codex(kasparAtLectern, clock);
assert.strictEqual(pickable?.id, "codex-vysehrad", "Kašpar can pick up Kodex vyšehradský at its lectern");

const pickRes = pickUpMission7Codex(clock, units, KASPAR_ID);
assert.strictEqual(pickRes.ok, true, "pickUpMission7Codex succeeds");
clock = pickRes.clock;
units = pickRes.units;

const kasparCarrying = units.find((u) => u.id === KASPAR_ID)!;
assert.strictEqual(
  kasparCarrying.movePerAp,
  (kasparCarrying.baseMovePerAp ?? 4) - 1,
  "Carrying a heavy royal codex reduces Kašpar's movePerAp by 1",
);
assert.strictEqual(
  clock.codices.find((c) => c.id === "codex-vysehrad")?.status,
  "carried_player",
  "Vyšehrad codex is now in carried_player status",
);

// Pass codex to adjacent Balbín (who carries codices with zero encumbrance!)
units = units.map((u) =>
  u.id === BALBIN_ID
    ? { ...u, pos: { x: vysehradPos.x + 1, y: 0, z: vysehradPos.z }, ap: 2 }
    : u.id === KASPAR_ID
      ? { ...u, ap: 2 }
      : u,
);
const recipient = findMission7PassRecipient(
  units.find((u) => u.id === KASPAR_ID)!,
  units,
  clock,
);
assert.strictEqual(recipient?.id, BALBIN_ID, "Adjacent Balbín is a valid codex pass recipient");

const passRes = passMission7Codex(clock, units, KASPAR_ID, BALBIN_ID);
assert.strictEqual(passRes.ok, true, "passMission7Codex succeeds");
clock = passRes.clock;
units = passRes.units;
assert.strictEqual(
  clock.codices.find((c) => c.id === "codex-vysehrad")?.carrierId,
  BALBIN_ID,
  "Balbín now carries the Vyšehrad codex",
);
assert.strictEqual(
  units.find((u) => u.id === KASPAR_ID)!.movePerAp,
  units.find((u) => u.id === KASPAR_ID)!.baseMovePerAp,
  "Kašpar's movePerAp is restored after passing the codex",
);

// Move Balbín to South Archive Vault (11,0,23) and seal the first codex
units = units.map((u) =>
  u.id === BALBIN_ID ? { ...u, pos: { ...ARCHIVE_VAULT_W }, ap: 2 } : u,
);
assert.strictEqual(
  canSecureMission7Codex(units.find((u) => u.id === BALBIN_ID)!, clock),
  true,
  "Balbín at Archive Vault can secure the carried codex",
);
const secRes1 = secureMission7Codex(clock, units, BALBIN_ID);
assert.strictEqual(secRes1.ok, true, "First codex sealed in Archive Vault");
clock = secRes1.clock;
units = secRes1.units;
assert.strictEqual(countCodicesByStatus(clock).secured, 1);
assert.strictEqual(judgeMission7(clock, units).outcome, "ongoing", "1 secured codex is not yet victory (requires 2)");

// Pick up & seal the second codex (Tycho Brahe's Star Atlas) -> Immediate Victory!
const brahePos = clock.codices.find((c) => c.id === "codex-brahe")!.pos;
units = units.map((u) =>
  u.id === VERONIKA_ID ? { ...u, pos: { ...brahePos }, ap: 2 } : u,
);
const pick2 = pickUpMission7Codex(clock, units, VERONIKA_ID);
assert.strictEqual(pick2.ok, true);
clock = pick2.clock;
units = pick2.units;
units = units.map((u) =>
  u.id === VERONIKA_ID ? { ...u, pos: { ...ARCHIVE_VAULT_E }, ap: 2 } : u,
);
const secRes2 = secureMission7Codex(clock, units, VERONIKA_ID);
assert.strictEqual(secRes2.ok, true);
clock = secRes2.clock;
units = secRes2.units;
assert.strictEqual(countCodicesByStatus(clock).secured, 2);
const victoryJudge = judgeMission7(clock, units);
assert.strictEqual(
  victoryJudge.outcome,
  "victory",
  "Securing 2 of 3 royal codices triggers immediate victory",
);
assert.strictEqual(victoryJudge.victoryReason, "codices_sealed");

// 4. Looter AI Codex Theft, Melee Knockback Codex Recovery, and North Portal Escape
let lootClock = initialMission7Clock();
let lootUnits = createMission7Units();
const chroniclePos = lootClock.codices.find((c) => c.id === "codex-chronicle")!.pos;
// Place enemy-looter-1 adjacent to Chronicle lectern (12,0,15) and close Swedish turn
lootUnits = lootUnits.map((u) =>
  u.id === "enemy-looter-1"
    ? { ...u, pos: { x: chroniclePos.x, y: 0, z: chroniclePos.z - 1 }, ap: 2 }
    : u,
);
const swedGrab = closeMission7SwedishTurn(grid, lootClock, lootUnits, 1);
assert.strictEqual(
  swedGrab.pickedUpByEnemy.some((p) => p.codexId === "codex-chronicle"),
  true,
  "Swedish book-looter adjacent to lectern seizes the codex at turn close",
);
lootClock = swedGrab.clock;
lootUnits = swedGrab.units;

// Melee knockback on enemy carrier forces them to drop the codex!
const knockedRes = knockbackDropMission7Codex(lootClock, lootUnits, "enemy-looter-1");
assert.strictEqual(
  knockedRes.droppedCodexId,
  "codex-chronicle",
  "Melee knockback forces the Swedish looter to drop the stolen codex",
);
assert.strictEqual(
  knockedRes.clock.codices.find((c) => c.id === "codex-chronicle")?.status,
  "lectern",
);

// Now test looter escaping via North Portal court (z <= 4)
let escapeClock = initialMission7Clock();
let escapeUnits = createMission7Units();
escapeClock = {
  ...escapeClock,
  codices: escapeClock.codices.map((c) =>
    c.id === "codex-vysehrad"
      ? { ...c, status: "carried_enemy", carrierId: "enemy-looter-1", pos: { x: 11, y: 0, z: 4 } }
      : c,
  ),
};
escapeUnits = escapeUnits.map((u) =>
  u.id === "enemy-looter-1" ? { ...u, pos: { x: 11, y: 0, z: 4 }, ap: 2 } : u,
);
const escapeSync = syncMission7CarrierState(escapeClock, escapeUnits);
assert.strictEqual(
  escapeSync.stolenCodexIds.includes("codex-vysehrad"),
  true,
  "Looter reaching North Portal court (z <= 4) extracts the stolen codex",
);
assert.strictEqual(countCodicesByStatus(escapeSync.clock).stolen, 1);

// 5. Great Baroque Chandelier Drop (P2 Winch -> P0 3x3 Impact Zone)
let chanClock = initialMission7Clock();
let chanUnits = createMission7Units();
// Place Holm at (11,0,13) under the chandelier and Veronika at the P2 winch (11,2,13)
chanUnits = chanUnits.map((u) =>
  u.id === VERONIKA_ID
    ? { ...u, pos: { ...CHANDELIER_WINCH }, ap: 2 }
    : u.id === "enemy-holm"
      ? { ...u, pos: { ...CHANDELIER_IMPACT }, hp: 12 }
      : u,
);
assert.strictEqual(
  canDropMission7Chandelier(chanUnits.find((u) => u.id === VERONIKA_ID)!, chanClock),
  true,
  "Unit at P2 winch can release the Great Baroque Chandelier",
);
const chanRes = dropMission7Chandelier(grid, chanClock, chanUnits, VERONIKA_ID);
assert.strictEqual(chanRes.ok, true, "dropMission7Chandelier executes");
assert.strictEqual(chanRes.clock.chandelierDropped, true);
assert.ok(
  chanRes.units.find((u) => u.id === "enemy-holm")!.hp < 12,
  "Enemy in 3x3 P0 drop zone takes heavy crushing damage from chandelier",
);
assert.strictEqual(
  grid.getTile(CHANDELIER_IMPACT)?.damageLevel,
  2,
  "Chandelier impact center tile is devastated to damageLevel 2",
);

// 6. Clerestory Window Opening & Rapid Black-Powder Smoke Venting
let winClock = initialMission7Clock();
let winUnits = createMission7Units();
grid.addSmoke({ x: 11, y: 0, z: 12 }, 1, 3);
assert.ok((grid.getTile({ x: 11, y: 0, z: 12 })?.smokeTurns ?? 0) > 0);

winUnits = winUnits.map((u) =>
  u.id === VERONIKA_ID ? { ...u, pos: { ...WINDOW_VALVE_W }, ap: 2 } : u,
);
assert.strictEqual(
  canOpenMission7Window(winUnits.find((u) => u.id === VERONIKA_ID)!, winClock),
  "west",
);
const winRes = openMission7Window(grid, winClock, winUnits, VERONIKA_ID);
assert.strictEqual(winRes.ok, true);
assert.strictEqual(winRes.clock.westWindowOpen, true);
assert.strictEqual(
  grid.getTile({ x: 11, y: 0, z: 12 })?.smokeTurns,
  0,
  "Opening a clerestory window immediately purges indoor black-powder smoke",
);

// Open east window as well and verify cross-draft reduces smoke each player turn close
winUnits = winRes.units.map((u) =>
  u.id === VERONIKA_ID ? { ...u, pos: { ...WINDOW_VALVE_E }, ap: 2 } : u,
);
const winRes2 = openMission7Window(grid, winRes.clock, winUnits, VERONIKA_ID);
assert.strictEqual(winRes2.clock.eastWindowOpen, true);
grid.addSmoke({ x: 11, y: 0, z: 12 }, 0, 3);
closeMission7PlayerTurn(grid, winRes2.clock, winRes2.units);
assert.strictEqual(
  grid.getTile({ x: 11, y: 0, z: 12 })?.smokeTurns,
  2,
  "Both clerestory windows open vents 1 turn of smoke at end of player turn",
);

// 7. Bolting Library Doors & Swedish AI Unbolting
const boltGrid = createMission7Grid();
let boltClock = initialMission7Clock();
let boltUnits = createMission7Units();
boltUnits = boltUnits.map((u) =>
  u.id === KASPAR_ID ? { ...u, pos: { ...NORTH_PORTAL_W }, ap: 2 } : u,
);
const foundDoor = findMission7BoltableDoor(
  boltUnits.find((u) => u.id === KASPAR_ID)!,
  boltGrid,
  boltClock,
);
assert.ok(foundDoor, "Kašpar adjacent to North Portal finds a boltable door");
const boltRes = boltMission7Door(boltGrid, boltClock, boltUnits, KASPAR_ID);
assert.strictEqual(boltRes.ok, true, "boltMission7Door succeeds");
assert.strictEqual(
  boltGrid.getDoor(NORTH_PORTAL_W)?.state,
  "closed",
  "Bolted North Portal door is closed",
);

// Place a codex-carrying enemy adjacent to the bolted North Portal and verify AI unbolts it
const carrierClock = {
  ...boltRes.clock,
  codices: boltRes.clock.codices.map((c) =>
    c.id === "codex-vysehrad"
      ? {
          ...c,
          status: "carried_enemy" as const,
          carrierId: "enemy-looter-1",
          pos: { x: 11, y: 0 as const, z: 6 },
        }
      : c,
  ),
};
const carrierUnits = boltRes.units.map((u) =>
  u.id === "enemy-looter-1"
    ? { ...u, pos: { x: 11, y: 0 as const, z: 6 }, ap: 2 }
    : u,
);
const unboltAi = computeMission7Ai(
  boltGrid,
  carrierUnits.find((u) => u.id === "enemy-looter-1")!,
  carrierUnits,
  carrierClock,
);
assert.ok(
  unboltAi.unboltDoorId,
  "Codex-carrying Swedish looter blocked by bolted North Portal returns unboltDoorId",
);

// 8. Bohuslav Balbín's Scholarly Rally (inspireMission7Scholars)
let inspClock = initialMission7Clock();
let inspUnits = createMission7Units();
assert.strictEqual(
  canInspireMission7Scholars(inspUnits.find((u) => u.id === BALBIN_ID)!, inspClock),
  true,
);
const inspRes = inspireMission7Scholars(inspClock, inspUnits, BALBIN_ID);
assert.strictEqual(inspRes.ok, true, "inspireMission7Scholars succeeds");
assert.ok(inspRes.affectedCount >= 1);
assert.strictEqual(
  inspRes.units.find((u) => u.id === BALBIN_ID)!.rallyBuffTurns,
  1,
  "Balbín receives scholarly inspiration accuracy buff",
);

// 9. Store Integration Check (`beginScenario("mission7")`)
useGameStore.getState().beginScenario("mission7");
const m7Store = useGameStore.getState();
assert.strictEqual(m7Store.scenario, "mission7");
assert.strictEqual(m7Store.activeFloor, 1);
assert.strictEqual(m7Store.selectedUnitId, BALBIN_ID);
assert.strictEqual(m7Store.weather, "clear");
assert.ok(m7Store.m7, "Store m7 clock is initialized");
assert.strictEqual(m7Store.grid.getRoofKind(), "klementinum-library");
assert.strictEqual(m7Store.units.filter((u) => u.faction === "player").length, 5);
assert.strictEqual(m7Store.units.filter((u) => u.faction === "enemy").length, 7);

// Test store action inspireMission7Scholars
useGameStore.getState().inspireMission7Scholars();
assert.ok(
  (useGameStore.getState().m7?.inspireCooldownTurns ?? 0) > 0,
  "Store inspireMission7Scholars action sets cooldown on m7 clock",
);

// Test Wave reinforcement arrival at round 3
const waveClock = initialMission7Clock();
const waveUnits = createMission7Units();
const swedTurn3 = closeMission7SwedishTurn(boltGrid, waveClock, waveUnits, 3);
assert.strictEqual(swedTurn3.waveSpawnedNow, true, "Reinforcement wave arrives at end of round 3");
assert.strictEqual(
  swedTurn3.units.some((u) => u.id === "enemy-looter-3"),
  true,
  "Round 3 wave spawns enemy-looter-3 and grenadier escort",
);
assert.ok(sameCoord(WEST_CLOISTER_DOOR, { x: 3, y: 0, z: 12 }));
assert.ok(KLEMENTINUM_LIBRARY_GEOMETRY.openNaveWell.minX === 8);

console.log("✓ All Mission 7 (Knihovna věků) tactical, geometry, AI, and store checks passed!");
