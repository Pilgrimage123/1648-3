import * as THREE from "three";

/**
 * Pure Three.js procedural Baroque architectural geometry builders for the
 * Klementinum Baroque Library Hall (Mission 7: Knihovna věků).
 *
 * Kept strictly free of DOM, React, or store imports so every mesh invariant
 * can be verified headlessly under `node:test`.
 */

/**
 * True 3D helical twisted Solomonic spiral column (Bernini / Klementinum style).
 * Smoothly blends from centered vertical plinth and necking collars into a
 * spiral shaft with subtle helical ribbing and classical entasis taper.
 */
export function createSolomonicColumnGeometry(
  height: number,
  baseRadius: number,
  turns = 3.25,
  helicalAmplitude = 0.34,
  radialSegments = 14,
  heightSegments = 28,
): THREE.BufferGeometry {
  const geom = new THREE.CylinderGeometry(
    baseRadius * 0.88,
    baseRadius,
    height,
    radialSegments,
    heightSegments,
    false,
  );
  const pos = geom.attributes.position;
  const halfH = height * 0.5;
  const amp = baseRadius * helicalAmplitude;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Normalized height t in [0, 1]
    const t = Math.max(0, Math.min(1, (y + halfH) / height));
    // Smooth sine-squared envelope that vanishes cleanly at base & capital collars
    const collarFade =
      t < 0.08
        ? t / 0.08
        : t > 0.92
          ? (1 - t) / 0.08
          : 1;
    const envelope = Math.sin(Math.PI * Math.min(1, Math.max(0, collarFade * 0.5))) *
      (0.72 + 0.28 * Math.sin(Math.PI * t));

    const spiralPhase = t * turns * Math.PI * 2;
    const offsetX = Math.sin(spiralPhase) * amp * envelope;
    const offsetZ = Math.cos(spiralPhase) * amp * envelope;

    // Subtle helical ridge fluting wrapping around the twisted shaft
    const r = Math.hypot(x, z);
    if (r > 1e-5) {
      const theta = Math.atan2(z, x);
      const ridge =
        1 +
        0.065 *
          envelope *
          Math.cos(theta * 2 - spiralPhase * 2);
      pos.setXYZ(i, x * ridge + offsetX, y, z * ridge + offsetZ);
    } else {
      pos.setXYZ(i, x + offsetX, y, z + offsetZ);
    }
  }

  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Classical smooth fluted Baroque column with subtle entasis swelling at 1/3 height
 * and concave vertical flutes fading neatly into top and bottom collars.
 */
export function createFlutedColumnGeometry(
  height: number,
  baseRadius: number,
  fluteCount = 12,
  radialSegments = 24,
  heightSegments = 16,
): THREE.BufferGeometry {
  const geom = new THREE.CylinderGeometry(
    baseRadius * 0.88,
    baseRadius,
    height,
    radialSegments,
    heightSegments,
    false,
  );
  const pos = geom.attributes.position;
  const halfH = height * 0.5;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r <= 1e-5) continue;

    const t = Math.max(0, Math.min(1, (y + halfH) / height));
    const fluteMask =
      t < 0.09
        ? t / 0.09
        : t > 0.91
          ? (1 - t) / 0.09
          : 1;
    // Gentle classical entasis bulge peaking near t = 0.35
    const entasis = 1 + 0.045 * Math.sin(Math.PI * Math.pow(t, 0.82));
    const theta = Math.atan2(z, x);
    // Concave fluting indentation
    const flute = 1 - 0.065 * fluteMask * (0.5 + 0.5 * Math.cos(theta * fluteCount));
    const scale = entasis * flute;
    pos.setXYZ(i, x * scale, y, z * scale);
  }

  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Turned Bohemian Baroque pear-shaped walnut baluster (LatheGeometry) for the P1
 * scholars' gallery railing and reading-desk pedestals.
 */
