/**
 * Mission 5 — Zvon a čočka (Klementinum, 28. září 1648, Noc na sv. Václava)
 * Headless simulation, Fog of War vertical light shaft, & Zustand store integration tests.
 */
import assert from "node:assert/strict";
import { checkLineOfSight3D } from "../src/core/CombatSystem.ts";
import { computeFogOfWar } from "../src/core/FogOfWar.ts";
import { coordKey } from "../src/core/GridSystem.ts";
import {
  applyMission5BarricadeDoor,
  applyMission5BellAction,
  applyMission5MirrorAction,
  applyMission5Sandbag,
  applyMission5SavePlates,
  BARBORA_ID,
  BELL_PULL,
  canRingMission5Bell,
  canSaveMission5Plates,
  canToggleMission5Mirror,
  closeMission5PlayerTurn,
  closeMission5SwedishTurn,
  computeMission5Ai,
  createMission5Clock,
  createMission5Grid,
  createMission5Units,
  ELIAS_ID,
  evaluateBeamBlockedBySmoke,
  findBestMission5SandbagTarget,
  findMission5BarricadeDoor,
  getMission5MirrorDynamicLights,
  isKlementinumRoofed,
  judgeMission5,
  M5_ARSON_DAMAGE,
  M5_BELL_COOLDOWN,
  M5_PRESS_MAX_HP,
  MIRROR_STAND,
  PRESS_A,
  PRESS_B,
  PRINT_DOOR_E,
  PRINT_DOOR_S,
  PRINT_DOOR_W,
  PRINT_DOOR_W_ID,
  TADEAS_ID,
} from "../src/core/mission5.ts";
import { useGameStore } from "../src/store/useGameStore.ts";

console.log("=== TEST MISSION 5: ZVON A ČOČKA (KLEMENTINUM) ===");

// 1. Grid geometry, RoofKind isolation, open courtyard shaft, printing shop doors, & 3D vertical LoS
{
  const grid = createMission5Grid();
  const units = createMission5Units();

  assert.equal(grid.getRoofKind(), "klementinum", "Mission 5 grid must use 'klementinum' roofKind");
  assert.equal(grid.isEnclosedRoofed(12, 2, 16), false, "Observatory (P2) is open under night sky");
  assert.equal(grid.isEnclosedRoofed(12, 0, 13), false, "Central courtyard light shaft (P0) is open sky");
  assert.equal(grid.isEnclosedRoofed(12, 1, 13), false, "Central courtyard light shaft (P1) is open sky");
  assert.equal(grid.isEnclosedRoofed(11, 0, 20), true, "Ground-floor printing shop is roofed");
  assert.equal(grid.isEnclosedRoofed(8, 1, 13), true, "Cloister gallery arcade (P1) is roofed");
  assert.equal(isKlementinumRoofed(4, 0, 25), false, "Outside Klementinum bounds is not roofed");

  assert.ok(grid.getDoor(PRINT_DOOR_W), "West printing shop door exists");
  assert.ok(grid.getDoor(PRINT_DOOR_E), "East printing shop door exists");
  assert.ok(grid.getDoor(PRINT_DOOR_S), "South printing shop door exists");

  const tadeas = units.find((u) => u.id === TADEAS_ID)!;
  const elias = units.find((u) => u.id === ELIAS_ID)!;
  const barbora = units.find((u) => u.id === BARBORA_ID)!;
  assert.equal(tadeas.pos.y, 2, "Tadeáš spawns on P2 observatory");
  assert.equal(elias.pos.y, 1, "Eliáš spawns on P1 library gallery");
  assert.equal(barbora.pos.y, 0, "Barbora spawns in P0 printing shop");

  // Plunging LoS down the vertical courtyard shaft from observatory & gallery
  const obsLos = checkLineOfSight3D(grid, tadeas.pos, { x: 12, y: 0, z: 12 });
  assert.equal(obsLos.clear, true, "Tadeáš on P2 has clear 3D LoS down courtyard shaft");
  const galLos = checkLineOfSight3D(grid, elias.pos, { x: 12, y: 0, z: 12 });
  assert.equal(galLos.clear, true, "Eliáš on P1 gallery has clear 3D LoS down courtyard shaft");
}

