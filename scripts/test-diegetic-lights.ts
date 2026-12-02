/**
 * Headless checks for diegetic lighting (ADR-0015).
 * The muzzle tip is also checked against a Three.js Object3D using the same
 * yaw as the soldier mesh, so a swapped axis fails here.
 */
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import {
  CANDELABRA,
  evaluateFixture,
  evaluateLantern,
  FACING_YAW,
  FIXTURES,
  fixturesForScenario,
  LOCK_FORWARD_M,
  LOCK_HEIGHT_M,
  LOCK_RIGHT_M,
  matchcordCandidates,
  mission3CordLights,
  portfireSample,
  MAX_CANDELABRA_SLOTS,
  MAX_MATCHCORD_SLOTS,
  MAX_TORCH_SLOTS,
  MUZZLE_FORWARD_M,
  MUZZLE_HEIGHT_M,
  MUZZLE_RIGHT_M,
  muzzleTip,
  RAIN_GUTTER,
  rainGlintStrength,
  retainFlashes,
  selectSteadySlots,
  TORCHES,
  FOG_RADIUS_SCALE,
  MISSION1_MOON_POSITION,
  MISSION2_SUN_POSITION,
  MISSION4_SUN_POSITION,
  VLTAVA_SUN_SPECULAR_COLOR,
} from "../src/components/canvas/diegeticLights.ts";
import { gridToWorld } from "../src/components/canvas/worldCoords.ts";
import {
  createInitialGrid,
  createInitialUnits,
} from "../src/core/GridSystem.ts";
import type { CardinalDir, GridCoord } from "../src/core/types.ts";

const grid = createInitialGrid();

for (const candle of CANDELABRA.filter((fixture) => fixture.id.startsWith("candelabrum"))) {
  assert.ok(candle.coord.x >= 3 && candle.coord.x <= 7, candle.id);
  assert.ok(candle.coord.z >= 22 && candle.coord.z <= 25, candle.id);
  assert.equal(candle.coord.y, 1);
  assert.ok(
    Math.abs(candle.offset[0]) >= 0.3 || Math.abs(candle.offset[2]) >= 0.3,
    `${candle.id} must sit off the tile center`,
  );
  const tile = grid.getTile(candle.coord);
  assert.equal(tile?.hasFloor, true, candle.id);
  assert.equal(tile?.obstacle, "none", candle.id);
}

for (const sconce of CANDELABRA.filter((fixture) => fixture.id.startsWith("sconce"))) {
  assert.equal(grid.getTile(sconce.coord)?.obstacle, "pillar", sconce.id);
}

for (const torch of TORCHES) {
  assert.equal(grid.getTile(torch.coord)?.obstacle, "pillar", torch.id);
}

const bedroom = CANDELABRA[0]!;
const court = TORCHES[0]!;
assert.equal(grid.isEnclosedRoofed(court.coord.x, court.coord.y, court.coord.z), true);

const dryCandle = evaluateFixture(bedroom, "clear", 0, false);
const wetCandle = evaluateFixture(bedroom, "rain", 0, false);
const wetTorch = evaluateFixture(court, "rain", 0, false);
assert.equal(wetCandle.intensity, dryCandle.intensity);
assert.ok(Math.abs(wetTorch.intensity - court.intensity * RAIN_GUTTER) < 1e-6);

const fogCandle = evaluateFixture(bedroom, "fog", 0, false);
assert.ok(Math.abs(fogCandle.radius - bedroom.radius * FOG_RADIUS_SCALE) < 1e-6);

const snuffed = evaluateFixture(bedroom, "clear", 2, false);
assert.equal(snuffed.snuffed, true);
assert.equal(snuffed.intensity, 0);

const ducked = evaluateFixture(court, "clear", 0, true);
assert.ok(ducked.intensity < court.intensity);

