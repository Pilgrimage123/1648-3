/**
 * Mise 7 — Knihovna věků (Barokní knihovní sál Klementina, 31. října 1648, ADR-0028).
 * Čistý bezhlavý TypeScript modul (bez Three.js, bez Reactu, bez storu).
 *
 * Architektura monumentálního dvoupatrového barokního knihovního sálu (24 × 28 × 3, RoofKind = "klementinum-library"):
 * - P0 (y = 0): Velký barokní knihovní sál (x: 4..19, z: 6..21) s kardinálským běhounem (x: 11..12),
 *   8 korintskými sloupy, 4 Blaeuovými glóby, centrální armilární sférou (11, 0, 14),
 *   severním portálem do nádvoří (z: 2..4) a jižním archivním trezorem (x: 9..14, z: 22..24).
 * - P1 (y = 1): Obvodová horní učenecká galerie (x: 4..19, z: 6..21) kolem otevřeného dvoupatrového
 *   světlíku hlavní lodi (x: 8..15, z: 8..19) se dvěma vysokými klerestoriovými okny (4, 1, 14) a (19, 1, 14).
 * - P2 (y = 2): Klenbová lávka pod freskovou klenbou (x: 6..17, z: 12..14) s kladkou velkého
 *   mosazného barokního lustru (11, 2, 13) zavěšeného přímo nad středem sálu (11, 0, 13).
 */
import { doorLabel, projectUnit } from "../i18n/runtime";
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
import type { CardinalDir, DoorData, GridCoord, UnitData } from "./types";

export const BALBIN_ID = "player-balbin";
export const KASPAR_ID = "player-kaspar";
export const VERONIKA_ID = "player-veronika";

export const ARCHIVE_VAULT_W: GridCoord = { x: 11, y: 0, z: 23 };
export const ARCHIVE_VAULT_E: GridCoord = { x: 12, y: 0, z: 23 };
export const VAULT_COORDS: readonly [GridCoord, GridCoord] = [ARCHIVE_VAULT_W, ARCHIVE_VAULT_E];
export const CHANDELIER_WINCH: GridCoord = { x: 11, y: 2, z: 13 };
export const CHANDELIER_IMPACT: GridCoord = { x: 11, y: 0, z: 13 };
export const CHANDELIER_DROP_CENTER: GridCoord = CHANDELIER_IMPACT;
export const WINDOW_VALVE_W: GridCoord = { x: 4, y: 1, z: 14 };
export const WINDOW_VALVE_E: GridCoord = { x: 19, y: 1, z: 14 };
export const ARMILLARY_COORD: GridCoord = { x: 11, y: 0, z: 14 };

export const CODEX_LECTERN_COORDS: readonly [GridCoord, GridCoord, GridCoord] = [
  { x: 8, y: 0, z: 11 },
  { x: 17, y: 1, z: 15 },
  { x: 12, y: 0, z: 15 },
];

export const NORTH_PORTAL_W_ID = "lib-portal-north-w";
export const NORTH_PORTAL_E_ID = "lib-portal-north-e";
export const WEST_CLOISTER_DOOR_ID = "lib-door-cloister-w";
export const EAST_CLOISTER_DOOR_ID = "lib-door-cloister-e";
export const VAULT_GATE_W_ID = "lib-vault-gate-w";
export const VAULT_GATE_E_ID = "lib-vault-gate-e";

export const NORTH_PORTAL_W: GridCoord = { x: 11, y: 0, z: 5 };
export const NORTH_PORTAL_E: GridCoord = { x: 12, y: 0, z: 5 };
export const WEST_CLOISTER_DOOR: GridCoord = { x: 3, y: 0, z: 12 };
export const EAST_CLOISTER_DOOR: GridCoord = { x: 20, y: 0, z: 12 };
export const VAULT_GATE_W: GridCoord = { x: 11, y: 0, z: 22 };
export const VAULT_GATE_E: GridCoord = { x: 12, y: 0, z: 22 };

export const GLOBE_COORDS: readonly GridCoord[] = [
  { x: 10, y: 0, z: 9 },
  { x: 13, y: 0, z: 9 },
  { x: 10, y: 0, z: 18 },
  { x: 13, y: 0, z: 18 },
];

export const GALLERY_PILLAR_COORDS: readonly GridCoord[] = [
  { x: 7, y: 0, z: 8 },
  { x: 16, y: 0, z: 8 },
  { x: 7, y: 0, z: 12 },
  { x: 16, y: 0, z: 12 },
  { x: 7, y: 0, z: 16 },
  { x: 16, y: 0, z: 16 },
  { x: 7, y: 0, z: 20 },
  { x: 16, y: 0, z: 20 },
];

export const M7_READING_DESKS_P0: readonly GridCoord[] = [
  { x: 5, y: 0, z: 10 },
  { x: 5, y: 0, z: 15 },
  { x: 5, y: 0, z: 18 },
  { x: 18, y: 0, z: 10 },
  { x: 18, y: 0, z: 15 },
  { x: 18, y: 0, z: 18 },
  { x: 9, y: 0, z: 7 },
  { x: 14, y: 0, z: 7 },
  { x: 9, y: 0, z: 20 },
  { x: 14, y: 0, z: 20 },
];

export const M7_GALLERY_TABLES_P1: readonly GridCoord[] = [
  { x: 5, y: 1, z: 11 },
  { x: 5, y: 1, z: 16 },
  { x: 18, y: 1, z: 11 },
  { x: 18, y: 1, z: 16 },
  { x: 10, y: 1, z: 6 },
  { x: 13, y: 1, z: 6 },
  { x: 10, y: 1, z: 21 },
  { x: 13, y: 1, z: 21 },
];

export const M7_CATWALK_TRUSSES_P2: readonly GridCoord[] = [
  { x: 9, y: 2, z: 13 },
  { x: 14, y: 2, z: 13 },
];

export const M7_STAIRS = {
  nwSpiral: { x: 5, z: 7 },
  neSpiral: { x: 18, z: 7 },
  swGallery: { x: 6, z: 20 },
  seGallery: { x: 17, z: 20 },
  westCatwalk: { x: 6, z: 13 },
  eastCatwalk: { x: 17, z: 13 },
} as const;

/**
 * Single source of truth for Mission 7 spatial boundaries (lessons-learned-missions-1-to-6 §4.3).
 * Consumed by GridSystem roof masking, InstancedBattlefield wall stubs, PragueSurroundings clearance,
 * TacticalCamera initial framing, and KlementinumLibraryDressing.
 */
export const KLEMENTINUM_LIBRARY_GEOMETRY = {
  roofMinX: 3.6,
  roofMaxX: 20.4,
  roofMinZ: 4.6,
  roofMaxZ: 24.4,
  openNaveWell: { minX: 8, maxX: 15, minZ: 8, maxZ: 19 },
  cutawayWalls: {
    southZ: [22, 24] as readonly number[],
    northZ: [5] as readonly number[],
    westX: [3, 8] as readonly number[],
    eastX: [20, 15] as readonly number[],
  },
  boardBounds: {
    minX: -16.8,
    maxX: 16.8,
    minZ: -19.2,
    maxZ: 18.4,
  },
  cameraFocus: { x: 11.5, y: 1 as const, z: 14.0, distance: 31.0 },
} as const;

export const CODEX_ENCUMBRANCE = 1;
export const INSPIRE_RADIUS = 6;
export const INSPIRE_COOLDOWN = 2;
export const CHANDELIER_DAMAGE = 10;
export const CHANDELIER_SHRED = 2;
export const M7_WAVE_ROUND = 3;
export const M7_SECURED_TARGET = 2;
export const M7_STOLEN_LIMIT = 2;
export const M7_ESCAPE_Z_MAX = 4;

export type CodexId = "codex-vysehrad" | "codex-brahe" | "codex-chronicle";

export function codexDisplayName(id: CodexId): string {
  if (id === "codex-vysehrad") return "Kodex vyšehradský";
  if (id === "codex-brahe") return "Hvězdný atlas Tychona Braha";
  return "Česká zemská kronika";
}
export type CodexStatus = "lectern" | "carried_player" | "carried_enemy" | "secured" | "stolen";

