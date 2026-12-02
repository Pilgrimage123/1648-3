/**
 * Mise 6 — Kontramina (Koňská brána, Nové Město pražské, 25. října 1648).
 * Čistý bezhlavý TypeScript modul (bez Three.js, bez Reactu, bez storu).
 *
 * Architektura tří pater (24 × 28 × 3, RoofKind = "horse-gate"):
 * - P0 (y = 0): Krytá podkopná štola (x: 7..17, z: 13..15) s tenkou přepážkou (13, 0, 12)
 *   do otevřeného deštivého příkopu (x: 8..18, z: 8..11) a výbuchovou komorou (16, 0, 14).
 * - P1 (y = 1): Deštěm bičovaný vnitřní val (x: 6..18, z: 12..19) se zbrojnicí (8, 1, 17),
 *   hlavním schodištěm (10, 1, 15), lanovou šachtou (9, 1, 14) a východním průlomem (x = 18).
 * - P2 (y = 2): Bastionová hláska Koňské brány (x: 7..10, z: 12..14) s točitým schodištěm (8, 2, 13)
 *   a horní kotvou vorařské smyčky (9, 2, 14).
 */
import { projectUnit } from "../i18n/runtime";
import {
  applyDamageToUnit,
  computeEnemyAiDecision,
  evaluateVisibleTargets,
  gridDistance3D,
  isUnitFighting,
  type EnemyAiDecision,
} from "./CombatSystem";
import {
  GRID_DEPTH,
  GRID_FLOORS,
  GRID_WIDTH,
  GridSystem,
  MELEE_CATALOG,
  WEAPON_CATALOG,
  sameCoord,
} from "./GridSystem";
import { computeReachableTiles, findPathAStar } from "./Pathfinding";
import { makeScenarioUnit, paintScenarioTile } from "./missionHelpers";
import type { CampaignState } from "./mission3";
import type { FloorLevel, GridCoord, UnitData } from "./types";

export const KRYSTOF_ID = "player-krystof";
export const LUDVIK_ID = "player-ludvik";
export const DOROTA_ID = "player-dorota";

export const BELL_ARMORY: GridCoord = { x: 8, y: 1, z: 17 };
export const BREACH_CHAMBER: GridCoord = { x: 16, y: 0, z: 14 };
export const WEAK_BULKHEAD: GridCoord = { x: 13, y: 0, z: 12 };
export const MOAT_KEG: GridCoord = { x: 13, y: 0, z: 11 };
export const BREACH_KEG: GridCoord = { x: 15, y: 1, z: 14 };

export const MAIN_STAIR_P0: GridCoord = { x: 10, y: 0, z: 15 };
export const MAIN_STAIR_P1: GridCoord = { x: 10, y: 1, z: 15 };
export const ROPE_SHAFT_P0: GridCoord = { x: 9, y: 0, z: 14 };
export const ROPE_SHAFT_P1: GridCoord = { x: 9, y: 1, z: 14 };
export const ROPE_SHAFT_P2: GridCoord = { x: 9, y: 2, z: 14 };
export const TOWER_STAIR_P1: GridCoord = { x: 8, y: 1, z: 13 };
export const TOWER_STAIR_P2: GridCoord = { x: 8, y: 2, z: 13 };

export const MINE_COLLAPSE_X_MIN = 11;
export const BREACH_WAVE_ROUND = 3;
export const RALLY_RADIUS = 4;
export const RALLY_COOLDOWN = 2;
export const PETARD_ENCUMBRANCE = 2;
export const COUNTERMINE_COLLAPSE_DAMAGE = 18;

export type Mission6Loss = "wall_collapsed" | "krystof" | "wiped" | null;
export type Mission6VictoryReason = "countermine_sealed" | "breach_held" | null;

export interface Mission6Clock {
  petardCarrierId: string | null;
  petardPos: GridCoord;
  petardPlanted: boolean;
  petardArmed: boolean;
  petardFuseProgress: number;
  detonationCountdown: number;
  counterMineDetonated: boolean;
  mineProgress: number;
  mineLimit: number;
  bulkheadBreached: boolean;
  waveSpawned: boolean;
  rallyCooldownTurns: number;
  braceUsedThisTurn: boolean;
  loss: Mission6Loss;
}

export interface Mission6Judgement {
  outcome: "ongoing" | "victory" | "defeat";
  victoryReason: Mission6VictoryReason;
  loss: Mission6Loss;
}

/**
 * Enclosed roof mask for Mission 6 (Horse Gate countermine gallery).
 * Rain never falls inside the subterranean timber-shored gallery (y === 0, x: 6.6..18.4, z: 11.6..16.4);
 * the northern outer moat (z <= 11), inner retrenchment (y === 1), and bastion watchtower (y === 2)
 * are open to the October storm rain.
 */
export function isHorseGateRoofed(x: number, y: number, z: number): boolean {
  return y === 0 && x >= 6.6 && x <= 18.4 && z >= 11.6 && z <= 16.4;
}

export function isInMission6MineGallery(c: GridCoord): boolean {
  return c.y === 0 && c.x >= 7 && c.x <= 17 && c.z >= 13 && c.z <= 15;
}

export function isInMission6MinerWorkZone(c: GridCoord): boolean {
  return c.y === 0 && c.x >= 15 && c.x <= 17 && c.z >= 13 && c.z <= 15;
}

export function isSafeFromCountermineCollapse(c: GridCoord): boolean {
  return c.y >= 1 || c.x < MINE_COLLAPSE_X_MIN;
}

export function isOnMission6RopeShaft(c: GridCoord): boolean {
  return c.x === ROPE_SHAFT_P0.x && c.z === ROPE_SHAFT_P0.z;
}

function chebyshev2D(a: GridCoord, b: GridCoord): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z));
}

