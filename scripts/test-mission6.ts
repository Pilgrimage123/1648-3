/**
 * Mission 6 — Kontramina (Koňská brána, Nové Město pražské, 25. října 1648)
 * Headless simulation, campaign chronicle link, combat modifiers, AI & Zustand store integration tests.
 */
import assert from "node:assert/strict";
import { calculateShot } from "../src/core/CombatSystem.ts";
import {
  BELL_ARMORY,
  BREACH_CHAMBER,
  BREACH_KEG,
  braceMission6Tunnel,
  breachMission6Bulkhead,
  canArmMission6Petard,
  canBraceMission6Tunnel,
  canBreachMission6Bulkhead,
  canPickUpMission6Petard,
  canPlantMission6Petard,
  canRallyMission6Ranks,
  closeMission6PlayerTurn,
  closeMission6SwedishTurn,
  computeMission6Ai,
  createMission6Grid,
  createMission6Units,
  DOROTA_ID,
  findMission6PassRecipient,
  getMission6RopeTargets,
  initialMission6Clock,
  isHorseGateRoofed,
  isInMission6MineGallery,
  isSafeFromCountermineCollapse,
  judgeMission6,
  KRYSTOF_ID,
  LUDVIK_ID,
  MAIN_STAIR_P0,
  MAIN_STAIR_P1,
  MINE_COLLAPSE_X_MIN,
  MOAT_KEG,
  passMission6Petard,
  PETARD_ENCUMBRANCE,
  pickUpMission6Petard,
  plantOrArmMission6Petard,
  RALLY_COOLDOWN,
  rallyMission6Ranks,
  ROPE_SHAFT_P0,
  ROPE_SHAFT_P1,
  ROPE_SHAFT_P2,
  ropeDropMission6,
  createMission6WaveUnits,
  syncMission6BulkheadFromGrid,
  syncMission6CarrierState,
  WEAK_BULKHEAD,
} from "../src/core/mission6.ts";
import { useGameStore } from "../src/store/useGameStore.ts";

console.log("=== TEST MISSION 6: KONTRAMINA (KOŇSKÁ BRÁNA) ===");

// 1. Grid geometry, RoofKind isolation, enclosed gallery vs rain-swept moat & ramparts, & initial squad
{
  const grid = createMission6Grid();
  const units = createMission6Units();

  assert.equal(grid.getRoofKind(), "horse-gate", "Mission 6 grid must use 'horse-gate' roofKind");
  assert.equal(grid.isEnclosedRoofed(12, 0, 14), true, "Subterranean mine gallery (P0) is roofed");
  assert.equal(grid.isEnclosedRoofed(16, 0, 14), true, "Breach chamber (P0) is roofed");
  assert.equal(grid.isEnclosedRoofed(13, 0, 10), false, "Northern outer moat (P0 z<=11) is open to storm rain");
  assert.equal(grid.isEnclosedRoofed(12, 1, 15), false, "Inner retrenchment (P1) is open to storm rain");
  assert.equal(grid.isEnclosedRoofed(9, 2, 13), false, "Bastion watchtower (P2) is open to storm rain");
  assert.equal(isHorseGateRoofed(4, 0, 22), false, "Coordinates outside Horse Gate are unroofed");

  assert.equal(grid.getTile(WEAK_BULKHEAD)?.obstacle, "low_wall", "Weak bulkhead starts intact as low_wall");
  assert.equal(grid.getTile(MOAT_KEG)?.obstacle, "powder_keg", "Moat powder keg placed outside weak bulkhead");
  assert.equal(grid.getTile(BREACH_KEG)?.obstacle, "powder_keg", "Breach powder keg placed on P1 retrenchment");
  assert.ok((grid.getTile({ x: 15, y: 0, z: 14 })?.smokeTurns ?? 0) > 0, "Mine gallery starts smoky near Swedish miners");

  assert.equal(grid.getTile(MAIN_STAIR_P0)?.stairType, "straight_stairs", "Main stair connects P0 and P1");
  assert.equal(grid.getTile(MAIN_STAIR_P1)?.stairType, "straight_stairs", "Main stair head on P1");
  assert.equal(grid.getTile(ROPE_SHAFT_P0)?.walkable, true, "Rope shaft P0 walkable");
  assert.equal(grid.getTile(ROPE_SHAFT_P1)?.walkable, true, "Rope shaft P1 walkable");
  assert.equal(grid.getTile(ROPE_SHAFT_P2)?.walkable, true, "Rope shaft P2 walkable");

  const krystof = units.find((u) => u.id === KRYSTOF_ID)!;
  const ludvik = units.find((u) => u.id === LUDVIK_ID)!;
  const dorota = units.find((u) => u.id === DOROTA_ID)!;
  assert.equal(krystof.pos.y, 1, "Kryštof starts on P1 retrenchment");
  assert.equal(ludvik.pos.y, 1, "Ludvík starts on P1 armory");
  assert.equal(dorota.pos.y, 2, "Dorota starts on P2 bastion watchtower");
  assert.equal(ludvik.meleeWeapon?.id, "bell_crowbar", "Ludvík wields his bell-founder crowbar");
  assert.equal(units.filter((u) => u.faction === "enemy").length, 6, "6 initial Swedish attackers (2 miners, 2 cuirassiers, 2 breachers)");
}

