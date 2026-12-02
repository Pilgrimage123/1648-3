/**
 * Mission 4 — Jez a mlýnice (Staroměstské mlýny, 12. srpna 1648)
 * Headless simulation & Zustand store integration tests.
 */
import assert from "node:assert/strict";
import { checkLineOfSight3D } from "../src/core/CombatSystem.ts";
import { sameCoord } from "../src/core/GridSystem.ts";
import {
  applyVinegarCompress,
  BANK_GRAPPLE_TILES,
  BARGE_IMPACT_X,
  BARGE_START_X,
  BARGE_Z,
  breakGrapple,
  canBreakGrapple,
  canDouseMillFire,
  canOperateSluice,
  canShootBargeKeg,
  canUseVinegarCompress,
  checkFlourDustIgnition,
  closeSwedishTurn,
  computeMission4Ai,
  createMission4Grid,
  createMission4Units,
  douseMillFire,
  FIREMASTER_ID,
  FLOUR_TILES,
  FORD_TILES,
  freshClock,
  getBargeKegSplashTargets,
  getBargeNextTurnX,
  getBargeSpeed,
  getBargeTurnsToImpact,
  isFordCoord,
  isMillEnclosedRoofed,
  judgeMission4,
  KLARA_ID,
  MATYAS_ID,
  MILL_DOOR_N,
  MILL_DOOR_W,
  openSwedishTurn,
  operateSluice,
  SAPPER_1_ID,
  SAPPER_2_ID,
  shootBargeKeg,
  SIPEK_ID,
  SLUICE_TOWER,
  SLUICE_WEST,
  syncFlourVenting,
} from "../src/core/mission4.ts";
import { useGameStore } from "../src/store/useGameStore.ts";

console.log("=== TEST MISSION 4: JEZ A MLÝNICE ===");

// 1. Grid geometry, RoofKind isolation, doors, ford, & 3D LoS from tower crown to barge
{
  const grid = createMission4Grid();
  const units = createMission4Units();

  assert.equal(grid.getRoofKind(), "mill", "Mission 4 grid must use 'mill' roofKind");
  assert.equal(grid.isEnclosedRoofed(14, 0, 12), true, "Millhouse ground floor is roofed");
  assert.equal(grid.isEnclosedRoofed(15, 1, 14), true, "Granary & hoist loft (P1) is roofed");
  assert.equal(grid.isEnclosedRoofed(15, 2, 15), false, "Water-tower open crown (P2) is open sky");
  assert.equal(grid.isEnclosedRoofed(9, 0, 14), false, "Vltava ford is open sky");
  assert.equal(isMillEnclosedRoofed(10, 1, 22), false, "Mission 1 palace coords are not roofed by mill mask");

  assert.ok(grid.getDoor(MILL_DOOR_N), "North mill gate exists");
  assert.ok(grid.getDoor(MILL_DOOR_W), "West mill river door exists");
  assert.equal(grid.getOpenExteriorDoors().length, 0, "Mill exterior doors start closed (unvented flour)");

  for (const fc of FORD_TILES) {
    const t = grid.getTile(fc);
    assert.ok(t && t.walkable && t.surface !== "water", `Ford tile (${fc.x},${fc.z}) starts dry & walkable`);
  }

  const klara = units.find((u) => u.id === KLARA_ID)!;
  assert.equal(klara.pos.y, 2, "Klára spawns on P2 water-tower crown");
  for (let bx = BARGE_START_X; bx <= 13; bx++) {
    const los = checkLineOfSight3D(grid, klara.pos, { x: bx, y: 0, z: BARGE_Z });
    assert.equal(los.clear, true, `Klára on tower crown must have unobstructed 3D LoS to bargeX=${bx}`);
  }
}

