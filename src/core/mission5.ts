/**
 * Mission 5: Zvon a čočka — 28. září 1648, Noc na sv. Václava, Klementinum (ADR-0026).
 * Pure headless simulation: zero React, Three.js, or store imports.
 */
import {
  applyDamageToUnit,
  checkLineOfSight3D,
  gridDistance3D,
  resolveTargetCoverAgainstShot,
} from "./CombatSystem";
import {
  coordKey,
  GridSystem,
  MELEE_CATALOG,
  sameCoord,
  soldierMovePerAp,
  WEAPON_CATALOG,
} from "./GridSystem";
import { makeScenarioUnit } from "./missionHelpers";
import { computeReachableTiles, findPathAStar } from "./Pathfinding";
import type { DynamicLightSource } from "./FogOfWar";
import type {
  CardinalDir,
  DoorData,
  GridCoord,
  UnitData,
  WeatherType,
} from "./types";

export const TADEAS_ID = "player-tadeas";
export const ELIAS_ID = "player-elias";
export const BARBORA_ID = "player-barbora";

export const MIRROR_STAND: GridCoord = { x: 12, y: 2, z: 16 };
export const BELL_PULL: GridCoord = { x: 10, y: 2, z: 17 };

export const PRESS_A: GridCoord = { x: 10, y: 0, z: 20 };
export const PRESS_B: GridCoord = { x: 13, y: 0, z: 20 };

export const PRINT_DOOR_W_ID = "klem-print-west";
export const PRINT_DOOR_E_ID = "klem-print-east";
export const PRINT_DOOR_S_ID = "klem-print-south";

export const PRINT_DOOR_W: GridCoord = { x: 9, y: 0, z: 18 };
export const PRINT_DOOR_E: GridCoord = { x: 14, y: 0, z: 18 };
export const PRINT_DOOR_S: GridCoord = { x: 12, y: 0, z: 22 };

export const COURTYARD_LURE_GOAL: GridCoord = { x: 12, y: 0, z: 13 };

export const M5_SIGNAL_REQUIRED = 2;
export const M5_PRESS_MAX_HP = 12;
export const M5_ARSON_DAMAGE = 4;
export const M5_MORTAR_DAMAGE = 5;
export const M5_MORTAR_SHRED = 2;
export const M5_SANDBAG_RANGE = 6;
export const M5_BELL_COOLDOWN = 2;

export type Mission5Loss = "press_burned" | "tadeas" | "wiped" | null;

export interface Mission5Clock {
  mirrorLit: boolean;
  /** 0..2: Tadeáš completes in 1 step (+2), allies in 2 steps (+1 each). */
  mirrorAlignProgress: number;
  /** Consecutive unblocked Swedish turns completed with mirror lit (0..2). */
  signalTurns: number;
  /** True when >= 2 tiles in the optical corridor (or mirror stand) hold dense smoke. */
  beamBlockedBySmoke: boolean;
  /** 3x3 mortar impact centers telegraphed at player turn end; detonate at Swedish turn end. */
  telegraphedMortars: GridCoord[];
  /** Printing house structural HP (starts at 12; <= 0 loses mission). */
  pressHp: number;
  /** Barbora evacuated the copperplate matrices from PRESS_B. */
  platesSaved: boolean;
  /** Whether the saved copperplates already absorbed one arson hit on the presses. */
  platesShieldUsed: boolean;
  /** Printing-shop door IDs currently bolted by Barbora. */
  barricadedDoors: string[];
  /** Remaining Swedish turns where arsonists are lured to the courtyard by the bell. */
  bellLureTurns: number;
  /** Cooldown turns remaining before the Klementinum bell can be rung again. */
  bellCooldownTurns: number;
  /** Eliáš's remaining lime-and-sand extinguisher bags (starts at 3). */
  sandbagChargesRemaining: number;
  loss: Mission5Loss;
}

export function createMission5Clock(): Mission5Clock {
  return {
    mirrorLit: false,
    mirrorAlignProgress: 0,
    signalTurns: 0,
    beamBlockedBySmoke: false,
    telegraphedMortars: [],
    pressHp: M5_PRESS_MAX_HP,
    platesSaved: false,
    platesShieldUsed: false,
    barricadedDoors: [],
    bellLureTurns: 0,
    bellCooldownTurns: 0,
    sandbagChargesRemaining: 3,
    loss: null,
  };
}

/**
 * Roof mask for Mission 5 (Klementinum, ADR-0026):
 * - Open central courtyard vertical light shaft: x: 9..14, z: 11..15 (open sky on all floors).
 * - y = 0: roofed in the cloister arcades (x: 7..16, z: 9..17 minus courtyard) and throughout
 *   the ground-floor Jesuit printing shop (x: 7..16, z: 18..22).
 * - y = 1: roofed along the cloister gallery and south library hall (x: 7..16, z: 9..20 minus courtyard).
 * - y = 2: open astronomical observatory & belfry under the night sky (never roofed).
 */
export function isKlementinumRoofed(x: number, y: number, z: number): boolean {
  if (y >= 2) return false;
  const inCourtyardShaft = x >= 8.6 && x <= 14.4 && z >= 10.6 && z <= 15.4;
  if (inCourtyardShaft) return false;
  if (y === 0) {
    return x >= 6.6 && x <= 16.4 && z >= 8.6 && z <= 22.4;
  }
  if (y === 1) {
    return x >= 6.6 && x <= 16.4 && z >= 8.6 && z <= 20.4;
  }
  return false;
}

export function isInPrintingShop(c: GridCoord): boolean {
  return c.y === 0 && c.x >= 8 && c.x <= 15 && c.z >= 19 && c.z <= 21;
}

export function isOpticalCorridorTile(c: GridCoord): boolean {
  if (sameCoord(c, MIRROR_STAND)) return true;
  if (c.y !== 0 && c.y !== 1) return false;
  return c.x >= 11 && c.x <= 13 && c.z >= 10 && c.z <= 15;
}

export function countOpticalCorridorSmoke(grid: GridSystem): number {
  let count = 0;
  const standTile = grid.getTile(MIRROR_STAND);
  if (standTile && standTile.smokeTurns > 0) return 2;
  for (const y of [0, 1] as const) {
    for (let z = 10; z <= 15; z++) {
      for (let x = 11; x <= 13; x++) {
        const t = grid.getTile({ x, y, z });
        if (t && t.hasFloor && t.smokeTurns > 0) {
          count++;
        }
      }
    }
  }
  return count;
}