// 2. Mission 3 Silent Battery chronicle bonus (mineLimit 5 vs 4)
{
  const standardClock = initialMission6Clock();
  assert.equal(standardClock.mineLimit, 4, "Default mine limit is 4 turns");

  const silentClock = initialMission6Clock({
    mission1SurvivorId: null,
    oath: null,
    mission3SilentBattery: true,
  });
  assert.equal(silentClock.mineLimit, 5, "Mission 3 Silent Battery chronicle adds +1 turn (mineLimit = 5)");
}

// 3. Petard pickup, encumbrance (-2 movePerAp for non-Kryštof), passing, & drop on carrier death
{
  const units = createMission6Units();
  const clock = initialMission6Clock();

  const ludvikBaseMove = units.find((u) => u.id === LUDVIK_ID)!.movePerAp;
  const krystofBaseMove = units.find((u) => u.id === KRYSTOF_ID)!.movePerAp;

  // Kryštof starts adjacent to BELL_ARMORY (9,1,17) -> can pick up immediately with zero encumbrance
  assert.equal(canPickUpMission6Petard(units.find((u) => u.id === KRYSTOF_ID), clock), true);
  // Test non-Kryštof encumbrance by placing Ludvík adjacent to BELL_ARMORY
  const ludvikAtArmory = units.map((u) =>
    u.id === LUDVIK_ID ? { ...u, pos: { x: 8, y: 1 as const, z: 16 } } : u,
  );
  assert.equal(canPickUpMission6Petard(ludvikAtArmory.find((u) => u.id === LUDVIK_ID), clock), true);
  const picked = pickUpMission6Petard(clock, ludvikAtArmory, LUDVIK_ID);
  assert.equal(picked.ok, true);
  assert.equal(picked.clock.petardCarrierId, LUDVIK_ID);
  assert.equal(
    picked.units.find((u) => u.id === LUDVIK_ID)!.movePerAp,
    ludvikBaseMove - PETARD_ENCUMBRANCE,
    "Non-Kryštof carrier suffers -2 movement encumbrance",
  );

  // Kryštof at (9,1,17) is already adjacent to Ludvík at (8,1,16) -> pass petard
  const adjacentUnits = picked.units;
  const recipient = findMission6PassRecipient(
    adjacentUnits.find((u) => u.id === LUDVIK_ID),
    adjacentUnits,
    picked.clock,
  );
  assert.equal(recipient?.id, KRYSTOF_ID, "Pass prefers adjacent Kryštof");

  const passed = passMission6Petard(picked.clock, adjacentUnits, LUDVIK_ID);
  assert.equal(passed.recipientId, KRYSTOF_ID);
  assert.equal(passed.clock.petardCarrierId, KRYSTOF_ID);
  assert.equal(
    passed.units.find((u) => u.id === LUDVIK_ID)!.movePerAp,
    ludvikBaseMove,
    "Ludvík regains full movement after passing petard",
  );
  assert.equal(
    passed.units.find((u) => u.id === KRYSTOF_ID)!.movePerAp,
    krystofBaseMove,
    "Kryštof carries bronze petard with zero encumbrance",
  );

  // Carrier death automatically drops petard on carrier's tile
  const killedUnits = passed.units.map((u) =>
    u.id === KRYSTOF_ID ? { ...u, alive: false, hp: 0, pos: { x: 12, y: 0 as const, z: 14 } } : u,
  );
  const dropped = syncMission6CarrierState(passed.clock, killedUnits);
  assert.equal(dropped.droppedById, KRYSTOF_ID);
  assert.equal(dropped.clock.petardCarrierId, null);
  assert.deepEqual(dropped.clock.petardPos, { x: 12, y: 0, z: 14 });
}

