import test from "node:test";
import assert from "node:assert/strict";
import {
  createSwedishRigState,
  evaluateFireSequence,
  getAllSwedishProfiles,
  resolveSwedishProfile,
  resolveUsesFurketa,
  solveTwoBoneIK,
  stepSwedishRig,
  type SwedishAnimInput,
} from "./swedishRig2D";

function baseInput(overrides: Partial<SwedishAnimInput> = {}): SwedishAnimInput {
  return {
    isMoving: false,
    isOverwatch: false,
    isReloading: false,
    inCover: false,
    isDead: false,
    hasFurketa: false,
    fireElapsedSec: null,
    fireKind: "recoil",
    fireMisfired: false,
    hitElapsedSec: null,
    collapseElapsedSec: null,
    windStrength: 1.0,
    ...overrides,
  };
}

test("resolves distinct historically authentic 1648 Swedish profiles distinguishing modern M1624 offhand muskets (no furketa) from heavy furketa muskets", () => {
  const odowalsky = resolveSwedishProfile("trooper", "enemy-odowalsky", "mission1", "enemy");
  assert.ok(odowalsky);
  assert.equal(odowalsky.id, "odowalsky_officer");
  assert.equal(odowalsky.isBuffLeather, true);
  assert.equal(odowalsky.headgear, "zischagge");
  assert.equal(odowalsky.footwear, "riding_boots");
  assert.equal(odowalsky.hasCuirass, true);
  assert.equal(resolveUsesFurketa(odowalsky, false), false);
  assert.ok(odowalsky.sash);

  // Yellow Brigade Royal Guard: modernized lightened M1624 musket WITHOUT furketa + waist patronkök
  const royalMusketeer = resolveSwedishProfile("trooper", "enemy-musketeer", "mission1", "enemy");
  assert.ok(royalMusketeer);
  assert.equal(royalMusketeer.id, "yellow_brigade");
  assert.equal(royalMusketeer.headgear, "slokhatt");
  assert.equal(royalMusketeer.primaryWeapon, "light_musket");
  assert.equal(royalMusketeer.hasCartridgeBox, true);
  assert.equal(royalMusketeer.usesPaperCartridges, true);
  assert.equal(resolveUsesFurketa(royalMusketeer, false), false);
  assert.equal(royalMusketeer.footwear, "skor");

  // Explicit supportsRestFork override enables furketa even on a light_musket profile
  assert.equal(resolveUsesFurketa(royalMusketeer, true), true);

  // Blue Brigade: transitional 1648 infantry — modern lightened M1624 WITHOUT furketa, bandolier + cloak
  const gardenMusketeer = resolveSwedishProfile(
    "trooper",
    "enemy-garden-musketeer",
    "mission1",
    "enemy",
  );
  assert.ok(gardenMusketeer);
  assert.equal(gardenMusketeer.id, "blue_brigade");
  assert.equal(gardenMusketeer.primaryWeapon, "light_musket");
  assert.equal(resolveUsesFurketa(gardenMusketeer, false), false);
  assert.equal(gardenMusketeer.hasCloak, true);
  assert.equal(gardenMusketeer.hasBandolier, true);
  assert.equal(gardenMusketeer.hasCartridgeBox, true);

  // Belvedere parapet marksman: older heavy long-barrel matchlock WITH furketa & 12 Apostles
  const belvedereVeteran = resolveSwedishProfile(
    "trooper",
    "enemy-sniper-roof",
    "mission1",
    "enemy",
  );
  assert.ok(belvedereVeteran);
  assert.equal(belvedereVeteran.id, "belvedere_heavy_musketeer");
  assert.equal(belvedereVeteran.headgear, "karpus");
  assert.equal(belvedereVeteran.primaryWeapon, "heavy_musket_furketa");
  assert.equal(resolveUsesFurketa(belvedereVeteran, false), true);
  assert.equal(belvedereVeteran.hasBandolier, true);
  assert.ok(belvedereVeteran.apostleCount >= 11 && belvedereVeteran.apostleCount <= 12);

  // Mission 3 Green veteran bearer & Carolean sentry use modern M1624 without furketa
  const m3Bearer = resolveSwedishProfile("trooper", "enemy-bearer-1", "mission3", "enemy");
  assert.ok(m3Bearer);
  assert.equal(m3Bearer.id, "green_veteran");
  assert.equal(m3Bearer.primaryWeapon, "light_musket");
  assert.equal(resolveUsesFurketa(m3Bearer, false), false);

  const m3Sentry = resolveSwedishProfile("trooper", "enemy-sentry-1", "mission3", "enemy");
  assert.ok(m3Sentry);
  assert.equal(m3Sentry.id, "m3_carolean");
  assert.equal(m3Sentry.primaryWeapon, "light_musket");
  assert.equal(m3Sentry.hasCartridgeBox, true);
  assert.equal(resolveUsesFurketa(m3Sentry, false), false);

  const vanguardPikeman = resolveSwedishProfile(
    "trooper",
    "enemy-reinforcement-vanguard",
    "mission1",
    "enemy",
  );
  assert.ok(vanguardPikeman);
  assert.equal(vanguardPikeman.id, "red_pikeman");
  assert.equal(vanguardPikeman.headgear, "morion");
  assert.equal(vanguardPikeman.hasCuirass, true);
  assert.equal(vanguardPikeman.hasTassets, true);
  assert.equal(vanguardPikeman.primaryWeapon, "pike_and_musket");
  assert.equal(resolveUsesFurketa(vanguardPikeman, false), false);

  const gunner = resolveSwedishProfile("trooper", "enemy-gunner", "mission3", "enemy");
  assert.ok(gunner);
  assert.equal(gunner.id, "artillery_constable");
  assert.equal(gunner.hasLeatherApron, true);
  assert.equal(gunner.hasToolSatchel, true);
  assert.equal(gunner.primaryWeapon, "constable_luntstock");

  const harrier = resolveSwedishProfile("ranger", "enemy-harrier-1", "mission2", "enemy");
  assert.ok(harrier);
  assert.equal(harrier.id, "m2_harrier");

  const occultist = resolveSwedishProfile("sectoid", "enemy-occultist", "mission2", "enemy");
  assert.ok(occultist);
  assert.equal(occultist.id, "m2_occultist");

  // Prague 1648 Defenders resolve to historically authentic 2D skeletal profiles:
  // 1. Marshal Rudolf Count Colloredo: caught asleep in his white linen nightshirt (noční košile),
  //    crimson velvet nightcap & slippers, Maltese Grand Prior cross, walking cane + wheellock pistol, and Lützen limp!
  const colloredo = resolveSwedishProfile("commander", "player-colloredo", "mission1", "player");
  assert.ok(colloredo);
  assert.equal(colloredo.id, "colloredo_marshal");
  assert.equal(colloredo.faction, "player");
  assert.equal(colloredo.garmentCut, "nightshirt");
  assert.equal(colloredo.headgear, "nightcap");
  assert.equal(colloredo.footwear, "night_slippers");
  assert.equal(colloredo.primaryWeapon, "colloredo_cane_pistol");
  assert.equal(colloredo.hasMalteseCross, true);
  assert.equal(colloredo.hasLimp, true);
  assert.equal(colloredo.hasParchmentScroll, true);
  assert.equal(resolveUsesFurketa(colloredo, false), false);

  // 2. Jan Matěj (Valet): ochre buff-leather kolet, half-cuirass, gorget, dragoon carbine & valet cleaver
  const janMatej = resolveSwedishProfile("ranger", "player-jan-matej", "mission1", "player");
  assert.ok(janMatej);
  assert.equal(janMatej.id, "jan_matej_valet");
  assert.equal(janMatej.faction, "player");
  assert.equal(janMatej.isBuffLeather, true);
  assert.equal(janMatej.hasCuirass, true);
  assert.equal(janMatej.hasGorget, true);
  assert.equal(janMatej.primaryWeapon, "officer_carbine");
  assert.equal(janMatej.sidearm, "cleaver");

  // 3. Václav z Michalovic (Scribe & Student): academic coat, captured lightened Swedish M1624 WITHOUT furketa
  const vaclav = resolveSwedishProfile("sniper", "player-vaclav-michalovic", "mission1", "player");
  assert.ok(vaclav);
  assert.equal(vaclav.id, "vaclav_scribe");
  assert.equal(vaclav.primaryWeapon, "light_musket");
  assert.equal(vaclav.hasCartridgeBox, true);
  assert.equal(vaclav.hasParchmentScroll, true);
  assert.equal(resolveUsesFurketa(vaclav, false), false);

  // 4. Brother Bartoloměj (Maltese Master Armorer): 3/4 armor with Maltese cross & heavy matchlock WITH furketa
  const bartolomej = resolveSwedishProfile("ranger", "player-bartolomej", "mission1", "player");
  assert.ok(bartolomej);
  assert.equal(bartolomej.id, "bartolomej_armorer");
  assert.equal(bartolomej.hasCuirass, true);
  assert.equal(bartolomej.hasTassets, true);
  assert.equal(bartolomej.hasMalteseCross, true);
  assert.equal(bartolomej.primaryWeapon, "heavy_musket_furketa");
  assert.equal(resolveUsesFurketa(bartolomej, false), true);

  // 5. Father Jiří Plachý S.J.: towering (~2m) Jesuit in black cassock (sutana), steel gorget, 4-ridged biretta, crucifix & pistol
  const plachy = resolveSwedishProfile("commander", "player-plachy", "mission2", "player");
  assert.ok(plachy);
  assert.equal(plachy.id, "plachy_jesuit");
  assert.equal(plachy.garmentCut, "jesuit_cassock");
  assert.equal(plachy.headgear, "jesuit_biretta");
  assert.equal(plachy.hasGorget, true);
  assert.equal(plachy.primaryWeapon, "plachy_crucifix_pistol");
  assert.ok((plachy.heightScale ?? 1) > 1.04);

  // 6. Havel Řezáč (Old Town Butchers' Guild): blood-stained butcher's apron, burgher hat, cleaver & pistol
  const havel = resolveSwedishProfile("ranger", "player-havel", "mission2", "player");
  assert.ok(havel);
  assert.equal(havel.id, "havel_butcher");
  assert.equal(havel.hasButcherApron, true);
  assert.equal(havel.headgear, "burgher_hat");
  assert.equal(havel.primaryWeapon, "havel_cleaver_pistol");

  // 7. Ondřej Štěrba (Nocturnal Rope Scout): coiled climbing rope across chest, dagger & pistol
  const ondrej = resolveSwedishProfile("sniper", "player-ondrej", "mission2", "player");
  assert.ok(ondrej);
  assert.equal(ondrej.id, "ondrej_thief");
  assert.equal(ondrej.hasCoiledRope, true);
  assert.equal(ondrej.primaryWeapon, "ondrej_knife_pistol");

  // 8. Žák Klementina (Student Legionnaire): academic coat, student hat with Bohemian cockade, rapier & pistol
  const student = resolveSwedishProfile("trooper", "player-zak-1", "mission2", "player");
  assert.ok(student);
  assert.equal(student.id, "klementinum_student");
  assert.equal(student.headgear, "student_hat");
  assert.equal(student.primaryWeapon, "student_pistol");

  // 9. Mission 6 (Kontramina) defenders & Swedish sappers/cuirassiers
  const krystof = resolveSwedishProfile("commander", "player-krystof", "mission6", "player");
  assert.equal(krystof?.id, "krystof_captain");
  const ludvik = resolveSwedishProfile("ranger", "player-ludvik", "mission6", "player");
  assert.equal(ludvik?.id, "ludvik_bellfounder");
  const dorota = resolveSwedishProfile("sniper", "player-dorota", "mission6", "player");
  assert.equal(dorota?.id, "dorota_raftswoman");
  const m6Miner = resolveSwedishProfile("ranger", "enemy-miner-1", "mission6", "enemy");
  assert.equal(m6Miner?.id, "m6_miner");
  const m6Cuirassier = resolveSwedishProfile("trooper", "enemy-cuirassier-1", "mission6", "enemy");
  assert.equal(m6Cuirassier?.id, "m6_cuirassier");

  // 10. Mission 7 (Knihovna věků) defenders & Queen Christina's book-looting detachment
  const balbin = resolveSwedishProfile("commander", "player-balbin", "mission7", "player");
  assert.equal(balbin?.id, "balbin_scholar");
  assert.equal(balbin?.garmentCut, "jesuit_cassock");
  assert.equal(balbin?.headgear, "jesuit_biretta");
  assert.equal(balbin?.hasGorget, false);
  const kaspar = resolveSwedishProfile("ranger", "player-kaspar", "mission7", "player");
  assert.equal(kaspar?.id, "kaspar_bookbinder");
  assert.equal(kaspar?.hasLeatherApron, true);
  assert.equal(kaspar?.garmentCut, "artisan_civilian");
  assert.equal(kaspar?.headgear, "artisan_cap");
  assert.equal(kaspar?.hasGorget, false);
  const veronika = resolveSwedishProfile("sniper", "player-veronika", "mission7", "player");
  assert.equal(veronika?.id, "veronika_marksman");
  assert.equal(veronika?.garmentCut, "baroque_gown_burgher");
  assert.equal(veronika?.headgear, "baroque_bonnet");
  assert.equal(veronika?.beard, "feminine");
  assert.equal(veronika?.sash, null);
  const libStudent = resolveSwedishProfile("trooper", "player-lib-student-1", "mission7", "player");
  assert.equal(libStudent?.id, "klementinum_student");
  assert.equal(libStudent?.garmentCut, "scholar_gown");
  const holm = resolveSwedishProfile("commander", "enemy-holm", "mission7", "enemy");
  assert.equal(holm?.id, "m7_holm_commissar");
  const looter = resolveSwedishProfile("ranger", "enemy-looter-1", "mission7", "enemy");
  assert.equal(looter?.id, "m7_book_looter");

  // 11. All Baroque female defenders wear historically authentic 1648 women's attire (gowns, bonnets/coifs/headscarves, no military sash)
  const klara = resolveSwedishProfile("sniper", "player-klara", "mission4", "player");
  const barbora = resolveSwedishProfile("ranger", "player-barbora", "mission5", "player");
  for (const female of [veronika, klara, barbora, dorota]) {
    assert.ok(female);
    assert.equal(female.beard, "feminine");
    assert.ok(
      female.garmentCut === "baroque_gown_burgher" ||
        female.garmentCut === "baroque_gown_artisan",
      `${female.id} should wear an authentic Baroque gown`,
    );
    assert.ok(
      female.headgear === "baroque_bonnet" ||
        female.headgear === "linen_coif" ||
        female.headgear === "headscarf",
      `${female.id} should wear authentic Baroque feminine headgear`,
    );
    assert.equal(female.sash, null);
    assert.equal(female.hasCloak, false);
  }

  // 12. Male guild artisans wear civilian waistcoats/aprons (not military buff-coats or steel gorgets)
  const sipek = resolveSwedishProfile("ranger", "player-sipek", "mission4", "player");
  const elias = resolveSwedishProfile("sniper", "player-elias", "mission5", "player");
  for (const artisan of [kaspar, sipek, elias, ludvik, havel]) {
    assert.ok(artisan);
    assert.equal(artisan.garmentCut, "artisan_civilian");
    assert.equal(artisan.hasGorget, false);
  }

  // Every profile carries authentic 1648 weathering (Colloredo's indoor nightshirt has lighter dust than trench troops)
  for (const profile of getAllSwedishProfiles()) {
    assert.ok(profile.mudIntensity > 0.1 && profile.mudIntensity <= 1);
  }
});