export function evaluateBeamBlockedBySmoke(grid: GridSystem): boolean {
  return countOpticalCorridorSmoke(grid) >= 2;
}

export function syncMission5SmokeState(
  grid: GridSystem,
  clock: Mission5Clock,
): Mission5Clock {
  const blocked = evaluateBeamBlockedBySmoke(grid);
  if (blocked === clock.beamBlockedBySmoke) return clock;
  return { ...clock, beamBlockedBySmoke: blocked };
}

/**
 * Dynamic Fog of War light sources emitted by the lit parabolic mirror (ADR-0026).
 * Marked `openSkyOnly: true` so light illuminates the courtyard light shaft and upper gallery
 * without piercing solid stone vaults into the enclosed ground-floor printing shop.
 */
export function getMission5MirrorDynamicLights(
  clock: Mission5Clock,
): DynamicLightSource[] {
  if (!clock.mirrorLit || clock.beamBlockedBySmoke) return [];
  return [
    { coord: { x: 12, y: 0, z: 13 }, radius: 5.8, openSkyOnly: true },
    { coord: { x: 12, y: 0, z: 9 }, radius: 4.2, openSkyOnly: true },
    { coord: { x: 12, y: 1, z: 13 }, radius: 5.5, openSkyOnly: true },
    { coord: MIRROR_STAND, radius: 4.5, openSkyOnly: true },
  ];
}

function getAdjacentDoors(grid: GridSystem, pos: GridCoord): DoorData[] {
  return grid
    .getAllDoors()
    .filter((d) => d.coord.y === pos.y && chebyshev2D(d.coord, pos) <= 1);
}

export function createMission5Grid(): GridSystem {
  const grid = new GridSystem();
  for (const tile of grid.getAllTiles()) {
    tile.hasFloor = false;
    tile.walkable = false;
    tile.obstacle = "none";
    tile.surface = "cobble";
    tile.smokeTurns = 0;
    tile.damageLevel = 0;
    tile.isLadder = false;
    tile.stairType = undefined;
    tile.stairDir = undefined;
    tile.stairConnections = undefined;
    tile.isEscapeZone = false;
  }
  grid.setRoofMask(isKlementinumRoofed, "klementinum");

  const floor = (
    c: GridCoord,
    surface: "cobble" | "stone_floor" | "wood_roof",
  ) => {
    const t = grid.getTile(c);
    if (!t) return;
    t.hasFloor = true;
    t.walkable = true;
    t.surface = surface;
    t.obstacle = "none";
    t.isLadder = false;
    t.stairType = undefined;
    t.stairDir = undefined;
    t.stairConnections = undefined;
    t.isEscapeZone = false;
  };

  // --- P0 (y = 0): North Křižovnická approach (x: 8..15, z: 5..8) ---
  for (let z = 5; z <= 8; z++) {
    for (let x = 8; x <= 15; x++) {
      floor({ x, y: 0, z }, "cobble");
    }
  }

  // --- P0 (y = 0): Cloister & Open Central Courtyard (x: 7..16, z: 9..17) ---
  for (let z = 9; z <= 17; z++) {
    for (let x = 7; x <= 16; x++) {
      const inCourtyard = x >= 9 && x <= 14 && z >= 11 && z <= 15;
      floor({ x, y: 0, z }, inCourtyard ? "cobble" : "stone_floor");
    }
  }

  // --- P0 (y = 0): Southern Jesuit Printing Shop (x: 7..16, z: 18..22) ---
  for (let z = 18; z <= 22; z++) {
    for (let x = 7; x <= 16; x++) {
      floor({ x, y: 0, z }, "stone_floor");
    }
  }

  // --- P0 (y = 0): South service yard outside printing-shop rear door (x: 10..14, z: 23) ---
  for (let x = 10; x <= 14; x++) {
    floor({ x, y: 0, z: 23 }, "cobble");
  }

  // P0 perimeter walls & cloister masonry
  for (let z = 9; z <= 22; z++) {
    grid.setObstacle({ x: 7, y: 0, z }, "high_wall");
    grid.setObstacle({ x: 16, y: 0, z }, "high_wall");
  }
  // North breach wall (z = 9) with wide gateway at x = 11..12
  for (const x of [8, 9, 10, 13, 14, 15]) {
    grid.setObstacle({ x, y: 0, z: 9 }, "high_wall");
  }
  // North wall of Printing Shop (z = 18) with two single-tile door openings at x = 9 and x = 14
  for (const x of [8, 10, 11, 12, 13, 15]) {
    grid.setObstacle({ x, y: 0, z: 18 }, "high_wall");
  }
  // South wall of Printing Shop (z = 22) with rear door opening at x = 12
  for (const x of [8, 9, 10, 11, 13, 14, 15]) {
    grid.setObstacle({ x, y: 0, z: 22 }, "high_wall");
  }

  // Courtyard arcade corner pillars (keeping optical corridor x: 11..13 completely unobstructed)
  grid.setObstacle({ x: 9, y: 0, z: 11 }, "pillar");
  grid.setObstacle({ x: 14, y: 0, z: 11 }, "pillar");
  grid.setObstacle({ x: 9, y: 0, z: 15 }, "pillar");
  grid.setObstacle({ x: 14, y: 0, z: 15 }, "pillar");

  // Tactical half-cover in approach, courtyard, and printing shop
  grid.setObstacle({ x: 10, y: 0, z: 7 }, "low_wall");
  grid.setObstacle({ x: 13, y: 0, z: 7 }, "low_wall");
  grid.setObstacle({ x: 10, y: 0, z: 13 }, "low_wall"); // Courtyard stone fountain curb W
  grid.setObstacle({ x: 13, y: 0, z: 13 }, "low_wall"); // Courtyard stone fountain curb E
  grid.setObstacle(PRESS_A, "low_wall"); // Oak screw printing press A
  grid.setObstacle(PRESS_B, "low_wall"); // Copperplate press B
  grid.setObstacle({ x: 8, y: 0, z: 20 }, "low_wall"); // Typesetting bench W
  grid.setObstacle({ x: 15, y: 0, z: 20 }, "low_wall"); // Paper rack E

  // Printing shop doors (start closed so Barbora can bolt them or open for through-draft)
  grid.setDoor({
    id: PRINT_DOOR_W_ID,
    coord: PRINT_DOOR_W,
    state: "closed",
    axis: "E_W",
    label: "Západní dveře jezuitské tiskárny",
  });
  grid.setDoor({
    id: PRINT_DOOR_E_ID,
    coord: PRINT_DOOR_E,
    state: "closed",
    axis: "E_W",
    label: "Východní dveře jezuitské tiskárny",
  });
  grid.setDoor({
    id: PRINT_DOOR_S_ID,
    coord: PRINT_DOOR_S,
    state: "closed",
    axis: "E_W",
    label: "Jižní zadní dveře tiskárny",
  });

  // --- P1 (y = 1): Cloister Gallery & Library Hall around open 6x5 courtyard light shaft ---
  for (let z = 9; z <= 20; z++) {
    for (let x = 7; x <= 16; x++) {
      const inLightShaft = x >= 9 && x <= 14 && z >= 11 && z <= 15;
      if (inLightShaft) continue;
      floor({ x, y: 1, z }, "stone_floor");
    }
  }
  // P1 outer walls
  for (let z = 9; z <= 20; z++) {
    grid.setObstacle({ x: 7, y: 1, z }, "high_wall");
    grid.setObstacle({ x: 16, y: 1, z }, "high_wall");
  }
  for (let x = 8; x <= 15; x++) {
    grid.setObstacle({ x, y: 1, z: 20 }, "high_wall");
  }
  grid.setObstacle({ x: 8, y: 1, z: 9 }, "high_wall");
  grid.setObstacle({ x: 15, y: 1, z: 9 }, "high_wall");
  // North gallery arched windows facing Křižovnická gate (low_wall half cover)
  for (const x of [9, 10, 13, 14]) {
    grid.setObstacle({ x, y: 1, z: 9 }, "low_wall");
  }
  // Library oak book-lecterns on P1 south hall
  grid.setObstacle({ x: 10, y: 1, z: 19 }, "low_wall");
  grid.setObstacle({ x: 13, y: 1, z: 19 }, "low_wall");

  // --- P2 (y = 2): Astronomical Observatory & Belfry Platform (x: 9..15, z: 16..19) ---
  for (let z = 16; z <= 19; z++) {
    for (let x = 9; x <= 15; x++) {
      floor({ x, y: 2, z }, z === 16 ? "stone_floor" : "wood_roof");
    }
  }
  // Observatory decorative corner pillars / astrolabe stands at south corners (leaving mirror & bell open)
  grid.setObstacle({ x: 9, y: 2, z: 19 }, "pillar");
  grid.setObstacle({ x: 15, y: 2, z: 19 }, "pillar");

  // --- Vertical Staircases ---
  // P0 <-> P1 West & East Cloister Stairs
  grid.setStairs(8, 13, [0, 1], "straight_stairs", "S", "stone_floor");
  grid.setStairs(15, 13, [0, 1], "straight_stairs", "S", "stone_floor");
  // P1 <-> P2 Observatory Stairs (West belfry spiral & East observatory stair)
  grid.setStairs(10, 18, [1, 2], "spiral_stairs", "E", "wood_roof");
  grid.setStairs(14, 18, [1, 2], "straight_stairs", "W", "wood_roof");

  grid.bakeCoverFromObstacles();
  return grid;
}