// 4. Plant & Arm (Ludvík 1-step vs ally 2-step), Brace Tunnel, & Kryštof Rally (+10% aim buff)
{
  const grid = createMission6Grid();
  const baseUnits = createMission6Units();
  const clock = initialMission6Clock();

  // Position Kryštof & Ludvík at BREACH_CHAMBER with petard carried by Kryštof
  const chamberUnits = baseUnits.map((u) => {
    if (u.id === KRYSTOF_ID) return { ...u, pos: { x: 15, y: 0 as const, z: 14 }, ap: 2 };
    if (u.id === LUDVIK_ID) return { ...u, pos: { x: 15, y: 0 as const, z: 15 }, ap: 2 };
    return u;
  });
  const carryingClock = { ...clock, petardCarrierId: KRYSTOF_ID, petardPos: { x: 15, y: 0 as const, z: 14 } };

  assert.equal(canPlantMission6Petard(chamberUnits.find((u) => u.id === KRYSTOF_ID), carryingClock), true);
  const planted = plantOrArmMission6Petard(carryingClock, chamberUnits, KRYSTOF_ID);
  assert.equal(planted.action, "planted");
  assert.equal(planted.clock.petardPlanted, true);
  assert.equal(planted.clock.petardCarrierId, null);
  assert.deepEqual(planted.clock.petardPos, BREACH_CHAMBER);

  // Non-Ludvík (Kryštof) needs 2 arming steps
  assert.equal(canArmMission6Petard(planted.units.find((u) => u.id === KRYSTOF_ID), planted.clock), true);
  const halfArmed = plantOrArmMission6Petard(planted.clock, planted.units, KRYSTOF_ID);
  assert.equal(halfArmed.action, "arm_step");
  assert.equal(halfArmed.clock.petardFuseProgress, 1);
  assert.equal(halfArmed.clock.petardArmed, false);

  // Ludvík arms from 0 -> 2 in a single 1-AP step!
  const ludvikArmed = plantOrArmMission6Petard(planted.clock, planted.units, LUDVIK_ID);
  assert.equal(ludvikArmed.action, "armed");
  assert.equal(ludvikArmed.clock.petardArmed, true);
  assert.equal(ludvikArmed.clock.detonationCountdown, 1);

  // Ludvík's Brace Tunnel lowers mineProgress by 1 once per turn
  const stressedClock = { ...clock, mineProgress: 2 };
  assert.equal(canBraceMission6Tunnel(chamberUnits.find((u) => u.id === LUDVIK_ID), stressedClock), true);
  const braced = braceMission6Tunnel(stressedClock, chamberUnits, LUDVIK_ID);
  assert.equal(braced.ok, true);
  assert.equal(braced.clock.mineProgress, 1);
  assert.equal(braced.clock.braceUsedThisTurn, true);
  assert.equal(canBraceMission6Tunnel(braced.units.find((u) => u.id === LUDVIK_ID), braced.clock), false);

  // Kryštof's Rally Ranks clears isShaken, sets rallyBuffTurns = 1 (+10% hit chance), and puts Rally on cooldown
  const shakenUnits = baseUnits.map((u) =>
    u.id === LUDVIK_ID ? { ...u, isShaken: true } : u,
  );
  assert.equal(canRallyMission6Ranks(shakenUnits.find((u) => u.id === KRYSTOF_ID), clock), true);
  const rallied = rallyMission6Ranks(clock, shakenUnits, KRYSTOF_ID);
  assert.ok(rallied.affectedCount >= 2, "Rally affects Kryštof and nearby Ludvík");
  assert.equal(rallied.clock.rallyCooldownTurns, RALLY_COOLDOWN);
  assert.equal(rallied.units.find((u) => u.id === LUDVIK_ID)!.isShaken, false);
  assert.equal(rallied.units.find((u) => u.id === LUDVIK_ID)!.rallyBuffTurns, 1);

  // Verify +10% rally modifier inside CombatSystem.calculateShot
  const shooter = rallied.units.find((u) => u.id === KRYSTOF_ID)!;
  const unbuffedShooter = { ...shooter, rallyBuffTurns: 0 };
  const target = rallied.units.find((u) => u.id === "enemy-cuirassier-1")!;
  const buffedShot = calculateShot(grid, shooter, target, "clear");
  const normalShot = calculateShot(grid, unbuffedShooter, target, "clear");
  assert.ok(
    buffedShot.hitModifiers.some((m) => m.value === 10),
    "Rallied unit receives +10% accuracy modifier",
  );
  assert.equal(
    buffedShot.hitChance,
    Math.min(100, normalShot.hitChance + 10),
    "Final hit chance increases by +10% while rallied",
  );

  // Player turn closure ticks cooldown & clears rallyBuffTurns + braceUsedThisTurn
  const closedPlayer = closeMission6PlayerTurn(
    { ...rallied.clock, braceUsedThisTurn: true },
    rallied.units,
  );
  assert.equal(closedPlayer.clock.rallyCooldownTurns, RALLY_COOLDOWN - 1);
  assert.equal(closedPlayer.clock.braceUsedThisTurn, false);
  assert.equal(closedPlayer.units.find((u) => u.id === LUDVIK_ID)!.rallyBuffTurns, 0);
}