// 2. Flour dust ignition when matchlock fires inside unvented mill vs. wheellock safety & door venting
{
  const grid = createMission4Grid();
  const units = createMission4Units();
  const clock = freshClock();

  // Wheellock inside unvented mill does NOT ignite flour
  const wheelSafe = checkFlourDustIgnition(
    clock,
    grid,
    units,
    { x: 14, y: 0, z: 12 },
    "wheellock",
  );
  assert.equal(wheelSafe.flourIgnited, false);
  assert.equal(wheelSafe.clock.millBurningTurns, 0);

  // Matchlock inside unvented mill ignites flour dust, damages nearby unit, & increments millBurningTurns
  const unitsInMill = units.map((u) =>
    u.id === MATYAS_ID ? { ...u, pos: { x: 14, y: 0 as const, z: 12 } } : u,
  );
  const matyasHpBefore = unitsInMill.find((u) => u.id === MATYAS_ID)!.hp;
  const ignited = checkFlourDustIgnition(
    clock,
    grid,
    unitsInMill,
    { x: 14, y: 0, z: 12 },
    "matchlock",
  );
  assert.equal(ignited.flourIgnited, true, "Matchlock inside unvented mill ignites flour dust");
  assert.equal(ignited.clock.millBurningTurns, 1);
  const matyasAfter = ignited.units.find((u) => u.id === MATYAS_ID)!;
  assert.ok(matyasAfter.hp < matyasHpBefore, "Flour blast harms unit near FLOUR_TILES");
  assert.equal(matyasAfter.isShaken, true, "Flour blast shakes nearby unit");
  assert.ok((grid.getTile(FLOUR_TILES[0]!)?.smokeTurns ?? 0) > 0, "Flour blast creates smoke");

  // Dousing mill fire clears millBurningTurns
  assert.equal(canDouseMillFire(ignited.clock, matyasAfter), true);
  const doused = douseMillFire(ignited.clock, grid, { ...matyasAfter, ap: 1 });
  assert.ok(doused);
  assert.equal(doused.millBurningTurns, 0);

  // Opening an exterior door vents flour permanently
  grid.setDoorState(MILL_DOOR_N, "open");
  const ventedClock = syncFlourVenting(doused, grid);
  assert.equal(ventedClock.flourVented, true, "Opening mill door vents airborne flour");
  const safeAfterVent = checkFlourDustIgnition(
    ventedClock,
    grid,
    unitsInMill,
    { x: 14, y: 0, z: 12 },
    "matchlock",
  );
  assert.equal(safeAfterVent.flourIgnited, false, "Vented mill does not ignite on matchlock fire");
}

// 3. Hydraulic Victory Route: Sluice opening (Šípek 1 step, ally 2 steps) & ford flooding
{
  const grid = createMission4Grid();
  const baseUnits = createMission4Units();
  let clock = freshClock();

  // Put Matyáš at SLUICE_TOWER (takes 2 turns/AP steps) and Šípek at SLUICE_WEST (1 step)
  // Also place one defender on the ford and one sapper on the ford to test flood sweep
  let units = baseUnits.map((u) => {
    if (u.id === MATYAS_ID) return { ...u, pos: { ...SLUICE_TOWER }, ap: 2 };
    if (u.id === SIPEK_ID) return { ...u, pos: { ...SLUICE_WEST }, ap: 2 };
    if (u.id === KLARA_ID) return { ...u, pos: { x: 9, y: 0 as const, z: 13 }, ap: 2 };
    if (u.id === SAPPER_1_ID) return { ...u, pos: { x: 9, y: 0 as const, z: 14 }, ap: 2 };
    return u;
  });

  const matyas = units.find((u) => u.id === MATYAS_ID)!;
  assert.equal(canOperateSluice(clock, matyas), "tower");
  const step1 = operateSluice(clock, grid, units, matyas)!;
  assert.equal(step1.clock.sluiceTowerProgress, 1);
  assert.equal(step1.clock.sluiceTowerOpen, false, "Non-Šípek ally requires 2 steps on a sluice");

  const step2 = operateSluice(step1.clock, grid, step1.units, matyas)!;
  assert.equal(step2.clock.sluiceTowerOpen, true, "Tower sluice opens on 2nd step");
  assert.equal(step2.clock.flooded, false, "Flood waits until BOTH sluices are open");

  // Now Šípek opens west sluice in a single 1-AP step -> triggers flood & victory!
  const sipek = step2.units.find((u) => u.id === SIPEK_ID)!;
  assert.equal(canOperateSluice(step2.clock, sipek), "west");
  const floodStep = operateSluice(step2.clock, grid, step2.units, sipek)!;
  clock = floodStep.clock;
  units = floodStep.units;

  assert.equal(clock.sluiceWestOpen, true);
  assert.equal(clock.flooded, true, "Opening both sluices floods the ford");
  for (const fc of FORD_TILES) {
    const t = grid.getTile(fc)!;
    assert.equal(t.surface, "water");
    assert.equal(t.walkable, false);
  }
  const klaraAfter = units.find((u) => u.id === KLARA_ID)!;
  assert.equal(isFordCoord(klaraAfter.pos), false, "Defender on ford shifts to a dry bank haven");
  const sapperAfter = units.find((u) => u.id === SAPPER_1_ID)!;
  assert.equal(isFordCoord(sapperAfter.pos), false, "Enemy on ford is washed off the ford");
  assert.ok(sapperAfter.hp < baseUnits.find((u) => u.id === SAPPER_1_ID)!.hp, "Flood damages swept enemy");

  const verdict = judgeMission4(clock, units);
  assert.equal(verdict.outcome, "victory");
  assert.equal(verdict.victoryReason, "weir_flood");
}