export function createMission5Units(): UnitData[] {
  const tadeasWeapon = WEAPON_CATALOG.tadeas_wheellock_pistol!;
  const eliasWeapon = WEAPON_CATALOG.elias_rifled_carbine!;
  const barboraWeapon = WEAPON_CATALOG.barbora_wheellock_carbine!;
  const harrierPistol = WEAPON_CATALOG.harrier_pistol!;
  const swedeMusket = WEAPON_CATALOG.swedish_musket!;

  return [
    {
      ...makeScenarioUnit({
        id: TADEAS_ID,
        name: "Magistr Tadeáš Krumlovský",
        roleTitle: "Matematik a astronom Klementina (VIP)",
        faction: "player",
        archetype: "commander",
        pos: { x: 12, y: 2, z: 17 },
        facing: "N",
        hp: 12,
        armor: 1,
        movePerAp: 5,
        weapon: tadeasWeapon,
        melee: MELEE_CATALOG.compass_rapier!,
        isVip: true,
      }),
      marksmanship: 74,
      grenades: 0,
    },
    {
      ...makeScenarioUnit({
        id: ELIAS_ID,
        name: "Eliáš ben David",
        roleTitle: "Brusič čoček a ostrostřelec",
        faction: "player",
        archetype: "sniper",
        pos: { x: 14, y: 1, z: 16 },
        facing: "N",
        hp: 12,
        armor: 1,
        movePerAp: 5,
        weapon: eliasWeapon,
        melee: MELEE_CATALOG.lens_dagger!,
      }),
      marksmanship: 80,
      grenades: 1,
    },
    {
      ...makeScenarioUnit({
        id: BARBORA_ID,
        name: "Barbora Hladíková",
        roleTitle: "Tiskařka Klementina",
        faction: "player",
        archetype: "ranger",
        pos: { x: 11, y: 0, z: 19 },
        facing: "N",
        hp: 13,
        armor: 1,
        movePerAp: 6,
        weapon: barboraWeapon,
        melee: MELEE_CATALOG.press_iron_bar!,
      }),
      marksmanship: 70,
      grenades: 1,
    },
    // Swedish arsonists rushing the ground-floor printing shop
    {
      ...makeScenarioUnit({
        id: "enemy-arsonist-1",
        name: "Švédský žhář",
        roleTitle: "Žhářský přepadový oddíl",
        faction: "enemy",
        archetype: "ranger",
        pos: { x: 9, y: 0, z: 10 },
        facing: "S",
        hp: 8,
        armor: 0,
        movePerAp: 5,
        weapon: harrierPistol,
        melee: MELEE_CATALOG.harrier_blade!,
      }),
      marksmanship: 64,
    },
    {
      ...makeScenarioUnit({
        id: "enemy-arsonist-2",
        name: "Druhý švédský žhář",
        roleTitle: "Žhářský přepadový oddíl",
        faction: "enemy",
        archetype: "ranger",
        pos: { x: 14, y: 0, z: 10 },
        facing: "S",
        hp: 8,
        armor: 0,
        movePerAp: 5,
        weapon: harrierPistol,
        melee: MELEE_CATALOG.harrier_blade!,
      }),
      marksmanship: 64,
    },
    // Swedish smoke-pot thrower trying to blind the parabolic mirror beam
    {
      ...makeScenarioUnit({
        id: "enemy-smokepot",
        name: "Švédský dýmař",
        roleTitle: "Vrhač dýmových hrnců",
        faction: "enemy",
        archetype: "sectoid",
        pos: { x: 12, y: 0, z: 8 },
        facing: "S",
        hp: 8,
        armor: 1,
        movePerAp: soldierMovePerAp(swedeMusket),
        weapon: swedeMusket,
        melee: MELEE_CATALOG.swedish_musket_butt!,
      }),
      marksmanship: 66,
    },
    // Swedish observatory raiders climbing stairs toward Tadeáš
    {
      ...makeScenarioUnit({
        id: "enemy-raider-1",
        name: "Švédský nájezdník",
        roleTitle: "Útočník na hvězdárnu",
        faction: "enemy",
        archetype: "trooper",
        pos: { x: 8, y: 0, z: 11 },
        facing: "S",
        hp: 9,
        armor: 1,
        movePerAp: soldierMovePerAp(swedeMusket),
        weapon: swedeMusket,
        melee: MELEE_CATALOG.swedish_musket_butt!,
      }),
      marksmanship: 67,
    },
    {
      ...makeScenarioUnit({
        id: "enemy-raider-2",
        name: "Druhý švédský nájezdník",
        roleTitle: "Útočník na hvězdárnu",
        faction: "enemy",
        archetype: "trooper",
        pos: { x: 15, y: 0, z: 11 },
        facing: "S",
        hp: 9,
        armor: 1,
        movePerAp: soldierMovePerAp(swedeMusket),
        weapon: swedeMusket,
        melee: MELEE_CATALOG.swedish_musket_butt!,
      }),
      marksmanship: 67,
    },
  ];
}