// 2. Parabolic mirror alignment (Tadeáš 1-step vs ally 2-step), shuttering, & Fog of War openSkyOnly isolation
{
  const grid = createMission5Grid();
  const units = createMission5Units();
  const clock = createMission5Clock();

  // Ally (Eliáš) takes 2 steps to align & light the mirror
  const eliasAtMirror = { ...units.find((u) => u.id === ELIAS_ID)!, pos: { x: 12, y: 2 as const, z: 17 }, ap: 2 };
  assert.equal(canToggleMission5Mirror(eliasAtMirror, clock), true);
  const step1 = applyMission5MirrorAction(eliasAtMirror, grid, clock)!;
  assert.equal(step1.action, "aligned");
  assert.equal(step1.clock.mirrorLit, false);
  assert.equal(step1.clock.mirrorAlignProgress, 1);

  const step2 = applyMission5MirrorAction(eliasAtMirror, grid, step1.clock)!;
  assert.equal(step2.action, "lit");
  assert.equal(step2.clock.mirrorLit, true);

  // Tadeáš lights the mirror in a single 1-AP step from fresh clock
  const tadeas = units.find((u) => u.id === TADEAS_ID)!;
  const tadeasLit = applyMission5MirrorAction(tadeas, grid, clock)!;
  assert.equal(tadeasLit.action, "lit");
  assert.equal(tadeasLit.clock.mirrorLit, true);
  assert.equal(tadeasLit.clock.mirrorAlignProgress, 2);

  // Fog of War: lit mirror reveals open courtyard P0 via openSkyOnly dynamic lights WITHOUT piercing enclosed printing shop roof
  const mirrorLights = getMission5MirrorDynamicLights(tadeasLit.clock);
  const fogLightOnly = computeFogOfWar(
    grid,
    [],
    "clear",
    undefined,
    mirrorLights,
    "mission5",
  );
  assert.equal(
    fogLightOnly.visibleCoords.has(coordKey({ x: 12, y: 0, z: 13 })),
    true,
    "Lit parabolic mirror illuminates open courtyard center in Fog of War",
  );
  assert.equal(
    fogLightOnly.visibleCoords.has(coordKey({ x: 12, y: 0, z: 8 })),
    true,
    "Lit parabolic mirror illuminates open-sky Křižovnická approach in Fog of War",
  );
  assert.equal(
    fogLightOnly.visibleCoords.has(coordKey({ x: 12, y: 0, z: 11 })),
    true,
    "Lit parabolic mirror illuminates north courtyard light shaft in Fog of War",
  );
  assert.equal(
    fogLightOnly.visibleCoords.has(coordKey({ x: 11, y: 0, z: 20 })),
    false,
    "openSkyOnly mirror light must NOT pierce the solid stone vault into the enclosed printing shop",
  );
  assert.equal(
    fogLightOnly.visibleCoords.has(coordKey({ x: 8, y: 0, z: 13 })),
    false,
    "openSkyOnly mirror light must NOT pierce the enclosed west cloister arcade",
  );

  const tadeasOnly = [tadeas];
  const fogDark = computeFogOfWar(grid, tadeasOnly, "clear", undefined, [], "mission5");
  const fogLit = computeFogOfWar(
    grid,
    tadeasOnly,
    "clear",
    undefined,
    mirrorLights,
    "mission5",
  );
  assert.ok(
    (fogLit.unitSightRadii[TADEAS_ID] ?? 0) > 13,
    "Tadeáš receives +3 passive astronomer sight bonus",
  );
  assert.ok(
    fogLit.visibleCoords.size >= fogDark.visibleCoords.size,
    "Lit mirror expands visible tiles",
  );

  // Shuttering darkens the mirror immediately
  const shuttered = applyMission5MirrorAction(tadeas, grid, tadeasLit.clock)!;
  assert.equal(shuttered.action, "shuttered");
  assert.equal(shuttered.clock.mirrorLit, false);
  assert.equal(getMission5MirrorDynamicLights(shuttered.clock).length, 0);
}

