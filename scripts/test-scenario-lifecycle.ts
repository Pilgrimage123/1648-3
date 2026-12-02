/**
 * Scenario Lifecycle & Transition Test
 * scripts/test-scenario-lifecycle.ts
 *
 * Validates full scenario switching between Mission 1 and Mission 2,
 * ensuring no state desynchronization, roof mask corruption, or tutorial leak occurs.
 */

import assert from "node:assert";
import { ONDREJ_ID, PLACHY_ID, ROPE, WINDLASS } from "../src/core/mission2.ts";
import { useGameStore } from "../src/store/useGameStore.ts";

console.log("=== TEST SCENARIO LIFECYCLE & TRANSITIONS ===");

const store = useGameStore.getState();

// 1. Initial State: Mission 1
assert.strictEqual(store.scenario, "mission1");
assert.strictEqual(store.guidedTutorial.enabled, true);
assert.strictEqual(store.guidedTutorial.currentStep, "step_1_matej_move");
assert.strictEqual(store.grid.isEnclosedRoofed(10, 1, 22), true, "Palace interior is roofed");
assert.strictEqual(store.grid.isEnclosedRoofed(5, 0, 10), false, "Garden parterre is unroofed");

// 2. Transition to Mission 2
store.beginScenario("mission2");
const m2Store = useGameStore.getState();
assert.strictEqual(m2Store.scenario, "mission2");
assert.strictEqual(m2Store.guidedTutorial.enabled, false, "Guided tutorial must be disabled in Mission 2");
assert.strictEqual(m2Store.guidedTutorial.dismissed, true, "Guided tutorial must be dismissed in Mission 2");
assert.strictEqual(m2Store.tutorialDismissed, true);
assert.strictEqual(m2Store.activeFloor, 2);
assert.strictEqual(m2Store.selectedUnitId, PLACHY_ID);
assert.ok(m2Store.m2, "Mission 2 clock must be initialized");
assert.strictEqual(m2Store.m2.seated, false);
assert.strictEqual(m2Store.m2.pawlUnpinned, false);

// Roof mask check for Mission 2 (Bridge Tower)
assert.strictEqual(m2Store.grid.isEnclosedRoofed(5, 0, 14), false, "Bridge deck is open to weather");
assert.strictEqual(m2Store.grid.isEnclosedRoofed(14, 0, 14), true, "Bridge tower gateway vault is roofed");
assert.strictEqual(m2Store.grid.isEnclosedRoofed(11, 1, 14), true, "Windlass hall is roofed");

// Test pawl unpinning action guard
const ondrej = m2Store.units.find((u) => u.id === ONDREJ_ID)!;
assert.ok(ondrej, "Ondřej must exist in Mission 2");

// Move Ondrej to windlass position directly in store
useGameStore.setState((s) => ({
  units: s.units.map((u) => (u.id === ONDREJ_ID ? { ...u, pos: { ...WINDLASS }, ap: 2 } : u)),
  selectedUnitId: ONDREJ_ID,
}));

// Unpin pawl once
useGameStore.getState().unpinWindlassPawl();
const afterUnpin1 = useGameStore.getState();
assert.strictEqual(afterUnpin1.m2!.windlassArmed, true, "Windlass must be armed after unpin action");
const ondrejAp1 = afterUnpin1.units.find((u) => u.id === ONDREJ_ID)!.ap;
assert.strictEqual(ondrejAp1, 1, "Unpinning consumes 1 AP");

// Unpin pawl a second time on the same turn - should be blocked by guard and NOT consume another AP
useGameStore.getState().unpinWindlassPawl();
const afterUnpin2 = useGameStore.getState();
const ondrejAp2 = afterUnpin2.units.find((u) => u.id === ONDREJ_ID)!.ap;
assert.strictEqual(ondrejAp2, 1, "Duplicate unpin in same turn must not consume AP");

// Complete enemy turn to finish pawl unpinning
useGameStore.setState((s) => ({
  m2: { ...s.m2!, pawlUnpinned: true },
}));