function chebyshev2D(a: GridCoord, b: GridCoord): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z));
}

export function canToggleMission5Mirror(
  unit: UnitData | undefined,
  clock: Mission5Clock | null,
): boolean {
  if (!unit || !clock || unit.faction !== "player" || !unit.alive || unit.ap < 1) {
    return false;
  }
  return unit.pos.y === MIRROR_STAND.y && chebyshev2D(unit.pos, MIRROR_STAND) <= 1;
}

export function applyMission5MirrorAction(
  unit: UnitData,
  grid: GridSystem,
  clock: Mission5Clock,
): { clock: Mission5Clock; action: "lit" | "aligned" | "shuttered" } | null {
  if (!canToggleMission5Mirror(unit, clock)) return null;

  if (clock.mirrorLit) {
    return {
      clock: {
        ...clock,
        mirrorLit: false,
      },
      action: "shuttered",
    };
  }

  const step = unit.id === TADEAS_ID ? 2 : 1;
  const nextProgress = Math.min(2, clock.mirrorAlignProgress + step);
  const nowLit = nextProgress >= 2;
  const blocked = evaluateBeamBlockedBySmoke(grid);
  return {
    clock: {
      ...clock,
      mirrorAlignProgress: nextProgress,
      mirrorLit: nowLit,
      beamBlockedBySmoke: blocked,
    },
    action: nowLit ? "lit" : "aligned",
  };
}

export function canRingMission5Bell(
  unit: UnitData | undefined,
  clock: Mission5Clock | null,
): boolean {
  if (!unit || !clock || unit.faction !== "player" || !unit.alive || unit.ap < 1) {
    return false;
  }
  if (clock.bellCooldownTurns > 0) return false;
  return unit.pos.y === BELL_PULL.y && chebyshev2D(unit.pos, BELL_PULL) <= 1;
}

export function applyMission5BellAction(
  unit: UnitData,
  units: UnitData[],
  clock: Mission5Clock,
): { clock: Mission5Clock; units: UnitData[]; ralliedIds: string[] } | null {
  if (!canRingMission5Bell(unit, clock)) return null;
  const ralliedIds: string[] = [];
  const nextUnits = units.map((u) => {
    if (u.faction === "player" && u.alive && u.isShaken) {
      ralliedIds.push(u.id);
      return { ...u, isShaken: false };
    }
    return u;
  });
  return {
    clock: {
      ...clock,
      bellLureTurns: 1,
      bellCooldownTurns: M5_BELL_COOLDOWN,
    },
    units: nextUnits,
    ralliedIds,
  };
}

const PRINT_DOOR_IDS = new Set([PRINT_DOOR_W_ID, PRINT_DOOR_E_ID, PRINT_DOOR_S_ID]);

export function findMission5BarricadeDoor(
  unit: UnitData | undefined,
  grid: GridSystem,
  clock: Mission5Clock | null,
): DoorData | null {
  if (
    !unit ||
    !clock ||
    unit.id !== BARBORA_ID ||
    !unit.alive ||
    unit.ap < 1 ||
    unit.pos.y !== 0
  ) {
    return null;
  }
  const nearby = getAdjacentDoors(grid, unit.pos);
  for (const door of nearby) {
    if (!PRINT_DOOR_IDS.has(door.id)) continue;
    if (clock.barricadedDoors.includes(door.id)) continue;
    return door;
  }
  return null;
}

export function applyMission5BarricadeDoor(
  unit: UnitData,
  grid: GridSystem,
  clock: Mission5Clock,
): { clock: Mission5Clock; doorId: string } | null {
  const door = findMission5BarricadeDoor(unit, grid, clock);
  if (!door) return null;
  if (door.state === "open") {
    grid.toggleDoor(door.coord);
  }
  return {
    clock: {
      ...clock,
      barricadedDoors: [...clock.barricadedDoors, door.id],
    },
    doorId: door.id,
  };
}

export function canSaveMission5Plates(
  unit: UnitData | undefined,
  clock: Mission5Clock | null,
): boolean {
  if (
    !unit ||
    !clock ||
    unit.id !== BARBORA_ID ||
    !unit.alive ||
    unit.ap < 1 ||
    clock.platesSaved
  ) {
    return false;
  }
  return unit.pos.y === PRESS_B.y && chebyshev2D(unit.pos, PRESS_B) <= 1;
}