test("Marshal Colloredo's Lützen 1632 war-wound limping gait (hasLimp = true) produces asymmetric front vs. back leg stride", () => {
  const normalRig = createSwedishRigState(0, false);
  const limpRig = createSwedishRigState(0, false);

  let maxFrontNormal = 0;
  let maxBackNormal = 0;
  let maxFrontLimp = 0;
  let maxBackLimp = 0;

  for (let i = 0; i < 60; i++) {
    const pNorm = stepSwedishRig(
      normalRig,
      baseInput({ isMoving: true, hasLimp: false }),
      0.02,
    );
    const pLimp = stepSwedishRig(
      limpRig,
      baseInput({ isMoving: true, hasLimp: true }),
      0.02,
    );
    maxFrontNormal = Math.max(maxFrontNormal, Math.abs(pNorm.frontHip));
    maxBackNormal = Math.max(maxBackNormal, Math.abs(pNorm.backHip));
    maxFrontLimp = Math.max(maxFrontLimp, Math.abs(pLimp.frontHip));
    maxBackLimp = Math.max(maxBackLimp, Math.abs(pLimp.backHip));
  }

  // Normal soldier has symmetric front and back hip swing amplitude
  assert.ok(Math.abs(maxFrontNormal - maxBackNormal) < 0.05);
  // Colloredo's Lützen-injured back leg swings significantly less than his sound front leg
  assert.ok(
    maxBackLimp < maxFrontLimp * 0.65,
    `Colloredo's injured back leg swing (${maxBackLimp}) should be stiffer than sound front leg (${maxFrontLimp})`,
  );
});