export interface LibraryCodexState {
  id: CodexId;
  pos: GridCoord;
  homeLectern: GridCoord;
  carrierId: string | null;
  status: CodexStatus;
}

export type Mission7Loss = "codices_stolen" | "balbin" | "wiped" | null;
export type Mission7VictoryReason = "codices_sealed" | "plunderers_routed" | null;

export interface Mission7Clock {
  codices: LibraryCodexState[];
  chandelierDropped: boolean;
  westWindowOpen: boolean;
  eastWindowOpen: boolean;
  boltedDoors: string[];
  inspireCooldownTurns: number;
  waveSpawned: boolean;
  chroniclePrepared: boolean;
  loss: Mission7Loss;
}

export interface Mission7Judgement {
  outcome: "ongoing" | "victory" | "defeat";
  victoryReason: Mission7VictoryReason;
  loss: Mission7Loss;
}

/**
 * Enclosed roof mask for Mission 7 (Baroque Library Hall of the Klementinum, ADR-0028).
 * The monumental hall (x: 3.6..20.4, z: 4.6..24.4) sits beneath the Baroque frescoed barrel vault
 * across all three levels; only the north approach court (z <= 4) and exterior cloister landings
 * (x <= 2 || x >= 21) are open to the October evening sky.
 */
export function isKlementinumLibraryRoofed(x: number, _y: number, z: number): boolean {
  const g = KLEMENTINUM_LIBRARY_GEOMETRY;
  return x >= g.roofMinX && x <= g.roofMaxX && z >= g.roofMinZ && z <= g.roofMaxZ;
}

function chebyshev2D(a: GridCoord, b: GridCoord): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z));
}

export function isNearArchiveVault(pos: GridCoord): boolean {
  if (pos.y !== 0) return false;
  return chebyshev2D(pos, ARCHIVE_VAULT_W) <= 1 || chebyshev2D(pos, ARCHIVE_VAULT_E) <= 1;
}

export function isNearChandelierWinch(pos: GridCoord): boolean {
  return pos.y === CHANDELIER_WINCH.y && chebyshev2D(pos, CHANDELIER_WINCH) <= 1;
}

export function getAdjacentWindowSide(pos: GridCoord): "west" | "east" | null {
  if (pos.y !== 1) return null;
  if (chebyshev2D(pos, WINDOW_VALVE_W) <= 1) return "west";
  if (chebyshev2D(pos, WINDOW_VALVE_E) <= 1) return "east";
  return null;
}

export function countCodicesByStatus(clock: Mission7Clock): {
  secured: number;
  stolen: number;
  carriedPlayer: number;
  carriedEnemy: number;
  loose: number;
} {
  let secured = 0;
  let stolen = 0;
  let carriedPlayer = 0;
  let carriedEnemy = 0;
  let loose = 0;
  for (const c of clock.codices) {
    if (c.status === "secured") secured++;
    else if (c.status === "stolen") stolen++;
    else if (c.status === "carried_player") carriedPlayer++;
    else if (c.status === "carried_enemy") carriedEnemy++;
    else loose++;
  }
  return { secured, stolen, carriedPlayer, carriedEnemy, loose };
}

export function getCodexCarriedBy(
  clock: Mission7Clock,
  unitId: string,
): LibraryCodexState | null {
  return (
    clock.codices.find(
      (c) =>
        c.carrierId === unitId &&
        (c.status === "carried_player" || c.status === "carried_enemy"),
    ) ?? null
  );
}

export const countMission7Codices = countCodicesByStatus;

export function findPickableCodexFor(
  clock: Mission7Clock,
  unit: UnitData,
): LibraryCodexState | null {
  if (getCodexCarriedBy(clock, unit.id)) return null;
  return (
    clock.codices.find(
      (c) =>
        c.status === "lectern" &&
        c.pos.y === unit.pos.y &&
        chebyshev2D(c.pos, unit.pos) <= 1,
    ) ?? null
  );
}

export function canPickUpMission7Codex(
  unit: UnitData,
  clock: Mission7Clock,
): LibraryCodexState | null {
  if (unit.faction !== "player" || !isUnitFighting(unit) || unit.ap < 1) return null;
  return findPickableCodexFor(clock, unit);
}

export function findMission7PassRecipient(
  actor: UnitData,
  units: UnitData[],
  clock: Mission7Clock,
): UnitData | null {
  if (actor.faction !== "player" || !isUnitFighting(actor) || actor.ap < 1) return null;
  const carried = getCodexCarriedBy(clock, actor.id);
  if (!carried || carried.status !== "carried_player") return null;
  const candidates = units
    .filter(
      (u) =>
        u.id !== actor.id &&
        u.faction === "player" &&
        isUnitFighting(u) &&
        u.pos.y === actor.pos.y &&
        chebyshev2D(u.pos, actor.pos) <= 1 &&
        !getCodexCarriedBy(clock, u.id),
    )
    .sort((a, b) => (a.id === BALBIN_ID ? -1 : b.id === BALBIN_ID ? 1 : 0));
  return candidates[0] ?? null;
}

export function canSecureMission7Codex(unit: UnitData, clock: Mission7Clock): boolean {
  if (unit.faction !== "player" || !isUnitFighting(unit) || unit.ap < 1) return false;
  if (!isNearArchiveVault(unit.pos)) return false;
  const carried = getCodexCarriedBy(clock, unit.id);
  return Boolean(carried && carried.status === "carried_player");
}

export function canDropMission7Chandelier(unit: UnitData, clock: Mission7Clock): boolean {
  if (clock.chandelierDropped) return false;
  if (unit.faction !== "player" || !isUnitFighting(unit) || unit.ap < 1) return false;
  return isNearChandelierWinch(unit.pos);
}

export function canOpenMission7Window(
  unit: UnitData,
  clock: Mission7Clock,
): "west" | "east" | null {
  if (unit.faction !== "player" || !isUnitFighting(unit) || unit.ap < 1) return null;
  const side = getAdjacentWindowSide(unit.pos);
  if (!side) return null;
  if (side === "west" && clock.westWindowOpen) return null;
  if (side === "east" && clock.eastWindowOpen) return null;
  return side;
}

export function findMission7BoltableDoor(
  unit: UnitData,
  grid: GridSystem,
  clock: Mission7Clock,
): DoorData | null {
  if (unit.faction !== "player" || !isUnitFighting(unit) || unit.ap < 1) return null;
  return getAdjacentBoltableDoor(grid, clock, unit.pos);
}

export function canInspireMission7Scholars(
  unit: UnitData,
  clock: Mission7Clock,
): boolean {
  return (
    unit.id === BALBIN_ID &&
    unit.faction === "player" &&
    isUnitFighting(unit) &&
    unit.ap >= 1 &&
    clock.inspireCooldownTurns <= 0
  );
}

export function initialMission7Clock(campaign?: CampaignState | null): Mission7Clock {
  const prepared = Boolean(campaign?.mission6CountermineHeld);
  return {
    codices: [
      {
        id: "codex-vysehrad",
        pos: { ...CODEX_LECTERN_COORDS[0] },
        homeLectern: { ...CODEX_LECTERN_COORDS[0] },
        carrierId: null,
        status: "lectern",
      },
      {
        id: "codex-brahe",
        pos: { ...CODEX_LECTERN_COORDS[1] },
        homeLectern: { ...CODEX_LECTERN_COORDS[1] },
        carrierId: null,
        status: "lectern",
      },
      {
        id: "codex-chronicle",
        pos: { ...CODEX_LECTERN_COORDS[2] },
        homeLectern: { ...CODEX_LECTERN_COORDS[2] },
        carrierId: null,
        status: "lectern",
      },
    ],
    chandelierDropped: false,
    westWindowOpen: false,
    eastWindowOpen: false,
    boltedDoors: prepared ? [WEST_CLOISTER_DOOR_ID, EAST_CLOISTER_DOOR_ID] : [],
    inspireCooldownTurns: 0,
    waveSpawned: false,
    chroniclePrepared: prepared,
    loss: null,
  };
}