export function initialMission6Clock(campaign?: CampaignState | null): Mission6Clock {
  const mineLimit = campaign?.mission3SilentBattery ? 5 : 4;
  return {
    petardCarrierId: null,
    petardPos: { ...BELL_ARMORY },
    petardPlanted: false,
    petardArmed: false,
    petardFuseProgress: 0,
    detonationCountdown: 0,
    counterMineDetonated: false,
    mineProgress: 0,
    mineLimit,
    bulkheadBreached: false,
    waveSpawned: false,
    rallyCooldownTurns: 0,
    braceUsedThisTurn: false,
    loss: null,
  };
}

export function createMission6Grid(): GridSystem {
  const grid = new GridSystem(GRID_WIDTH, GRID_DEPTH, GRID_FLOORS);

  // Blank all tiles across all 3 floors before painting Horse Gate geometry
  for (const tile of grid.getAllTiles()) {
    tile.hasFloor = false;
    tile.walkable = false;
    tile.obstacle = "none";
    tile.isLadder = false;
    tile.stairType = "none";
    tile.stairConnections = undefined;
    tile.isEscapeZone = false;
    tile.smokeTurns = 0;
    tile.damageLevel = 0;
  }

  grid.setRoofMask(isHorseGateRoofed, "horse-gate");

  // =========================================================================
  // P0 (y = 0): Podkopná štola (x: 6..18, z: 12..16) + Otevřený příkop (z: 8..11)
  // =========================================================================
  for (let z = 12; z <= 16; z++) {
    for (let x = 6; x <= 18; x++) {
      paintScenarioTile(grid, x, 0, z, "stone_floor", true, true);
    }
  }
  for (let z = 8; z <= 11; z++) {
    for (let x = 8; x <= 18; x++) {
      paintScenarioTile(grid, x, 0, z, "cobble", true, true);
    }
  }

  // Subterranean masonry & earth walls boxing the enclosed mine gallery
  for (let z = 12; z <= 16; z++) {
    grid.setObstacle({ x: 6, y: 0, z }, "high_wall");
    grid.setObstacle({ x: 18, y: 0, z }, "high_wall");
  }
  for (let x = 6; x <= 18; x++) {
    grid.setObstacle({ x, y: 0, z: 16 }, "high_wall");
  }
  // North gallery wall (z = 12): solid except WEAK_BULKHEAD (13, 0, 12) and Swedish sap mouth (16, 0, 12)
  for (let x = 6; x <= 18; x++) {
    if (x === WEAK_BULKHEAD.x || x === 16) continue;
    grid.setObstacle({ x, y: 0, z: 12 }, "high_wall");
  }
  // Weak timber bulkhead separating enclosed gallery from outer rain-swept moat
  grid.setObstacle(WEAK_BULKHEAD, "low_wall");

  // Timber shoring pillars inside the mine gallery
  grid.setObstacle({ x: 11, y: 0, z: 13 }, "pillar");
  grid.setObstacle({ x: 14, y: 0, z: 15 }, "pillar");

  // Outer moat cover & volatile keg right outside WEAK_BULKHEAD (shootable from P2 watchtower!)
  grid.setObstacle({ x: 11, y: 0, z: 10 }, "low_wall");
  grid.setObstacle({ x: 16, y: 0, z: 10 }, "low_wall");
  grid.setObstacle(MOAT_KEG, "powder_keg");

  // =========================================================================
  // P1 (y = 1): Vnitřní val (Retrenchment) & Zbrojnice (x: 6..18, z: 12..19)
  // =========================================================================
  for (let z = 12; z <= 19; z++) {
    for (let x = 6; x <= 18; x++) {
      const isArmory = x <= 9 && z >= 16;
      paintScenarioTile(
        grid,
        x,
        1,
        z,
        isArmory ? "stone_floor" : "cobble",
        true,
        true,
      );
    }
  }

  // Western armory rear parapet walls
  for (let z = 16; z <= 19; z++) {
    grid.setObstacle({ x: 6, y: 1, z }, "high_wall");
  }
  for (let x = 6; x <= 9; x++) {
    grid.setObstacle({ x, y: 1, z: 19 }, "high_wall");
  }

  // Retrenchment tactical gabions, masonry buttresses, and breach powder keg
  grid.setObstacle({ x: 11, y: 1, z: 12 }, "pillar");
  grid.setObstacle({ x: 15, y: 1, z: 12 }, "pillar");
  grid.setObstacle({ x: 12, y: 1, z: 14 }, "low_wall");
  grid.setObstacle({ x: 12, y: 1, z: 16 }, "low_wall");
  grid.setObstacle({ x: 14, y: 1, z: 13 }, "low_wall");
  grid.setObstacle({ x: 14, y: 1, z: 17 }, "low_wall");
  grid.setObstacle({ x: 15, y: 1, z: 15 }, "low_wall");
  grid.setObstacle(BREACH_KEG, "powder_keg");

  // =========================================================================
  // P2 (y = 2): Bastionová hláska Koňské brány (x: 7..10, z: 12..14)
  // =========================================================================
  for (let z = 12; z <= 14; z++) {
    for (let x = 7; x <= 10; x++) {
      paintScenarioTile(grid, x, 2, z, "stone_floor", true, true);
    }
  }

  // Vertical stair connections (main mine stair + watchtower spiral stair)
  grid.setStairs(MAIN_STAIR_P0.x, MAIN_STAIR_P0.z, [0, 1], "straight_stairs", "W", "stone_floor");
  grid.setStairs(TOWER_STAIR_P1.x, TOWER_STAIR_P1.z, [1, 2], "spiral_stairs", "N", "stone_floor");

  // Ensure rope shaft tiles on all 3 floors remain clean and walkable
  for (const shaft of [ROPE_SHAFT_P0, ROPE_SHAFT_P1, ROPE_SHAFT_P2]) {
    const t = grid.getTile(shaft);
    if (t) {
      t.hasFloor = true;
      t.obstacle = "none";
      t.walkable = true;
    }
  }

  // Start with a thin pocket of subterranean black-powder smoke near the Swedish miners
  // to make the enclosed gallery atmosphere and bulkhead venting immediately tactical.
  grid.addSmoke({ x: 15, y: 0, z: 14 }, 1, 3);

  grid.bakeCoverFromObstacles();
  return grid;
}