// Position Plachy at rope and sever rope
useGameStore.setState((s) => ({
  units: s.units.map((u) => (u.id === PLACHY_ID ? { ...u, pos: { ...ROPE }, ap: 2 } : u)),
  selectedUnitId: PLACHY_ID,
}));

useGameStore.getState().severPortcullisRope();
const afterSever = useGameStore.getState();
assert.strictEqual(afterSever.m2!.ropeSevered, true, "Rope must be severed");
assert.strictEqual(afterSever.m2!.seated, true, "Portcullis must be seated");
assert.strictEqual(afterSever.outcome, "victory", "Mission 2 must be won upon severing rope");
assert.strictEqual(afterSever.victoryReason, "portcullis");

// 3. Transition back to Mission 1
store.beginScenario("mission1");
const m1Restored = useGameStore.getState();
assert.strictEqual(m1Restored.scenario, "mission1");
assert.strictEqual(m1Restored.guidedTutorial.enabled, true, "Guided tutorial must be restored for Mission 1");
assert.strictEqual(m1Restored.guidedTutorial.currentStep, "step_1_matej_move");
assert.strictEqual(m1Restored.guidedTutorial.dismissed, false);
assert.strictEqual(m1Restored.selectedUnitId, "player-jan-matej");
assert.strictEqual(m1Restored.activeFloor, 1);
assert.strictEqual(m1Restored.outcome, "ongoing");

// Roof mask check restored for Grand Priory Palace
assert.strictEqual(useGameStore.getState().grid.isEnclosedRoofed(10, 1, 22), true, "Palace interior is roofed again");
assert.strictEqual(useGameStore.getState().grid.isEnclosedRoofed(5, 0, 10), false, "Garden is unroofed again");

// 4. Mission 3, then back through Mission 2 to the Priory. The yard mask must not stick.
// Also verify oath resets when transitioning out of Mission 2 -> Mission 3.
useGameStore.setState({ oath: { havel: "accept", ondrej: "refuse" } });
store.beginScenario("mission3");
const yard = useGameStore.getState();
assert.strictEqual(yard.scenario, "mission3");
assert.strictEqual(yard.weather, "rain");
assert.strictEqual(yard.activeFloor, 0);
assert.strictEqual(yard.fogOfWarEnabled, false);
assert.strictEqual(yard.oath, null, "Mission 3 reset must clear transient oath");
assert.ok(yard.m3, "Mission 3 clock must be initialized");
assert.ok(yard.units.some((unit) => unit.id === "player-havel"));
assert.ok(yard.units.some((unit) => unit.id === "player-ondrej"));
assert.strictEqual(yard.grid.isEnclosedRoofed(14, 0, 8), true, "Powder store is roofed");
assert.strictEqual(yard.grid.isEnclosedRoofed(10, 1, 22), false, "Priory coordinate is not roofed by the yard mask");

store.beginScenario("mission2");
assert.strictEqual(useGameStore.getState().m3, null, "Mission 2 reset clears the yard clock");
assert.strictEqual(useGameStore.getState().grid.isEnclosedRoofed(14, 0, 14), true, "Bridge tower gateway is roofed again");
assert.strictEqual(useGameStore.getState().grid.isEnclosedRoofed(5, 0, 14), false, "Bridge deck is open again");

store.beginScenario("mission4");
const mill = useGameStore.getState();
assert.strictEqual(mill.scenario, "mission4");
assert.strictEqual(mill.weather, "fog");
assert.strictEqual(mill.activeFloor, 0);
assert.strictEqual(mill.m3, null, "Mission 4 reset clears the yard clock");
assert.ok(mill.m4, "Mission 4 clock must be initialized");
assert.strictEqual(mill.grid.getRoofKind(), "mill");
assert.strictEqual(mill.grid.isEnclosedRoofed(14, 0, 12), true, "Millhouse ground floor is roofed");
assert.strictEqual(mill.grid.isEnclosedRoofed(15, 2, 15), false, "Water-tower crown is open sky");
assert.strictEqual(mill.grid.isEnclosedRoofed(10, 1, 22), false, "Priory coordinate is not roofed by mill mask");