test("2-bone IK solver produces finite elbow and hand positions across reachable and over-extended targets", () => {
  const reachable = solveTwoBoneIK({ x: 0, y: 0 }, { x: 40, y: 10 }, 34, 32, 1);
  assert.ok(Number.isFinite(reachable.elbow.x) && Number.isFinite(reachable.elbow.y));
  assert.ok(Math.abs(Math.hypot(reachable.elbow.x, reachable.elbow.y) - 34) < 0.01);
  assert.ok(Math.abs(Math.hypot(reachable.hand.x - 40, reachable.hand.y - 10)) < 0.05);

  // Over-extended target must clamp cleanly without NaN
  const extended = solveTwoBoneIK({ x: -24, y: -59 }, { x: 240, y: -59 }, 34, 32, 1);
  assert.ok(Number.isFinite(extended.elbow.x) && Number.isFinite(extended.hand.x));
  assert.ok(Math.hypot(extended.hand.x - -24, extended.hand.y - -59) <= 66.01);

  // Dual-hand Prague heroes: near/-X shoulder holds cane/crucifix on -X side, forward/+X shoulder holds pistol on +X side (zero crossing)
  const colloredoCaneArm = solveTwoBoneIK({ x: -24, y: -59 }, { x: -35, y: -13 }, 34, 32, 1);
  const colloredoPistolArm = solveTwoBoneIK({ x: 24, y: -59 }, { x: 36, y: -17 }, 34, 32, 1);
  assert.ok(colloredoCaneArm.elbow.x < 0 && colloredoCaneArm.hand.x < 0);
  assert.ok(colloredoPistolArm.elbow.x > 0 && colloredoPistolArm.hand.x > 0);

  // Father Jiří Plachý holds his crucifix high on -X side with elbow bending downward (bendDir = -1)
  const plachyCrucifixArm = solveTwoBoneIK({ x: -24, y: -59 }, { x: -42, y: -38 }, 34, 32, -1);
  assert.ok(plachyCrucifixArm.elbow.y > plachyCrucifixArm.shoulder.y);
  assert.ok(plachyCrucifixArm.hand.x < 0);
});