export function createMission6Units(): UnitData[] {
  const krystof = makeScenarioUnit({
    id: KRYSTOF_ID,
    name: "Hejtman Kryštof z Bukova",
    roleTitle: "Velitel novoměstské setniny (VIP)",
    faction: "player",
    archetype: "commander",
    isVip: true,
    pos: { x: 9, y: 1, z: 17 },
    facing: "E",
    hp: 16,
    armor: 3,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.krystof_cavalry_pistol!,
    melee: MELEE_CATALOG.imperial_broadsword!,
  });
  krystof.marksmanship = 74;
  krystof.grenades = 1;

  const ludvik = makeScenarioUnit({
    id: LUDVIK_ID,
    name: "Ludvík Zvonař",
    roleTitle: "Staroměstský zvonař a minér",
    faction: "player",
    archetype: "ranger",
    pos: { x: 11, y: 1, z: 15 },
    facing: "E",
    hp: 14,
    armor: 2,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.ludvik_wheellock_carbine!,
    melee: MELEE_CATALOG.bell_crowbar!,
  });
  ludvik.marksmanship = 70;
  ludvik.grenades = 2;

  const dorota = makeScenarioUnit({
    id: DOROTA_ID,
    name: "Dorota z Podskalí",
    roleTitle: "Vorařka a průzkumnice hlásky",
    faction: "player",
    archetype: "sniper",
    pos: { x: 9, y: 2, z: 12 },
    facing: "E",
    hp: 11,
    armor: 0,
    movePerAp: 6,
    weapon: WEAPON_CATALOG.dorota_jaeger_stutzen!,
    melee: MELEE_CATALOG.raftsman_knife!,
  });
  dorota.marksmanship = 78;
  dorota.grenades = 1;

  const miner1 = makeScenarioUnit({
    id: "enemy-miner-1",
    name: "Švédský minér",
    roleTitle: "Podzemní podkopník",
    faction: "enemy",
    archetype: "sectoid",
    pos: { x: 16, y: 0, z: 13 },
    facing: "W",
    hp: 8,
    armor: 0,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.harrier_pistol!,
    melee: MELEE_CATALOG.harrier_blade!,
  });
  miner1.marksmanship = 56;

  const miner2 = makeScenarioUnit({
    id: "enemy-miner-2",
    name: "Druhý švédský minér",
    roleTitle: "Podzemní podkopník",
    faction: "enemy",
    archetype: "sectoid",
    pos: { x: 16, y: 0, z: 15 },
    facing: "W",
    hp: 8,
    armor: 0,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.harrier_pistol!,
    melee: MELEE_CATALOG.harrier_blade!,
  });
  miner2.marksmanship = 56;

  const cuirassier1 = makeScenarioUnit({
    id: "enemy-cuirassier-1",
    name: "Švédský kyrysník",
    roleTitle: "Těžký útočník průlomu",
    faction: "enemy",
    archetype: "trooper",
    pos: { x: 16, y: 1, z: 13 },
    facing: "W",
    hp: 10,
    armor: 2,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.swedish_musket!,
    melee: MELEE_CATALOG.swedish_musket_butt!,
  });
  cuirassier1.marksmanship = 60;
  cuirassier1.grenades = 1;

  const cuirassier2 = makeScenarioUnit({
    id: "enemy-cuirassier-2",
    name: "Druhý švédský kyrysník",
    roleTitle: "Těžký útočník průlomu",
    faction: "enemy",
    archetype: "trooper",
    pos: { x: 16, y: 1, z: 16 },
    facing: "W",
    hp: 10,
    armor: 2,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.swedish_musket!,
    melee: MELEE_CATALOG.swedish_musket_butt!,
  });
  cuirassier2.marksmanship = 60;
  cuirassier2.grenades = 1;

  const breach1 = makeScenarioUnit({
    id: "enemy-breach-1",
    name: "Mušketýr průlomu",
    roleTitle: "Wittenbergův mušketýr (M1624)",
    faction: "enemy",
    archetype: "trooper",
    pos: { x: 18, y: 1, z: 13 },
    facing: "W",
    hp: 8,
    armor: 1,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.swedish_musket!,
    melee: MELEE_CATALOG.swedish_musket_butt!,
  });
  breach1.marksmanship = 58;

  const breach2 = makeScenarioUnit({
    id: "enemy-breach-2",
    name: "Druhý mušketýr průlomu",
    roleTitle: "Wittenbergův mušketýr (M1624)",
    faction: "enemy",
    archetype: "trooper",
    pos: { x: 18, y: 1, z: 17 },
    facing: "W",
    hp: 8,
    armor: 1,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.swedish_musket!,
    melee: MELEE_CATALOG.swedish_musket_butt!,
  });
  breach2.marksmanship = 58;

  return [
    krystof,
    ludvik,
    dorota,
    miner1,
    miner2,
    cuirassier1,
    cuirassier2,
    breach1,
    breach2,
  ].map((u) => projectUnit(u));
}