// 4. Marksmanship Victory Route: Shooting both powder kegs on the Swedish fire-barge
{
  const grid = createMission4Grid();
  let units = createMission4Units();
  let clock = freshClock();

  const klara = units.find((u) => u.id === KLARA_ID)!;
  assert.equal(canShootBargeKeg(clock, grid, klara), true, "Klára can shoot barge keg from P2 crown");

  const shot1 = shootBargeKeg(clock, grid, units, klara)!;
  assert.equal(shot1.clock.bargeKegsRemaining, 1);
  assert.equal(judgeMission4(shot1.clock, shot1.units).outcome, "ongoing");

  // Reload Klára and shoot the 2nd keg
  const reloadedUnits = shot1.units.map((u) =>
    u.id === KLARA_ID ? { ...u, ap: 2, firearmLoaded: true } : u,
  );
  const klaraReloaded = reloadedUnits.find((u) => u.id === KLARA_ID)!;
  const shot2 = shootBargeKeg(shot1.clock, grid, reloadedUnits, klaraReloaded)!;
  assert.equal(shot2.clock.bargeKegsRemaining, 0);

  const verdict = judgeMission4(shot2.clock, shot2.units);
  assert.equal(verdict.outcome, "victory");
  assert.equal(verdict.victoryReason, "barge_sunk");
}

// 5. Vinegar Compress (Klára heals +4 HP, clears choking/shaken & smoke, decrements charges)
{
  const grid = createMission4Grid();
  const clock = freshClock();
  const units = createMission4Units().map((u) => {
    if (u.id === KLARA_ID) return { ...u, pos: { x: 12, y: 0 as const, z: 12 }, ap: 2 };
    if (u.id === SIPEK_ID) {
      return {
        ...u,
        pos: { x: 12, y: 0 as const, z: 13 },
        hp: 4,
        isChoking: true,
        isShaken: true,
        movePerAp: 3,
        baseMovePerAp: 5,
      };
    }
    return u;
  });
  grid.addSmoke({ x: 12, y: 0, z: 13 }, 0, 2);

  const klara = units.find((u) => u.id === KLARA_ID)!;
  assert.equal(canUseVinegarCompress(clock, klara, units, grid), true);
  const res = applyVinegarCompress(clock, grid, units, klara, SIPEK_ID)!;
  assert.equal(res.clock.compressChargesRemaining, 1);
  const sipekAfter = res.units.find((u) => u.id === SIPEK_ID)!;
  assert.equal(sipekAfter.hp, 8);
  assert.equal(sipekAfter.isChoking, false);
  assert.equal(sipekAfter.isShaken, false);
  assert.equal(sipekAfter.movePerAp, 5);
  assert.equal(grid.getTile({ x: 12, y: 0, z: 13 })?.smokeTurns, 0);
}