export function applyMission5SavePlates(
  unit: UnitData,
  clock: Mission5Clock,
): { clock: Mission5Clock } | null {
  if (!canSaveMission5Plates(unit, clock)) return null;
  return {
    clock: {
      ...clock,
      platesSaved: true,
    },
  };
}

/**
 * Finds the best smoke-clearing target for Eliáš's sand-and-lime bag within M5_SANDBAG_RANGE:
 * prioritizes smoky tiles inside the optical corridor, then any smoky tile or shaken/choking ally.
 */
export function findBestMission5SandbagTarget(
  unit: UnitData | undefined,
  grid: GridSystem,
  units: UnitData[],
  clock: Mission5Clock | null,
): GridCoord | null {
  if (
    !unit ||
    !clock ||
    unit.id !== ELIAS_ID ||
    !unit.alive ||
    unit.ap < 1 ||
    clock.sandbagChargesRemaining <= 0
  ) {
    return null;
  }

  let best: GridCoord | null = null;
  let bestScore = 0;

  for (const tile of grid.getAllTiles()) {
    if (!tile.hasFloor) continue;
    const dist = gridDistance3D(unit.pos, tile.coord);
    if (dist > M5_SANDBAG_RANGE) continue;

    let score = 0;
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const c: GridCoord = {
          x: tile.coord.x + dx,
          y: tile.coord.y,
          z: tile.coord.z + dz,
        };
        const t = grid.getTile(c);
        if (t && t.smokeTurns > 0) {
          score += isOpticalCorridorTile(c) ? 10 : 4;
        }
        const ally = units.find(
          (u) =>
            u.faction === "player" &&
            u.alive &&
            sameCoord(u.pos, c) &&
            (u.isShaken || u.isChoking),
        );
        if (ally) score += 6;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      best = tile.coord;
    }
  }

  return best;
}

export function applyMission5Sandbag(
  unit: UnitData,
  grid: GridSystem,
  units: UnitData[],
  clock: Mission5Clock,
  explicitTarget?: GridCoord,
): {
  clock: Mission5Clock;
  units: UnitData[];
  target: GridCoord;
  clearedSmokeTiles: number;
  steadiedIds: string[];
} | null {
  if (
    unit.id !== ELIAS_ID ||
    !unit.alive ||
    unit.ap < 1 ||
    clock.sandbagChargesRemaining <= 0
  ) {
    return null;
  }

  const target =
    explicitTarget ?? findBestMission5SandbagTarget(unit, grid, units, clock);
  if (!target) return null;
  if (gridDistance3D(unit.pos, target) > M5_SANDBAG_RANGE) return null;

  let clearedSmokeTiles = 0;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      const c: GridCoord = { x: target.x + dx, y: target.y, z: target.z + dz };
      const t = grid.getTile(c);
      if (t && t.smokeTurns > 0) {
        t.smokeTurns = 0;
        clearedSmokeTiles++;
      }
    }
  }

  const steadiedIds: string[] = [];
  const nextUnits = units.map((u) => {
    if (
      u.faction === "player" &&
      u.alive &&
      u.pos.y === target.y &&
      chebyshev2D(u.pos, target) <= 1 &&
      (u.isShaken || u.isChoking)
    ) {
      steadiedIds.push(u.id);
      return {
        ...u,
        isShaken: false,
        isChoking: false,
      };
    }
    return u;
  });

  const nextClock: Mission5Clock = {
    ...clock,
    sandbagChargesRemaining: Math.max(0, clock.sandbagChargesRemaining - 1),
    beamBlockedBySmoke: evaluateBeamBlockedBySmoke(grid),
  };

  return {
    clock: nextClock,
    units: nextUnits,
    target,
    clearedSmokeTiles,
    steadiedIds,
  };
}

/**
 * Deterministic mortar target selection when the Letná battery spots the lit parabolic mirror:
 * - Mortar 1 targets the y = 2 observatory (rotating cleanly around Tadeáš / mirror stand so moving dodges it).
 * - Mortar 2 targets the open y = 0 courtyard light shaft.
 */
export function selectMission5MortarTargets(
  units: UnitData[],
  round: number,
): GridCoord[] {
  const tadeas = units.find((u) => u.id === TADEAS_ID && u.alive);
  const obsTarget: GridCoord =
    tadeas && tadeas.pos.y === 2
      ? {
          x: Math.max(10, Math.min(14, tadeas.pos.x)),
          y: 2,
          z: Math.max(16, Math.min(18, tadeas.pos.z)),
        }
      : round % 2 === 1
        ? { ...MIRROR_STAND }
        : { x: 11, y: 2, z: 17 };

  const courtOptions: GridCoord[] = [
    { x: 12, y: 0, z: 13 },
    { x: 11, y: 0, z: 12 },
    { x: 13, y: 0, z: 14 },
  ];
  const courtTarget = courtOptions[Math.abs(round) % courtOptions.length]!;
  return [obsTarget, courtTarget];
}

export function closeMission5PlayerTurn(
  grid: GridSystem,
  _units: UnitData[],
  clock: Mission5Clock,
  _round: number,
): { clock: Mission5Clock; newlyTelegraphed: GridCoord[] } {
  const blocked = evaluateBeamBlockedBySmoke(grid);
  return {
    clock: {
      ...clock,
      beamBlockedBySmoke: blocked,
    },
    newlyTelegraphed: [],
  };
}

function isAdjacentToPress(c: GridCoord): boolean {
  if (c.y !== 0) return false;
  return chebyshev2D(c, PRESS_A) <= 1 || chebyshev2D(c, PRESS_B) <= 1;
}

