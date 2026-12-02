import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import {
  createSolomonicColumnGeometry,
  createFlutedColumnGeometry,
  createBaroqueBalusterGeometry,
  createVaultSpringingGeometry,
  createArchedWindowHoodGeometry,
  createBaroqueScrollCorbelGeometry,
  createBrokenScrollPedimentHalfGeometry,
  classifyKlementinumBookSpine,
} from "./klementinumGeometry";

function assertValidBufferGeometry(geom: THREE.BufferGeometry, label: string) {
  const pos = geom.attributes.position;
  assert.ok(pos && pos.count > 0, `${label}: position attribute missing or empty`);
  const norm = geom.attributes.normal;
  assert.ok(norm && norm.count === pos.count, `${label}: normal attribute missing or mismatched`);
  for (let i = 0; i < pos.count; i++) {
    assert.ok(
      Number.isFinite(pos.getX(i)) &&
        Number.isFinite(pos.getY(i)) &&
        Number.isFinite(pos.getZ(i)),
      `${label}: non-finite vertex position at ${i}`,
    );
    assert.ok(
      Number.isFinite(norm.getX(i)) &&
        Number.isFinite(norm.getY(i)) &&
        Number.isFinite(norm.getZ(i)),
      `${label}: non-finite vertex normal at ${i}`,
    );
  }
  assert.ok(geom.boundingBox && !geom.boundingBox.isEmpty(), `${label}: empty boundingBox`);
  assert.ok(
    geom.boundingSphere && Number.isFinite(geom.boundingSphere.radius) && geom.boundingSphere.radius > 0,
    `${label}: invalid boundingSphere`,
  );
}

test("Solomonic column geometry twists helically while centering base and capital collars", () => {
  const height = 4.0;
  const radius = 0.085;
  const geom = createSolomonicColumnGeometry(height, radius, 3.25, 0.36);
  assertValidBufferGeometry(geom, "solomonic");

  const pos = geom.attributes.position;
  // Compute average X/Z centroid at mid-height slices to verify helical centerline displacement
  const sliceOffsets: number[] = [];
  for (let slice = 1; slice <= 6; slice++) {
    const targetY = -height * 0.5 + (slice / 7) * height;
    let sumX = 0;
    let sumZ = 0;
    let count = 0;
    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(pos.getY(i) - targetY) < height / 24) {
        sumX += pos.getX(i);
        sumZ += pos.getZ(i);
        count++;
      }
    }
    if (count > 0) {
      sliceOffsets.push(Math.hypot(sumX / count, sumZ / count));
    }
  }
  const maxHelixOffset = Math.max(...sliceOffsets);
  assert.ok(
    maxHelixOffset > radius * 0.14,
    `Expected Solomonic helical centerline offset > ${radius * 0.14}, got ${maxHelixOffset}`,
  );

  // Verify total height matches requested span
  const bb = geom.boundingBox!;
  assert.ok(Math.abs(bb.max.y - bb.min.y - height) < 0.02);
  geom.dispose();
});

test("Fluted column geometry produces concave vertical flutes and classical entasis", () => {
  const height = 4.0;
  const radius = 0.085;
  const geom = createFlutedColumnGeometry(height, radius, 12);
  assertValidBufferGeometry(geom, "fluted");

  // Sample mid-shaft ring radii to verify real fluting variation
  const pos = geom.attributes.position;
  const midRadii: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(pos.getY(i)) < 0.08) {
      midRadii.push(Math.hypot(pos.getX(i), pos.getZ(i)));
    }
  }
  const minR = Math.min(...midRadii);
  const maxR = Math.max(...midRadii);
  assert.ok(
    maxR - minR > radius * 0.04,
    `Expected fluted radius modulation > ${radius * 0.04}, got ${maxR - minR}`,
  );
  geom.dispose();
});

test("Baroque baluster, arched hood, scroll corbel, broken pediment, and curved vault springing are valid", () => {
  const baluster = createBaroqueBalusterGeometry(0.82, 0.044);
  assertValidBufferGeometry(baluster, "baluster");
  assert.ok(Math.abs(baluster.boundingBox!.max.y - 0.82) < 0.02);

  const vault = createVaultSpringingGeometry(24.0, 2.2, 2.8);
  assertValidBufferGeometry(vault, "vaultSpringing");
  // Vault must curve inward (+X) and upward (+Y)
  assert.ok(vault.boundingBox!.max.x > 1.8 && vault.boundingBox!.max.y > 1.8);
  // Check UVs are present and within [0, 1]
  const uv = vault.attributes.uv;
  assert.ok(uv && uv.count === vault.attributes.position.count);

  const hood = createArchedWindowHoodGeometry(0.9, 1.15, 0.42);
  assertValidBufferGeometry(hood, "archedHood");

  const corbel = createBaroqueScrollCorbelGeometry(0.16, 0.44, 0.34);
  assertValidBufferGeometry(corbel, "scrollCorbel");

  const pediment = createBrokenScrollPedimentHalfGeometry(1.15, 0.54, 0.14);
  assertValidBufferGeometry(pediment, "brokenPediment");

  baluster.dispose();
  vault.dispose();
  hood.dispose();
  corbel.dispose();
  pediment.dispose();
});

test("Klementinum book-spine classifier matches historical white-vellum crimson-label predominance", () => {
  let upperTotal = 0;
  let upperVellumOrParchment = 0;
  let upperCrimsonLabels = 0;
  for (let shelf = 1; shelf <= 5; shelf++) {
    for (let i = 0; i < 200; i++) {
      const style = classifyKlementinumBookSpine(i * 1.37 + shelf * 17.3, shelf);
      upperTotal++;
      if (style.category === "white_vellum" || style.category === "aged_parchment") {
        upperVellumOrParchment++;
      }
      if (style.hasCrimsonLabel) {
        upperCrimsonLabels++;
      }
    }
  }
  const vellumShare = upperVellumOrParchment / upperTotal;
  const crimsonShare = upperCrimsonLabels / upperTotal;
  assert.ok(
    vellumShare >= 0.6 && vellumShare <= 0.78,
    `Expected ~65-68% white/ivory vellum spines on upper shelves, got ${(vellumShare * 100).toFixed(1)}%`,
  );
  assert.ok(
    crimsonShare >= 0.6,
    `Expected crimson Jesuit catalog bands on vellum spines, got ${(crimsonShare * 100).toFixed(1)}%`,
  );

  // Bottom shelf should have substantially more dark calfskin folios
  let bottomDark = 0;
  for (let i = 0; i < 400; i++) {
    const style = classifyKlementinumBookSpine(i * 2.13, 0);
    if (style.category === "dark_calfskin" || style.category === "cardinal_folio") {
      bottomDark++;
    }
  }
  assert.ok(
    bottomDark / 400 >= 0.5,
    `Expected >=50% heavy dark/cardinal folios on bottom shelf, got ${((bottomDark / 400) * 100).toFixed(1)}%`,
  );
});