export function createBaroqueBalusterGeometry(
  height = 0.82,
  maxRadius = 0.044,
  radialSegments = 10,
): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(maxRadius * 0.88, 0.0),
    new THREE.Vector2(maxRadius * 0.88, height * 0.1),
    new THREE.Vector2(maxRadius * 0.62, height * 0.14),
    new THREE.Vector2(maxRadius * 0.72, height * 0.2),
    new THREE.Vector2(maxRadius * 1.0, height * 0.34),
    new THREE.Vector2(maxRadius * 0.94, height * 0.44),
    new THREE.Vector2(maxRadius * 0.54, height * 0.58),
    new THREE.Vector2(maxRadius * 0.44, height * 0.68),
    new THREE.Vector2(maxRadius * 0.68, height * 0.76),
    new THREE.Vector2(maxRadius * 0.5, height * 0.84),
    new THREE.Vector2(maxRadius * 0.86, height * 0.9),
    new THREE.Vector2(maxRadius * 0.86, height),
  ];
  const geom = new THREE.LatheGeometry(pts, radialSegments);
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Curved cylindrical barrel-vault springing arching inward from a perimeter wall cornice
 * toward the overhead frescoed ceiling.
 *
 * Local coordinates:
 * - Z spans `[-spanLength / 2, +spanLength / 2]` along the wall
 * - X curves inward from `0` (wall cornice) to `+inwardReach` (toward hall center)
 * - Y rises from `0` (wall cornice) to `+riseHeight` (vault crown edge)
 * Normals face inward/downward toward the library nave so FrontSide renders cleanly from below.
 */
export function createVaultSpringingGeometry(
  spanLength: number,
  riseHeight: number,
  inwardReach: number,
  lengthSegments = 20,
  arcSegments = 10,
): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= lengthSegments; iz++) {
    const v = iz / lengthSegments;
    const z = (v - 0.5) * spanLength;
    for (let ia = 0; ia <= arcSegments; ia++) {
      const u = ia / arcSegments;
      // Quarter-ellipse barrel curve: vertical tangent near wall (u=0), curving overhead (u=1)
      const angle = u * (Math.PI * 0.46);
      const x = (1 - Math.cos(angle)) * inwardReach;
      const y = Math.sin(angle) * riseHeight;
      positions.push(x, y, z);
      uvs.push(v, u);
    }
  }

  const stride = arcSegments + 1;
  for (let iz = 0; iz < lengthSegments; iz++) {
    for (let ia = 0; ia < arcSegments; ia++) {
      const a = iz * stride + ia;
      const b = a + 1;
      const c = (iz + 1) * stride + ia;
      const d = c + 1;
      // Winding oriented so normals point inward (+X) and downward (-Y) into the hall
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Semicircular Baroque window archivolt / lunette hood framing each arched clerestory
 * window and carving the characteristic Klementinum *klenební výseč*.
 */
export function createArchedWindowHoodGeometry(
  innerRadius: number,
  outerRadius: number,
  depth: number,
  curveSegments = 16,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI, false);
  shape.lineTo(-innerRadius, 0);
  shape.absarc(0, 0, innerRadius, Math.PI, 0, true);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments,
  });
  geom.translate(0, 0, -depth * 0.5);
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Sculpted Baroque S-scroll console corbel supporting the cantilevered P1 gallery cornice.
 * Local orientation: back flush at x = 0, projects toward +X, hangs downward along -Y.
 */