export function closeMission5SwedishTurn(
  grid: GridSystem,
  units: UnitData[],
  clock: Mission5Clock,
  round = 1,
): {
  clock: Mission5Clock;
  units: UnitData[];
  detonatedMortars: GridCoord[];
  newlyTelegraphed: GridCoord[];
  mortarHits: Array<{ unitId: string; damage: number }>;
  mirrorMisaligned: boolean;
  arsonHits: number;
  platesAbsorbed: boolean;
  signalAdvanced: boolean;
} {
  let nextUnits = units.map((u) => ({ ...u }));
  let nextClock: Mission5Clock = { ...clock };
  const detonatedMortars = [...clock.telegraphedMortars];
  const mortarHits: Array<{ unitId: string; damage: number }> = [];
  let mirrorMisaligned = false;
  // Measure whether the optical corridor was already obstructed (e.g. by enemy smoke pots or gunfire)
  // before this round's end-of-turn Letná shells lay fresh crater smoke for the upcoming turn.
  const beamBlockedBeforeMortar = evaluateBeamBlockedBySmoke(grid);

  // 1. Detonate telegraphed Letná mortars (3x3 blast) from the prior round
  for (const center of detonatedMortars) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const c: GridCoord = { x: center.x + dx, y: center.y, z: center.z + dz };
        const t = grid.getTile(c);
        if (!t || !t.hasFloor) continue;
        grid.damageTile(c, 2);
        t.smokeTurns = Math.max(t.smokeTurns, 2);
      }
    }

    if (
      center.y === MIRROR_STAND.y &&
      chebyshev2D(center, MIRROR_STAND) <= 1 &&
      (nextClock.mirrorLit || nextClock.mirrorAlignProgress > 0)
    ) {
      mirrorMisaligned = true;
      nextClock = {
        ...nextClock,
        mirrorLit: false,
        mirrorAlignProgress: 0,
        signalTurns: 0,
      };
    }

    nextUnits = nextUnits.map((u) => {
      if (!u.alive) return u;
      if (u.pos.y !== center.y || chebyshev2D(u.pos, center) > 1) return u;
      const armorAfter = Math.max(0, u.armor - M5_MORTAR_SHRED);
      const effectiveDamage = Math.max(1, M5_MORTAR_DAMAGE - armorAfter);
      mortarHits.push({ unitId: u.id, damage: effectiveDamage });
      return applyDamageToUnit(u, effectiveDamage, {
        armorShred: M5_MORTAR_SHRED,
        shaken: true,
      });
    });
  }
  nextClock.telegraphedMortars = [];

  // 2. Arson damage inside printing shop by surviving arsonists adjacent to PRESS_A / PRESS_B
  let arsonHits = 0;
  let platesAbsorbed = false;
  const activeArsonists = nextUnits.filter(
    (u) =>
      u.faction === "enemy" &&
      u.alive &&
      u.id.startsWith("enemy-arsonist-") &&
      isAdjacentToPress(u.pos),
  );
  for (let i = 0; i < activeArsonists.length; i++) {
    if (nextClock.platesSaved && !nextClock.platesShieldUsed) {
      nextClock.platesShieldUsed = true;
      platesAbsorbed = true;
      continue;
    }
    arsonHits++;
    nextClock.pressHp = Math.max(0, nextClock.pressHp - M5_ARSON_DAMAGE);
  }

  // 3. Advance optical signal if mirror survived alignment and beam was unobstructed, then sync new smoke state
  let signalAdvanced = false;
  if (nextClock.mirrorLit && !beamBlockedBeforeMortar) {
    nextClock.signalTurns = Math.min(
      M5_SIGNAL_REQUIRED,
      nextClock.signalTurns + 1,
    );
    signalAdvanced = true;
  }
  nextClock.beamBlockedBySmoke = evaluateBeamBlockedBySmoke(grid);

  // 4. Tick bell lure and cooldown
  nextClock.bellLureTurns = Math.max(0, nextClock.bellLureTurns - 1);
  nextClock.bellCooldownTurns = Math.max(0, nextClock.bellCooldownTurns - 1);

  // 5. Evaluate loss triggers
  const tadeas = nextUnits.find((u) => u.id === TADEAS_ID);
  const anyPlayerAlive = nextUnits.some((u) => u.faction === "player" && u.alive);
  if (nextClock.pressHp <= 0) {
    nextClock.loss = "press_burned";
  } else if (!tadeas || !tadeas.alive) {
    nextClock.loss = "tadeas";
  } else if (!anyPlayerAlive) {
    nextClock.loss = "wiped";
  }

  // 6. Telegraph next round's Letná mortars if the mirror remains lit and the battle continues
  let newlyTelegraphed: GridCoord[] = [];
  if (
    nextClock.loss === null &&
    nextClock.signalTurns < M5_SIGNAL_REQUIRED &&
    nextClock.mirrorLit
  ) {
    newlyTelegraphed = selectMission5MortarTargets(nextUnits, round);
    nextClock.telegraphedMortars = newlyTelegraphed;
  }

  return {
    clock: nextClock,
    units: nextUnits,
    detonatedMortars,
    newlyTelegraphed,
    mortarHits,
    mirrorMisaligned,
    arsonHits,
    platesAbsorbed,
    signalAdvanced,
  };
}

export function judgeMission5(
  clock: Mission5Clock,
  units: UnitData[],
): {
  outcome: "ongoing" | "victory" | "defeat";
  victoryReason?: "letna_silenced" | "klementinum_held";
  loss?: Mission5Loss;
} {
  const tadeas = units.find((u) => u.id === TADEAS_ID);
  const anyPlayerAlive = units.some((u) => u.faction === "player" && u.alive);
  if (clock.pressHp <= 0 || clock.loss === "press_burned") {
    return { outcome: "defeat", loss: "press_burned" };
  }
  if (!tadeas || !tadeas.alive || clock.loss === "tadeas") {
    return { outcome: "defeat", loss: "tadeas" };
  }
  if (!anyPlayerAlive || clock.loss === "wiped") {
    return { outcome: "defeat", loss: "wiped" };
  }
  if (clock.signalTurns >= M5_SIGNAL_REQUIRED) {
    return { outcome: "victory", victoryReason: "letna_silenced" };
  }
  const anyEnemyAlive = units.some((u) => u.faction === "enemy" && u.alive);
  if (!anyEnemyAlive) {
    return { outcome: "victory", victoryReason: "klementinum_held" };
  }
  return { outcome: "ongoing" };
}

export type Mission5AiDecision =
  | { kind: "break_barricade"; doorId: string; doorCoord: GridCoord; path: GridCoord[] }
  | { kind: "throw_smokepot"; target: GridCoord; path: GridCoord[] }
  | { kind: "shoot"; targetId: string; path: GridCoord[]; apForMove: number }
  | { kind: "melee"; targetId: string; path: GridCoord[]; apForMove: number }
  | { kind: "reload"; path: GridCoord[] }
  | { kind: "move"; path: GridCoord[]; facing: CardinalDir };