// 5. Dorota's Rope Drop & Bulkhead Breach / Blast Venting
{
  const grid = createMission6Grid();
  const units = createMission6Units();
  const clock = initialMission6Clock();

  // Place Dorota at ROPE_SHAFT_P2 (9, 2, 14) -> can drop to P1 or P0
  const dorotaOnShaftUnits = units.map((u) =>
    u.id === DOROTA_ID ? { ...u, pos: { ...ROPE_SHAFT_P2 } } : u,
  );
  const dorota = dorotaOnShaftUnits.find((u) => u.id === DOROTA_ID)!;
  const targets = getMission6RopeTargets(grid, dorota, dorotaOnShaftUnits);
  assert.deepEqual(targets, [0, 1], "Dorota at P2 rope shaft can reach P0 and P1");

  const droppedToP0 = ropeDropMission6(grid, clock, dorotaOnShaftUnits, DOROTA_ID, 0);
  assert.equal(droppedToP0.destFloor, 0);
  assert.deepEqual(droppedToP0.units.find((u) => u.id === DOROTA_ID)!.pos, ROPE_SHAFT_P0);

  // Bulkhead breach by player action clears all subterranean smoke
  const nearBulkheadUnits = units.map((u) =>
    u.id === LUDVIK_ID ? { ...u, pos: { x: 13, y: 0 as const, z: 13 }, ap: 2 } : u,
  );
  assert.equal(canBreachMission6Bulkhead(grid, nearBulkheadUnits.find((u) => u.id === LUDVIK_ID), clock), true);
  const breached = breachMission6Bulkhead(grid, clock, nearBulkheadUnits, LUDVIK_ID);
  assert.equal(breached.ok, true);
  assert.equal(breached.clock.bulkheadBreached, true);
  assert.ok(breached.clearedSmokeTiles > 0, "Breaching bulkhead vents initial gallery smoke");
  assert.equal(grid.getTile(WEAK_BULKHEAD)?.obstacle, "none");
  assert.equal(grid.getTile(WEAK_BULKHEAD)?.walkable, true);

  // Explosive destruction sync (e.g. shooting MOAT_KEG) also vents smoke via syncMission6BulkheadFromGrid
  const grid2 = createMission6Grid();
  grid2.setObstacle(WEAK_BULKHEAD, "none");
  const syncedVent = syncMission6BulkheadFromGrid(grid2, clock);
  assert.equal(syncedVent.newlyBreached, true);
  assert.ok(syncedVent.clearedSmokeTiles > 0);
  assert.equal(syncedVent.clock.bulkheadBreached, true);
  for (const t of grid2.getAllTiles()) {
    if (isInMission6MineGallery(t.coord)) {
      assert.equal(t.smokeTurns, 0, "All mine gallery tiles must be smoke-free after venting");
    }
  }
}