test("offhand M1624 firing drill (no furketa) skips furketa plant, fires faster with +0.10s pan delay, and has stronger muzzle climb than furketa-braced fire", () => {
  // Offhand M1624 (hasFurketa = false): never plants furketa, immediately shoulders
  const offhandEarly = evaluateFireSequence(0.1, false, false);
  assert.equal(offhandEarly.phase, "shoulder_aim");
  assert.equal(offhandEarly.furketaPlant, 0);
  assert.ok(offhandEarly.aimWeight > 0.3);

  const offhandPan = evaluateFireSequence(0.27, false, false);
  assert.equal(offhandPan.phase, "pan_flash");
  assert.equal(offhandPan.furketaPlant, 0);
  assert.ok(offhandPan.panFlash > 0.5);
  assert.equal(offhandPan.muzzleFlash, 0, "main muzzle blast waits +0.10s until t=0.32s");

  const offhandBlast = evaluateFireSequence(0.4, false, false);
  assert.equal(offhandBlast.phase, "muzzle_blast");
  assert.equal(offhandBlast.furketaPlant, 0);
  assert.ok(offhandBlast.muzzleFlash > 0.6);
  assert.ok(offhandBlast.recoilKick > 0.3);
  assert.ok(offhandBlast.smokeAlpha > 0.2);

  // Heavy matchlock WITH furketa (hasFurketa = true): plants furketa first, then +0.10s pan-to-muzzle delay
  const furketaPlant = evaluateFireSequence(0.1, false, true);
  assert.equal(furketaPlant.phase, "plant_furketa");
  assert.ok(furketaPlant.furketaPlant > 0.3);
  assert.equal(furketaPlant.panFlash, 0);
  assert.equal(furketaPlant.muzzleFlash, 0);

  const furketaAim = evaluateFireSequence(0.28, false, true);
  assert.equal(furketaAim.phase, "shoulder_aim");
  assert.ok(furketaAim.aimWeight > 0.5);
  assert.ok(furketaAim.headLean > 0.1);

  const furketaPan = evaluateFireSequence(0.4, false, true);
  assert.equal(furketaPan.phase, "pan_flash");
  assert.ok(furketaPan.panFlash > 0.5);
  assert.equal(furketaPan.muzzleFlash, 0);

  const furketaBlast = evaluateFireSequence(0.52, false, true);
  assert.equal(furketaBlast.phase, "muzzle_blast");
  assert.ok(furketaBlast.muzzleFlash > 0.6);
  assert.ok(furketaBlast.recoilKick > 0.3);

  // Unsupported offhand M1624 should have noticeably higher upward muzzle climb than furketa-braced musket
  assert.ok(
    offhandBlast.muzzleClimb > furketaBlast.muzzleClimb,
    `offhand climb (${offhandBlast.muzzleClimb}) should exceed braced furketa climb (${furketaBlast.muzzleClimb})`,
  );

  // Misfire flashes pan and puffs smoke, but suppresses main barrel blast in both modes
  const misfireOffhand = evaluateFireSequence(0.38, true, false);
  assert.equal(misfireOffhand.muzzleFlash, 0);
  assert.ok(misfireOffhand.smokeAlpha > 0.1);

  const misfireFurketa = evaluateFireSequence(0.5, true, true);
  assert.equal(misfireFurketa.muzzleFlash, 0);
  assert.ok(misfireFurketa.smokeAlpha > 0.1);
});