function facingToward(from: GridCoord, to: GridCoord): CardinalDir {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  if (Math.abs(dz) >= Math.abs(dx)) return dz <= 0 ? "N" : "S";
  return dx >= 0 ? "E" : "W";
}

function makeMission5EnemyTileGuard(
  grid: GridSystem,
  clock: Mission5Clock,
): (coord: GridCoord) => boolean {
  if (clock.barricadedDoors.length === 0) return () => true;
  const blockedDoorCoords = new Set<string>();
  for (const door of grid.getAllDoors()) {
    if (clock.barricadedDoors.includes(door.id)) {
      blockedDoorCoords.add(coordKey(door.coord));
    }
  }
  return (coord: GridCoord) => !blockedDoorCoords.has(coordKey(coord));
}

function findStepTowardGoal(
  grid: GridSystem,
  enemy: UnitData,
  units: UnitData[],
  goal: GridCoord,
  maxSteps: number,
  allow: (coord: GridCoord) => boolean,
  avoidCoords?: Set<string>,
): GridCoord[] {
  const reachable = computeReachableTiles(grid, enemy, units, allow);
  if (reachable.size === 0) return [];

  let bestCoord: GridCoord | null = null;
  let bestScore = Infinity;

  const fullPath = findPathAStar(grid, enemy.pos, goal, units, enemy.id, allow);
  const fullPathKeys = new Set(fullPath.map((c) => coordKey(c)));

  for (const tile of reachable.values()) {
    if (tile.costSteps > maxSteps) continue;
    if (avoidCoords?.has(coordKey(tile.coord))) continue;
    const d = gridDistance3D(tile.coord, goal);
    const floorDiff = Math.abs(tile.coord.y - goal.y) * 4;
    const onPathBonus = fullPathKeys.has(coordKey(tile.coord)) ? -1.5 : 0;
    const coverBonus = tile.bestCover === "full" ? -0.4 : tile.bestCover === "half" ? -0.2 : 0;
    const score = d + floorDiff + onPathBonus + coverBonus;
    if (score < bestScore) {
      bestScore = score;
      bestCoord = tile.coord;
    }
  }

  if (!bestCoord || sameCoord(bestCoord, enemy.pos)) return [];
  const path = findPathAStar(grid, enemy.pos, bestCoord, units, enemy.id, allow);
  return path.length > 0 ? path : [];
}

/**
 * Role-based deterministic AI for Mission 5 Swedish troops:
 * - Arsonists: break barricaded printing-shop doors (spending their turn), move to PRESS_A/B to burn,
 *   unless lured into the courtyard by the Klementinum Bell (`bellLureTurns > 0`).
 * - Smoke-pot thrower: when mirror is lit and beam not yet blocked, throws smoke pots into the optical corridor
 *   (`x: 11..13, z: 11..13`).
 * - Raiders: climb cloister stairs to P1 & P2 to eliminate Magistr Tadeáš at the observatory.
 */