export function createMission7Grid(campaign?: CampaignState | null): GridSystem {
  const grid = new GridSystem(GRID_WIDTH, GRID_DEPTH, GRID_FLOORS);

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

  grid.setRoofMask(isKlementinumLibraryRoofed, "klementinum-library");

  // =========================================================================
  // P0 (y = 0): North Portal Court (z: 2..4), Grand Baroque Library Nave (x: 3..20, z: 5..22),
  // Side Cloister Landings, and South Archive Vault (x: 8..15, z: 22..24)
  // =========================================================================
  for (let z = 2; z <= 4; z++) {
    for (let x = 8; x <= 15; x++) {
      paintScenarioTile(grid, x, 0, z, "cobble", true, true);
    }
  }

  // Side exterior cloister landings outside west/east doors
  for (let z = 11; z <= 13; z++) {
    paintScenarioTile(grid, 2, 0, z, "cobble", true, true);
    paintScenarioTile(grid, 21, 0, z, "cobble", true, true);
  }

  // Grand Baroque Library Nave floor (walnut & limestone parquet + cardinal central runner)
  for (let z = 5; z <= 22; z++) {
    for (let x = 3; x <= 20; x++) {
      const isCentralRunner = (x === 11 || x === 12) && z >= 6 && z <= 21;
      paintScenarioTile(
        grid,
        x,
        0,
        z,
        isCentralRunner ? "palace_carpet" : "stone_floor",
        true,
        true,
      );
    }
  }

  // South Secret Archive Vault (x: 8..15, z: 22..24)
  for (let z = 22; z <= 24; z++) {
    for (let x = 8; x <= 15; x++) {
      const isVaultFloor = x >= 9 && x <= 14 && z >= 22 && z <= 23;
      paintScenarioTile(
        grid,
        x,
        0,
        z,
        isVaultFloor ? "palace_carpet" : "stone_floor",
        true,
        true,
      );
    }
  }

  // P0 Outer Library Masonry Walls (with framed door jambs!)
  for (let x = 3; x <= 20; x++) {
    if (x !== NORTH_PORTAL_W.x && x !== NORTH_PORTAL_E.x) {
      grid.setObstacle({ x, y: 0, z: 5 }, "high_wall");
    }
    if (x !== VAULT_GATE_W.x && x !== VAULT_GATE_E.x) {
      grid.setObstacle({ x, y: 0, z: 22 }, "high_wall");
    }
  }
  for (let z = 5; z <= 22; z++) {
    if (z !== WEST_CLOISTER_DOOR.z) {
      grid.setObstacle({ x: 3, y: 0, z }, "high_wall");
    }
    if (z !== EAST_CLOISTER_DOOR.z) {
      grid.setObstacle({ x: 20, y: 0, z }, "high_wall");
    }
  }
  // South Archive Vault perimeter walls
  for (let z = 22; z <= 24; z++) {
    grid.setObstacle({ x: 8, y: 0, z }, "high_wall");
    grid.setObstacle({ x: 15, y: 0, z }, "high_wall");
  }
  for (let x = 8; x <= 15; x++) {
    grid.setObstacle({ x, y: 0, z: 24 }, "high_wall");
  }

  // 8 Monumental Corinthian Pillars supporting the wrap-around P1 Scholars' Gallery
  for (const p of GALLERY_PILLAR_COORDS) {
    grid.setObstacle(p, "pillar");
  }

  // 4 Antique Blaeu Celestial & Terrestrial Globes + Centerpiece Armillary Sphere (low_wall cover)
  for (const g of GLOBE_COORDS) {
    grid.setObstacle(g, "low_wall");
  }
  grid.setObstacle(ARMILLARY_COORD, "low_wall");

  // Carved Walnut Reading Desks & Manuscript Tables in Side Aisles and Approaches
  for (const desk of M7_READING_DESKS_P0) {
    grid.setObstacle(desk, "low_wall");
  }

  // Volatile Lamp-Oil / Alchemical Barrels positioned in side ambush lanes (clear of codex lecterns)
  grid.setObstacle({ x: 8, y: 0, z: 9 }, "powder_keg");
  grid.setObstacle({ x: 15, y: 0, z: 11 }, "powder_keg");

  // Baroque Oak & Wrought-Iron Library Doors (all firmly framed by high_wall jambs)
  grid.setDoor({
    id: NORTH_PORTAL_W_ID,
    coord: { ...NORTH_PORTAL_W },
    state: "open",
    axis: "E_W",
    label: doorLabel(NORTH_PORTAL_W_ID),
    isDoubleLeaf: true,
    pairedCoord: { ...NORTH_PORTAL_E },
    leafRole: "left",
  });
  grid.setDoor({
    id: NORTH_PORTAL_E_ID,
    coord: { ...NORTH_PORTAL_E },
    state: "open",
    axis: "E_W",
    label: doorLabel(NORTH_PORTAL_E_ID),
    isDoubleLeaf: true,
    pairedCoord: { ...NORTH_PORTAL_W },
    leafRole: "right",
  });
  grid.setDoor({
    id: WEST_CLOISTER_DOOR_ID,
    coord: { ...WEST_CLOISTER_DOOR },
    state: "closed",
    axis: "N_S",
    label: doorLabel(WEST_CLOISTER_DOOR_ID),
  });
  grid.setDoor({
    id: EAST_CLOISTER_DOOR_ID,
    coord: { ...EAST_CLOISTER_DOOR },
    state: "closed",
    axis: "N_S",
    label: doorLabel(EAST_CLOISTER_DOOR_ID),
  });
  grid.setDoor({
    id: VAULT_GATE_W_ID,
    coord: { ...VAULT_GATE_W },
    state: "open",
    axis: "E_W",
    label: doorLabel(VAULT_GATE_W_ID),
    isDoubleLeaf: true,
    pairedCoord: { ...VAULT_GATE_E },
    leafRole: "left",
  });
  grid.setDoor({
    id: VAULT_GATE_E_ID,
    coord: { ...VAULT_GATE_E },
    state: "open",
    axis: "E_W",
    label: doorLabel(VAULT_GATE_E_ID),
    isDoubleLeaf: true,
    pairedCoord: { ...VAULT_GATE_W },
    leafRole: "right",
  });

  // =========================================================================
  // P1 (y = 1): Wrap-Around Scholars' Gallery Balcony around Open Nave Light-Well
  // Open two-story light-well: x: 8..15, z: 8..19 (no floor -> unobstructed sightlines down!)
  // =========================================================================
  const well = KLEMENTINUM_LIBRARY_GEOMETRY.openNaveWell;
  for (let z = 5; z <= 22; z++) {
    for (let x = 3; x <= 20; x++) {
      const inOpenWell =
        x >= well.minX && x <= well.maxX && z >= well.minZ && z <= well.maxZ;
      if (inOpenWell) continue;
      paintScenarioTile(grid, x, 1, z, "stone_floor", true, true);
    }
  }

  // P1 Outer perimeter walls matching P0 library walls
  for (let x = 3; x <= 20; x++) {
    grid.setObstacle({ x, y: 1, z: 5 }, "high_wall");
    grid.setObstacle({ x, y: 1, z: 22 }, "high_wall");
  }
  for (let z = 5; z <= 22; z++) {
    grid.setObstacle({ x: 3, y: 1, z }, "high_wall");
    grid.setObstacle({ x: 20, y: 1, z }, "high_wall");
  }

  // P1 Gallery folio chests & scholar lectern cover
  for (const cov of M7_GALLERY_TABLES_P1) {
    grid.setObstacle(cov, "low_wall");
  }

  // =========================================================================
  // P2 (y = 2): Vaulted Clerestory Catwalk & Great Brass Chandelier Winch (x: 6..17, z: 12..14)
  // =========================================================================
  for (let z = 12; z <= 14; z++) {
    for (let x = 6; x <= 17; x++) {
      paintScenarioTile(grid, x, 2, z, "wood_roof", true, true);
    }
  }
  for (const truss of M7_CATWALK_TRUSSES_P2) {
    grid.setObstacle(truss, "low_wall");
  }

  // =========================================================================
  // Symmetrical Baroque Staircases (4x P0<->P1 + 2x P1<->P2)
  // =========================================================================
  grid.setStairs(M7_STAIRS.nwSpiral.x, M7_STAIRS.nwSpiral.z, [0, 1], "spiral_stairs", "S", "stone_floor");
  grid.setStairs(M7_STAIRS.neSpiral.x, M7_STAIRS.neSpiral.z, [0, 1], "spiral_stairs", "S", "stone_floor");
  grid.setStairs(M7_STAIRS.swGallery.x, M7_STAIRS.swGallery.z, [0, 1], "straight_stairs", "N", "stone_floor");
  grid.setStairs(M7_STAIRS.seGallery.x, M7_STAIRS.seGallery.z, [0, 1], "straight_stairs", "N", "stone_floor");
  grid.setStairs(M7_STAIRS.westCatwalk.x, M7_STAIRS.westCatwalk.z, [1, 2], "spiral_stairs", "E", "wood_roof");
  grid.setStairs(M7_STAIRS.eastCatwalk.x, M7_STAIRS.eastCatwalk.z, [1, 2], "spiral_stairs", "W", "wood_roof");

  // Chronicle continuity note: if prepared, leave doors closed cleanly (clock records boltedDoors)
  void campaign;

  grid.bakeCoverFromObstacles();
  grid.applyLocaleLabels();
  return grid;
}