// 3. Optical corridor smoke obstruction (>= 2 tiles) & Eliáš's sand-and-lime extinguisher bag
{
  const grid = createMission5Grid();
  const units = createMission5Units().map((u) =>
    u.id === BARBORA_ID
      ? { ...u, pos: { x: 12, y: 0 as const, z: 13 }, isShaken: true, isChoking: true }
      : u,
  );
  let clock = { ...createMission5Clock(), mirrorLit: true, mirrorAlignProgress: 2 };

  // 1 smoke tile in optical corridor is not enough to blind the beam
  grid.addSmoke({ x: 12, y: 0, z: 12 }, 0, 2);
  assert.equal(evaluateBeamBlockedBySmoke(grid), false);

  // 2 smoke tiles in optical corridor blind the beam
  grid.addSmoke({ x: 12, y: 0, z: 13 }, 0, 2);
  assert.equal(evaluateBeamBlockedBySmoke(grid), true);
  clock = { ...clock, beamBlockedBySmoke: true };
  assert.equal(getMission5MirrorDynamicLights(clock).length, 0, "Blocked beam emits no dynamic courtyard light");

  // Eliáš finds the smoky optical-corridor cluster and clears it in a 3x3 blast while steadying Barbora
  const elias = units.find((u) => u.id === ELIAS_ID)!;
  const bestTarget = findBestMission5SandbagTarget(elias, grid, units, clock);
  assert.ok(bestTarget, "Eliáš locates smoky optical-corridor target within 6 tiles");
  const res = applyMission5Sandbag(elias, grid, units, clock, { x: 12, y: 0, z: 13 })!;
  assert.equal(res.clearedSmokeTiles, 2);
  assert.equal(res.clock.beamBlockedBySmoke, false, "Sandbag clears smoke and unblocks parabolic beam");
  assert.equal(res.clock.sandbagChargesRemaining, 2);
  assert.ok(res.steadiedIds.includes(BARBORA_ID), "Sandbag steadies shaken/choking ally in 3x3 zone");
  const barboraAfter = res.units.find((u) => u.id === BARBORA_ID)!;
  assert.equal(barboraAfter.isShaken, false);
  assert.equal(barboraAfter.isChoking, false);
}

// 4. Klementinum Bell: rallies shaken allies, lures arsonists to courtyard, & enforces cooldown
{
  const grid = createMission5Grid();
  const units = createMission5Units().map((u) => {
    if (u.id === TADEAS_ID) return { ...u, pos: { ...BELL_PULL }, ap: 2 };
    if (u.id === BARBORA_ID) return { ...u, isShaken: true };
    return u;
  });
  const clock = createMission5Clock();
  const tadeas = units.find((u) => u.id === TADEAS_ID)!;

  assert.equal(canRingMission5Bell(tadeas, clock), true);
  const rung = applyMission5BellAction(tadeas, units, clock)!;
  assert.equal(rung.clock.bellLureTurns, 1);
  assert.equal(rung.clock.bellCooldownTurns, M5_BELL_COOLDOWN);
  assert.ok(rung.ralliedIds.includes(BARBORA_ID));
  assert.equal(rung.units.find((u) => u.id === BARBORA_ID)!.isShaken, false);
  assert.equal(canRingMission5Bell(tadeas, rung.clock), false, "Bell cannot be rung while on cooldown");

  // Arsonist lured by bell moves toward courtyard instead of charging the printing shop
  const arsonist = rung.units.find((u) => u.id === "enemy-arsonist-1")!;
  const ai = computeMission5Ai(grid, arsonist, rung.units, rung.clock, "clear");
  assert.equal(ai.kind, "move");
  if (ai.kind === "move" && ai.path.length > 0) {
    const dest = ai.path[ai.path.length - 1]!;
    assert.ok(dest.z <= 15, `Lured arsonist stays in courtyard (dest z=${dest.z})`);
  }
}