export function createBaroqueScrollCorbelGeometry(
  width = 0.16,
  height = 0.44,
  projection = 0.34,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(projection, 0);
  shape.bezierCurveTo(
    projection * 1.04,
    -height * 0.24,
    projection * 0.52,
    -height * 0.36,
    projection * 0.56,
    -height * 0.62,
  );
  shape.bezierCurveTo(
    projection * 0.6,
    -height * 0.85,
    projection * 0.22,
    -height * 1.0,
    0,
    -height,
  );
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geom.translate(0, 0, -width * 0.5);
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Curved half of a Baroque broken-scroll pediment (volute crest) for crowning portals,
 * bookcases, and the South Apse triumphal arch. Mirror across X (`scale={[-1, 1, 1]}`)
 * for the opposing scroll.
 */
export function createBrokenScrollPedimentHalfGeometry(
  span = 1.15,
  rise = 0.54,
  depth = 0.14,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(
    span * 0.38,
    0.04,
    span * 0.62,
    rise * 0.96,
    span,
    rise * 0.88,
  );
  shape.bezierCurveTo(
    span * 1.08,
    rise * 0.84,
    span * 1.04,
    rise * 0.58,
    span * 0.84,
    rise * 0.6,
  );
  shape.bezierCurveTo(
    span * 0.58,
    rise * 0.62,
    span * 0.36,
    -0.06,
    0,
    -0.11,
  );
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.016,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geom.translate(0, 0, -depth * 0.5);
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

export type KlementinumBookCategory =
  | "white_vellum"
  | "aged_parchment"
  | "dark_calfskin"
  | "cardinal_folio"
  | "gilt_codex";

export interface KlementinumBookStyle {
  category: KlementinumBookCategory;
  colorHex: number;
  hasCrimsonLabel: boolean;
}

const WHITE_VELLUM_PALETTE = [0xf0e7d4, 0xeae0c8, 0xe4d7bc, 0xf3ecdc];
const AGED_PARCHMENT_PALETTE = [0xdccca9, 0xd4c29c, 0xcab68f, 0xe1d3b5];
const DARK_CALFSKIN_PALETTE = [0x4a2c1a, 0x3b2214, 0x5c3720, 0x2f1c12];
const CARDINAL_FOLIO_PALETTE = [0x6d1d22, 0x7c2329, 0x58181c];
const GILT_CODEX_PALETTE = [0x9e7d3c, 0x8a6d32, 0x324739];

/**
 * Deterministic classifier reflecting the real Klementinum Baroque Library collection:
 * - Upper/middle shelves are ~65% iconic white/ivory pigskin & aged parchment bindings
 *   with crimson-red Jesuit catalog bands (*bílé pergameny s červenými signaturami*).
 * - Lowest shelf (`shelfIdx === 0`) favors heavier dark calfskin and cardinal folios.
 */
export function classifyKlementinumBookSpine(
  seed: number,
  shelfIdx: number,
): KlementinumBookStyle {
  const s = Math.sin(seed * 127.1 + shelfIdx * 311.7) * 43758.5453;
  const r = s - Math.floor(s);
  const pick = (arr: number[]) => arr[Math.floor((r * 997) % arr.length)];

  if (shelfIdx === 0) {
    // Bottom folio shelf: heavier dark walnut calfskin & burgundy folios mixed with vellum
    if (r < 0.44) {
      return {
        category: "dark_calfskin",
        colorHex: pick(DARK_CALFSKIN_PALETTE),
        hasCrimsonLabel: false,
      };
    }
    if (r < 0.72) {
      return {
        category: "aged_parchment",
        colorHex: pick(AGED_PARCHMENT_PALETTE),
        hasCrimsonLabel: true,
      };
    }
    if (r < 0.88) {
      return {
        category: "cardinal_folio",
        colorHex: pick(CARDINAL_FOLIO_PALETTE),
        hasCrimsonLabel: false,
      };
    }
    return {
      category: "white_vellum",
      colorHex: pick(WHITE_VELLUM_PALETTE),
      hasCrimsonLabel: true,
    };
  }

  // Standard Klementinum upper/middle shelves: iconic ~68% ivory/white vellum & parchment
  if (r < 0.44) {
    return {
      category: "white_vellum",
      colorHex: pick(WHITE_VELLUM_PALETTE),
      hasCrimsonLabel: true,
    };
  }
  if (r < 0.68) {
    return {
      category: "aged_parchment",
      colorHex: pick(AGED_PARCHMENT_PALETTE),
      hasCrimsonLabel: true,
    };
  }
  if (r < 0.84) {
    return {
      category: "dark_calfskin",
      colorHex: pick(DARK_CALFSKIN_PALETTE),
      hasCrimsonLabel: false,
    };
  }
  if (r < 0.94) {
    return {
      category: "cardinal_folio",
      colorHex: pick(CARDINAL_FOLIO_PALETTE),
      hasCrimsonLabel: false,
    };
  }
  return {
    category: "gilt_codex",
    colorHex: pick(GILT_CODEX_PALETTE),
    hasCrimsonLabel: false,
  };
}