test("state machine keeps furketaPlant strictly zero on offhand M1624 across overwatch/fire/reload while animating secondary motion springs", () => {
  const rig = createSwedishRigState(1.2, false);

  // March for 0.8s -> stride cycles legs & drives apostle flasks + coat hem + plume
  let maxApostle = 0;
  let minRootY = Infinity;
  let maxRootY = -Infinity;
  for (let i = 0; i < 40; i++) {
    const pose = stepSwedishRig(
      rig,
      baseInput({ isMoving: true, hasFurketa: false, windStrength: 1.4 }),
      0.02,
    );
    assert.equal(pose.state, "march");
    assert.equal(pose.furketaPlant, 0);
    maxApostle = Math.max(maxApostle, Math.abs(pose.apostleSwing));
    minRootY = Math.min(minRootY, pose.rootY);
    maxRootY = Math.max(maxRootY, pose.rootY);
  }
  assert.ok(maxApostle > 0.08, `apostles should swing during march (got ${maxApostle})`);
  assert.ok(maxRootY - minRootY > 2.5, "center-of-gravity should bob vertically during march");

  // Overwatch & reload on modern M1624 must keep furketaPlant === 0
  const owPose = stepSwedishRig(rig, baseInput({ isOverwatch: true, hasFurketa: false }), 0.03);
  assert.equal(owPose.state, "overwatch");
  assert.equal(owPose.furketaPlant, 0);

  const reloadPose = stepSwedishRig(rig, baseInput({ isReloading: true, hasFurketa: false }), 0.03);
  assert.equal(reloadPose.state, "reload");
  assert.equal(reloadPose.furketaPlant, 0);
  assert.ok(reloadPose.reloadCycle >= 0 && reloadPose.reloadCycle < 1);

  // Offhand fire recoil snaps torso backward and shifts specular highlight
  const preFireTorso = rig.pose.torsoAngle;
  for (let i = 0; i < 12; i++) {
    stepSwedishRig(
      rig,
      baseInput({ fireElapsedSec: 0.32 + i * 0.015, fireKind: "recoil", hasFurketa: false }),
      0.016,
    );
  }
  assert.equal(rig.pose.state, "fire");
  assert.equal(rig.pose.furketaPlant, 0);
  assert.ok(
    rig.pose.torsoAngle < preFireTorso,
    "torso should kick backward on offhand M1624 musket blast",
  );
  assert.ok(Math.abs(rig.pose.specularShift) > 0.01);
});