// 6. Grapple attachment, barge speed (+2 normal vs +3 grappled), grapple breaking, & defeat cases
{
  const grid = createMission4Grid();
  let units = createMission4Units().map((u) =>
    u.id === SAPPER_1_ID ? { ...u, pos: { ...BANK_GRAPPLE_TILES[0]! } } : u,
  );
  let clock = freshClock();

  // Normal barge advance (+2)
  const drift1 = openSwedishTurn(clock, grid, units);
  assert.equal(drift1.clock.bargeX, BARGE_START_X + 2);

  // Sapper on bank attaches grapple at end of Swedish turn
  const closed = closeSwedishTurn(drift1.clock, drift1.units);
  assert.equal(closed.clock.grappleCount, 1);

  // Grappled barge advances +3
  const drift2 = openSwedishTurn(closed.clock, grid, closed.units);
  assert.equal(drift2.clock.bargeX, BARGE_START_X + 5);

  // Player adjacent to bank cuts grapple
  const sipekNearBank = { ...units.find((u) => u.id === SIPEK_ID)!, pos: { x: 10, y: 0 as const, z: 12 }, ap: 2 };
  assert.equal(canBreakGrapple(drift2.clock, sipekNearBank), true);
  const cut = breakGrapple(drift2.clock, sipekNearBank)!;
  assert.equal(cut.grappleCount, 0);

  // Defeat conditions: barge impact, mill burned, Šípek fallen, squad wiped
  assert.equal(
    judgeMission4({ ...clock, bargeX: BARGE_IMPACT_X }, units).loss,
    "mill_burned",
  );
  assert.equal(
    judgeMission4({ ...clock, millBurningTurns: 2 }, units).loss,
    "mill_burned",
  );
  const deadSipek = units.map((u) => (u.id === SIPEK_ID ? { ...u, hp: 0, alive: false } : u));
  assert.equal(judgeMission4(clock, deadSipek).loss, "sipek");
  const allDead = units.map((u) =>
    u.faction === "player" ? { ...u, hp: 0, alive: false } : u,
  );
  assert.equal(judgeMission4(clock, allDead).loss, "wiped");
}

// 7. Store integration: beginScenario("mission4"), toggleDoor venting, and store actions
{
  useGameStore.getState().beginScenario("mission4");
  const st = useGameStore.getState();
  assert.equal(st.scenario, "mission4");
  assert.equal(st.weather, "fog");
  assert.equal(st.activeFloor, 0);
  assert.equal(st.selectedUnitId, SIPEK_ID);
  assert.ok(st.m4);
  assert.equal(st.m4.bargeX, BARGE_START_X);
  assert.equal(st.m4.flourVented, false);

  // Opening a mill door via store toggleDoor (with actor adjacent) vents flour
  useGameStore.setState({
    units: st.units.map((u) =>
      u.id === SIPEK_ID ? { ...u, pos: { x: 14, y: 0 as const, z: 10 } } : u,
    ),
  });
  useGameStore.getState().toggleDoor(MILL_DOOR_N);
  assert.equal(useGameStore.getState().m4!.flourVented, true, "toggleDoor must vent mill flour");

  // Select Klára and shoot barge keg through store action
  useGameStore.setState({ selectedUnitId: KLARA_ID });
  useGameStore.getState().shootMission4BargeKeg();
  assert.equal(useGameStore.getState().m4!.bargeKegsRemaining, 1);

  // Reset back cleanly
  useGameStore.getState().beginScenario("mission1");
  assert.equal(useGameStore.getState().m4, null);
}