function findFreeSpawnCoord(
  grid: GridSystem,
  units: readonly UnitData[],
  preferred: readonly GridCoord[],
): GridCoord | null {
  for (const c of preferred) {
    const t = grid.getTile(c);
    if (!t || !t.hasFloor || !t.walkable) continue;
    const occupied = units.some((u) => u.alive && sameCoord(u.pos, c));
    if (!occupied) return { ...c };
  }
  return null;
}

export function createMission6WaveUnits(
  grid: GridSystem,
  existingUnits: readonly UnitData[],
): UnitData[] {
  const spawned: UnitData[] = [];
  const occupiedCheck = [...existingUnits];

  const pos1 = findFreeSpawnCoord(grid, occupiedCheck, [
    { x: 18, y: 1, z: 14 },
    { x: 18, y: 1, z: 15 },
    { x: 17, y: 1, z: 14 },
    { x: 18, y: 1, z: 16 },
  ]);
  if (pos1) {
    const c3 = makeScenarioUnit({
      id: "enemy-cuirassier-3",
      name: "Záložní švédský kyrysník",
      roleTitle: "Posila generálního útoku",
      faction: "enemy",
      archetype: "trooper",
      pos: pos1,
      facing: "W",
      hp: 10,
      armor: 2,
      movePerAp: 5,
      weapon: WEAPON_CATALOG.swedish_musket!,
      melee: MELEE_CATALOG.swedish_musket_butt!,
    });
    c3.marksmanship = 60;
    const projected = projectUnit(c3);
    spawned.push(projected);
    occupiedCheck.push(projected);
  }

  const pos2 = findFreeSpawnCoord(grid, occupiedCheck, [
    { x: 17, y: 1, z: 15 },
    { x: 18, y: 1, z: 15 },
    { x: 18, y: 1, z: 12 },
    { x: 17, y: 1, z: 16 },
  ]);
  if (pos2) {
    const b3 = makeScenarioUnit({
      id: "enemy-breach-3",
      name: "Záložní mušketýr průlomu",
      roleTitle: "Posila generálního útoku",
      faction: "enemy",
      archetype: "trooper",
      pos: pos2,
      facing: "W",
      hp: 8,
      armor: 1,
      movePerAp: 5,
      weapon: WEAPON_CATALOG.swedish_musket!,
      melee: MELEE_CATALOG.swedish_musket_butt!,
    });
    b3.marksmanship = 58;
    spawned.push(projectUnit(b3));
  }

  return spawned;
}

/**
 * Synchronizes bronze bell petard carrier state:
 * - Drops the petard on the carrier's tile if the carrier died.
 * - Tracks live `petardPos` with the carrier while unplanted.
 * - Enforces -2 movePerAp encumbrance on non-Kryštof carriers (and restores mobility on drop/pass/plant).
 */
export function syncMission6CarrierState(
  clock: Mission6Clock,
  units: UnitData[],
): { clock: Mission6Clock; units: UnitData[]; droppedById: string | null } {
  let nextClock: Mission6Clock = { ...clock, petardPos: { ...clock.petardPos } };
  let droppedById: string | null = null;

  if (nextClock.petardCarrierId && !nextClock.petardPlanted) {
    const carrier = units.find((u) => u.id === nextClock.petardCarrierId);
    if (!carrier || !carrier.alive) {
      droppedById = nextClock.petardCarrierId;
      nextClock = {
        ...nextClock,
        petardCarrierId: null,
        petardPos: carrier ? { ...carrier.pos } : nextClock.petardPos,
      };
    } else {
      nextClock = {
        ...nextClock,
        petardPos: { ...carrier.pos },
      };
    }
  }

  const syncedUnits = units.map((u) => {
    if (u.faction !== "player") return u;
    const base = u.baseMovePerAp ?? u.movePerAp;
    const chokingPenalty = u.isChoking ? 1 : 0;
    const carriesEncumbrance =
      !nextClock.petardPlanted &&
      nextClock.petardCarrierId === u.id &&
      u.id !== KRYSTOF_ID
        ? PETARD_ENCUMBRANCE
        : 0;
    const desiredMove = Math.max(1, base - chokingPenalty - carriesEncumbrance);
    if (desiredMove === u.movePerAp) return u;
    return { ...u, movePerAp: desiredMove };
  });

  return { clock: nextClock, units: syncedUnits, droppedById };
}

/**
 * Checks whether WEAK_BULKHEAD was destroyed by an explosion (powder keg or grenade).
 * If so, marks `bulkheadBreached = true` and immediately vents all smoke inside the mine gallery.
 */
export function syncMission6BulkheadFromGrid(
  grid: GridSystem,
  clock: Mission6Clock,
): { clock: Mission6Clock; newlyBreached: boolean; clearedSmokeTiles: number } {
  if (clock.bulkheadBreached) {
    return { clock, newlyBreached: false, clearedSmokeTiles: 0 };
  }
  const tile = grid.getTile(WEAK_BULKHEAD);
  if (!tile || tile.obstacle !== "none") {
    return { clock, newlyBreached: false, clearedSmokeTiles: 0 };
  }
  let clearedSmokeTiles = 0;
  for (const t of grid.getAllTiles()) {
    if (isInMission6MineGallery(t.coord) && t.smokeTurns > 0) {
      t.smokeTurns = 0;
      clearedSmokeTiles++;
    }
  }
  return {
    clock: { ...clock, bulkheadBreached: true },
    newlyBreached: true,
    clearedSmokeTiles,
  };
}

// =============================================================================
// MISSION 6 PLAYER VERBS (1 AP each)
// =============================================================================

export function canPickUpMission6Petard(
  unit: UnitData | null | undefined,
  clock: Mission6Clock | null | undefined,
): boolean {
  if (!unit || !clock || unit.faction !== "player" || !unit.alive || unit.ap < 1) {
    return false;
  }
  if (clock.petardPlanted || clock.counterMineDetonated || clock.petardCarrierId !== null) {
    return false;
  }
  return unit.pos.y === clock.petardPos.y && chebyshev2D(unit.pos, clock.petardPos) <= 1;
}