function expectTip(origin: GridCoord, facing: CardinalDir, misfire: boolean) {
  const tip = muzzleTip(origin, facing, misfire);
  const [wx, wy, wz] = gridToWorld(origin);
  const soldier = new THREE.Object3D();
  soldier.position.set(wx, wy, wz);
  soldier.rotation.y = FACING_YAW[facing];
  soldier.updateMatrixWorld(true);
  const local = new THREE.Vector3(
    misfire ? LOCK_RIGHT_M : MUZZLE_RIGHT_M,
    misfire ? LOCK_HEIGHT_M : MUZZLE_HEIGHT_M,
    misfire ? LOCK_FORWARD_M : MUZZLE_FORWARD_M,
  );
  local.applyMatrix4(soldier.matrixWorld);
  assert.ok(Math.abs(local.x - tip.x) < 1e-5, `${facing} x`);
  assert.ok(Math.abs(local.y - tip.y) < 1e-5, `${facing} y`);
  assert.ok(Math.abs(local.z - tip.z) < 1e-5, `${facing} z`);
}

for (const facing of ["N", "E", "S", "W"] as const) {
  expectTip({ x: 8, y: 1, z: 12 }, facing, false);
  expectTip({ x: 8, y: 1, z: 12 }, facing, true);
}

const east = muzzleTip({ x: 10, y: 0, z: 10 }, "E", false);
const [ex, ey, ez] = gridToWorld({ x: 10, y: 0, z: 10 });
assert.ok(Math.abs(east.x - (ex + MUZZLE_FORWARD_M)) < 1e-6);
assert.ok(Math.abs(east.z - (ez - MUZZLE_RIGHT_M)) < 1e-6);
assert.ok(Math.abs(east.y - (ey + MUZZLE_HEIGHT_M)) < 1e-6);

const states = [
  ...FIXTURES.map((fixture) => evaluateFixture(fixture, "clear", 0, false)),
  evaluateLantern({ x: 3, y: 0, z: 2 }, "clear", 0, false),
];
const slots = selectSteadySlots(
  states,
  [
    {
      id: "wheel",
      position: { x: 0, y: 1, z: 0 },
      shrouded: false,
      lockType: "wheellock",
      roofed: false,
    },
    {
      id: "near",
      position: { x: 1, y: 1, z: 0 },
      shrouded: false,
      lockType: "matchlock",
      roofed: false,
    },
    {
      id: "far",
      position: { x: 40, y: 1, z: 40 },
      shrouded: true,
      lockType: "matchlock",
      roofed: true,
    },
  ],
  { x: 0, y: 2, z: 0 },
  1,
  "clear",
);
const candles = slots.filter((slot) => slot.kind === "candelabrum");
const torches = slots.filter(
  (slot) => slot.kind === "torch" || slot.kind === "lantern",
);
const cords = slots.filter((slot) => slot.kind === "matchcord");
assert.ok(candles.length <= MAX_CANDELABRA_SLOTS);
assert.equal(candles.length, CANDELABRA.length);
assert.ok(torches.length <= MAX_TORCH_SLOTS);
assert.equal(torches.length, MAX_TORCH_SLOTS);
assert.equal(cords.length, MAX_MATCHCORD_SLOTS);
assert.ok(cords.some((cord) => cord.id === "far"));
assert.ok(cords.some((cord) => cord.id === "near"));
assert.ok(!cords.some((cord) => cord.id === "wheel"));

const groundSlots = selectSteadySlots(states, [], { x: 0, y: 8, z: 0 }, 0, "clear");
assert.equal(
  groundSlots.filter((slot) => slot.kind === "candelabrum").length,
  0,
);

const units = createInitialUnits();
const visible = new Set<string>();
const enemyMatch = units.find(
  (unit) => unit.faction === "enemy" && unit.weapon.lockType === "matchlock",
)!;
const rosterCords = matchcordCandidates(units, true, visible, [
  { unitId: enemyMatch.id, kind: "matchcord_glow" },
]);
assert.ok(rosterCords.some((cord) => cord.id === "player-vaclav-michalovic"));
assert.ok(rosterCords.some((cord) => cord.id === "player-bartolomej" && !cord.shrouded));
assert.ok(!rosterCords.some((cord) => cord.id === "player-colloredo"));
assert.ok(rosterCords.some((cord) => cord.id === enemyMatch.id && cord.shrouded));

const hiddenWithoutContact = matchcordCandidates(units, true, visible, []);
assert.ok(!hiddenWithoutContact.some((cord) => cord.id === enemyMatch.id));