export function createMission7Units(campaign?: CampaignState | null): UnitData[] {
  const prepared = Boolean(campaign?.mission6CountermineHeld);

  const balbin = makeScenarioUnit({
    id: BALBIN_ID,
    name: "Bohuslav Balbín",
    roleTitle: "Jezuitský kronikář a student (VIP)",
    faction: "player",
    archetype: "commander",
    isVip: true,
    pos: { x: 11, y: 0, z: 17 },
    facing: "N",
    hp: 15,
    armor: 1,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.balbin_wheellock_pistol!,
    melee: MELEE_CATALOG.iron_candlestick_staff!,
  });
  balbin.shortName = "Balbín";
  balbin.marksmanship = 74;
  balbin.grenades = 1;

  const kaspar = makeScenarioUnit({
    id: KASPAR_ID,
    name: "Mistr Kašpar Knihař",
    roleTitle: "Staroměstský knihař a střelec cechu",
    faction: "player",
    archetype: "trooper",
    pos: { x: 9, y: 0, z: 15 },
    facing: "N",
    hp: 15,
    armor: 2,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.kaspar_library_carbine!,
    melee: MELEE_CATALOG.binder_press_mallet!,
  });
  kaspar.shortName = "Kašpar";
  kaspar.marksmanship = 72;
  kaspar.grenades = prepared ? 3 : 2;

  const veronika = makeScenarioUnit({
    id: VERONIKA_ID,
    name: "Veronika z Týna",
    roleTitle: "Dcera orlojníka a střelkyně galerie",
    faction: "player",
    archetype: "sniper",
    pos: { x: 7, y: 1, z: 15 },
    facing: "N",
    hp: 11,
    armor: 0,
    movePerAp: 6,
    weapon: WEAPON_CATALOG.veronika_gallery_rifle!,
    melee: MELEE_CATALOG.engraver_stiletto!,
  });
  veronika.shortName = "Veronika";
  veronika.marksmanship = 79;
  veronika.grenades = 1;

  const holm = makeScenarioUnit({
    id: "enemy-holm",
    name: "Komisař Johan Holm",
    roleTitle: "Velitel královského knižního komanda",
    faction: "enemy",
    archetype: "commander",
    pos: { x: 11, y: 0, z: 6 },
    facing: "S",
    hp: 13,
    armor: 2,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.krystof_cavalry_pistol!,
    melee: MELEE_CATALOG.imperial_broadsword!,
  });
  holm.shortName = "Holm";
  holm.marksmanship = 70;
  holm.grenades = 1;

  const looter1 = makeScenarioUnit({
    id: "enemy-looter-1",
    name: "Švédský lupič kodexů",
    roleTitle: "Knižní komando královny Kristýny",
    faction: "enemy",
    archetype: "sectoid",
    pos: { x: 8, y: 0, z: 8 },
    facing: "S",
    hp: 9,
    armor: 0,
    movePerAp: 6,
    weapon: WEAPON_CATALOG.harrier_pistol!,
    melee: MELEE_CATALOG.harrier_blade!,
  });
  looter1.shortName = "Lupič";
  looter1.marksmanship = 60;

  const looter2 = makeScenarioUnit({
    id: "enemy-looter-2",
    name: "Švédský lupič kodexů",
    roleTitle: "Knižní komando královny Kristýny",
    faction: "enemy",
    archetype: "sectoid",
    pos: { x: 15, y: 0, z: 8 },
    facing: "S",
    hp: 9,
    armor: 0,
    movePerAp: 6,
    weapon: WEAPON_CATALOG.harrier_pistol!,
    melee: MELEE_CATALOG.harrier_blade!,
  });
  looter2.shortName = "Lupič";
  looter2.marksmanship = 60;

  const cuirassier1 = makeScenarioUnit({
    id: "enemy-lib-cuirassier-1",
    name: "Švédský kyrysník sálu",
    roleTitle: "Těžká stráž knižního komanda",
    faction: "enemy",
    archetype: "trooper",
    pos: { x: 12, y: 0, z: 7 },
    facing: "S",
    hp: 11,
    armor: 2,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.swedish_musket!,
    melee: MELEE_CATALOG.swedish_musket_butt!,
  });
  cuirassier1.marksmanship = 66;
  cuirassier1.grenades = 1;

  const cuirassier2 = makeScenarioUnit({
    id: "enemy-lib-cuirassier-2",
    name: "Švédský kyrysník sálu",
    roleTitle: "Těžká stráž knižního komanda",
    faction: "enemy",
    archetype: "trooper",
    pos: { x: 14, y: 0, z: 9 },
    facing: "S",
    hp: 11,
    armor: 2,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.swedish_musket!,
    melee: MELEE_CATALOG.swedish_musket_butt!,
  });
  cuirassier2.marksmanship = 64;

  const galleryMusketeer1 = makeScenarioUnit({
    id: "enemy-lib-gallery-1",
    name: "Švédský mušketýr galerie",
    roleTitle: "Ochozová hlídka (P1)",
    faction: "enemy",
    archetype: "trooper",
    pos: { x: 6, y: 1, z: 7 },
    facing: "S",
    hp: 9,
    armor: 1,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.swedish_musket!,
    melee: MELEE_CATALOG.swedish_musket_butt!,
  });
  galleryMusketeer1.marksmanship = 64;

  const galleryMusketeer2 = makeScenarioUnit({
    id: "enemy-lib-gallery-2",
    name: "Švédský mušketýr galerie",
    roleTitle: "Ochozová hlídka (P1)",
    faction: "enemy",
    archetype: "trooper",
    pos: { x: 17, y: 1, z: 7 },
    facing: "S",
    hp: 9,
    armor: 1,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.swedish_musket!,
    melee: MELEE_CATALOG.swedish_musket_butt!,
  });
  galleryMusketeer2.marksmanship = 64;

  const student1 = makeScenarioUnit({
    id: "player-lib-student-1",
    name: "Akademik Klementina",
    roleTitle: "Studentská legie na západní galerii",
    faction: "player",
    archetype: "trooper",
    pos: { x: 6, y: 1, z: 12 },
    facing: "N",
    hp: 10,
    armor: 1,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.student_musket ?? WEAPON_CATALOG.kaspar_library_carbine!,
    melee: MELEE_CATALOG.student_rapier ?? MELEE_CATALOG.imperial_broadsword!,
  });
  student1.shortName = "Akademik";
  student1.marksmanship = 68;

  const student2 = makeScenarioUnit({
    id: "player-lib-student-2",
    name: "Akademik Klementina",
    roleTitle: "Studentská legie na východní galerii",
    faction: "player",
    archetype: "trooper",
    pos: { x: 16, y: 1, z: 12 },
    facing: "N",
    hp: 10,
    armor: 1,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.student_musket ?? WEAPON_CATALOG.kaspar_library_carbine!,
    melee: MELEE_CATALOG.student_rapier ?? MELEE_CATALOG.imperial_broadsword!,
  });
  student2.shortName = "Akademik";
  student2.marksmanship = 68;

  return [
    balbin,
    kaspar,
    veronika,
    student1,
    student2,
    holm,
    looter1,
    looter2,
    cuirassier1,
    cuirassier2,
    galleryMusketeer1,
    galleryMusketeer2,
  ].map((u) => {
    const projected = projectUnit(u);
    return u.shortName ? { ...projected, shortName: u.shortName } : projected;
  });
}