export function pickUpMission6Petard(
  clock: Mission6Clock,
  units: UnitData[],
  unitId: string,
): { clock: Mission6Clock; units: UnitData[]; ok: boolean } {
  const unit = units.find((u) => u.id === unitId);
  if (!canPickUpMission6Petard(unit, clock) || !unit) {
    return { clock, units, ok: false };
  }
  const spentUnits = units.map((u) =>
    u.id === unitId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
  );
  const rawClock: Mission6Clock = {
    ...clock,
    petardCarrierId: unitId,
    petardPos: { ...unit.pos },
  };
  const synced = syncMission6CarrierState(rawClock, spentUnits);
  return { clock: synced.clock, units: synced.units, ok: true };
}

export function findMission6PassRecipient(
  unit: UnitData | null | undefined,
  units: readonly UnitData[],
  clock: Mission6Clock | null | undefined,
): UnitData | null {
  if (!unit || !clock || unit.faction !== "player" || !unit.alive || unit.ap < 1) {
    return null;
  }
  if (clock.petardPlanted || clock.counterMineDetonated || clock.petardCarrierId !== unit.id) {
    return null;
  }
  const candidates = units.filter(
    (other) =>
      other.faction === "player" &&
      other.alive &&
      other.id !== unit.id &&
      other.pos.y === unit.pos.y &&
      chebyshev2D(unit.pos, other.pos) <= 1,
  );
  if (candidates.length === 0) return null;
  // Prefer Kryštof (zero encumbrance), then Ludvík (1-step arming)
  return (
    candidates.find((c) => c.id === KRYSTOF_ID) ??
    candidates.find((c) => c.id === LUDVIK_ID) ??
    candidates[0]!
  );
}

export function passMission6Petard(
  clock: Mission6Clock,
  units: UnitData[],
  fromUnitId: string,
  preferredTargetId?: string,
): { clock: Mission6Clock; units: UnitData[]; recipientId: string | null } {
  const fromUnit = units.find((u) => u.id === fromUnitId);
  const target =
    (preferredTargetId
      ? units.find(
          (u) =>
            u.id === preferredTargetId &&
            u.faction === "player" &&
            u.alive &&
            u.id !== fromUnitId &&
            fromUnit &&
            u.pos.y === fromUnit.pos.y &&
            chebyshev2D(fromUnit.pos, u.pos) <= 1,
        )
      : null) ?? findMission6PassRecipient(fromUnit, units, clock);

  if (!fromUnit || !target || clock.petardCarrierId !== fromUnitId || fromUnit.ap < 1) {
    return { clock, units, recipientId: null };
  }

  const spentUnits = units.map((u) =>
    u.id === fromUnitId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
  );
  const rawClock: Mission6Clock = {
    ...clock,
    petardCarrierId: target.id,
    petardPos: { ...target.pos },
  };
  const synced = syncMission6CarrierState(rawClock, spentUnits);
  return { clock: synced.clock, units: synced.units, recipientId: target.id };
}

export function canPlantMission6Petard(
  unit: UnitData | null | undefined,
  clock: Mission6Clock | null | undefined,
): boolean {
  if (!unit || !clock || unit.faction !== "player" || !unit.alive || unit.ap < 1) {
    return false;
  }
  if (clock.petardPlanted || clock.counterMineDetonated || clock.petardCarrierId !== unit.id) {
    return false;
  }
  return unit.pos.y === BREACH_CHAMBER.y && chebyshev2D(unit.pos, BREACH_CHAMBER) <= 1;
}

export function canArmMission6Petard(
  unit: UnitData | null | undefined,
  clock: Mission6Clock | null | undefined,
): boolean {
  if (!unit || !clock || unit.faction !== "player" || !unit.alive || unit.ap < 1) {
    return false;
  }
  if (!clock.petardPlanted || clock.petardArmed || clock.counterMineDetonated) {
    return false;
  }
  return unit.pos.y === BREACH_CHAMBER.y && chebyshev2D(unit.pos, BREACH_CHAMBER) <= 1;
}

export function plantOrArmMission6Petard(
  clock: Mission6Clock,
  units: UnitData[],
  unitId: string,
): {
  clock: Mission6Clock;
  units: UnitData[];
  action: "planted" | "arm_step" | "armed" | null;
} {
  const unit = units.find((u) => u.id === unitId);
  if (!unit) return { clock, units, action: null };

  if (canPlantMission6Petard(unit, clock)) {
    const spentUnits = units.map((u) =>
      u.id === unitId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
    );
    const rawClock: Mission6Clock = {
      ...clock,
      petardCarrierId: null,
      petardPos: { ...BREACH_CHAMBER },
      petardPlanted: true,
      petardArmed: false,
      petardFuseProgress: 0,
    };
    const synced = syncMission6CarrierState(rawClock, spentUnits);
    return { clock: synced.clock, units: synced.units, action: "planted" };
  }

  if (canArmMission6Petard(unit, clock)) {
    const delta = unit.id === LUDVIK_ID ? 2 : 1;
    const nextProgress = Math.min(2, clock.petardFuseProgress + delta);
    const armedNow = nextProgress >= 2;
    const spentUnits = units.map((u) =>
      u.id === unitId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
    );
    const nextClock: Mission6Clock = {
      ...clock,
      petardFuseProgress: nextProgress,
      petardArmed: armedNow,
      detonationCountdown: armedNow ? 1 : 0,
    };
    return {
      clock: nextClock,
      units: spentUnits,
      action: armedNow ? "armed" : "arm_step",
    };
  }

  return { clock, units, action: null };
}