const now = 400;
const flashes = retainFlashes(
  [
    { kind: "blast" as const, createdAt: 100, durationMs: 500 },
    { kind: "blast" as const, createdAt: 200, durationMs: 500 },
    { kind: "muzzle" as const, createdAt: 300, durationMs: 500 },
    { kind: "blast" as const, createdAt: 0, durationMs: 50 },
  ],
  "blast",
  now,
);
assert.equal(flashes.filter((flash) => flash.kind === "blast").length, 1);
assert.equal(flashes.filter((flash) => flash.kind === "muzzle").length, 1);
const afterMuzzle = retainFlashes(flashes, "muzzle", now);
assert.equal(afterMuzzle.filter((flash) => flash.kind === "muzzle").length, 0);
assert.equal(afterMuzzle.filter((flash) => flash.kind === "blast").length, 1);

const torchPos = evaluateFixture(court, "clear", 0, false).position;
assert.equal(
  rainGlintStrength(torchPos, [{ position: torchPos, exposed: true }]),
  1,
);
assert.equal(
  rainGlintStrength(
    { x: torchPos.x + 3, y: torchPos.y, z: torchPos.z },
    [{ position: torchPos, exposed: true }],
  ),
  0,
);
assert.equal(
  rainGlintStrength(torchPos, [{ position: torchPos, exposed: false }]),
  0,
);

const m2Fixtures = fixturesForScenario("mission2").map((f) =>
  evaluateFixture(f, "clear", 0, false),
);
const m2Torches = m2Fixtures.filter((f) => f.kind === "torch");
const m2Sconces = m2Fixtures.filter((f) => f.kind === "candelabrum");
assert.equal(m2Torches.length, 3, "Mission 2 has 3 outdoor bridge cressets");
assert.equal(m2Sconces.length, 4, "Mission 2 uses all 4 indoor tower sconce slots");
assert.ok(m2Torches.some((t) => t.coord.x === 4 && t.coord.z === 11 && t.exposed));
assert.ok(m2Torches.some((t) => t.coord.x === 4 && t.coord.z === 16 && t.exposed));
assert.ok(m2Sconces.some((s) => s.coord.y === 1 && !s.exposed));
assert.ok(m2Sconces.some((s) => s.coord.y === 2 && !s.exposed));

// --- ADR-0018: Celestial Lighting & Vltava Specular Reflection ---
assert.deepEqual(MISSION1_MOON_POSITION, [14, 28, 13]);
assert.deepEqual(MISSION2_SUN_POSITION, [22, 24, 8]);
assert.ok(MISSION2_SUN_POSITION[0] > 0, "Morning sun in Mission 2 must be on the East (+X)");
assert.equal(VLTAVA_SUN_SPECULAR_COLOR, "#fef3c7");

const yard = fixturesForScenario("mission3");
assert.equal(yard.length, 2);
assert.ok(yard.every((fixture) => fixture.kind === "torch"));
const laneFx = yard.find((fixture) => fixture.id === "torch-lane");
const galleryFx = yard.find((fixture) => fixture.id === "torch-gallery");
assert.ok(laneFx && galleryFx);
const laneRain = evaluateFixture(laneFx, "rain", 0, false);
const laneClear = evaluateFixture(laneFx, "clear", 0, false);
const galleryRain = evaluateFixture(galleryFx, "rain", 0, false);
const galleryClear = evaluateFixture(galleryFx, "clear", 0, false);
assert.equal(laneRain.exposed, true);
assert.ok(laneRain.intensity < laneClear.intensity);
assert.equal(galleryRain.exposed, false);
assert.equal(galleryRain.intensity, galleryClear.intensity);
assert.equal(evaluateLantern({ x: 6, y: 0, z: 9 }, "rain", 0, false).kind, "lantern");

const enemyGlow = {
  id: "enemy-sentry-1",
  kind: "matchcord" as const,
  position: { x: 0, y: 1, z: 0 },
  color: "#ea580c",
  radius: 2.2,
  intensity: 1,
  exposed: true,
};
const burning = {
  lit: true,
  cookedOff: false,
  cord: [{ x: 9, y: 0 as const, z: 10 }],
  sparkIndex: 0,
};
const litSlots = mission3CordLights(burning, "rain", [enemyGlow, enemyGlow]);
assert.equal(litSlots[0]?.color, "#facc15");
assert.equal(litSlots[1].color, "#f97316");
assert.equal(litSlots[0]?.id, "m3-spark");
const darkSlots = mission3CordLights(
  { lit: false, cookedOff: false, cord: [], sparkIndex: 0 },
  "rain",
  [enemyGlow],
);
assert.equal(darkSlots[0]?.id, "enemy-sentry-1");
assert.equal(darkSlots[1].id, "m3-portfire");
assert.ok(portfireSample("rain").intensity < portfireSample("clear").intensity);