export function createMission7WaveUnits(): UnitData[] {
  const looter3 = makeScenarioUnit({
    id: "enemy-looter-3",
    name: "Záložní lupič kodexů",
    roleTitle: "Druhá vlna u portálu",
    faction: "enemy",
    archetype: "sectoid",
    pos: { x: 11, y: 0, z: 4 },
    facing: "S",
    hp: 9,
    armor: 0,
    movePerAp: 6,
    weapon: WEAPON_CATALOG.harrier_pistol!,
    melee: MELEE_CATALOG.harrier_blade!,
  });
  looter3.shortName = "Lupič";
  looter3.marksmanship = 60;

  const grenadier = makeScenarioUnit({
    id: "enemy-lib-grenadier-1",
    name: "Švédský granátník",
    roleTitle: "Posila severního portálu",
    faction: "enemy",
    archetype: "trooper",
    pos: { x: 12, y: 0, z: 4 },
    facing: "S",
    hp: 10,
    armor: 1,
    movePerAp: 5,
    weapon: WEAPON_CATALOG.swedish_musket!,
    melee: MELEE_CATALOG.swedish_musket_butt!,
  });
  grenadier.marksmanship = 64;
  grenadier.grenades = 2;

  return [looter3, grenadier].map((u) => {
    const projected = projectUnit(u);
    return u.shortName ? { ...projected, shortName: u.shortName } : projected;
  });
}

/**
 * Synchronizes all carried codices with live carriers, drops codices cleanly on carrier death,
 * checks Swedish extraction at north court (z <= 4), and applies -1 move encumbrance to non-Balbín
 * defenders carrying a codex.
 */
export function syncMission7CarrierState(
  clock: Mission7Clock,
  units: UnitData[],
): {
  clock: Mission7Clock;
  units: UnitData[];
  droppedCodexIds: CodexId[];
  droppedEntries: { codexId: CodexId; carrierId: string }[];
  stolenCodexIds: CodexId[];
} {
  const droppedCodexIds: CodexId[] = [];
  const droppedEntries: { codexId: CodexId; carrierId: string }[] = [];
  const stolenCodexIds: CodexId[] = [];
  const unitById = new Map(units.map((u) => [u.id, u]));

  const nextCodices: LibraryCodexState[] = clock.codices.map((codex) => {
    if (codex.status === "secured" || codex.status === "stolen" || !codex.carrierId) {
      return codex;
    }
    const carrier = unitById.get(codex.carrierId);
    if (!carrier || !carrier.alive || carrier.inDeathThroes) {
      droppedCodexIds.push(codex.id);
      droppedEntries.push({ codexId: codex.id, carrierId: codex.carrierId });
      return {
        ...codex,
        carrierId: null,
        status: "lectern",
        pos: carrier ? { ...carrier.pos } : { ...codex.pos },
      };
    }
    if (
      codex.status === "carried_enemy" &&
      carrier.pos.y === 0 &&
      carrier.pos.z <= M7_ESCAPE_Z_MAX
    ) {
      stolenCodexIds.push(codex.id);
      return {
        ...codex,
        carrierId: null,
        status: "stolen",
        pos: { ...carrier.pos },
      };
    }
    return {
      ...codex,
      pos: { ...carrier.pos },
    };
  });

  const carriedByPlayerIds = new Set(
    nextCodices
      .filter((c) => c.status === "carried_player" && c.carrierId)
      .map((c) => c.carrierId!),
  );

  const nextUnits = units.map((u) => {
    if (u.faction !== "player") return u;
    const base = u.baseMovePerAp ?? u.movePerAp;
    const chokingPenalty = u.isChoking ? 1 : 0;
    const encumbered = carriedByPlayerIds.has(u.id) && u.id !== BALBIN_ID;
    const targetMove = Math.max(
      2,
      base - chokingPenalty - (encumbered ? CODEX_ENCUMBRANCE : 0),
    );
    if (u.movePerAp === targetMove) return u;
    return { ...u, movePerAp: targetMove };
  });

  return {
    clock: { ...clock, codices: nextCodices },
    units: nextUnits,
    droppedCodexIds,
    droppedEntries,
    stolenCodexIds,
  };
}

/**
 * Knockback (`Odhození`) from Balbín's candlestick staff, Kašpar's mallet, or the chandelier
 * knocks any carried codex right out of a Swedish looter's hands onto their tile.
 */
export function knockbackDropMission7Codex(
  clock: Mission7Clock,
  units: UnitData[],
  displacedUnitId: string,
): { clock: Mission7Clock; units: UnitData[]; droppedCodexId: CodexId | null } {
  const carried = clock.codices.find(
    (c) => c.status === "carried_enemy" && c.carrierId === displacedUnitId,
  );
  if (!carried) {
    return { clock, units, droppedCodexId: null };
  }
  const victim = units.find((u) => u.id === displacedUnitId);
  const dropPos = victim ? { ...victim.pos } : { ...carried.pos };
  const nextCodices = clock.codices.map((c) =>
    c.id === carried.id
      ? { ...c, carrierId: null, status: "lectern" as const, pos: dropPos }
      : c,
  );
  return {
    clock: { ...clock, codices: nextCodices },
    units,
    droppedCodexId: carried.id,
  };
}

export function pickUpMission7Codex(
  clock: Mission7Clock,
  units: UnitData[],
  actorId: string,
): { ok: boolean; clock: Mission7Clock; units: UnitData[]; codexId: CodexId | null } {
  const actor = units.find(
    (u) => u.id === actorId && u.faction === "player" && isUnitFighting(u) && u.ap >= 1,
  );
  if (!actor) return { ok: false, clock, units, codexId: null };
  const target = findPickableCodexFor(clock, actor);
  if (!target) return { ok: false, clock, units, codexId: null };

  const updatedUnits = units.map((u) =>
    u.id === actorId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
  );
  const updatedCodices = clock.codices.map((c) =>
    c.id === target.id
      ? {
          ...c,
          carrierId: actorId,
          status: "carried_player" as const,
          pos: { ...actor.pos },
        }
      : c,
  );
  const synced = syncMission7CarrierState(
    { ...clock, codices: updatedCodices },
    updatedUnits,
  );
  return { ok: true, clock: synced.clock, units: synced.units, codexId: target.id };
}

export function passMission7Codex(
  clock: Mission7Clock,
  units: UnitData[],
  actorId: string,
  targetId?: string,
): {
  ok: boolean;
  clock: Mission7Clock;
  units: UnitData[];
  recipientId: string | null;
  codexId: CodexId | null;
} {
  const actor = units.find(
    (u) => u.id === actorId && u.faction === "player" && isUnitFighting(u) && u.ap >= 1,
  );
  if (!actor) {
    return { ok: false, clock, units, recipientId: null, codexId: null };
  }
  const carried = getCodexCarriedBy(clock, actorId);
  if (!carried || carried.status !== "carried_player") {
    return { ok: false, clock, units, recipientId: null, codexId: null };
  }

  // Prefer explicit targetId if valid, otherwise Balbín (zero encumbrance), otherwise nearest adjacent ally
  const candidates = units
    .filter(
      (u) =>
        u.id !== actorId &&
        (!targetId || u.id === targetId) &&
        u.faction === "player" &&
        isUnitFighting(u) &&
        u.pos.y === actor.pos.y &&
        chebyshev2D(u.pos, actor.pos) <= 1 &&
        !getCodexCarriedBy(clock, u.id),
    )
    .sort((a, b) => (a.id === BALBIN_ID ? -1 : b.id === BALBIN_ID ? 1 : 0));

  const recipient = candidates[0];
  if (!recipient) {
    return { ok: false, clock, units, recipientId: null, codexId: null };
  }

  const updatedUnits = units.map((u) =>
    u.id === actorId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
  );
  const updatedCodices = clock.codices.map((c) =>
    c.id === carried.id
      ? { ...c, carrierId: recipient.id, pos: { ...recipient.pos } }
      : c,
  );
  const synced = syncMission7CarrierState(
    { ...clock, codices: updatedCodices },
    updatedUnits,
  );
  return {
    ok: true,
    clock: synced.clock,
    units: synced.units,
    recipientId: recipient.id,
    codexId: carried.id,
  };
}