// 6. Countermine detonation, safe evacuation boundary, round 3 wave, AI & all victory/defeat states
{
  const grid = createMission6Grid();
  const units = createMission6Units();

  // Safe boundary checks
  assert.equal(isSafeFromCountermineCollapse({ x: 10, y: 0, z: 15 }), true, "Main stair P0 (x=10) is safe");
  assert.equal(isSafeFromCountermineCollapse(ROPE_SHAFT_P0), true, "Rope shaft P0 (x=9) is safe");
  assert.equal(isSafeFromCountermineCollapse({ x: MINE_COLLAPSE_X_MIN, y: 0, z: 14 }), false, "x=11 in P0 collapses");
  assert.equal(isSafeFromCountermineCollapse({ x: 15, y: 1, z: 14 }), true, "P1 retrenchment is safe");

  // Armed petard detonates on Swedish turn closure, burying miners in P0 x>=11 while sparing evacuated defenders
  const armedClock = {
    ...initialMission6Clock(),
    petardPlanted: true,
    petardArmed: true,
    petardFuseProgress: 2,
    detonationCountdown: 1,
  };
  const evacuatedUnits = units.map((u) =>
    u.id === LUDVIK_ID ? { ...u, pos: { ...MAIN_STAIR_P0 } } : u,
  );
  const det = closeMission6SwedishTurn(grid, armedClock, evacuatedUnits);
  assert.equal(det.detonatedNow, true);
  assert.equal(det.clock.counterMineDetonated, true);
  assert.ok(det.collapseVictimIds.includes("enemy-miner-1"), "Swedish miner 1 buried by countermine");
  assert.ok(det.collapseVictimIds.includes("enemy-miner-2"), "Swedish miner 2 buried by countermine");
  assert.equal(det.units.find((u) => u.id === LUDVIK_ID)!.alive, true, "Defender at x=10 stair survives");
  assert.equal(grid.getTile(BREACH_CHAMBER)?.damageLevel, 2, "Breach chamber scorched by countermine");

  const sealedJudgement = judgeMission6(det.clock, det.units);
  assert.equal(sealedJudgement.outcome, "victory");
  assert.equal(sealedJudgement.victoryReason, "countermine_sealed");

  // Victory by breach_held (all enemies eliminated before detonation)
  const noEnemies = units.map((u) => (u.faction === "enemy" ? { ...u, alive: false, hp: 0 } : u));
  const heldJudgement = judgeMission6(initialMission6Clock(), noEnemies);
  assert.equal(heldJudgement.outcome, "victory");
  assert.equal(heldJudgement.victoryReason, "breach_held");

  // Defeat by wall_collapsed
  const collapsedClock = { ...initialMission6Clock(), mineProgress: 4, mineLimit: 4 };
  assert.equal(judgeMission6(collapsedClock, units).loss, "wall_collapsed");

  // Defeat by krystof fallen
  const krystofDead = units.map((u) => (u.id === KRYSTOF_ID ? { ...u, alive: false, hp: 0 } : u));
  assert.equal(judgeMission6(initialMission6Clock(), krystofDead).loss, "krystof");

  // Defeat by wiped
  const allDead = units.map((u) => (u.faction === "player" ? { ...u, alive: false, hp: 0 } : u));
  assert.equal(judgeMission6(initialMission6Clock(), allDead).loss, "wiped");

  // Round 3 breach wave spawns 2 reinforcements
  const wave = createMission6WaveUnits(createMission6Grid(), units);
  assert.equal(wave.length, 2, "Round 3 breach wave spawns 2 reinforcements");
  assert.ok(wave.every((w) => w.pos.y === 1 && w.faction === "enemy"));

  // Mission 6 AI: miner pushed out of work zone rushes back to BREACH_CHAMBER; cuirassier advances toward MAIN_STAIR_P1
  const aiGrid = createMission6Grid();
  const pushedMiner = {
    ...units.find((u) => u.id === "enemy-miner-1")!,
    pos: { x: 12, y: 0 as const, z: 14 },
  };
  const minerDecision = computeMission6Ai(
    aiGrid,
    pushedMiner,
    units.map((u) => (u.id === pushedMiner.id ? pushedMiner : u)),
  );
  assert.ok(minerDecision.movePath.length > 0, "Pushed miner moves back toward breach chamber");
  assert.ok(
    minerDecision.movePath[minerDecision.movePath.length - 1]!.x > pushedMiner.pos.x,
    "Pushed miner moves eastward toward x=15..17 work zone",
  );

  const cuirassier = units.find((u) => u.id === "enemy-cuirassier-1")!;
  const cuirDecision = computeMission6Ai(aiGrid, cuirassier, units);
  assert.ok(cuirDecision.movePath.length > 0, "Cuirassier advances across retrenchment");
  const cuirDest = cuirDecision.movePath[cuirDecision.movePath.length - 1]!;
  const beforeDist =
    Math.abs(cuirassier.pos.x - MAIN_STAIR_P1.x) + Math.abs(cuirassier.pos.z - MAIN_STAIR_P1.z);
  const afterDist =
    Math.abs(cuirDest.x - MAIN_STAIR_P1.x) + Math.abs(cuirDest.z - MAIN_STAIR_P1.z);
  assert.ok(
    afterDist < beforeDist,
    "Cuirassier closes Manhattan distance toward main stairhead (10,1,15)",
  );
}