// 5. Barbora door barricade, Swedish AI breaking barricade, & copperplate save absorbing 1 arson hit
{
  const grid = createMission5Grid();
  const units = createMission5Units().map((u) => {
    if (u.id === BARBORA_ID) return { ...u, pos: { x: 9, y: 0 as const, z: 19 }, ap: 2 };
    if (u.id === "enemy-arsonist-1") return { ...u, pos: { x: 9, y: 0 as const, z: 17 }, ap: 2 };
    return u;
  });
  let clock = createMission5Clock();

  const barbora = units.find((u) => u.id === BARBORA_ID)!;
  const door = findMission5BarricadeDoor(barbora, grid, clock);
  assert.ok(door && door.id === PRINT_DOOR_W_ID, "Barbora finds adjacent west printing-shop door");
  const bolted = applyMission5BarricadeDoor(barbora, grid, clock)!;
  clock = bolted.clock;
  assert.ok(clock.barricadedDoors.includes(PRINT_DOOR_W_ID));

  // Arsonist facing the bolted door must spend its turn breaking the barricade
  const arsonist = units.find((u) => u.id === "enemy-arsonist-1")!;
  const ai = computeMission5Ai(grid, arsonist, units, clock, "clear");
  assert.equal(ai.kind, "break_barricade", "Arsonist must break Barbora's bolted door");

  // Barbora evacuates copperplate matrices at PRESS_B -> absorbs 1 arson hit
  const barboraAtPressB = { ...barbora, pos: { x: PRESS_B.x, y: 0 as const, z: PRESS_B.z - 1 }, ap: 1 };
  assert.equal(canSaveMission5Plates(barboraAtPressB, clock), true);
  const saved = applyMission5SavePlates(barboraAtPressB, clock)!;
  clock = saved.clock;
  assert.equal(clock.platesSaved, true);

  // Two arsonists adjacent to presses: 1st hit absorbed by saved plates, 2nd deals M5_ARSON_DAMAGE
  const arsonUnits = units.map((u) => {
    if (u.id === "enemy-arsonist-1") return { ...u, pos: { x: PRESS_A.x, y: 0 as const, z: PRESS_A.z - 1 } };
    if (u.id === "enemy-arsonist-2") return { ...u, pos: { x: PRESS_B.x, y: 0 as const, z: PRESS_B.z - 1 } };
    return u;
  });
  const afterArson = closeMission5SwedishTurn(grid, arsonUnits, clock, 1);
  assert.equal(afterArson.platesAbsorbed, true, "Saved copperplates absorb 1 arson hit");
  assert.equal(afterArson.arsonHits, 1);
  assert.equal(afterArson.clock.pressHp, M5_PRESS_MAX_HP - M5_ARSON_DAMAGE);
}

// 6. 1-turn Letná mortar telegraph, dodge -> 2/2 signal victory (`letna_silenced`), & mirror misalignment if struck
{
  const grid = createMission5Grid();
  let units = createMission5Units();
  let clock = createMission5Clock();

  // Turn 1: Tadeáš lights mirror, then steps to BELL_PULL (distance 2 from MIRROR_STAND) to bait mortar away
  const tadeas = units.find((u) => u.id === TADEAS_ID)!;
  clock = applyMission5MirrorAction(tadeas, grid, clock)!.clock;
  units = units.map((u) => (u.id === TADEAS_ID ? { ...u, pos: { ...BELL_PULL } } : u));

  const pt1 = closeMission5PlayerTurn(grid, units, clock, 1);
  clock = pt1.clock;
  const st1 = closeMission5SwedishTurn(grid, units, clock, 1);
  clock = st1.clock;
  units = st1.units;

  assert.equal(st1.detonatedMortars.length, 0, "No mortar detonates on the same turn the mirror is first lit");
  assert.equal(st1.signalAdvanced, true);
  assert.equal(clock.signalTurns, 1, "Signal reaches 1/2 after Turn 1");
  assert.equal(clock.telegraphedMortars.length, 2, "Letná telegraphs 2 mortars for Player Turn 2");

  // Turn 2: Tadeáš dodges out of the telegraphed 3x3 ring around BELL_PULL to (14, 2, 17)
  units = units.map((u) => (u.id === TADEAS_ID ? { ...u, pos: { x: 14, y: 2 as const, z: 17 } } : u));
  const st2 = closeMission5SwedishTurn(grid, units, clock, 2);
  clock = st2.clock;
  units = st2.units;

  assert.equal(st2.detonatedMortars.length, 2, "Telegraphed mortars detonate at end of Swedish Turn 2");
  assert.equal(st2.mirrorMisaligned, false, "Mirror stays aligned because Tadeáš baited Mortar 1 away from MIRROR_STAND");
  assert.equal(st2.mortarHits.length, 0, "Dodging out of the 3x3 ring avoids mortar damage");
  assert.equal(clock.signalTurns, 2, "Signal reaches 2/2");

  const victory = judgeMission5(clock, units);
  assert.equal(victory.outcome, "victory");
  assert.equal(victory.victoryReason, "letna_silenced");

  // Separate check: mortar landing adjacent to MIRROR_STAND misaligns mirror without permanent destruction
  const grid2 = createMission5Grid();
  const units2 = createMission5Units();
  const clockWithDirectMortar = {
    ...createMission5Clock(),
    mirrorLit: true,
    mirrorAlignProgress: 2,
    signalTurns: 1,
    telegraphedMortars: [{ x: 12, y: 2 as const, z: 17 }],
  };
  const blasted = closeMission5SwedishTurn(grid2, units2, clockWithDirectMortar, 2);
  assert.equal(blasted.mirrorMisaligned, true, "Mortar overlapping MIRROR_STAND misaligns mirror");
  assert.equal(blasted.clock.mirrorLit, false);
  assert.equal(blasted.clock.signalTurns, 0);
  assert.ok(blasted.mortarHits.some((h) => h.unitId === TADEAS_ID), "Unit standing inside 3x3 mortar zone takes damage");
  // Tadeáš can re-light the mirror after misalignment
  const relit = applyMission5MirrorAction(
    { ...blasted.units.find((u) => u.id === TADEAS_ID)!, ap: 2 },
    grid2,
    blasted.clock,
  );
  assert.ok(relit && relit.clock.mirrorLit, "Misaligned mirror can be re-aligned and lit again");
}

