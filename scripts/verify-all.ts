import fs from "node:fs";
import path from "node:path";
import { createInitialGrid, createInitialUnits, createReinforcementUnits } from "../src/core/GridSystem.ts";
import { createMission2Grid, createMission2Units } from "../src/core/mission2.ts";
import { createMission3Grid, createMission3Units } from "../src/core/mission3.ts";
import { createMission4Grid, createMission4Units } from "../src/core/mission4.ts";
import { createMission5Grid, createMission5Units } from "../src/core/mission5.ts";
import { createMission6Grid, createMission6Units, createMission6WaveUnits } from "../src/core/mission6.ts";
import { createMission7Grid, createMission7Units, createMission7WaveUnits } from "../src/core/mission7.ts";
import { csDoors, csMelee, csUnits, csWeapons } from "../src/i18n/cs-lexicon.ts";
import { csMessages } from "../src/i18n/cs-messages.ts";
import { csUiMessages } from "../src/i18n/cs-ui.ts";
import { unitName } from "../src/i18n/runtime.ts";

const allMessages = { ...csMessages, ...csUiMessages };

function walk(dir: string): string[] {
  let results: string[] = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      results = results.concat(walk(full));
    } else if (full.endsWith(".ts") || full.endsWith(".tsx")) {
      results.push(full);
    }
  }
  return results;
}

const files = walk("src");
const keyRegex = /\b(?:text|phrase)\(\s*["']([^"']+)["']/g;
const templateRegex = /\b(?:text|phrase)\(\s*`([^`]+)`/g;
const missing: { file: string; key: string }[] = [];
const dynamicFound: { file: string; pattern: string }[] = [];

for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  let match: RegExpExecArray | null;
  while ((match = keyRegex.exec(content)) !== null) {
    const key = match[1];
    if (key.includes("${") || key.endsWith(".")) continue;
    if (!(key in allMessages)) {
      missing.push({ file, key });
    }
  }
  while ((match = templateRegex.exec(content)) !== null) {
    dynamicFound.push({ file, pattern: match[1] });
  }
}

console.log("Dynamic template phrases found:", dynamicFound);

const steps = [
  "step_1_matej_move",
  "step_2_colloredo_escort",
  "step_3_vaclav_aim",
  "step_4_vaclav_shoot",
  "step_5_enemy_turn_react",
  "step_6_vaclav_reload",
  "step_7_keg_explosion",
  "step_8_melee_finish",
  "step_9_free_combat",
];
const fields = ["speaker", "role", "title", "order", "tip"];
for (const step of steps) {
  for (const field of fields) {
    const key = `tutorial.${step}.${field}`;
    if (!(key in allMessages)) {
      missing.push({ file: "GuidedTutorialSystem", key });
    }
  }
}

const coverLevels = ["none", "half", "full"];
for (const level of coverLevels) {
  const key = `inspect.cover.${level}`;
  if (!(key in allMessages)) missing.push({ file: "inspectView", key });
}

const dirs = ["N", "S", "E", "W"];
for (const dir of dirs) {
  const key = `inspect.dir.${dir}`;
  if (!(key in allMessages)) missing.push({ file: "inspectView", key });
}

const locks = ["wheellock", "matchlock"];
for (const lock of locks) {
  const key = `inspect.lock.${lock}`;
  if (!(key in allMessages)) missing.push({ file: "inspectView", key });
}

const meleeKinds = ["sword", "dagger", "polearm", "pistol_butt", "musket_butt", "fist"];
for (const kind of meleeKinds) {
  const key = `inspect.meleeKind.${kind}`;
  if (!(key in allMessages)) missing.push({ file: "inspectView", key });
}

const surfaces = [
  "cobble",
  "stone_floor",
  "palace_carpet",
  "rubble",
  "scorched_ruin",
  "water",
  "wood_roof",
  "wood_dock",
];
for (const surface of surfaces) {
  const key = `inspect.surface.${surface}`;
  if (!(key in allMessages)) missing.push({ file: "inspectView", key });
}

const obstacles = ["none", "low_wall", "high_wall", "pillar", "powder_keg"];
for (const obs of obstacles) {
  const key = `inspect.obstacle.${obs}`;
  if (!(key in allMessages)) missing.push({ file: "inspectView", key });
}

const stairs = ["straight_stairs", "spiral_stairs", "grand_stairs", "ladder"];
for (const stair of stairs) {
  const key = `inspect.stair.${stair}`;
  if (!(key in allMessages)) missing.push({ file: "inspectView", key });
}

const floorLevels = ["0", "1", "2"];
for (const f of floorLevels) {
  const key = `inspect.floor.${f}`;
  if (!(key in allMessages)) missing.push({ file: "inspectView", key });
}

const damageLevels = ["0", "1", "2"];
for (const d of damageLevels) {
  const key = `inspect.damage.${d}`;
  if (!(key in allMessages)) missing.push({ file: "inspectView", key });
}

// Verify unit, weapon, melee, and door lexicon coverage across all 7 missions
const allMissionUnits = [
  ...createInitialUnits(),
  ...createReinforcementUnits(),
  ...createMission2Units(),
  ...createMission3Units({ oath: { havel: "accept", ondrej: "accept" }, mission1SurvivorId: null }),
  ...createMission4Units(),
  ...createMission5Units(),
  ...createMission6Units(),
  ...createMission6WaveUnits(createMission6Grid(), []),
  ...createMission7Units(),
  ...createMission7WaveUnits(),
];
const allMissionGrids = [
  createInitialGrid(),
  createMission2Grid(),
  createMission3Grid(),
  createMission4Grid(),
  createMission5Grid(),
  createMission6Grid(),
  createMission7Grid(),
];

const missingLexicon: string[] = [];
for (const u of allMissionUnits) {
  const resolved = unitName(u.id, "nom");
  if (resolved === u.id || !(u.id in csUnits) && resolved === u.id) {
    missingLexicon.push(`unit:${u.id}`);
  }
  if (!(u.weapon.id in csWeapons)) {
    missingLexicon.push(`weapon:${u.weapon.id} (on ${u.id})`);
  }
  if (u.meleeWeapon && !(u.meleeWeapon.id in csMelee)) {
    missingLexicon.push(`melee:${u.meleeWeapon.id} (on ${u.id})`);
  }
}
for (const g of allMissionGrids) {
  for (const d of g.getAllDoors()) {
    if (!(d.id in csDoors)) {
      missingLexicon.push(`door:${d.id}`);
    }
  }
}

if (missing.length > 0 || missingLexicon.length > 0) {
  if (missing.length > 0) console.error("Missing translation keys found:", missing);
  if (missingLexicon.length > 0) console.error("Missing lexicon entries found:", [...new Set(missingLexicon)]);
  process.exit(1);
} else {
  console.log("All static translation keys and all 7 mission lexicon entries exist in locale pack!");
}