// 7. Full Zustand Store integration
{
  const store = useGameStore.getState();
  store.beginScenario("mission6");
  const s0 = useGameStore.getState();
  assert.equal(s0.scenario, "mission6");
  assert.equal(s0.weather, "rain");
  assert.equal(s0.fogOfWarEnabled, false);
  assert.equal(s0.activeFloor, 1);
  assert.equal(s0.selectedUnitId, KRYSTOF_ID);
  assert.ok(s0.m6);
  assert.deepEqual(s0.m6.petardPos, BELL_ARMORY);

  // Kryštof uses Rally Ranks through store, then picks up the adjacent Bell Petard
  s0.rallyMission6Ranks();
  const s1 = useGameStore.getState();
  assert.equal(s1.m6!.rallyCooldownTurns, RALLY_COOLDOWN);
  assert.equal(s1.units.find((u) => u.id === KRYSTOF_ID)!.ap, 1);

  useGameStore.getState().pickUpMission6Petard();
  const s2 = useGameStore.getState();
  assert.equal(s2.m6!.petardCarrierId, KRYSTOF_ID);

  // Move Dorota onto ROPE_SHAFT_P2 and drop to P0 through store
  useGameStore.setState((s) => ({
    units: s.units.map((u) =>
      u.id === DOROTA_ID ? { ...u, pos: { ...ROPE_SHAFT_P2 }, ap: 2 } : u,
    ),
    selectedUnitId: DOROTA_ID,
  }));
  useGameStore.getState().ropeDropMission6(0);
  const s3 = useGameStore.getState();
  assert.deepEqual(s3.units.find((u) => u.id === DOROTA_ID)!.pos, ROPE_SHAFT_P0);
  assert.equal(s3.activeFloor, 0, "Rope drop updates activeFloor to destination floor");

  // Clean up back to mission1
  useGameStore.getState().beginScenario("mission1");
}

console.log("✓ All Mission 6 (Kontramina) simulation, combat, AI, and store tests passed!");