// 7. Alternative victory (`klementinum_held`) & all 3 defeat conditions (`press_burned`, `tadeas`, `wiped`)
{
  const units = createMission5Units();
  const clock = createMission5Clock();

  const noEnemies = units.map((u) => (u.faction === "enemy" ? { ...u, hp: 0, alive: false } : u));
  const holdWin = judgeMission5(clock, noEnemies);
  assert.equal(holdWin.outcome, "victory");
  assert.equal(holdWin.victoryReason, "klementinum_held");

  assert.equal(judgeMission5({ ...clock, pressHp: 0 }, units).loss, "press_burned");
  const deadTadeas = units.map((u) => (u.id === TADEAS_ID ? { ...u, hp: 0, alive: false } : u));
  assert.equal(judgeMission5(clock, deadTadeas).loss, "tadeas");
  const wiped = units.map((u) => (u.faction === "player" ? { ...u, hp: 0, alive: false } : u));
  assert.equal(judgeMission5(clock, wiped).loss, "tadeas"); // Tadeáš VIP check or wiped
  assert.equal(judgeMission5({ ...clock, loss: "wiped" }, units).loss, "wiped");
}

// 8. Zustand store round-trip: beginScenario("mission5"), actions, & clean reset
{
  useGameStore.getState().beginScenario("mission5");
  const st = useGameStore.getState();
  assert.equal(st.scenario, "mission5");
  assert.equal(st.weather, "clear");
  assert.equal(st.fogOfWarEnabled, true);
  assert.equal(st.activeFloor, 2);
  assert.equal(st.selectedUnitId, TADEAS_ID);
  assert.ok(st.m5);
  assert.equal(st.m5.mirrorLit, false);
  assert.equal(st.m5.pressHp, M5_PRESS_MAX_HP);

  // Light mirror via store action
  useGameStore.getState().toggleMission5Mirror();
  assert.equal(useGameStore.getState().m5!.mirrorLit, true);

  // Move Barbora to west door and barricade via store action, then open door to verify unbolting
  useGameStore.setState((s) => ({
    selectedUnitId: BARBORA_ID,
    units: s.units.map((u) =>
      u.id === BARBORA_ID ? { ...u, pos: { x: 9, y: 0 as const, z: 19 }, ap: 2 } : u,
    ),
  }));
  useGameStore.getState().barricadeMission5Door();
  assert.ok(useGameStore.getState().m5!.barricadedDoors.includes(PRINT_DOOR_W_ID));
  useGameStore.getState().toggleDoor(PRINT_DOOR_W);
  assert.equal(
    useGameStore.getState().m5!.barricadedDoors.includes(PRINT_DOOR_W_ID),
    false,
    "Opening a bolted printing-shop door unbolts it",
  );

  // Save copperplates via store action
  useGameStore.setState((s) => ({
    selectedUnitId: BARBORA_ID,
    units: s.units.map((u) =>
      u.id === BARBORA_ID ? { ...u, pos: { x: PRESS_B.x, y: 0 as const, z: PRESS_B.z - 1 }, ap: 2 } : u,
    ),
  }));
  useGameStore.getState().saveMission5Plates();
  assert.equal(useGameStore.getState().m5!.platesSaved, true);

  // Reset cleanly back to Mission 1
  useGameStore.getState().beginScenario("mission1");
  assert.equal(useGameStore.getState().m5, null);
}

console.log("✓ Mission 5: Zvon a čočka — all headless, FoW, & store integration checks passed!");