export function computeMission5Ai(
  grid: GridSystem,
  enemy: UnitData,
  units: UnitData[],
  clock: Mission5Clock,
  _weather: WeatherType,
): Mission5AiDecision {
  const players = units.filter((u) => u.faction === "player" && u.alive);
  const allow = makeMission5EnemyTileGuard(grid, clock);

  // Build telegraphed mortar hazard tiles so AI prefers not to walk directly into its own mortars
  const hazardCoords = new Set<string>();
  for (const m of clock.telegraphedMortars) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        hazardCoords.add(coordKey({ x: m.x + dx, y: m.y, z: m.z + dz }));
      }
    }
  }

  // 1. Arsonists: breach printing shop or respond to Klementinum Bell lure
  if (enemy.id.startsWith("enemy-arsonist-")) {
    if (clock.bellLureTurns > 0) {
      const lurePath = findStepTowardGoal(
        grid,
        enemy,
        units,
        COURTYARD_LURE_GOAL,
        enemy.movePerAp * 2,
        allow,
        hazardCoords,
      );
      return {
        kind: "move",
        path: lurePath,
        facing: facingToward(enemy.pos, COURTYARD_LURE_GOAL),
      };
    }

    // Check if adjacent to a barricaded printing-shop door -> spend turn breaking barricade
    const adjBarricaded = getAdjacentDoors(grid, enemy.pos).find((d) =>
      clock.barricadedDoors.includes(d.id),
    );
    if (adjBarricaded) {
      return {
        kind: "break_barricade",
        doorId: adjBarricaded.id,
        doorCoord: adjBarricaded.coord,
        path: [],
      };
    }

    // Already adjacent to a press -> stay and burn (or melee Barbora if adjacent)
    if (isAdjacentToPress(enemy.pos)) {
      const adjPlayer = players.find(
        (p) => p.pos.y === enemy.pos.y && chebyshev2D(p.pos, enemy.pos) <= 1,
      );
      if (adjPlayer) {
        return { kind: "melee", targetId: adjPlayer.id, path: [], apForMove: 0 };
      }
      return {
        kind: "move",
        path: [],
        facing: facingToward(enemy.pos, PRESS_A),
      };
    }

    // Pick assigned press & door
    const isWest = enemy.id === "enemy-arsonist-1";
    const targetDoorCoord = isWest ? PRINT_DOOR_W : PRINT_DOOR_E;
    const targetDoorId = isWest ? PRINT_DOOR_W_ID : PRINT_DOOR_E_ID;
    const pressGoal: GridCoord = isWest
      ? { x: 10, y: 0, z: 19 }
      : { x: 13, y: 0, z: 19 };

    // If our assigned door is barricaded and we can reach the tile right in front of it, go break it
    if (clock.barricadedDoors.includes(targetDoorId)) {
      const frontOfDoor: GridCoord = {
        x: targetDoorCoord.x,
        y: 0,
        z: targetDoorCoord.z - 1,
      };
      if (sameCoord(enemy.pos, frontOfDoor)) {
        return {
          kind: "break_barricade",
          doorId: targetDoorId,
          doorCoord: targetDoorCoord,
          path: [],
        };
      }
      const toDoor = findStepTowardGoal(
        grid,
        enemy,
        units,
        frontOfDoor,
        enemy.movePerAp,
        allow,
        hazardCoords,
      );
      const endPos = toDoor.length > 0 ? toDoor[toDoor.length - 1]! : enemy.pos;
      if (chebyshev2D(endPos, targetDoorCoord) <= 1) {
        return {
          kind: "break_barricade",
          doorId: targetDoorId,
          doorCoord: targetDoorCoord,
          path: toDoor,
        };
      }
      const dashDoor = findStepTowardGoal(
        grid,
        enemy,
        units,
        frontOfDoor,
        enemy.movePerAp * 2,
        allow,
        hazardCoords,
      );
      return {
        kind: "move",
        path: dashDoor,
        facing: facingToward(enemy.pos, targetDoorCoord),
      };
    }

    const toPress = findStepTowardGoal(
      grid,
      enemy,
      units,
      pressGoal,
      enemy.movePerAp * 2,
      allow,
      hazardCoords,
    );
    return {
      kind: "move",
      path: toPress,
      facing: facingToward(enemy.pos, pressGoal),
    };
  }

  // 2. Smoke-pot thrower: blind the optical corridor whenever mirror is lit & unblocked
  if (enemy.id === "enemy-smokepot" && clock.mirrorLit && !clock.beamBlockedBySmoke) {
    const smokeTargets: GridCoord[] = [
      { x: 12, y: 0, z: 12 },
      { x: 12, y: 0, z: 14 },
      { x: 11, y: 0, z: 13 },
    ];
    const desiredSmoke =
      smokeTargets.find((c) => (grid.getTile(c)?.smokeTurns ?? 0) === 0) ??
      smokeTargets[0]!;
    if (gridDistance3D(enemy.pos, desiredSmoke) <= 6) {
      return { kind: "throw_smokepot", target: desiredSmoke, path: [] };
    }
    const approach = findStepTowardGoal(
      grid,
      enemy,
      units,
      { x: 12, y: 0, z: 10 },
      enemy.movePerAp,
      allow,
      hazardCoords,
    );
    const endPos = approach.length > 0 ? approach[approach.length - 1]! : enemy.pos;
    if (gridDistance3D(endPos, desiredSmoke) <= 6) {
      return { kind: "throw_smokepot", target: desiredSmoke, path: approach };
    }
    return {
      kind: "move",
      path: findStepTowardGoal(
        grid,
        enemy,
        units,
        { x: 12, y: 0, z: 10 },
        enemy.movePerAp * 2,
        allow,
        hazardCoords,
      ),
      facing: "S",
    };
  }

  // 3. Reload if empty (or melee if adjacent)
  const adjacentPlayer = players.find(
    (p) => p.pos.y === enemy.pos.y && chebyshev2D(p.pos, enemy.pos) <= 1,
  );
  if (adjacentPlayer && !enemy.firearmLoaded) {
    return { kind: "melee", targetId: adjacentPlayer.id, path: [], apForMove: 0 };
  }
  if (!enemy.firearmLoaded) {
    return { kind: "reload", path: [] };
  }

  // 4. Shoot if a player is in clean LoS and range (prioritizing Tadeáš, then flanked)
  const visibleTargets = players
    .filter((p) => {
      const dist = gridDistance3D(enemy.pos, p.pos);
      if (dist > enemy.weapon.maxRange) return false;
      return checkLineOfSight3D(grid, enemy.pos, p.pos).clear;
    })
    .sort((a, b) => {
      const aFlanked =
        resolveTargetCoverAgainstShot(grid, enemy.pos, a.pos).cover === "none";
      const bFlanked =
        resolveTargetCoverAgainstShot(grid, enemy.pos, b.pos).cover === "none";
      const aScore =
        (a.id === TADEAS_ID ? 30 : 0) +
        (aFlanked ? 15 : 0) -
        gridDistance3D(enemy.pos, a.pos);
      const bScore =
        (b.id === TADEAS_ID ? 30 : 0) +
        (bFlanked ? 15 : 0) -
        gridDistance3D(enemy.pos, b.pos);
      return bScore - aScore;
    });

  if (visibleTargets.length > 0) {
    return {
      kind: "shoot",
      targetId: visibleTargets[0]!.id,
      path: [],
      apForMove: 0,
    };
  }

  // 5. Raiders climb stairs toward Tadeáš on P2; smoke-pot holder advances to courtyard cover
  const tadeas = players.find((p) => p.id === TADEAS_ID) ?? players[0];
  let goal: GridCoord = tadeas ? tadeas.pos : MIRROR_STAND;

  if (enemy.id.startsWith("enemy-raider-")) {
    const isWest = enemy.id === "enemy-raider-1";
    if (enemy.pos.y === 0) {
      goal = isWest ? { x: 8, y: 1, z: 13 } : { x: 15, y: 1, z: 13 };
    } else if (enemy.pos.y === 1) {
      goal = isWest ? { x: 10, y: 2, z: 18 } : { x: 14, y: 2, z: 18 };
    } else {
      goal = tadeas ? tadeas.pos : MIRROR_STAND;
    }
  } else if (enemy.id === "enemy-smokepot") {
    goal = { x: 12, y: 0, z: 10 };
  }

  // Try 1-AP move + shot first
  const oneApPath = findStepTowardGoal(
    grid,
    enemy,
    units,
    goal,
    enemy.movePerAp,
    allow,
    hazardCoords,
  );
  if (oneApPath.length > 0) {
    const dest = oneApPath[oneApPath.length - 1]!;
    const canShootAfter = players.find(
      (p) =>
        gridDistance3D(dest, p.pos) <= enemy.weapon.maxRange &&
        checkLineOfSight3D(grid, dest, p.pos).clear,
    );
    if (canShootAfter) {
      return {
        kind: "shoot",
        targetId: canShootAfter.id,
        path: oneApPath,
        apForMove: 1,
      };
    }
  }

  const dashPath = findStepTowardGoal(
    grid,
    enemy,
    units,
    goal,
    enemy.movePerAp * 2,
    allow,
    hazardCoords,
  );
  return {
    kind: "move",
    path: dashPath,
    facing: facingToward(enemy.pos, goal),
  };
}