export function secureMission7Codex(
  clock: Mission7Clock,
  units: UnitData[],
  actorId: string,
): {
  ok: boolean;
  clock: Mission7Clock;
  units: UnitData[];
  codexId: CodexId | null;
  securedCount: number;
} {
  const actor = units.find(
    (u) => u.id === actorId && u.faction === "player" && isUnitFighting(u) && u.ap >= 1,
  );
  if (!actor || !isNearArchiveVault(actor.pos)) {
    return {
      ok: false,
      clock,
      units,
      codexId: null,
      securedCount: countCodicesByStatus(clock).secured,
    };
  }
  const carried = getCodexCarriedBy(clock, actorId);
  if (!carried || carried.status !== "carried_player") {
    return {
      ok: false,
      clock,
      units,
      codexId: null,
      securedCount: countCodicesByStatus(clock).secured,
    };
  }

  const updatedUnits = units.map((u) =>
    u.id === actorId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
  );
  const securedBefore = countCodicesByStatus(clock).secured;
  const vaultSlot = securedBefore % 2 === 0 ? ARCHIVE_VAULT_W : ARCHIVE_VAULT_E;
  const updatedCodices = clock.codices.map((c) =>
    c.id === carried.id
      ? {
          ...c,
          carrierId: null,
          status: "secured" as const,
          pos: { ...vaultSlot },
        }
      : c,
  );
  const synced = syncMission7CarrierState(
    { ...clock, codices: updatedCodices },
    updatedUnits,
  );
  return {
    ok: true,
    clock: synced.clock,
    units: synced.units,
    codexId: carried.id,
    securedCount: countCodicesByStatus(synced.clock).secured,
  };
}

/**
 * Releases the Great Baroque Brass Chandelier from the P2 clerestory catwalk winch (11, 2, 13).
 * Crashes down onto P0 central nave (11, 0, 13) in a 3x3 crushing + ember impact zone,
 * dealing 10 damage, shredding 2 armor, shaking survivors, knocking enemies back 1 tile,
 * and dropping any Swedish-carried codex cleanly without harming the manuscripts.
 */
export function dropMission7Chandelier(
  grid: GridSystem,
  clock: Mission7Clock,
  units: UnitData[],
  actorId: string,
): {
  ok: boolean;
  clock: Mission7Clock;
  units: UnitData[];
  hitUnitIds: string[];
  victimIds: string[];
  killedUnitIds: string[];
  droppedCodexIds: CodexId[];
} {
  if (clock.chandelierDropped) {
    return {
      ok: false,
      clock,
      units,
      hitUnitIds: [],
      victimIds: [],
      killedUnitIds: [],
      droppedCodexIds: [],
    };
  }
  const actor = units.find(
    (u) => u.id === actorId && u.faction === "player" && isUnitFighting(u) && u.ap >= 1,
  );
  if (!actor || !isNearChandelierWinch(actor.pos)) {
    return {
      ok: false,
      clock,
      units,
      hitUnitIds: [],
      victimIds: [],
      killedUnitIds: [],
      droppedCodexIds: [],
    };
  }

  let nextUnits = units.map((u) =>
    u.id === actorId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
  );

  // Scar central nave perimeter tiles and raise a brief ring of wax/ember smoke
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      const c: GridCoord = {
        x: CHANDELIER_IMPACT.x + dx,
        y: 0,
        z: CHANDELIER_IMPACT.z + dz,
      };
      grid.damageTile(c, dx === 0 && dz === 0 ? 2 : 1);
    }
  }
  grid.addSmoke(CHANDELIER_IMPACT, 1, 2);

  const hitUnitIds: string[] = [];
  const killedUnitIds: string[] = [];
  let nextClock: Mission7Clock = { ...clock, chandelierDropped: true };

  nextUnits = nextUnits.map((u) => {
    if (!u.alive || u.pos.y !== 0) return u;
    if (chebyshev2D(u.pos, CHANDELIER_IMPACT) > 1) return u;

    hitUnitIds.push(u.id);
    const updated = applyDamageToUnit(u, CHANDELIER_DAMAGE, {
      armorShred: CHANDELIER_SHRED,
      shaken: true,
      clearOverwatch: true,
    });
    if (!updated.alive || updated.inDeathThroes) {
      killedUnitIds.push(u.id);
    }
    return updated;
  });

  // Knock surviving enemies out of the chandelier impact ring and drop any carried codex
  const droppedCodexIds: CodexId[] = [];
  for (const hitId of hitUnitIds) {
    const u = nextUnits.find((unit) => unit.id === hitId);
    if (!u || !u.alive) continue;
    const dropRes = knockbackDropMission7Codex(nextClock, nextUnits, hitId);
    nextClock = dropRes.clock;
    if (dropRes.droppedCodexId) droppedCodexIds.push(dropRes.droppedCodexId);

    const dx = Math.sign(u.pos.x - CHANDELIER_IMPACT.x) || 0;
    const dz = Math.sign(u.pos.z - CHANDELIER_IMPACT.z) || -1;
    const dest: GridCoord = { x: u.pos.x + dx, y: 0, z: u.pos.z + dz };
    const destTile = grid.getTile(dest);
    const occupied = nextUnits.some((o) => o.alive && o.id !== u.id && sameCoord(o.pos, dest));
    if (destTile && destTile.hasFloor && destTile.walkable && !occupied) {
      nextUnits = nextUnits.map((unit) =>
        unit.id === u.id ? { ...unit, pos: dest } : unit,
      );
    }
  }

  const synced = syncMission7CarrierState(nextClock, nextUnits);
  for (const id of synced.droppedCodexIds) {
    if (!droppedCodexIds.includes(id)) droppedCodexIds.push(id);
  }
  return {
    ok: true,
    clock: synced.clock,
    units: synced.units,
    hitUnitIds,
    victimIds: hitUnitIds,
    killedUnitIds,
    droppedCodexIds,
  };
}

/**
 * Throws open a tall Baroque clerestory window on the P1 Scholars' Gallery (4, 1, 14) or (19, 1, 14),
 * sending an autumn cross-draft through the enclosed hall that clears ALL indoor black-powder smoke.
 */