store.beginScenario("mission5");
const klem = useGameStore.getState();
assert.strictEqual(klem.scenario, "mission5");
assert.strictEqual(klem.weather, "clear");
assert.strictEqual(klem.activeFloor, 2);
assert.strictEqual(klem.fogOfWarEnabled, true);
assert.strictEqual(klem.m4, null, "Mission 5 reset clears the mill clock");
assert.ok(klem.m5, "Mission 5 clock must be initialized");
assert.strictEqual(klem.grid.getRoofKind(), "klementinum");
assert.strictEqual(klem.grid.isEnclosedRoofed(11, 0, 20), true, "Printing shop ground floor is roofed");
assert.strictEqual(klem.grid.isEnclosedRoofed(12, 0, 13), false, "Klementinum central courtyard shaft is open sky");
assert.strictEqual(klem.grid.isEnclosedRoofed(12, 2, 16), false, "Observatory (P2) is open sky");
assert.strictEqual(klem.grid.isEnclosedRoofed(4, 0, 25), false, "Priory exterior coordinate is not roofed by Klementinum mask");

store.beginScenario("mission6");
const horseGate = useGameStore.getState();
assert.strictEqual(horseGate.scenario, "mission6");
assert.strictEqual(horseGate.weather, "rain");
assert.strictEqual(horseGate.activeFloor, 1);
assert.strictEqual(horseGate.fogOfWarEnabled, false);
assert.strictEqual(horseGate.m5, null, "Mission 6 reset clears the Klementinum clock");
assert.ok(horseGate.m6, "Mission 6 clock must be initialized");
assert.strictEqual(horseGate.grid.getRoofKind(), "horse-gate");
assert.strictEqual(horseGate.grid.isEnclosedRoofed(12, 0, 14), true, "Subterranean mine gallery (P0) is roofed");
assert.strictEqual(horseGate.grid.isEnclosedRoofed(13, 0, 10), false, "Northern outer moat is open to storm rain");
assert.strictEqual(horseGate.grid.isEnclosedRoofed(12, 1, 15), false, "Retrenchment P1 is open to storm rain");
assert.strictEqual(horseGate.grid.isEnclosedRoofed(9, 2, 13), false, "Watchtower P2 is open to storm rain");

store.beginScenario("mission7");
const library = useGameStore.getState();
assert.strictEqual(library.scenario, "mission7");
assert.strictEqual(library.weather, "clear");
assert.strictEqual(library.activeFloor, 1);
assert.strictEqual(library.fogOfWarEnabled, false);
assert.strictEqual(library.m6, null, "Mission 7 reset clears the Horse Gate clock");
assert.ok(library.m7, "Mission 7 clock must be initialized");
assert.strictEqual(library.grid.getRoofKind(), "klementinum-library");
assert.strictEqual(library.grid.isEnclosedRoofed(11, 0, 12), true, "Baroque library nave (P0) is roofed");
assert.strictEqual(library.grid.isEnclosedRoofed(5, 1, 13), true, "Scholars' gallery (P1) is roofed");
assert.strictEqual(library.grid.isEnclosedRoofed(11, 2, 12), true, "Fresco ceiling catwalk (P2) is roofed");
assert.strictEqual(library.grid.isEnclosedRoofed(11, 0, 3), false, "North portal exterior court is unroofed");

store.beginScenario("mission1");
const afterYard = useGameStore.getState();
assert.strictEqual(afterYard.scenario, "mission1");
assert.strictEqual(afterYard.m3, null, "Mission 1 reset clears the yard clock");
assert.strictEqual(afterYard.m4, null, "Mission 1 reset clears the mill clock");
assert.strictEqual(afterYard.m5, null, "Mission 1 reset clears the Klementinum clock");
assert.strictEqual(afterYard.m6, null, "Mission 1 reset clears the Horse Gate clock");
assert.strictEqual(afterYard.m7, null, "Mission 1 reset clears the Baroque Library clock");
assert.strictEqual(afterYard.grid.isEnclosedRoofed(10, 1, 22), true, "Palace interior survived all 7 missions");
assert.strictEqual(afterYard.grid.isEnclosedRoofed(5, 0, 10), false, "Garden tile matches Mission 1 after all 7 missions");

console.log("✓ All scenario lifecycle and transition checks passed cleanly!");