// --- Mission 4: Old Town Mills fixtures & dawn sun ---
assert.ok(MISSION4_SUN_POSITION[0] > 0, "Dawn sun in Mission 4 must be on the East (+X)");
const millFx = fixturesForScenario("mission4");
assert.ok(millFx.length >= 2, "Mission 4 provides steady diegetic mill fixtures");
assert.ok(millFx.some((f) => f.kind === "torch" && f.exposed), "Mission 4 has outdoor weir/quay torchlight");
assert.ok(millFx.some((f) => f.kind === "candelabrum" && !f.exposed), "Mission 4 has indoor millhouse lantern");

// --- Mission 5: Klementinum nocturnal courtyard & printing shop fixtures ---
const klemFx = fixturesForScenario("mission5");
assert.ok(klemFx.length >= 4, "Mission 5 provides steady diegetic Klementinum fixtures");
assert.ok(klemFx.some((f) => f.kind === "torch" && f.exposed), "Mission 5 has outdoor courtyard/observatory torchlight");
assert.ok(klemFx.some((f) => f.kind === "candelabrum" && !f.exposed), "Mission 5 has indoor printing-shop/gallery candelabra");

// --- Mission 6: Horse Gate breach & subterranean countermine fixtures + ADR-0022 zero-<pointLight> guard ---
const horseGateFx = fixturesForScenario("mission6");
assert.ok(horseGateFx.length >= 4, "Mission 6 provides steady diegetic Horse Gate fixtures");
assert.ok(horseGateFx.some((f) => f.kind === "torch" && f.exposed), "Mission 6 has outdoor rain-swept rampart/watchtower torches");
assert.ok(horseGateFx.some((f) => f.kind === "candelabrum" && !f.exposed), "Mission 6 has sheltered subterranean mine sconces");

const horseGateDressingSrc = fs.readFileSync(
  path.resolve(process.cwd(), "src/components/canvas/HorseGateBreachDressing.tsx"),
  "utf8",
);
const horseGateDressingNoComments = horseGateDressingSrc
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\/\/.*$/gm, "");
assert.equal(
  /<pointLight\b/i.test(horseGateDressingNoComments),
  false,
  "HorseGateBreachDressing.tsx must contain ZERO <pointLight> JSX tags (ADR-0022)",
);

// --- Mission 7: Klementinum Baroque Library fixtures + anchor validation + ADR-0022 zero-<pointLight> guard ---
import { createMission7Grid } from "../src/core/mission7.ts";
const m7Grid = createMission7Grid();
const m7Fx = fixturesForScenario("mission7");
assert.equal(m7Fx.length, 7, "Mission 7 provides 4 pillar candelabra sconces + 3 wall torches");
const m7Candles = m7Fx.filter((f) => f.kind === "candelabrum");
const m7Torches = m7Fx.filter((f) => f.kind === "torch");
assert.equal(m7Candles.length, 4, "Mission 7 uses all 4 indoor pillar sconce slots");
assert.equal(m7Torches.length, 3, "Mission 7 uses 3 torch slots (2 indoor gallery + 1 outdoor north portal)");
for (const fx of m7Fx) {
  const tile = m7Grid.getTile(fx.coord);
  assert.ok(tile, `${fx.id} tile exists`);
  if (fx.mount === "pillar") {
    assert.equal(tile.obstacle, "pillar", `${fx.id} must anchor on a pillar tile`);
  } else if (fx.mount === "wall") {
    assert.equal(tile.obstacle, "high_wall", `${fx.id} must anchor on a high_wall tile`);
  }
}

const libraryDressingSrc = fs.readFileSync(
  path.resolve(process.cwd(), "src/components/canvas/KlementinumLibraryDressing.tsx"),
  "utf8",
);
const libraryDressingNoComments = libraryDressingSrc
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\/\/.*$/gm, "");
assert.equal(
  /<pointLight\b/i.test(libraryDressingNoComments),
  false,
  "KlementinumLibraryDressing.tsx must contain ZERO <pointLight> JSX tags (ADR-0022)",
);

console.log("diegetic lights ok");