export function canBraceMission6Tunnel(
  unit: UnitData | null | undefined,
  clock: Mission6Clock | null | undefined,
): boolean {
  if (!unit || !clock || unit.id !== LUDVIK_ID || !unit.alive || unit.ap < 1) {
    return false;
  }
  if (clock.counterMineDetonated || clock.braceUsedThisTurn || clock.mineProgress <= 0) {
    return false;
  }
  return isInMission6MineGallery(unit.pos);
}

export function braceMission6Tunnel(
  clock: Mission6Clock,
  units: UnitData[],
  unitId: string,
): { clock: Mission6Clock; units: UnitData[]; ok: boolean } {
  const unit = units.find((u) => u.id === unitId);
  if (!canBraceMission6Tunnel(unit, clock)) {
    return { clock, units, ok: false };
  }
  return {
    clock: {
      ...clock,
      mineProgress: Math.max(0, clock.mineProgress - 1),
      braceUsedThisTurn: true,
    },
    units: units.map((u) =>
      u.id === unitId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
    ),
    ok: true,
  };
}

export function canRallyMission6Ranks(
  unit: UnitData | null | undefined,
  clock: Mission6Clock | null | undefined,
): boolean {
  if (!unit || !clock || unit.id !== KRYSTOF_ID || !unit.alive || unit.ap < 1) {
    return false;
  }
  return clock.rallyCooldownTurns <= 0;
}

export function rallyMission6Ranks(
  clock: Mission6Clock,
  units: UnitData[],
  unitId: string,
): { clock: Mission6Clock; units: UnitData[]; affectedCount: number } {
  const commander = units.find((u) => u.id === unitId);
  if (!commander || !canRallyMission6Ranks(commander, clock)) {
    return { clock, units, affectedCount: 0 };
  }

  let affectedCount = 0;
  const nextUnits = units.map((u) => {
    const isSelf = u.id === unitId;
    if (u.faction !== "player" || !u.alive) return u;
    const dist = gridDistance3D(commander.pos, u.pos);
    if (dist <= RALLY_RADIUS) {
      affectedCount++;
      return {
        ...u,
        ap: isSelf ? Math.max(0, u.ap - 1) : u.ap,
        isShaken: false,
        rallyBuffTurns: 1,
      };
    }
    return isSelf ? { ...u, ap: Math.max(0, u.ap - 1) } : u;
  });

  return {
    clock: {
      ...clock,
      rallyCooldownTurns: RALLY_COOLDOWN,
    },
    units: nextUnits,
    affectedCount,
  };
}

export function getMission6RopeTargets(
  grid: GridSystem,
  unit: UnitData | null | undefined,
  units: readonly UnitData[],
): FloorLevel[] {
  if (!unit || unit.id !== DOROTA_ID || !unit.alive || unit.ap < 1) {
    return [];
  }
  if (!isOnMission6RopeShaft(unit.pos)) return [];

  const floors: FloorLevel[] = [];
  const candidates: FloorLevel[] = [0, 1, 2];
  for (const y of candidates) {
    if (y === unit.pos.y) continue;
    const dest: GridCoord = { x: ROPE_SHAFT_P0.x, y, z: ROPE_SHAFT_P0.z };
    const tile = grid.getTile(dest);
    if (!tile || !tile.hasFloor || !tile.walkable) continue;
    const occupied = units.some((u) => u.alive && u.id !== unit.id && sameCoord(u.pos, dest));
    if (!occupied) {
      floors.push(y);
    }
  }
  return floors;
}

export function ropeDropMission6(
  grid: GridSystem,
  clock: Mission6Clock,
  units: UnitData[],
  unitId: string,
  targetFloor?: FloorLevel,
): { clock: Mission6Clock; units: UnitData[]; destFloor: FloorLevel | null } {
  const unit = units.find((u) => u.id === unitId);
  const targets = getMission6RopeTargets(grid, unit, units);
  if (!unit || targets.length === 0) {
    return { clock, units, destFloor: null };
  }

  let chosen: FloorLevel | undefined = targetFloor;
  if (chosen === undefined || !targets.includes(chosen)) {
    // Default preference: descend when armed isn't active or from P2; ascend when armed in P0!
    if (clock.petardArmed && unit.pos.y === 0) {
      chosen = targets.includes(1) ? 1 : targets[targets.length - 1];
    } else if (unit.pos.y === 2) {
      chosen = targets.includes(1) ? 1 : 0;
    } else if (unit.pos.y === 1) {
      chosen = targets.includes(0) ? 0 : 2;
    } else {
      chosen = targets.includes(1) ? 1 : 2;
    }
  }
  if (chosen === undefined) {
    return { clock, units, destFloor: null };
  }

  const dest: GridCoord = { x: ROPE_SHAFT_P0.x, y: chosen, z: ROPE_SHAFT_P0.z };
  const movedUnits = units.map((u) =>
    u.id === unitId
      ? {
          ...u,
          pos: dest,
          ap: Math.max(0, u.ap - 1),
          movedThisTurn: true,
        }
      : u,
  );
  const synced = syncMission6CarrierState(clock, movedUnits);
  return { clock: synced.clock, units: synced.units, destFloor: chosen };
}

export function canBreachMission6Bulkhead(
  grid: GridSystem,
  unit: UnitData | null | undefined,
  clock: Mission6Clock | null | undefined,
): boolean {
  if (!unit || !clock || unit.faction !== "player" || !unit.alive || unit.ap < 1) {
    return false;
  }
  if (clock.bulkheadBreached) return false;
  const tile = grid.getTile(WEAK_BULKHEAD);
  if (!tile || tile.obstacle === "none") return false;
  return unit.pos.y === WEAK_BULKHEAD.y && chebyshev2D(unit.pos, WEAK_BULKHEAD) <= 1;
}