export function openMission7Window(
  grid: GridSystem,
  clock: Mission7Clock,
  units: UnitData[],
  actorId: string,
): {
  ok: boolean;
  clock: Mission7Clock;
  units: UnitData[];
  side: "west" | "east" | null;
  clearedTiles: number;
  clearedSmokeTiles: number;
} {
  const actor = units.find(
    (u) => u.id === actorId && u.faction === "player" && isUnitFighting(u) && u.ap >= 1,
  );
  if (!actor) return { ok: false, clock, units, side: null, clearedTiles: 0, clearedSmokeTiles: 0 };

  const side = getAdjacentWindowSide(actor.pos);
  if (!side) return { ok: false, clock, units, side: null, clearedTiles: 0, clearedSmokeTiles: 0 };
  if ((side === "west" && clock.westWindowOpen) || (side === "east" && clock.eastWindowOpen)) {
    return { ok: false, clock, units, side: null, clearedTiles: 0, clearedSmokeTiles: 0 };
  }

  let clearedTiles = 0;
  for (const tile of grid.getAllTiles()) {
    if (tile.smokeTurns > 0 && isKlementinumLibraryRoofed(tile.coord.x, tile.coord.y, tile.coord.z)) {
      tile.smokeTurns = 0;
      clearedTiles++;
    }
  }

  const nextUnits = units.map((u) => {
    const base = u.baseMovePerAp ?? u.movePerAp;
    if (u.id === actorId) {
      return {
        ...u,
        ap: Math.max(0, u.ap - 1),
        isChoking: false,
        movePerAp: u.faction === "player" ? Math.max(u.movePerAp, base - (getCodexCarriedBy(clock, u.id) && u.id !== BALBIN_ID ? CODEX_ENCUMBRANCE : 0)) : u.movePerAp,
      };
    }
    if (u.faction === "player" && u.isChoking) {
      return {
        ...u,
        isChoking: false,
        buffId: u.buffId === "choking" ? undefined : u.buffId,
        buffTitle: u.buffId === "choking" ? undefined : u.buffTitle,
      };
    }
    return u;
  });

  const nextClock: Mission7Clock = {
    ...clock,
    westWindowOpen: side === "west" ? true : clock.westWindowOpen,
    eastWindowOpen: side === "east" ? true : clock.eastWindowOpen,
  };
  const synced = syncMission7CarrierState(nextClock, nextUnits);
  return {
    ok: true,
    clock: synced.clock,
    units: synced.units,
    side,
    clearedTiles,
    clearedSmokeTiles: clearedTiles,
  };
}

/**
 * Kašpar Knihař (or any adjacent defender) slams shut and iron-bolts an adjacent library door,
 * slowing Swedish looters attempting to flank or escape with stolen codices.
 */
export function getAdjacentBoltableDoor(
  grid: GridSystem,
  clock: Mission7Clock,
  pos: GridCoord,
): DoorData | null {
  if (pos.y !== 0) return null;
  for (const door of grid.getAllDoors()) {
    if (door.coord.y !== 0) continue;
    if (chebyshev2D(door.coord, pos) > 1) continue;
    if (clock.boltedDoors.includes(door.id)) continue;
    // Allow bolting the North Portal or West/East Cloister Doors (never lock yourself out of the Archive Vault accidentally)
    if (door.id === VAULT_GATE_W_ID || door.id === VAULT_GATE_E_ID) continue;
    return door;
  }
  return null;
}

export function boltMission7Door(
  grid: GridSystem,
  clock: Mission7Clock,
  units: UnitData[],
  actorId: string,
): {
  ok: boolean;
  clock: Mission7Clock;
  units: UnitData[];
  doorId: string | null;
  boltedDoorId: string | null;
} {
  const actor = units.find(
    (u) => u.id === actorId && u.faction === "player" && isUnitFighting(u) && u.ap >= 1,
  );
  if (!actor) return { ok: false, clock, units, doorId: null, boltedDoorId: null };

  const door = getAdjacentBoltableDoor(grid, clock, actor.pos);
  if (!door) return { ok: false, clock, units, doorId: null, boltedDoorId: null };

  // Close the door (and its double-leaf twin if present)
  if (door.state !== "closed") {
    grid.toggleDoor(door.coord);
  }
  const boltedIds = new Set(clock.boltedDoors);
  boltedIds.add(door.id);
  if (door.pairedCoord) {
    const twin = grid.getDoor(door.pairedCoord);
    if (twin) boltedIds.add(twin.id);
  }

  const nextUnits = units.map((u) =>
    u.id === actorId ? { ...u, ap: Math.max(0, u.ap - 1) } : u,
  );
  return {
    ok: true,
    clock: { ...clock, boltedDoors: Array.from(boltedIds) },
    units: nextUnits,
    doorId: door.id,
    boltedDoorId: door.id,
  };
}

/**
 * Bohuslav Balbín's scholarly rally ("Pro slávu jazyka a věd!"):
 * Costs 1 AP (2-turn cooldown), clears Shaken and Choking on all Prague defenders within 6 tiles,
 * and grants +10 % accuracy (`rallyBuffTurns = 1`).
 */
export function inspireMission7Scholars(
  clock: Mission7Clock,
  units: UnitData[],
  actorId: string,
): {
  ok: boolean;
  clock: Mission7Clock;
  units: UnitData[];
  inspiredIds: string[];
  affectedCount: number;
} {
  if (actorId !== BALBIN_ID || clock.inspireCooldownTurns > 0) {
    return { ok: false, clock, units, inspiredIds: [], affectedCount: 0 };
  }
  const balbin = units.find(
    (u) => u.id === BALBIN_ID && u.faction === "player" && isUnitFighting(u) && u.ap >= 1,
  );
  if (!balbin) return { ok: false, clock, units, inspiredIds: [], affectedCount: 0 };

  const inspiredIds: string[] = [];
  const nextUnits = units.map((u) => {
    if (u.faction !== "player" || !isUnitFighting(u)) return u;
    if (gridDistance3D(u.pos, balbin.pos) > INSPIRE_RADIUS) return u;
    inspiredIds.push(u.id);
    return {
      ...u,
      ap: u.id === BALBIN_ID ? Math.max(0, u.ap - 1) : u.ap,
      isShaken: false,
      isChoking: false,
      buffId: u.buffId === "choking" ? undefined : u.buffId,
      buffTitle: u.buffId === "choking" ? undefined : u.buffTitle,
      rallyBuffTurns: 1,
    };
  });

  const synced = syncMission7CarrierState(
    { ...clock, inspireCooldownTurns: INSPIRE_COOLDOWN },
    nextUnits,
  );
  return {
    ok: true,
    clock: synced.clock,
    units: synced.units,
    inspiredIds,
    affectedCount: inspiredIds.length,
  };
}

export function closeMission7PlayerTurn(
  grid: GridSystem,
  clock: Mission7Clock,
  units: UnitData[],
): { clock: Mission7Clock; units: UnitData[] } {
  // If both tall clerestory windows are open, natural cross-draft clears indoor smoke each round
  if (clock.westWindowOpen && clock.eastWindowOpen) {
    for (const tile of grid.getAllTiles()) {
      if (tile.smokeTurns > 0 && isKlementinumLibraryRoofed(tile.coord.x, tile.coord.y, tile.coord.z)) {
        tile.smokeTurns = Math.max(0, tile.smokeTurns - 1);
      }
    }
  }
  const synced = syncMission7CarrierState(clock, units);
  return { clock: synced.clock, units: synced.units };
}

export function closeMission7SwedishTurn(
  grid: GridSystem,
  clock: Mission7Clock,
  units: UnitData[],
  round: number,
): {
  clock: Mission7Clock;
  units: UnitData[];
  stolenCodexIds: CodexId[];
  pickedUpByEnemy: { enemyId: string; codexId: CodexId }[];
  waveSpawnedNow: boolean;
} {
  let nextClock: Mission7Clock = {
    ...clock,
    inspireCooldownTurns: Math.max(0, clock.inspireCooldownTurns - 1),
  };
  let nextUnits = units.map((u) =>
    u.faction === "player" && (u.rallyBuffTurns ?? 0) > 0
      ? { ...u, rallyBuffTurns: Math.max(0, (u.rallyBuffTurns ?? 1) - 1) }
      : u,
  );

  // Any living Swedish raider standing next to or on an uncarried codex snatches it (max 1 codex per raider)!
  const pickedUpByEnemy: { enemyId: string; codexId: CodexId }[] = [];
  const claimedCarriers = new Set<string>(
    nextClock.codices
      .filter((c) => c.carrierId && (c.status === "carried_enemy" || c.status === "carried_player"))
      .map((c) => c.carrierId!),
  );
  const nextCodices = nextClock.codices.map((codex) => {
    if (codex.status !== "lectern") return codex;
    const raider = nextUnits.find(
      (u) =>
        u.faction === "enemy" &&
        isUnitFighting(u) &&
        u.pos.y === codex.pos.y &&
        chebyshev2D(u.pos, codex.pos) <= 1 &&
        !claimedCarriers.has(u.id),
    );
    if (!raider) return codex;
    claimedCarriers.add(raider.id);
    pickedUpByEnemy.push({ enemyId: raider.id, codexId: codex.id });
    return {
      ...codex,
      carrierId: raider.id,
      status: "carried_enemy" as const,
      pos: { ...raider.pos },
    };
  });
  nextClock = { ...nextClock, codices: nextCodices };

  // Synchronize carrier state and check Swedish portal escapes (z <= 4)
  const synced = syncMission7CarrierState(nextClock, nextUnits);
  nextClock = synced.clock;
  nextUnits = synced.units;

  // Spawn Round 3 portal reinforcements if not yet spawned
  let waveSpawnedNow = false;
  if (!nextClock.waveSpawned && round >= M7_WAVE_ROUND) {
    const wave = createMission7WaveUnits().filter((w) => {
      const wTile = grid.getTile(w.pos);
      return (
        Boolean(wTile && wTile.hasFloor && wTile.walkable) &&
        !nextUnits.some((existing) => existing.alive && sameCoord(existing.pos, w.pos))
      );
    });
    if (wave.length > 0) {
      nextUnits = [...nextUnits, ...wave];
      nextClock = { ...nextClock, waveSpawned: true };
      waveSpawnedNow = true;
    }
  }

  return {
    clock: nextClock,
    units: nextUnits,
    stolenCodexIds: synced.stolenCodexIds,
    pickedUpByEnemy,
    waveSpawnedNow,
  };
}