// 8. High-bulwark elevation rule, keg splash + grapple snap, and barge ETA helpers
{
  const grid = createMission4Grid();
  const units = createMission4Units();
  const clock = freshClock();

  // Turn 1: Šípek at ground level (10,0,11) is ~6.08 tiles from barge (4,0,12) -> blocked by high bulwarks
  const sipek = units.find((u) => u.id === SIPEK_ID)!;
  const klara = units.find((u) => u.id === KLARA_ID)!;
  assert.equal(
    canShootBargeKeg(clock, grid, sipek),
    false,
    "Ground-level unit beyond 5.5 tiles cannot shoot over high barge bulwarks on Turn 1",
  );
  assert.equal(
    canShootBargeKeg(clock, grid, klara),
    true,
    "Elevated unit on P2 tower crown has plunging fire over barge bulwarks",
  );

  // Once barge drifts to x=6 (dist ~4.12 <= 5.5), Šípek on ground level CAN shoot a keg
  const closerClock = { ...clock, bargeX: 6 };
  assert.equal(
    canShootBargeKeg(closerClock, grid, sipek),
    true,
    "Ground-level unit within 5.5 tiles can shoot barge keg",
  );

  // Drift speed & ETA helpers
  assert.equal(getBargeSpeed(clock), 2);
  assert.equal(getBargeNextTurnX(clock), 6);
  assert.equal(getBargeTurnsToImpact(clock), 5);
  const grappledClock = { ...clock, bargeX: 7, grappleCount: 1 };
  assert.equal(getBargeSpeed(grappledClock), 3);
  assert.equal(getBargeNextTurnX(grappledClock), 10);
  assert.equal(getBargeTurnsToImpact(grappledClock), 3);

  // Keg explosion snaps 1 grapple and splashes units within Chebyshev <= 2
  const nearUnits = units.map((u) =>
    u.id === SAPPER_1_ID ? { ...u, pos: { x: 8, y: 0 as const, z: 13 }, armor: 1 } : u,
  );
  const sapperBefore = nearUnits.find((u) => u.id === SAPPER_1_ID)!;
  const predictedSplash = getBargeKegSplashTargets(grappledClock, nearUnits);
  assert.ok(predictedSplash.some((u) => u.id === SAPPER_1_ID), "Sapper within 2 tiles is in splash preview");

  const blast = shootBargeKeg(grappledClock, grid, nearUnits, klara)!;
  assert.equal(blast.clock.grappleCount, 0, "Keg blast snaps 1 active grapple line");
  assert.equal(blast.grappleSnapped, true);
  assert.ok(blast.splashVictimIds?.includes(SAPPER_1_ID), "Sapper recorded as splash victim");
  const sapperAfter = blast.units.find((u) => u.id === SAPPER_1_ID)!;
  assert.equal(sapperAfter.hp, sapperBefore.hp - 3, "Keg splash deals 3 damage");
  assert.equal(sapperAfter.armor, 0, "Keg splash shreds 1 armor");
  assert.equal(sapperAfter.isShaken, true, "Keg splash shakes nearby enemies");
}

// 9. Role-differentiated Swedish AI: sapper holds grapple bank & Firemaster hunts unvented millhouse
{
  const grid = createMission4Grid();
  const clock = freshClock();

  // Sapper already on BANK_GRAPPLE_TILES holds its bank tile to keep pulling the barge
  const sapperUnits = createMission4Units().map((u) =>
    u.id === SAPPER_1_ID ? { ...u, pos: { ...BANK_GRAPPLE_TILES[0]! }, ap: 2 } : u,
  );
  const sapper = sapperUnits.find((u) => u.id === SAPPER_1_ID)!;
  const sapperPlan = computeMission4Ai(grid, sapper, sapperUnits, clock);
  assert.equal(
    sapperPlan.movePath.length,
    0,
    "Sapper anchored on bank grapple tile holds position instead of wandering off",
  );

  // Firemaster prioritizes a visible defender inside the unvented millhouse to ignite flour dust
  const fmUnits = createMission4Units().map((u) => {
    if (u.id === FIREMASTER_ID) return { ...u, pos: { x: 12, y: 0 as const, z: 12 }, ap: 2, firearmLoaded: true };
    if (u.id === MATYAS_ID) return { ...u, pos: { x: 14, y: 0 as const, z: 12 }, ap: 2 };
    return u;
  });
  const fm = fmUnits.find((u) => u.id === FIREMASTER_ID)!;
  const fmPlan = computeMission4Ai(grid, fm, fmUnits, clock);
  assert.equal(
    fmPlan.targetId,
    MATYAS_ID,
    "Firemaster prioritizes shooting defender inside unvented millhouse to ignite flour dust",
  );
}

console.log("✓ Mission 4: Jez a mlýnice — all headless & store integration checks passed!");