export function breachMission6Bulkhead(
  grid: GridSystem,
  clock: Mission6Clock,
  units: UnitData[],
  unitId: string,
): { clock: Mission6Clock; units: UnitData[]; ok: boolean; clearedSmokeTiles: number } {
  const unit = units.find((u) => u.id === unitId);
  if (!canBreachMission6Bulkhead(grid, unit, clock)) {
    return { clock, units, ok: false, clearedSmokeTiles: 0 };
  }
  grid.setObstacle(WEAK_BULKHEAD, "none");
  const tile = grid.getTile(WEAK_BULKHEAD);
  if (tile) {
    tile.damageLevel = 1;
    tile.walkable = true;
  }
  grid.bakeCoverFromObstacles();

  let clearedSmokeTiles = 0;
  for (const t of grid.getAllTiles()) {
    if (isInMission6MineGallery(t.coord) && t.smokeTurns > 0) {
      t.smokeTurns = 0;
      clearedSmokeTiles++;
    }
  }

  return {
    clock: { ...clock, bulkheadBreached: true },
    units: units.map((u) =>
      u.id === unitId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
    ),
    ok: true,
    clearedSmokeTiles,
  };
}

// =============================================================================
// TURN CLOSURES, COUNTERMINE DETONATION & VICTORY/DEFEAT JUDGE
// =============================================================================

export function closeMission6PlayerTurn(
  clock: Mission6Clock,
  units: UnitData[],
): { clock: Mission6Clock; units: UnitData[] } {
  const nextClock: Mission6Clock = {
    ...clock,
    rallyCooldownTurns: Math.max(0, clock.rallyCooldownTurns - 1),
    braceUsedThisTurn: false,
  };
  const nextUnits = units.map((u) =>
    u.faction === "player" && (u.rallyBuffTurns ?? 0) > 0
      ? { ...u, rallyBuffTurns: Math.max(0, (u.rallyBuffTurns ?? 0) - 1) }
      : u,
  );
  return { clock: nextClock, units: nextUnits };
}

export interface Mission6SwedishTurnOutcome {
  clock: Mission6Clock;
  units: UnitData[];
  detonatedNow: boolean;
  collapseVictimIds: string[];
  mineAdvanced: boolean;
}

export function closeMission6SwedishTurn(
  grid: GridSystem,
  clock: Mission6Clock,
  units: UnitData[],
): Mission6SwedishTurnOutcome {
  let nextClock: Mission6Clock = { ...clock, petardPos: { ...clock.petardPos } };
  let nextUnits = units;
  let detonatedNow = false;
  const collapseVictimIds: string[] = [];
  let mineAdvanced = false;

  if (nextClock.petardArmed && !nextClock.counterMineDetonated) {
    if (nextClock.detonationCountdown > 1) {
      nextClock = {
        ...nextClock,
        detonationCountdown: nextClock.detonationCountdown - 1,
      };
    } else {
      // DETONATE COUNTERMINE: collapses y = 0, x >= MINE_COLLAPSE_X_MIN
      detonatedNow = true;
      for (let z = 12; z <= 16; z++) {
        for (let x = MINE_COLLAPSE_X_MIN; x <= 18; x++) {
          const c: GridCoord = { x, y: 0, z };
          const tile = grid.getTile(c);
          if (tile && tile.hasFloor) {
            grid.damageTile(c, 2);
          }
        }
      }
      grid.applyExplosionShockwave(BREACH_CHAMBER, 2, "rain");

      nextUnits = nextUnits.map((u) => {
        if (!u.alive) return u;
        if (u.pos.y === 0 && u.pos.x >= MINE_COLLAPSE_X_MIN) {
          collapseVictimIds.push(u.id);
          // Cave-in buries anyone remaining inside the eastern gallery
          const struck = applyDamageToUnit(u, COUNTERMINE_COLLAPSE_DAMAGE, {
            armorShred: 3,
            clearOverwatch: true,
          });
          // Any unit buried under a collapsed mine tunnel is killed outright
          return {
            ...struck,
            hp: Math.min(struck.hp, -(u.maxHp + 1)),
            alive: false,
            inDeathThroes: false,
            deathThroesTurns: 0,
            isOverwatch: false,
          };
        }
        return u;
      });

      nextClock = {
        ...nextClock,
        counterMineDetonated: true,
        detonationCountdown: 0,
      };
    }
  } else if (!nextClock.counterMineDetonated) {
    const activeMiner = nextUnits.some(
      (u) =>
        u.faction === "enemy" &&
        u.id.startsWith("enemy-miner") &&
        isUnitFighting(u) &&
        !u.isShaken &&
        isInMission6MinerWorkZone(u.pos),
    );
    if (activeMiner) {
      mineAdvanced = true;
      nextClock = {
        ...nextClock,
        mineProgress: Math.min(nextClock.mineLimit, nextClock.mineProgress + 1),
      };
    }
  }

  const synced = syncMission6CarrierState(nextClock, nextUnits);
  const judged = judgeMission6(synced.clock, synced.units);
  return {
    clock: { ...synced.clock, loss: judged.loss },
    units: synced.units,
    detonatedNow,
    collapseVictimIds,
    mineAdvanced,
  };
}