export function judgeMission7(
  clock: Mission7Clock,
  units: UnitData[],
): Mission7Judgement {
  const balbin = units.find((u) => u.id === BALBIN_ID);
  if (!balbin || !balbin.alive) {
    return { outcome: "defeat", victoryReason: null, loss: "balbin" };
  }

  const anyDefenderAlive = units.some((u) => u.faction === "player" && u.alive);
  if (!anyDefenderAlive) {
    return { outcome: "defeat", victoryReason: null, loss: "wiped" };
  }

  const counts = countCodicesByStatus(clock);
  if (counts.stolen >= M7_STOLEN_LIMIT) {
    return { outcome: "defeat", victoryReason: null, loss: "codices_stolen" };
  }

  if (counts.secured >= M7_SECURED_TARGET) {
    return { outcome: "victory", victoryReason: "codices_sealed", loss: null };
  }

  const anyEnemyAlive = units.some((u) => u.faction === "enemy" && u.alive);
  if (!anyEnemyAlive) {
    return { outcome: "victory", victoryReason: "plunderers_routed", loss: null };
  }

  return { outcome: "ongoing", victoryReason: null, loss: null };
}

/**
 * Deterministic tactical AI for Queen Christina's Swedish book-plundering detachment:
 * 1. Any Swedish unit carrying a Royal Codex races north toward the North Portal escape (z <= 4).
 *    If blocked by a bolted North Portal, it smashes open the bolts first!
 * 2. Looters (`enemy-looter-*`) & East gallery raider prioritize seizing unguarded Royal Codices on their floor.
 * 3. Holm, cuirassiers, and gallery musketeers contest sightlines and fire upon Balbín and codex carriers.
 */
export function computeMission7Ai(
  grid: GridSystem,
  enemy: UnitData,
  allUnits: UnitData[],
  clock: Mission7Clock,
): EnemyAiDecision & { unboltDoorId?: string } {
  const carried = getCodexCarriedBy(clock, enemy.id);
  const reachableList = Array.from(computeReachableTiles(grid, enemy, allUnits).values());

  // 1. Carrying a codex -> sprint north out the portal (11, 0, 3)
  if (carried && carried.status === "carried_enemy") {
    const portalGoal: GridCoord = { x: 11, y: 0, z: 3 };
    const northDoor = grid.getDoor(NORTH_PORTAL_W);
    if (
      northDoor &&
      northDoor.state === "closed" &&
      enemy.pos.y === 0 &&
      (chebyshev2D(enemy.pos, NORTH_PORTAL_W) <= 1 || chebyshev2D(enemy.pos, NORTH_PORTAL_E) <= 1)
    ) {
      return {
        movePath: [],
        moveApCost: 0,
        targetId: null,
        doorToOpen: null,
        isCaptureAction: false,
        unboltDoorId: NORTH_PORTAL_W_ID,
      };
    }

    const bestEscape = reachableList
      .filter((r) => !sameCoord(r.coord, enemy.pos))
      .sort((a, b) => {
        const da =
          Math.abs(a.coord.x - portalGoal.x) +
          Math.abs(a.coord.z - portalGoal.z) +
          a.coord.y * 8;
        const db =
          Math.abs(b.coord.x - portalGoal.x) +
          Math.abs(b.coord.z - portalGoal.z) +
          b.coord.y * 8;
        return da - db;
      })[0];

    if (bestEscape) {
      const path = findPathAStar(grid, enemy.pos, bestEscape.coord, allUnits, enemy.id);
      if (path && path.length > 0) {
        return {
          movePath: path,
          moveApCost: bestEscape.apCost,
          targetId: null,
          doorToOpen: null,
          isCaptureAction: false,
        };
      }
    }
  }

  // 2. Looters (and East gallery musketeer for Brahe's Atlas) chase the nearest uncarried codex
  const isLooter = enemy.id.startsWith("enemy-looter") || enemy.id === "enemy-lib-gallery-2";
  if (isLooter && !carried) {
    const looseCodices = clock.codices
      .filter((c) => c.status === "lectern")
      .sort(
        (a, b) =>
          (a.pos.y === enemy.pos.y ? 0 : 10) +
          chebyshev2D(enemy.pos, a.pos) -
          ((b.pos.y === enemy.pos.y ? 0 : 10) + chebyshev2D(enemy.pos, b.pos)),
      );
    const desiredCodex = looseCodices[0];
    if (desiredCodex) {
      // If already adjacent on same floor, shoot if possible or hold to snatch at turn close
      if (
        enemy.pos.y === desiredCodex.pos.y &&
        chebyshev2D(enemy.pos, desiredCodex.pos) <= 1
      ) {
        const shots =
          enemy.firearmLoaded !== false
            ? evaluateVisibleTargets(grid, enemy, allUnits, "clear", enemy.pos)
            : [];
        const bestShot = shots.sort(
          (a, b) => b.calculation.hitChance - a.calculation.hitChance,
        )[0];
        return {
          movePath: [],
          moveApCost: 0,
          targetId: bestShot?.targetId ?? null,
          doorToOpen: null,
          isCaptureAction: false,
        };
      }

      const bestStep = reachableList
        .filter((r) => !sameCoord(r.coord, enemy.pos))
        .sort((a, b) => {
          const da =
            Math.abs(a.coord.x - desiredCodex.pos.x) +
            Math.abs(a.coord.z - desiredCodex.pos.z) +
            Math.abs(a.coord.y - desiredCodex.pos.y) * 6;
          const db =
            Math.abs(b.coord.x - desiredCodex.pos.x) +
            Math.abs(b.coord.z - desiredCodex.pos.z) +
            Math.abs(b.coord.y - desiredCodex.pos.y) * 6;
          return da - db;
        })[0];

      if (bestStep) {
        const path = findPathAStar(grid, enemy.pos, bestStep.coord, allUnits, enemy.id);
        if (path && path.length > 0) {
          const shotsAfter =
            bestStep.apCost === 1 && enemy.firearmLoaded !== false
              ? evaluateVisibleTargets(grid, enemy, allUnits, "clear", bestStep.coord)
              : [];
          const bestAfter = shotsAfter.sort(
            (a, b) => b.calculation.hitChance - a.calculation.hitChance,
          )[0];
          return {
            movePath: path,
            moveApCost: bestStep.apCost,
            targetId:
              bestAfter && bestAfter.calculation.hitChance >= 45
                ? bestAfter.targetId
                : null,
            doorToOpen: null,
            isCaptureAction: false,
          };
        }
      }
    }
  }

  // 3. Standard tactical combat AI for Holm, cuirassiers, and gallery musketeers
  return computeEnemyAiDecision(grid, enemy, allUnits, "clear");
}