export function judgeMission6(
  clock: Mission6Clock,
  units: readonly UnitData[],
): Mission6Judgement {
  const krystof = units.find((u) => u.id === KRYSTOF_ID);
  const playersAlive = units.filter((u) => u.faction === "player" && isUnitFighting(u));
  if (playersAlive.length === 0) {
    return { outcome: "defeat", victoryReason: null, loss: "wiped" };
  }
  if (!krystof || !isUnitFighting(krystof)) {
    return { outcome: "defeat", victoryReason: null, loss: "krystof" };
  }
  if (!clock.counterMineDetonated && clock.mineProgress >= clock.mineLimit) {
    return { outcome: "defeat", victoryReason: null, loss: "wall_collapsed" };
  }

  if (clock.counterMineDetonated) {
    const allEvacuated = playersAlive.every((u) => isSafeFromCountermineCollapse(u.pos));
    if (allEvacuated) {
      return { outcome: "victory", victoryReason: "countermine_sealed", loss: null };
    }
  }

  const enemiesAlive = units.some((u) => u.faction === "enemy" && isUnitFighting(u));
  if (!enemiesAlive) {
    return { outcome: "victory", victoryReason: "breach_held", loss: null };
  }

  return { outcome: "ongoing", victoryReason: null, loss: null };
}

// =============================================================================
// MISSION 6 SWEDISH AI
// =============================================================================

export function computeMission6Ai(
  grid: GridSystem,
  enemy: UnitData,
  units: UnitData[],
): EnemyAiDecision {
  // 1. Subterranean miners stay in MINER_WORK_ZONE to keep digging the mine!
  if (enemy.id.startsWith("enemy-miner")) {
    const visible = evaluateVisibleTargets(grid, enemy, units, "rain");
    if (isInMission6MinerWorkZone(enemy.pos)) {
      if (visible.length > 0 && enemy.firearmLoaded !== false) {
        return {
          movePath: [],
          moveApCost: 0,
          targetId: visible[0]!.targetId,
          doorToOpen: null,
          isCaptureAction: false,
        };
      }
      return {
        movePath: [],
        moveApCost: 0,
        targetId: null,
        doorToOpen: null,
        isCaptureAction: false,
      };
    }

    // Miner was pushed out (e.g. by Ludvík's crowbar!) — rush back to BREACH_CHAMBER
    const reachable = computeReachableTiles(grid, enemy, units);
    const goalCandidates = [
      BREACH_CHAMBER,
      { x: 16, y: 0 as FloorLevel, z: 13 },
      { x: 16, y: 0 as FloorLevel, z: 15 },
      { x: 15, y: 0 as FloorLevel, z: 14 },
    ];
    let bestTile: ReturnType<typeof computeReachableTiles> extends Map<string, infer V> ? V | null : never = null;
    let bestScore = -Infinity;
    for (const r of reachable.values()) {
      if (r.coord.y !== 0) continue;
      let minGoalDist = Infinity;
      for (const g of goalCandidates) {
        const d = Math.abs(r.coord.x - g.x) + Math.abs(r.coord.z - g.z);
        if (d < minGoalDist) minGoalDist = d;
      }
      const inZoneBonus = isInMission6MinerWorkZone(r.coord) ? 40 : 0;
      const score = inZoneBonus - minGoalDist * 5 - r.apCost * 2;
      if (score > bestScore) {
        bestScore = score;
        bestTile = r;
      }
    }
    if (bestTile) {
      const path = findPathAStar(grid, enemy.pos, bestTile.coord, units, enemy.id);
      if (path && path.length > 0) {
        const postVis =
          bestTile.apCost === 1 && enemy.firearmLoaded !== false
            ? evaluateVisibleTargets(grid, enemy, units, "rain", bestTile.coord)
            : [];
        return {
          movePath: path,
          moveApCost: bestTile.apCost,
          targetId: postVis[0]?.targetId ?? null,
          doorToOpen: null,
          isCaptureAction: false,
        };
      }
    }
  }

  // 2. Heavy cuirassiers push aggressively toward the main stairhead (10, 1, 15) to bottle up tunnel defenders
  if (enemy.id.startsWith("enemy-cuirassier")) {
    const stairDist = Math.abs(enemy.pos.x - MAIN_STAIR_P1.x) + Math.abs(enemy.pos.z - MAIN_STAIR_P1.z);
    if (enemy.pos.y === 1 && stairDist > 2) {
      const reachable = computeReachableTiles(grid, enemy, units);
      let bestTile: ReturnType<typeof computeReachableTiles> extends Map<string, infer V> ? V | null : never = null;
      let bestScore = -Infinity;
      for (const r of reachable.values()) {
        if (r.coord.y !== 1) continue;
        const d =
          Math.abs(r.coord.x - MAIN_STAIR_P1.x) + Math.abs(r.coord.z - MAIN_STAIR_P1.z);
        const vis =
          r.apCost === 1 && enemy.firearmLoaded !== false
            ? evaluateVisibleTargets(grid, enemy, units, "rain", r.coord)
            : [];
        const tileInfo = grid.getTile(r.coord);
        const covVals = tileInfo ? Object.values(tileInfo.cover) : [];
        const coverBonus = covVals.includes("full") ? 10 : covVals.includes("half") ? 6 : 0;
        const shotBonus = vis.length > 0 ? 18 : 0;
        const score = -d * 6 + coverBonus + shotBonus - r.apCost * 2;
        if (score > bestScore) {
          bestScore = score;
          bestTile = r;
        }
      }
      if (bestTile) {
        const path = findPathAStar(grid, enemy.pos, bestTile.coord, units, enemy.id);
        if (path && path.length > 0) {
          const postVis =
            bestTile.apCost === 1 && enemy.firearmLoaded !== false
              ? evaluateVisibleTargets(grid, enemy, units, "rain", bestTile.coord)
              : [];
          return {
            movePath: path,
            moveApCost: bestTile.apCost,
            targetId: postVis[0]?.targetId ?? null,
            doorToOpen: null,
            isCaptureAction: false,
          };
        }
      }
    }
  }

  // 3. Default tactical combat AI for breachers and engaged cuirassiers
  return computeEnemyAiDecision(grid, enemy, units, "rain");
}
