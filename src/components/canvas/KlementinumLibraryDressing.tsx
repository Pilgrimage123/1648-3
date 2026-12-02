/**
 * 3D Baroque Library Hall of the Klementinum (`/src/components/canvas/KlementinumLibraryDressing.tsx`).
 *
 * Scholarly architectural and prop dressing for Mission 7 ("Knihovna věků", 31 October 1648, ADR-0028;
 * architectural reference: `docs/design/klementinum-baroque-architectural-study.md`):
 * - Monumental two-story Baroque proportions (`P0 = 4.6m`, `P1 = 3.2m`, curved barrel-vault springings `7.8m..9.9m`)
 *   evoking Prague's real *Barokní knihovní sál Klementina*.
 * - Continuous two-story dark walnut bookcases wrapping all non-cutaway walls, articulated by **alternating
 *   true 3D helical twisted Solomonic spiral columns and smooth fluted classical columns** with multi-tier
 *   gilded Corinthian capitals, curved Baroque broken-scroll pediments, and **readable gilded Latin faculty
 *   cartouches** (`THEOLOGIA`, `ASTRONOMIA`, `HISTORIA BOHEMIAE`, `MATHEMATICA`, `PATRISTICA`, etc.).
 * - **3,000+ instanced book spines** featuring Klementinum's iconic **~65% white/ivory pigskin & parchment
 *   bindings marked with crimson-red Jesuit catalog bands (*bílé pergameny s červenými signaturami*)**,
 *   anchored below by dark gold-tooled calfskin folios and 4.15m rolling oak-and-brass library ladders.
 * - **Curved cylindrical barrel-vault springings** with **semicircular arched window lunettes (*klenební výseče*)**,
 *   gilded stucco transverse ribs, gilded oval Jesuit scholar medallions, and high-resolution Jan Hiebel-inspired
 *   *Temple of Wisdom* / *quadratura* ceiling frescoes.
 * - **Tall semicircular arched Baroque clerestory windows** inside deep cream-stucco splayed reveals (*špalety*)
 *   with divided muntins, radial fanlights, gilded rocaille keystones, animated smoke-vent casements
 *   (`WINDOW_VALVE_W`, `WINDOW_VALVE_E`), and **slanted twilight volumetric God-ray shafts** from the West windows.
 * - **Cantilevered P1 Scholars' Gallery** with coved cream-stucco & gilt cornice, sculpted Baroque S-scroll
 *   console corbels, crimson-and-gold Jesuit fascia medallions, and alternating lathe-turned walnut balusters
 *   & forged wrought-iron/gilt Baroque S-scrollwork panels.
 * - **Central Cosmographic Axis**: 4 museum-grade Blaeu/Coronelli globes (turned cradles, compass-rose stretchers,
 *   engraved octagonal zodiacal horizon rings, brass meridians), centerpiece rotating Tycho Brahe gilded armillary
 *   orrery, and two **Jan Klein Jesuit astronomical clocks** (twin Tychonic & Copernican planetary dials).
 * - **Grand North Portal** (`COLLEGIUM CLEMENTINUM · MDCXLVIII`) and **1648 South Apse** ceremonial Baroque
 *   baldachin, arched gilded portrait/altarpiece, radiant `IHS` sunburst, and `SAPIENTIA AEDIFICAVIT SIBI DOMUM`
 *   inscription guarding the Archive Vault (`VAULT_COORDS`).
 *
 * Strictly obeys ADR-0022 lighting budget: ZERO point lights live in this file.
 * All practical lights are managed by the pooled `DiegeticLightingRig` via `KLEMENTINUM_LIBRARY_FIXTURES`.
 */

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  ARMILLARY_COORD,
  CHANDELIER_DROP_CENTER,
  CHANDELIER_WINCH,
  CODEX_LECTERN_COORDS,
  GLOBE_COORDS,
  KLEMENTINUM_LIBRARY_GEOMETRY,
  M7_CATWALK_TRUSSES_P2,
  M7_GALLERY_TABLES_P1,
  M7_READING_DESKS_P0,
  VAULT_COORDS,
  WINDOW_VALVE_E,
  WINDOW_VALVE_W,
} from "../../core/mission7";
import { useGameStore } from "../../store/useGameStore";
import {
  BAROQUE_VOLUMETRIC_FRAG,
  BAROQUE_VOLUMETRIC_VERT,
  getBaroqueTextureSet,
} from "./baroqueMaterials";
import {
  classifyKlementinumBookSpine,
  createArchedWindowHoodGeometry,
  createBaroqueBalusterGeometry,
  createBaroqueScrollCorbelGeometry,
  createBrokenScrollPedimentHalfGeometry,
  createFlutedColumnGeometry,
  createSolomonicColumnGeometry,
  createVaultSpringingGeometry,
} from "./klementinumGeometry";
import {
  continuousGridToWorld,
  gridToWorld,
  M7_GROUND_FLOOR_HEIGHT,
  M7_UPPER_FLOOR_HEIGHT,
} from "./worldCoords";

const NO_RAYCAST = () => null;
const _bookDummy = new THREE.Object3D();
const _bookColor = new THREE.Color();

type WallSide = "west" | "east" | "north" | "south";

interface BookInstanceSpec {
  x: number;
  y: number;
  z: number;
  rotY: number;
  leanZ: number;
  w: number;
  h: number;
  d: number;
  colorHex: number;
  hasCrimsonLabel: boolean;
  floor: 0 | 1;
  side: WallSide | "interior";
}

interface BookcaseBaySpec {
  id: string;
  bayIndex: number;
  wx: number;
  wy: number;
  wz: number;
  rotY: number;
  width: number;
  floor: 0 | 1;
  side: WallSide;
  hasLadder: boolean;
  plaque: string;
}

const ALL_CARTOUCHE_LABELS = [
  "THEOLOGIA",
  "PATRISTICA",
  "HISTORIA BOHEMIAE",
  "PHILOSOPHIA",
  "CODICES REGII",
  "JURISPRUDENTIA",
  "MEDICINA",
  "ASTRONOMIA",
  "MATHEMATICA",
  "GEOGRAPHIA",
  "OPTICA",
  "CHRONICA",
  "COSMOGRAPHIA",
  "MECHANICA",
  "SCRIPTURA SACRA",
  "CONCILIA",
  "LITERAE HUMANIORES",
  "LINGUAE ORIENTALES",
  "ARCHIVUM REGNI",
  "MANUSCRIPTA",
  "CARTAE PRAGENSES",
  "TABULARIUM",
  "COLLEGIUM CLEMENTINUM · MDCXLVIII",
  "SAPIENTIA AEDIFICAVIT SIBI DOMUM",
] as const;

interface KlementinumTextureBundle {
  celestial: THREE.Texture | null;
  terrestrial: THREE.Texture | null;
  horizonRing: THREE.Texture | null;
  vaultFresco: THREE.Texture | null;
  leadedGlass: THREE.Texture | null;
  clockDial: THREE.Texture | null;
  bookSpineVellum: THREE.Texture | null;
  bookSpineLeather: THREE.Texture | null;
  apsePortrait: THREE.Texture | null;
  cartouches: Map<string, THREE.Texture>;
}

/**
 * Generates high-craft procedural sRGB CanvasTextures for the Baroque Klementinum hall:
 * - White-vellum & crimson-catalog-band spine texture + gold-tooled leather spine texture
 * - Readable gilded Latin faculty cartouche plaques
 * - 1024×512 Jan Hiebel-inspired *Temple of Wisdom* / *quadratura* barrel-vault fresco
 * - 512×256 Blaeu/Coronelli celestial & terrestrial globe cartography + zodiacal horizon ring
 * - Jan Klein twin-dial Jesuit astronomical clock face
 * - Arched Baroque clerestory divided-light + bull's-eye crown glass
 * - 1648 South Apse ceremonial Baroque altarpiece/portrait (historically free of 1780s anachronisms)
 *
 * Falls back cleanly in headless Node tests where `document` is undefined.
 */
function createKlementinumTextures(): KlementinumTextureBundle {
  if (typeof document === "undefined") {
    return {
      celestial: null,
      terrestrial: null,
      horizonRing: null,
      vaultFresco: null,
      leadedGlass: null,
      clockDial: null,
      bookSpineVellum: null,
      bookSpineLeather: null,
      apsePortrait: null,
      cartouches: new Map(),
    };
  }

  // 1. Klementinum White-Vellum Spine with Iconic Crimson-Red Jesuit Catalog Band
  const makeBookSpineTex = (withCrimsonBand: boolean): THREE.CanvasTexture => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Base neutral-warm luminance so instanceColor tints cleanly without muddying white vellum
      const grad = ctx.createLinearGradient(0, 0, 64, 0);
      grad.addColorStop(0, "#cbc3b4");
      grad.addColorStop(0.22, "#f7f4ee");
      grad.addColorStop(0.55, "#ffffff");
      grad.addColorStop(0.85, "#e6dfd2");
      grad.addColorStop(1, "#bdb4a4");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 256);

      // Subtle antique vellum/leather grain lines
      ctx.fillStyle = "rgba(92, 74, 52, 0.08)";
      for (let y = 8; y < 248; y += 11) {
        ctx.fillRect(4, y, 56, 1.5);
      }

      // 5 Raised Horizontal Binding Cords (vazy na hřbetu)
      const cordY = [34, 82, 132, 182, 224];
      for (const cy of cordY) {
        ctx.fillStyle = "rgba(48, 34, 22, 0.34)";
        ctx.fillRect(0, cy + 4, 64, 4);
        ctx.fillStyle = "rgba(255, 250, 240, 0.55)";
        ctx.fillRect(0, cy - 2, 64, 3);
        ctx.fillStyle = "rgba(196, 152, 64, 0.42)";
        ctx.fillRect(2, cy + 1, 60, 2);
      }

      if (withCrimsonBand) {
        // Signature Klementinum Crimson-Red Painted Jesuit Catalog Band (*červená signatura*)
        const bandGrad = ctx.createLinearGradient(0, 42, 64, 42);
        bandGrad.addColorStop(0, "#7f1419");
        bandGrad.addColorStop(0.3, "#b91c1c");
        bandGrad.addColorStop(0.7, "#a61b1f");
        bandGrad.addColorStop(1, "#6f1116");
        ctx.fillStyle = bandGrad;
        ctx.fillRect(1, 44, 62, 32);

        // Fine gilded border rules & micro-lettering strokes on the crimson title band
        ctx.fillStyle = "#e7c46a";
        ctx.fillRect(2, 44, 60, 2.5);
        ctx.fillRect(2, 74, 60, 2.5);
        ctx.fillStyle = "rgba(254, 240, 186, 0.82)";
        ctx.fillRect(12, 54, 40, 3);
        ctx.fillRect(18, 62, 28, 2.5);

        // Lower small crimson Jesuit shelf-mark label near tail of spine
        ctx.fillStyle = "#991b1b";
        ctx.fillRect(12, 192, 40, 22);
        ctx.strokeStyle = "#d4a73f";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(13, 193, 38, 20);
        ctx.fillStyle = "#f5e3b3";
        ctx.fillRect(20, 201, 24, 3);
      } else {
        // Gold-tooled monastic leather folio panels between raised cords
        ctx.strokeStyle = "rgba(226, 184, 74, 0.72)";
        ctx.lineWidth = 2;
        for (const [y0, h] of [
          [44, 30],
          [92, 32],
          [142, 32],
        ]) {
          ctx.strokeRect(8, y0!, 48, h!);
          ctx.fillStyle = "rgba(232, 194, 88, 0.55)";
          ctx.beginPath();
          ctx.arc(32, y0! + h! * 0.5, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // 2. Readable Gilded Latin Faculty Cartouche Plaque
  const makeCartoucheTex = (label: string): THREE.CanvasTexture => {
    const isBanner = label.length > 22;
    const canvas = document.createElement("canvas");
    canvas.width = isBanner ? 512 : 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const w = canvas.width;
      const h = canvas.height;
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#24130a");
      bg.addColorStop(0.5, "#361e11");
      bg.addColorStop(1, "#1e1008");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Double gilded Baroque cartouche border with corner flourishes
      ctx.strokeStyle = "#d4a73f";
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.strokeStyle = "#f6dc88";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(10, 10, w - 20, h - 20);

      // Corner gold rosettes
      for (const [cx, cy] of [
        [14, 14],
        [w - 14, 14],
        [14, h - 14],
        [w - 14, h - 14],
      ]) {
        ctx.fillStyle = "#e8c25c";
        ctx.beginPath();
        ctx.arc(cx!, cy!, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp Latin serif gold-leaf typography
      ctx.fillStyle = "#fae194";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const fontSize = isBanner ? 21 : label.length > 14 ? 17 : 21;
      ctx.font = `700 ${fontSize}px Georgia, "Times New Roman", serif`;
      ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
      ctx.shadowBlur = 3;
      ctx.fillText(label, w * 0.5, h * 0.52, w - 34);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // 3. High-Resolution 512×256 Dutch Blaeu / Venetian Coronelli Globes
  const makeGlobeTex = (kind: "celestial" | "terrestrial"): THREE.CanvasTexture => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      if (kind === "celestial") {
        // Antique varnished Blaeu celestial globe (deep Prussian-teal indigo + gold constellations)
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, "#102138");
        grad.addColorStop(0.5, "#1b3654");
        grad.addColorStop(1, "#0f1e32");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 256);

        // Subtle meridian & latitude graticule
        ctx.strokeStyle = "rgba(218, 178, 86, 0.24)";
        ctx.lineWidth = 1;
        for (let mx = 0; mx < 512; mx += 32) {
          ctx.beginPath();
          ctx.moveTo(mx, 0);
          ctx.lineTo(mx, 256);
          ctx.stroke();
        }
        for (let ly = 32; ly < 256; ly += 32) {
          ctx.beginPath();
          ctx.moveTo(0, ly);
          ctx.lineTo(512, ly);
          ctx.stroke();
        }

        // Celestial Equator & Broad Gilded Zodiac Ecliptic Band
        ctx.strokeStyle = "rgba(224, 180, 74, 0.8)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 128);
        ctx.lineTo(512, 128);
        ctx.stroke();

        ctx.strokeStyle = "rgba(250, 204, 21, 0.82)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let x = 0; x <= 512; x += 6) {
          const y = 128 + Math.sin((x / 512) * Math.PI * 2) * 48;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Warm ochre baroque constellation washes & star links
        for (let c = 0; c < 12; c++) {
          const cx = ((c * 87 + 36) % 470) + 20;
          const cy = ((c * 59 + 44) % 180) + 36;
          ctx.fillStyle = "rgba(212, 167, 84, 0.16)";
          ctx.beginPath();
          ctx.ellipse(cx, cy, 24, 15, (c % 4) * 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(246, 224, 146, 0.48)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cx - 14, cy - 5);
          ctx.lineTo(cx, cy + 4);
          ctx.lineTo(cx + 15, cy - 6);
          ctx.lineTo(cx + 8, cy + 9);
          ctx.stroke();
        }

        for (let i = 0; i < 180; i++) {
          const sx = ((i * 73 + 19) % 500) + 6;
          const sy = ((i * 47 + 13) % 236) + 10;
          const r = i % 7 === 0 ? 2.6 : i % 3 === 0 ? 1.7 : 1.1;
          ctx.fillStyle = i % 4 === 0 ? "#fef08a" : "#f8fafc";
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Antique Blaeu terrestrial globe (aged ivory-ochre ocean, rhumb lines, compass roses, hand-tinted continents)
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, "#c8b288");
        grad.addColorStop(0.5, "#e2cda3");
        grad.addColorStop(1, "#bca47a");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 256);

        // Portolan rhumb lines radiating from oceanic compass roses
        const roses = [
          [92, 148],
          [246, 174],
          [416, 142],
        ] as const;
        ctx.strokeStyle = "rgba(120, 74, 38, 0.22)";
        ctx.lineWidth = 1;
        for (const [rx, ry] of roses) {
          for (let a = 0; a < 16; a++) {
            const ang = (a / 16) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx + Math.cos(ang) * 140, ry + Math.sin(ang) * 140);
            ctx.stroke();
          }
          ctx.fillStyle = "#8c2424";
          ctx.beginPath();
          ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Continents with 17th-century hand-colored borders
        const continents = [
          { x: 266, y: 82, rx: 66, ry: 40, fill: "#a48058", stroke: "#7f1d1d" }, // Europe
          { x: 292, y: 158, rx: 44, ry: 48, fill: "#b08c60", stroke: "#854d0e" }, // Africa
          { x: 378, y: 102, rx: 70, ry: 46, fill: "#947852", stroke: "#365314" }, // Asia
          { x: 112, y: 92, rx: 50, ry: 38, fill: "#9e7f58", stroke: "#7f1d1d" }, // N. America
          { x: 154, y: 172, rx: 34, ry: 46, fill: "#8e734e", stroke: "#365314" }, // S. America
        ];
        for (const c of continents) {
          ctx.fillStyle = c.fill;
          ctx.strokeStyle = c.stroke;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(c.x, c.y, c.rx, c.ry, 0.14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Crimson graduated Equator & Tropics
        ctx.strokeStyle = "rgba(153, 27, 27, 0.72)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 128);
        ctx.lineTo(512, 128);
        ctx.stroke();
        ctx.strokeStyle = "rgba(153, 27, 27, 0.36)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        for (const ty of [84, 172]) {
          ctx.beginPath();
          ctx.moveTo(0, ty);
          ctx.lineTo(512, ty);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  };

  // 4. Engraved Paper-on-Walnut Octagonal Zodiacal Horizon Ring for Blaeu Globes
  const makeHorizonRingTex = (): THREE.CanvasTexture => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#d9c59d";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "#4b2e1b";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(128, 128, 120, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#991b1b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(128, 128, 102, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        ctx.strokeStyle = "#5c3921";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(ang) * 78, 128 + Math.sin(ang) * 78);
        ctx.lineTo(128 + Math.cos(ang) * 120, 128 + Math.sin(ang) * 120);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // 5. 1024×512 Jan Hiebel-Inspired Baroque Ceiling Vault Fresco
  // (*Temple of Wisdom*, painted *quadratura* balustrades, warm chiaroscuro skies & oval Jesuit medallions)
  const makeVaultFrescoTex = (): THREE.CanvasTexture => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Rich aged Baroque ochre-stucco plaster ground (calibrated so it never blows out white)
      const bg = ctx.createLinearGradient(0, 0, 0, 512);
      bg.addColorStop(0, "#b89f78");
      bg.addColorStop(0.55, "#a68b63");
      bg.addColorStop(1, "#856b49");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1024, 512);

      // Subtle antique fresco plaster aging bands & gilded coffer lines
      ctx.strokeStyle = "rgba(86, 58, 32, 0.25)";
      ctx.lineWidth = 3;
      for (let gx = 0; gx < 1024; gx += 128) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 440);
        ctx.stroke();
      }

      // Painted illusionistic *quadratura* architectural balustrade along lower springing edge
      ctx.fillStyle = "#5c432c";
      ctx.fillRect(0, 442, 1024, 70);
      ctx.fillStyle = "#b58938";
      ctx.fillRect(0, 434, 1024, 12);
      ctx.fillStyle = "#dfb965";
      ctx.fillRect(0, 446, 1024, 5);
      for (let x = 16; x < 1024; x += 32) {
        ctx.fillStyle = "#a68e6a";
        ctx.fillRect(x, 456, 12, 42);
        ctx.fillStyle = "#3c2b1d";
        ctx.fillRect(x + 12, 456, 20, 42);
      }

      // Two grand Jan Hiebel illusionistic celestial cupola frescoes (*Chrám moudrosti* / *Parnassus*)
      for (let b = 0; b < 2; b++) {
        const cx = 256 + b * 512;
        const cy = 216;

        // Deep umber shadow recess + ornate gilded stucco Baroque cartouche molding
        ctx.strokeStyle = "#4d351e";
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 208, 154, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#b5862c";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 202, 148, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#e6c368";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 192, 138, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Deep painterly Baroque fresco sky (warm amber-gold zenith fading to smoky Prussian cerulean & umber)
        const sky = ctx.createRadialGradient(cx, cy - 16, 14, cx, cy, 188);
        sky.addColorStop(0, "#ebd094");
        sky.addColorStop(0.32, "#c89f68");
        sky.addColorStop(0.62, "#5b7991");
        sky.addColorStop(1, "#2f4354");
        ctx.fillStyle = sky;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 186, 132, 0, 0, Math.PI * 2);
        ctx.fill();

        // Painted Temple of Wisdom colonnade drum curving inside the illusionistic dome
        ctx.strokeStyle = "rgba(182, 138, 64, 0.58)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 8, 142, 92, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let col = 0; col < 10; col++) {
          const ang = (col / 10) * Math.PI * 2;
          const x0 = cx + Math.cos(ang) * 142;
          const y0 = cy + 8 + Math.sin(ang) * 92;
          const x1 = cx + Math.cos(ang) * 182;
          const y1 = cy + Math.sin(ang) * 126;
          ctx.strokeStyle = "rgba(212, 182, 130, 0.45)";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }

        // Painterly Baroque terracotta-ochre cumulus clouds & chiaroscuro allegorical figures
        const clouds = [
          [cx - 98, cy + 56, 72, 34, "rgba(186, 146, 102, 0.85)"],
          [cx + 96, cy + 52, 74, 36, "rgba(176, 138, 96, 0.85)"],
          [cx - 26, cy + 78, 86, 32, "rgba(146, 98, 66, 0.78)"],
          [cx + 38, cy - 64, 62, 28, "rgba(222, 196, 146, 0.65)"],
          [cx - 72, cy - 54, 54, 26, "rgba(212, 182, 134, 0.62)"],
        ] as const;
        for (const [x, y, rx, ry, col] of clouds) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "rgba(138, 28, 28, 0.72)";
        ctx.beginPath();
        ctx.ellipse(cx - 64, cy + 36, 20, 32, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(32, 66, 118, 0.68)";
        ctx.beginPath();
        ctx.ellipse(cx + 68, cy + 34, 20, 32, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Radiant Golden Sunburst of Divine Wisdom at cupola zenith
        ctx.save();
        ctx.translate(cx, cy - 16);
        ctx.strokeStyle = "rgba(236, 192, 86, 0.62)";
        ctx.lineWidth = 3;
        for (let r = 0; r < 16; r++) {
          const ang = (r / 16) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 18, Math.sin(ang) * 18);
          ctx.lineTo(Math.cos(ang) * 72, Math.sin(ang) * 72);
          ctx.stroke();
        }
        ctx.fillStyle = "#e8c468";
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Gilded oval Jesuit Scholar Portrait Medallions between cupola bays
      for (const mx of [24, 512, 1000]) {
        ctx.fillStyle = "#a37826";
        ctx.beginPath();
        ctx.ellipse(mx, 362, 34, 46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#302016";
        ctx.beginPath();
        ctx.ellipse(mx, 362, 26, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#c9a578";
        ctx.beginPath();
        ctx.arc(mx, 350, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#16110f";
        ctx.beginPath();
        ctx.ellipse(mx, 378, 17, 15, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Upper gilded rib border
      ctx.fillStyle = "#8a6420";
      ctx.fillRect(0, 0, 1024, 24);
      ctx.fillStyle = "#d9b459";
      ctx.fillRect(0, 24, 1024, 6);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(3, 1);
    tex.needsUpdate = true;
    return tex;
  };

  // 6. Arched Baroque Clerestory Window with Divided-Light Muntins, Fanlight Spokes & Bull's-Eye Glass
  const makeLeadedGlassTex = (): THREE.CanvasTexture => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Warm evening Prague twilight sky gradient (amber-gold horizon rising to twilight slate-blue)
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, "#4f6d8c");
      grad.addColorStop(0.45, "#7e9bb5");
      grad.addColorStop(0.82, "#c8a97e");
      grad.addColorStop(1, "#a67c52");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 512);

      // Subtle crown-glass bull's-eye roundels (*terčová barokní skla*)
      for (let y = 24; y < 512; y += 48) {
        for (let x = 24; x < 256; x += 48) {
          ctx.strokeStyle = "rgba(255, 248, 232, 0.28)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, 16, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Crisp Baroque wooden & lead divided-light muntins
      ctx.strokeStyle = "#1e1a18";
      ctx.lineWidth = 6;
      for (let x = 0; x <= 256; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 128);
        ctx.lineTo(x, 512);
        ctx.stroke();
      }
      for (let y = 128; y <= 512; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }

      // Radial Semicircular Fanlight Spokes at top arch
      ctx.strokeStyle = "#1e1a18";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(128, 128, 122, Math.PI, 0, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 128, 62, Math.PI, 0, false);
      ctx.stroke();
      for (let s = 1; s < 6; s++) {
        const ang = Math.PI + (s / 6) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(128, 128);
        ctx.lineTo(128 + Math.cos(ang) * 124, 128 + Math.sin(ang) * 124);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // 7. Jan Klein Jesuit Astronomical Clock Twin-Ring Planetary Dial (256×256)
  const makeClockDialTex = (): THREE.CanvasTexture => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Brass engraved spandrels background
      ctx.fillStyle = "#b58b36";
      ctx.fillRect(0, 0, 256, 256);

      // Deep lapis-cobalt celestial astronomical dial plate
      const dialGrad = ctx.createRadialGradient(128, 128, 12, 128, 128, 112);
      dialGrad.addColorStop(0, "#1d3557");
      dialGrad.addColorStop(0.7, "#112036");
      dialGrad.addColorStop(1, "#0a1424");
      ctx.fillStyle = dialGrad;
      ctx.beginPath();
      ctx.arc(128, 128, 112, 0, Math.PI * 2);
      ctx.fill();

      // Silvered Roman hour chapter ring
      ctx.strokeStyle = "#f2e7cf";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(128, 128, 96, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#d4a73f";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(128, 128, 108, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 128, 86, 0, Math.PI * 2);
      ctx.stroke();

      // 12 Roman numerals around the chapter ring
      const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
      ctx.fillStyle = "#1c1917";
      ctx.font = "700 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
        ctx.fillText(numerals[i]!, 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96);
      }

      // Eccentric Tychonic/Copernican gilded zodiacal orbit ring
      ctx.strokeStyle = "#f5d36c";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(138, 118, 52, 0, Math.PI * 2);
      ctx.stroke();

      // Golden planetary spheres & sun pointer hand
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(138, 118, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(92, 134, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128, 48);
      ctx.moveTo(128, 128);
      ctx.lineTo(186, 104);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // 8. Authentic 1648 South Apse Ceremonial Baroque Altarpiece / Triumphal Composition
  // (Jesuit IHS golden sunburst above a ceremonial Bohemian Baroque crest beneath velvet drapery)
  const makeApsePortraitTex = (): THREE.CanvasTexture => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 384;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Deep Caravaggio chiaroscuro umber ground
      const bg = ctx.createRadialGradient(128, 132, 16, 128, 192, 210);
      bg.addColorStop(0, "#754c22");
      bg.addColorStop(0.42, "#3a2214");
      bg.addColorStop(1, "#160d09");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 256, 384);

      // Painted crimson Baroque baldachin swags framing top corners
      ctx.fillStyle = "#7c181d";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(118, 0);
      ctx.quadraticCurveTo(54, 88, 0, 165);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(256, 0);
      ctx.lineTo(138, 0);
      ctx.quadraticCurveTo(202, 88, 256, 165);
      ctx.closePath();
      ctx.fill();

      // Golden sunburst rays radiating from Jesuit IHS emblem
      ctx.save();
      ctx.translate(128, 126);
      ctx.strokeStyle = "rgba(250, 208, 92, 0.72)";
      ctx.lineWidth = 3;
      for (let r = 0; r < 24; r++) {
        const ang = (r / 24) * Math.PI * 2;
        const len = r % 2 === 0 ? 84 : 58;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 28, Math.sin(ang) * 28);
        ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.fillStyle = "#d99d2b";
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4d1215";
      ctx.beginPath();
      ctx.arc(0, 0, 31, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fce494";
      ctx.font = "700 26px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("IHS", 0, 3);
      ctx.restore();

      // Baroque gilded cartouche shield below honoring Collegium Clementinum (1648)
      ctx.fillStyle = "#b8892c";
      ctx.beginPath();
      ctx.ellipse(128, 266, 58, 66, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#881b1b";
      ctx.beginPath();
      ctx.ellipse(128, 266, 48, 56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f5d782";
      ctx.font = "700 18px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("AD MAIOREM", 128, 246);
      ctx.fillText("DEI GLORIAM", 128, 270);
      ctx.font = "700 15px Georgia, serif";
      ctx.fillText("PRAGA · MDCXLVIII", 128, 298);

      // Ornate gilded inner frame
      ctx.strokeStyle = "#e2b84a";
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, 240, 368);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const cartouches = new Map<string, THREE.Texture>();
  for (const label of ALL_CARTOUCHE_LABELS) {
    cartouches.set(label, makeCartoucheTex(label));
  }

  return {
    celestial: makeGlobeTex("celestial"),
    terrestrial: makeGlobeTex("terrestrial"),
    horizonRing: makeHorizonRingTex(),
    vaultFresco: makeVaultFrescoTex(),
    leadedGlass: makeLeadedGlassTex(),
    clockDial: makeClockDialTex(),
    bookSpineVellum: makeBookSpineTex(true),
    bookSpineLeather: makeBookSpineTex(false),
    apsePortrait: makeApsePortraitTex(),
    cartouches,
  };
}

export function KlementinumLibraryDressing() {
  const activeFloor = useGameStore((s) => s.activeFloor);
  const m7 = useGameStore((s) => s.m7);
  const cameraStep = useGameStore((s) => s.cameraStep);

  const armillaryOuterRef = useRef<THREE.Mesh>(null);
  const armillaryInnerRef = useRef<THREE.Mesh>(null);
  const chandelierSwingRef = useRef<THREE.Group>(null);
  const booksVellumP0Ref = useRef<THREE.InstancedMesh>(null);
  const booksLeatherP0Ref = useRef<THREE.InstancedMesh>(null);
  const booksVellumP1Ref = useRef<THREE.InstancedMesh>(null);
  const booksLeatherP1Ref = useRef<THREE.InstancedMesh>(null);
  const godRayMatRef = useRef<THREE.ShaderMaterial>(null);

  const texSet = useMemo(() => getBaroqueTextureSet(), []);
  const customTextures = useMemo(() => createKlementinumTextures(), []);

  useEffect(() => {
    return () => {
      customTextures.celestial?.dispose();
      customTextures.terrestrial?.dispose();
      customTextures.horizonRing?.dispose();
      customTextures.vaultFresco?.dispose();
      customTextures.leadedGlass?.dispose();
      customTextures.clockDial?.dispose();
      customTextures.bookSpineVellum?.dispose();
      customTextures.bookSpineLeather?.dispose();
      customTextures.apsePortrait?.dispose();
      customTextures.cartouches.forEach((t) => t.dispose());
    };
  }, [customTextures]);

  // Hall outer world bounds for curved barrel-vault fresco springings
  const hallBounds = useMemo(() => {
    const [wxW, wy2, wzN] = continuousGridToWorld(3.5, 2, 5.5);
    const [wxE, , wzS] = continuousGridToWorld(19.5, 2, 21.5);
    return {
      wxW,
      wxE,
      wzN,
      wzS,
      wy2,
      hallW: wxE - wxW,
      hallL: wzS - wzN,
      midX: (wxW + wxE) * 0.5,
      midZ: (wzN + wzS) * 0.5,
    };
  }, []);

  // Shared Pure Procedural Baroque Geometries (all disposed cleanly on unmount)
  const geoms = useMemo(() => {
    return {
      solomonicP0: createSolomonicColumnGeometry(3.74, 0.084, 3.25, 0.36),
      flutedP0: createFlutedColumnGeometry(3.74, 0.084, 12),
      solomonicP1: createSolomonicColumnGeometry(2.38, 0.074, 2.5, 0.34),
      flutedP1: createFlutedColumnGeometry(2.38, 0.074, 12),
      portalSolomonic: createSolomonicColumnGeometry(4.0, 0.145, 3.5, 0.32),
      clockSolomonic: createSolomonicColumnGeometry(1.75, 0.042, 2.5, 0.3),
      baluster: createBaroqueBalusterGeometry(0.76, 0.042, 10),
      scrollCorbel: createBaroqueScrollCorbelGeometry(0.15, 0.42, 0.32),
      pedimentHalfSmall: createBrokenScrollPedimentHalfGeometry(0.76, 0.34, 0.1),
      pedimentHalfLarge: createBrokenScrollPedimentHalfGeometry(1.48, 0.62, 0.16),
      windowArchHood: createArchedWindowHoodGeometry(0.68, 0.94, 0.42, 16),
      vaultLong: createVaultSpringingGeometry(hallBounds.hallL, 2.05, 1.82, 24, 10),
      vaultShort: createVaultSpringingGeometry(hallBounds.hallW, 2.05, 1.82, 20, 10),
      vaultRib: createVaultSpringingGeometry(0.28, 2.07, 1.84, 2, 10),
    };
  }, [hallBounds]);

  useEffect(() => {
    return () => {
      Object.values(geoms).forEach((g) => g.dispose());
    };
  }, [geoms]);

  // Shared Baroque Library Materials (only attach non-null textures to avoid Three.js warnings)
  const materials = useMemo(() => {
    const walnut = new THREE.MeshStandardMaterial({
      color: "#4a2c1a",
      ...(texSet.floorParquetAlbedo ? { map: texSet.floorParquetAlbedo } : {}),
      ...(texSet.floorMicroReliefBump
        ? { bumpMap: texSet.floorMicroReliefBump, bumpScale: 0.018 }
        : {}),
      roughness: 0.5,
      metalness: 0.08,
    });
    const darkWalnut = new THREE.MeshStandardMaterial({
      color: "#29170c",
      ...(texSet.floorParquetAlbedo ? { map: texSet.floorParquetAlbedo } : {}),
      roughness: 0.56,
      metalness: 0.06,
    });
    const ebony = new THREE.MeshStandardMaterial({
      color: "#1b1411",
      roughness: 0.36,
      metalness: 0.14,
    });
    const ladderOak = new THREE.MeshStandardMaterial({
      color: "#724928",
      roughness: 0.56,
      metalness: 0.06,
    });
    const giltBrass = new THREE.MeshStandardMaterial({
      color: "#d8ac42",
      roughness: 0.24,
      metalness: 0.86,
    });
    const brightGold = new THREE.MeshStandardMaterial({
      color: "#facc15",
      emissive: "#b45309",
      emissiveIntensity: 0.26,
      roughness: 0.2,
      metalness: 0.9,
    });
    const creamStucco = new THREE.MeshStandardMaterial({
      color: "#e6dcc9",
      ...(texSet.baroqueStuccoAlbedo ? { map: texSet.baroqueStuccoAlbedo } : {}),
      ...(texSet.floorMicroReliefBump
        ? { bumpMap: texSet.floorMicroReliefBump, bumpScale: 0.012 }
        : {}),
      roughness: 0.64,
      metalness: 0.04,
    });
    const crimsonVelvet = new THREE.MeshStandardMaterial({
      color: "#881b1b",
      roughness: 0.68,
      metalness: 0.06,
    });
    const wroughtIron = new THREE.MeshStandardMaterial({
      color: "#1d2229",
      roughness: 0.38,
      metalness: 0.82,
    });
    const vellumPage = new THREE.MeshStandardMaterial({
      color: "#fef3c7",
      roughness: 0.56,
      metalness: 0.04,
    });
    const bookSpineVellumMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      ...(customTextures.bookSpineVellum
        ? { map: customTextures.bookSpineVellum }
        : {}),
      roughness: 0.56,
      metalness: 0.06,
    });
    const bookSpineLeatherMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      ...(customTextures.bookSpineLeather
        ? { map: customTextures.bookSpineLeather }
        : {}),
      roughness: 0.54,
      metalness: 0.12,
    });
    const celestialGlobeMat = new THREE.MeshStandardMaterial({
      color: customTextures.celestial ? "#ffffff" : "#1d3557",
      ...(customTextures.celestial ? { map: customTextures.celestial } : {}),
      roughness: 0.32,
      metalness: 0.16,
    });
    const terrestrialGlobeMat = new THREE.MeshStandardMaterial({
      color: customTextures.terrestrial ? "#ffffff" : "#d6c096",
      ...(customTextures.terrestrial ? { map: customTextures.terrestrial } : {}),
      roughness: 0.36,
      metalness: 0.12,
    });
    const horizonRingMat = new THREE.MeshStandardMaterial({
      color: customTextures.horizonRing ? "#ffffff" : "#d9c59d",
      ...(customTextures.horizonRing ? { map: customTextures.horizonRing } : {}),
      roughness: 0.44,
      metalness: 0.12,
    });
    const vaultFrescoMat = new THREE.MeshStandardMaterial({
      color: "#d9c8ac",
      ...(customTextures.vaultFresco ? { map: customTextures.vaultFresco } : {}),
      roughness: 0.84,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const leadedGlassClosedMat = new THREE.MeshStandardMaterial({
      color: "#c2d4e4",
      emissive: "#6b7d94",
      emissiveIntensity: 0.48,
      ...(customTextures.leadedGlass ? { map: customTextures.leadedGlass } : {}),
      transparent: true,
      opacity: 0.74,
      roughness: 0.24,
    });
    const leadedGlassOpenMat = new THREE.MeshStandardMaterial({
      color: "#fef08a",
      emissive: "#d97706",
      emissiveIntensity: 0.62,
      ...(customTextures.leadedGlass ? { map: customTextures.leadedGlass } : {}),
      transparent: true,
      opacity: 0.84,
      roughness: 0.2,
    });
    const clockDialMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      ...(customTextures.clockDial ? { map: customTextures.clockDial } : {}),
      roughness: 0.28,
      metalness: 0.38,
    });
    const apsePortraitMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      ...(customTextures.apsePortrait ? { map: customTextures.apsePortrait } : {}),
      roughness: 0.42,
      metalness: 0.12,
    });

    const cartoucheMats = new Map<string, THREE.MeshStandardMaterial>();
    customTextures.cartouches.forEach((tex, key) => {
      cartoucheMats.set(
        key,
        new THREE.MeshStandardMaterial({
          color: "#ffffff",
          map: tex,
          roughness: 0.38,
          metalness: 0.28,
        }),
      );
    });

    return {
      walnut,
      darkWalnut,
      ebony,
      ladderOak,
      giltBrass,
      brightGold,
      creamStucco,
      crimsonVelvet,
      wroughtIron,
      vellumPage,
      bookSpineVellumMat,
      bookSpineLeatherMat,
      celestialGlobeMat,
      terrestrialGlobeMat,
      horizonRingMat,
      vaultFrescoMat,
      leadedGlassClosedMat,
      leadedGlassOpenMat,
      clockDialMat,
      apsePortraitMat,
      cartoucheMats,
    };
  }, [texSet, customTextures]);

  useEffect(() => {
    return () => {
      materials.walnut.dispose();
      materials.darkWalnut.dispose();
      materials.ebony.dispose();
      materials.ladderOak.dispose();
      materials.giltBrass.dispose();
      materials.brightGold.dispose();
      materials.creamStucco.dispose();
      materials.crimsonVelvet.dispose();
      materials.wroughtIron.dispose();
      materials.vellumPage.dispose();
      materials.bookSpineVellumMat.dispose();
      materials.bookSpineLeatherMat.dispose();
      materials.celestialGlobeMat.dispose();
      materials.terrestrialGlobeMat.dispose();
      materials.horizonRingMat.dispose();
      materials.vaultFrescoMat.dispose();
      materials.leadedGlassClosedMat.dispose();
      materials.leadedGlassOpenMat.dispose();
      materials.clockDialMat.dispose();
      materials.apsePortraitMat.dispose();
      materials.cartoucheMats.forEach((m) => m.dispose());
    };
  }, [materials]);

  // Volumetric God-Ray Uniforms for West Arched Clerestory Windows
  const godRayUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#fde3a4") },
      uOpacity: { value: 0.11 },
    }),
    [],
  );

  // Deterministic Crammed Two-Story Bookcase Bays & 3,000+ Authentic Klementinum Book Spines
  // Split cleanly into Vellum (with crimson Jesuit catalog bands) and Gold-Tooled Leather Folios
  const {
    bookcaseBays,
    booksVellumP0,
    booksLeatherP0,
    booksVellumP1,
    booksLeatherP1,
  } = useMemo(() => {
    const bays: BookcaseBaySpec[] = [];
    const vellumP0: BookInstanceSpec[] = [];
    const leatherP0: BookInstanceSpec[] = [];
    const vellumP1: BookInstanceSpec[] = [];
    const leatherP1: BookInstanceSpec[] = [];

    const plaquesWest = [
      "THEOLOGIA",
      "PATRISTICA",
      "HISTORIA BOHEMIAE",
      "PHILOSOPHIA",
      "CODICES REGII",
      "JURISPRUDENTIA",
      "MEDICINA",
    ];
    const plaquesEast = [
      "ASTRONOMIA",
      "MATHEMATICA",
      "GEOGRAPHIA",
      "OPTICA",
      "CHRONICA",
      "COSMOGRAPHIA",
      "MECHANICA",
    ];
    const plaquesNorth = [
      "SCRIPTURA SACRA",
      "CONCILIA",
      "LITERAE HUMANIORES",
      "LINGUAE ORIENTALES",
    ];
    const plaquesSouth = [
      "ARCHIVUM REGNI",
      "MANUSCRIPTA",
      "CARTAE PRAGENSES",
      "TABULARIUM",
    ];

    let seed = 16481031;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const pushBook = (spec: BookInstanceSpec) => {
      if (spec.floor === 0) {
        if (spec.hasCrimsonLabel) vellumP0.push(spec);
        else leatherP0.push(spec);
      } else {
        if (spec.hasCrimsonLabel) vellumP1.push(spec);
        else leatherP1.push(spec);
      }
    };

    const zBaysP0 = [6.6, 8.5, 10.4, 13.8, 15.75, 17.7, 19.65];
    // Snugly fill every wall span between the 3 arched clerestory windows (z = 9, 14, 19) on P1!
    const zBaysP1Spec: Array<[number, number]> = [
      [6.85, 3.85],
      [11.5, 5.45],
      [16.5, 5.45],
      [20.75, 2.95],
    ];
    const xBaysNS = [6.0, 8.2, 14.8, 17.0];

    let bayCounter = 0;
    for (const floor of [0, 1] as const) {
      const sideSpecs: Array<[number, number]> =
        floor === 0 ? zBaysP0.map((gz) => [gz, 2.88]) : zBaysP1Spec;
      for (let bi = 0; bi < sideSpecs.length; bi++) {
        const [gz, sideBayW] = sideSpecs[bi]!;
        const hasLadder =
          floor === 0 ? bi === 0 || bi === 3 || bi === 5 : bi === 1 || bi === 2;

        const [wxW, wyW, wzW] = continuousGridToWorld(3.54, floor, gz);
        bays.push({
          id: `west-f${floor}-z${gz}`,
          bayIndex: bayCounter++,
          wx: wxW,
          wy: wyW,
          wz: wzW,
          rotY: Math.PI * 0.5,
          width: sideBayW,
          floor,
          side: "west",
          hasLadder,
          plaque: plaquesWest[bi % plaquesWest.length]!,
        });

        const [wxE, wyE, wzE] = continuousGridToWorld(19.46, floor, gz);
        bays.push({
          id: `east-f${floor}-z${gz}`,
          bayIndex: bayCounter++,
          wx: wxE,
          wy: wyE,
          wz: wzE,
          rotY: -Math.PI * 0.5,
          width: sideBayW,
          floor,
          side: "east",
          hasLadder,
          plaque: plaquesEast[bi % plaquesEast.length]!,
        });
      }

      for (let bi = 0; bi < xBaysNS.length; bi++) {
        const gx = xBaysNS[bi]!;
        const hasLadder = floor === 0 && (bi === 0 || bi === 3);

        const [wxN, wyN, wzN] = continuousGridToWorld(gx, floor, 5.54);
        bays.push({
          id: `north-f${floor}-x${gx}`,
          bayIndex: bayCounter++,
          wx: wxN,
          wy: wyN,
          wz: wzN,
          rotY: 0,
          width: 3.04,
          floor,
          side: "north",
          hasLadder,
          plaque: plaquesNorth[bi % plaquesNorth.length]!,
        });

        const [wxS, wyS, wzS] = continuousGridToWorld(gx, floor, 21.46);
        bays.push({
          id: `south-f${floor}-x${gx}`,
          bayIndex: bayCounter++,
          wx: wxS,
          wy: wyS,
          wz: wzS,
          rotY: Math.PI,
          width: 3.04,
          floor,
          side: "south",
          hasLadder,
          plaque: plaquesSouth[bi % plaquesSouth.length]!,
        });
      }
    }

    const shelfHeightsP0 = [0.28, 0.8, 1.32, 1.84, 2.42, 2.94, 3.46];
    const shelfHeightsP1 = [0.26, 0.72, 1.18, 1.64, 2.1];
    let spineSeq = 1;

    for (const bay of bays) {
      const shelfHeights = bay.floor === 0 ? shelfHeightsP0 : shelfHeightsP1;
      const cos = Math.cos(bay.rotY);
      const sin = Math.sin(bay.rotY);
      const halfSpan = bay.width * 0.45;

      for (let si = 0; si < shelfHeights.length; si++) {
        const sy = shelfHeights[si]!;
        const isFolioShelf = si <= 1;
        let cursor = -halfSpan;
        while (cursor < halfSpan - 0.08) {
          const bookW = (isFolioShelf ? 0.068 : 0.052) + nextRand() * 0.048;
          const bookH = (isFolioShelf ? 0.34 : 0.27) + nextRand() * 0.11;
          const bookD = 0.24 + nextRand() * 0.07;
          const leanZ = nextRand() < 0.09 ? (nextRand() - 0.5) * 0.12 : 0;
          const style = classifyKlementinumBookSpine(spineSeq++ * 1.17, si);

          const lx = cursor + bookW * 0.5;
          const lz = 0.14;
          const wx = bay.wx + lx * cos + lz * sin;
          const wz = bay.wz - lx * sin + lz * cos;

          pushBook({
            x: wx,
            y: bay.wy + sy + bookH * 0.5,
            z: wz,
            rotY: bay.rotY,
            leanZ,
            w: bookW,
            h: bookH,
            d: bookD,
            colorHex: style.colorHex,
            hasCrimsonLabel: style.hasCrimsonLabel,
            floor: bay.floor,
            side: bay.side,
          });
          cursor += bookW + 0.008 + (nextRand() < 0.05 ? 0.018 : 0);
        }
      }
    }

    // Two-shelf credenza books beneath all 6 P1 arched clerestory windows
    for (const wzWin of [9.0, 14.0, 19.0]) {
      for (const side of ["west", "east"] as const) {
        const gx = side === "west" ? 3.56 : 19.44;
        const rotY = side === "west" ? Math.PI * 0.5 : -Math.PI * 0.5;
        const [bwx, bwy, bwz] = continuousGridToWorld(gx, 1, wzWin);
        const cos = Math.cos(rotY);
        const sin = Math.sin(rotY);
        const credShelves = [0.16, 0.54];
        for (let si = 0; si < credShelves.length; si++) {
          const sy = credShelves[si]!;
          let cursor = -0.82;
          while (cursor < 0.76) {
            const bookW = 0.056 + nextRand() * 0.044;
            const bookH = 0.25 + nextRand() * 0.09;
            const bookD = 0.24 + nextRand() * 0.05;
            const style = classifyKlementinumBookSpine(spineSeq++ * 1.31, si + 1);
            const lx = cursor + bookW * 0.5;
            const lz = 0.14;
            pushBook({
              x: bwx + lx * cos + lz * sin,
              y: bwy + sy + bookH * 0.5,
              z: bwz - lx * sin + lz * cos,
              rotY,
              leanZ: 0,
              w: bookW,
              h: bookH,
              d: bookD,
              colorHex: style.colorHex,
              hasCrimsonLabel: style.hasCrimsonLabel,
              floor: 1,
              side,
            });
            cursor += bookW + 0.008;
          }
        }
      }
    }

    // Stacked folios on P0 reading desks & P1 gallery folio chests
    for (const coord of M7_READING_DESKS_P0) {
      const [dx, dy, dz] = gridToWorld(coord);
      for (let stack = 0; stack < 5; stack++) {
        const bx = dx + (stack < 3 ? -0.24 : 0.22) + (nextRand() - 0.5) * 0.08;
        const bz = dz + (stack % 2 === 0 ? -0.14 : 0.12) + (nextRand() - 0.5) * 0.06;
        const level = stack < 3 ? stack : stack - 3;
        const style = classifyKlementinumBookSpine(spineSeq++, stack % 2);
        pushBook({
          x: bx,
          y: dy + 0.82 + level * 0.055,
          z: bz,
          rotY: (nextRand() - 0.5) * 0.9,
          leanZ: 0,
          w: 0.24 + nextRand() * 0.06,
          h: 0.048,
          d: 0.18 + nextRand() * 0.05,
          colorHex: style.colorHex,
          hasCrimsonLabel: style.hasCrimsonLabel,
          floor: 0,
          side: "interior",
        });
      }
    }

    for (const coord of M7_GALLERY_TABLES_P1) {
      const [gx, gy, gz] = gridToWorld(coord);
      for (let stack = 0; stack < 4; stack++) {
        const style = classifyKlementinumBookSpine(spineSeq++, 1);
        pushBook({
          x: gx - 0.22 + (stack % 2) * 0.42,
          y: gy + 0.82 + Math.floor(stack / 2) * 0.055,
          z: gz + (nextRand() - 0.5) * 0.16,
          rotY: (nextRand() - 0.5) * 0.8,
          leanZ: 0,
          w: 0.24,
          h: 0.05,
          d: 0.19,
          colorHex: style.colorHex,
          hasCrimsonLabel: style.hasCrimsonLabel,
          floor: 1,
          side: "interior",
        });
      }
    }

    return {
      bookcaseBays: bays,
      booksVellumP0: vellumP0,
      booksLeatherP0: leatherP0,
      booksVellumP1: vellumP1,
      booksLeatherP1: leatherP1,
    };
  }, []);

  const camAngle = Math.PI * 0.25 + cameraStep * (Math.PI * 0.5);
  const camDirX = Math.sin(camAngle);
  const camDirZ = Math.cos(camAngle);
  const hideEast = camDirX > 0.25;
  const hideWest = camDirX < -0.25;
  const hideSouth = camDirZ > 0.25;
  const hideNorth = camDirZ < -0.25;

  const isSideHidden = (side: WallSide | "interior"): boolean => {
    if (side === "east") return hideEast;
    if (side === "west") return hideWest;
    if (side === "south") return hideSouth;
    if (side === "north") return hideNorth;
    return false;
  };

  useLayoutEffect(() => {
    const applyBooks = (
      mesh: THREE.InstancedMesh | null,
      list: BookInstanceSpec[],
    ) => {
      if (!mesh) return;
      let count = 0;
      for (let i = 0; i < list.length; i++) {
        const b = list[i]!;
        if (
          (b.side === "east" && hideEast) ||
          (b.side === "west" && hideWest) ||
          (b.side === "south" && hideSouth) ||
          (b.side === "north" && hideNorth)
        ) {
          continue;
        }
        _bookDummy.position.set(b.x, b.y, b.z);
        _bookDummy.rotation.set(0, b.rotY, b.leanZ);
        _bookDummy.scale.set(b.w, b.h, b.d);
        _bookDummy.updateMatrix();
        mesh.setMatrixAt(count, _bookDummy.matrix);
        mesh.setColorAt(count, _bookColor.setHex(b.colorHex));
        count++;
      }
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      if (count > 0) mesh.computeBoundingSphere();
    };
    applyBooks(booksVellumP0Ref.current, booksVellumP0);
    applyBooks(booksLeatherP0Ref.current, booksLeatherP0);
    applyBooks(booksVellumP1Ref.current, booksVellumP1);
    applyBooks(booksLeatherP1Ref.current, booksLeatherP1);
  }, [
    booksVellumP0,
    booksLeatherP0,
    booksVellumP1,
    booksLeatherP1,
    hideEast,
    hideWest,
    hideSouth,
    hideNorth,
  ]);

  // Subtle living secondary motion: rotating armillary rings, chandelier sway & twilight God-ray shimmer
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (armillaryOuterRef.current) {
      armillaryOuterRef.current.rotation.y = t * 0.26;
    }
    if (armillaryInnerRef.current) {
      armillaryInnerRef.current.rotation.x = 0.42 + Math.sin(t * 0.62) * 0.18;
      armillaryInnerRef.current.rotation.z = t * 0.36;
    }
    if (chandelierSwingRef.current && !m7?.chandelierDropped) {
      chandelierSwingRef.current.rotation.z = Math.sin(t * 1.05) * 0.02;
      chandelierSwingRef.current.rotation.x = Math.cos(t * 0.8) * 0.015;
    }
    if (godRayMatRef.current) {
      const baseOp = m7?.westWindowOpen ? 0.19 : 0.115;
      godRayMatRef.current.uniforms.uOpacity!.value =
        baseOp + Math.sin(t * 0.85) * 0.016;
    }
  });

  // Wrap-around P1 Scholars' Gallery Balustrade & Cornice segments around open nave well (x: 8..15, z: 8..19)
  const gallerySegments = useMemo(() => {
    const well = KLEMENTINUM_LIBRARY_GEOMETRY.openNaveWell;
    const [wxMin, wy1, wzMin] = continuousGridToWorld(
      well.minX - 0.45,
      1,
      well.minZ - 0.45,
    );
    const [wxMax, , wzMax] = continuousGridToWorld(
      well.maxX + 0.45,
      1,
      well.maxZ + 0.45,
    );
    return {
      wxMin,
      wxMax,
      wy1,
      wzMin,
      wzMax,
      widthX: wxMax - wxMin,
      depthZ: wzMax - wzMin,
      centerX: (wxMin + wxMax) * 0.5,
      centerZ: (wzMin + wzMax) * 0.5,
    };
  }, []);

  const [armX, armY, armZ] = gridToWorld(ARMILLARY_COORD);
  const [winchX, winchY, winchZ] = gridToWorld(CHANDELIER_WINCH);
  const [dropX, dropY, dropZ] = gridToWorld(CHANDELIER_DROP_CENTER);
  const [vaultW0X, vaultY, vaultZ] = gridToWorld(VAULT_COORDS[0]);
  const [vaultW1X] = gridToWorld(VAULT_COORDS[1]);
  const vaultCenterX = (vaultW0X + vaultW1X) * 0.5;
  const [northPortalX, northPortalY, northPortalZ] = continuousGridToWorld(
    11.5,
    0,
    5.45,
  );
  const [winWX, winWY, winWZ] = gridToWorld(WINDOW_VALVE_W);
  const [winEX, winEY, winEZ] = gridToWorld(WINDOW_VALVE_E);

  const showP1Full = activeFloor >= 1;
  const showP2Full = activeFloor === 2;

  const sconcePillars: Array<[number, number, number]> = [
    [7, 0, 8],
    [16, 0, 8],
    [7, 0, 16],
    [16, 0, 16],
  ];

  // Jan Klein Jesuit Astronomical Clocks flanking the South Apse
  const clockCoords: Array<[number, number, number]> = [
    [8.6, 0, 20.8],
    [14.4, 0, 20.8],
  ];

  // 3 tall semicircular arched Baroque clerestory windows per side on P1
  const clerestoryZ = [9.0, 14.0, 19.0];

  const getCartoucheMat = (label: string) =>
    materials.cartoucheMats.get(label) ?? materials.darkWalnut;

  return (
    <group>
      {/* =====================================================================
          1. MONUMENTAL TWO-STORY BAROQUE BOOKCASES (4.6m P0 + 3.2m P1)
             3,000+ Iconic White-Vellum Crimson-Labeled & Leather Books
         ===================================================================== */}
      <instancedMesh
        ref={booksVellumP0Ref}
        args={[undefined, undefined, booksVellumP0.length]}
        material={materials.bookSpineVellumMat}
        receiveShadow
        raycast={NO_RAYCAST}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={booksLeatherP0Ref}
        args={[undefined, undefined, booksLeatherP0.length]}
        material={materials.bookSpineLeatherMat}
        receiveShadow
        raycast={NO_RAYCAST}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      <instancedMesh
        ref={booksVellumP1Ref}
        args={[undefined, undefined, booksVellumP1.length]}
        material={materials.bookSpineVellumMat}
        visible={showP1Full}
        receiveShadow
        raycast={NO_RAYCAST}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={booksLeatherP1Ref}
        args={[undefined, undefined, booksLeatherP1.length]}
        material={materials.bookSpineLeatherMat}
        visible={showP1Full}
        receiveShadow
        raycast={NO_RAYCAST}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {bookcaseBays.map((bay) => {
        if (bay.floor === 1 && !showP1Full) return null;
        if (isSideHidden(bay.side)) return null;

        const isP0 = bay.floor === 0;
        const bayH = isP0
          ? M7_GROUND_FLOOR_HEIGHT - 0.14
          : M7_UPPER_FLOOR_HEIGHT - 0.16;
        const shelves = isP0
          ? [0.26, 0.78, 1.3, 1.82, 2.4, 2.92, 3.44, 3.96]
          : [0.24, 0.7, 1.16, 1.62, 2.08, 2.54];
        const colHalf = bay.width * 0.48;
        const colCenterY = isP0 ? 2.04 : 1.38;
        const corniceY = isP0 ? 4.06 : 2.64;
        const pedimentY = isP0 ? 4.28 : 2.86;
        const ladderH = isP0 ? 4.15 : 2.6;
        const rungCount = isP0 ? 11 : 7;

        return (
          <group
            key={bay.id}
            position={[bay.wx, bay.wy, bay.wz]}
            rotation={[0, bay.rotY, 0]}
          >
            {/* Tall Dark Walnut Back Panel & Molded Base Credenza Plinth */}
            <mesh
              position={[0, bayH * 0.5, -0.04]}
              material={materials.darkWalnut}
              castShadow
              receiveShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[bay.width, bayH, 0.1]} />
            </mesh>
            <mesh
              position={[0, 0.14, 0.12]}
              material={materials.walnut}
              castShadow
              receiveShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[bay.width + 0.08, 0.26, 0.42]} />
            </mesh>
            {/* Gilded Plinth Base Trim */}
            <mesh
              position={[0, 0.27, 0.32]}
              material={materials.giltBrass}
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[bay.width + 0.1, 0.025, 0.03]} />
            </mesh>

            {/* Carved Walnut Bookshelves with Gilded Front Molding */}
            {shelves.map((sy, idx) => (
              <group key={idx} position={[0, sy, 0.14]}>
                <mesh
                  material={materials.walnut}
                  receiveShadow
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[bay.width - 0.06, 0.055, 0.36]} />
                </mesh>
                <mesh
                  position={[0, 0, 0.185]}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[bay.width - 0.02, 0.024, 0.022]} />
                </mesh>
              </group>
            ))}

            {/* Mid-height Gilded Horizontal Ledge & Brass Rolling-Ladder Rail on P0 */}
            {isP0 && (
              <>
                <mesh
                  position={[0, 2.31, 0.24]}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[bay.width + 0.12, 0.085, 0.18]} />
                </mesh>
                <mesh
                  position={[0, 3.86, 0.36]}
                  rotation={[0, 0, Math.PI * 0.5]}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                >
                  <cylinderGeometry args={[0.022, 0.022, bay.width + 0.14, 8]} />
                </mesh>
              </>
            )}

            {/* Authentic Alternating Twisted Helical Solomonic & Smooth Fluted Columns */}
            {[-colHalf, 0, colHalf].map((cx, cIdx) => {
              const isSolomonic = (bay.bayIndex + cIdx) % 2 === 0;
              const colGeom = isP0
                ? isSolomonic
                  ? geoms.solomonicP0
                  : geoms.flutedP0
                : isSolomonic
                  ? geoms.solomonicP1
                  : geoms.flutedP1;
              return (
                <group key={cIdx} position={[cx, 0, 0.28]}>
                  {/* Molded Attic Base Pedestal & Gilded Torus Collar */}
                  <mesh
                    position={[0, 0.18, 0]}
                    material={materials.darkWalnut}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.21, 0.22, 0.21]} />
                  </mesh>
                  <mesh
                    position={[0, 0.3, 0]}
                    material={materials.giltBrass}
                    raycast={NO_RAYCAST}
                  >
                    <cylinderGeometry args={[0.1, 0.115, 0.055, 10]} />
                  </mesh>
                  {/* True 3D Helical Solomonic or Classical Fluted Shaft */}
                  <mesh
                    position={[0, colCenterY, 0]}
                    geometry={colGeom}
                    material={materials.walnut}
                    raycast={NO_RAYCAST}
                  />
                  {/* Sculpted Multi-Tier Gilded Corinthian Capital */}
                  <mesh
                    position={[0, corniceY - 0.21, 0]}
                    material={materials.giltBrass}
                    raycast={NO_RAYCAST}
                  >
                    <cylinderGeometry args={[0.105, 0.082, 0.09, 10]} />
                  </mesh>
                  <mesh
                    position={[0, corniceY - 0.12, 0]}
                    material={materials.brightGold}
                    raycast={NO_RAYCAST}
                  >
                    <cylinderGeometry args={[0.145, 0.095, 0.14, 10]} />
                  </mesh>
                  <mesh
                    position={[0, corniceY - 0.04, 0]}
                    material={materials.giltBrass}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.28, 0.05, 0.28]} />
                  </mesh>
                </group>
              );
            })}

            {/* Projecting Baroque Coved Top Cornice */}
            <mesh
              position={[0, corniceY, 0.24]}
              material={materials.walnut}
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[bay.width + 0.16, 0.15, 0.44]} />
            </mesh>
            <mesh
              position={[0, corniceY + 0.065, 0.44]}
              material={materials.giltBrass}
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[bay.width + 0.18, 0.042, 0.045]} />
            </mesh>

            {/* Sculpted Curved Broken-Scroll Pediment & Readable Gilded Latin Faculty Cartouche */}
            <mesh
              position={[-0.44, pedimentY - 0.16, 0.34]}
              geometry={geoms.pedimentHalfSmall}
              material={materials.giltBrass}
              scale={[-1, 1, 1]}
              raycast={NO_RAYCAST}
            />
            <mesh
              position={[0.44, pedimentY - 0.16, 0.34]}
              geometry={geoms.pedimentHalfSmall}
              material={materials.giltBrass}
              raycast={NO_RAYCAST}
            />
            <mesh
              position={[0, pedimentY + 0.02, 0.36]}
              material={materials.brightGold}
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[1.18, 0.26, 0.065]} />
            </mesh>
            <mesh
              position={[0, pedimentY + 0.02, 0.4]}
              material={getCartoucheMat(bay.plaque)}
              raycast={NO_RAYCAST}
            >
              <planeGeometry args={[1.08, 0.21]} />
            </mesh>

            {/* Rolling Oak & Brass Baroque Library Ladder */}
            {bay.hasLadder && (
              <group position={[0.44, 0, 0.48]} rotation={[-0.14, 0, 0]}>
                {[-0.22, 0.22].map((lx, lIdx) => (
                  <mesh
                    key={lIdx}
                    position={[lx, ladderH * 0.5, 0]}
                    material={materials.ladderOak}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.048, ladderH, 0.065]} />
                  </mesh>
                ))}
                {Array.from({ length: rungCount }, (_, ri) => (
                  <mesh
                    key={ri}
                    position={[
                      0,
                      0.32 + ri * ((ladderH - 0.55) / (rungCount - 1)),
                      0,
                    ]}
                    material={materials.ladderOak}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.44, 0.032, 0.055]} />
                  </mesh>
                ))}
                {[-0.22, 0.22].map((lx, hIdx) => (
                  <mesh
                    key={`hook-${hIdx}`}
                    position={[lx, ladderH - 0.08, -0.05]}
                    material={materials.giltBrass}
                    raycast={NO_RAYCAST}
                  >
                    <torusGeometry args={[0.045, 0.014, 6, 10, Math.PI * 1.4]} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        );
      })}

      {/* =====================================================================
          1B. GRAND BAROQUE NORTH PORTAL (`COLLEGIUM CLEMENTINUM · MDCXLVIII`)
         ===================================================================== */}
      {!hideNorth && (
        <group position={[northPortalX, northPortalY, northPortalZ]}>
          {/* Paired Twisted Solomonic Portal Columns with Gilded Corinthian Capitals */}
          {[-1.62, 1.62].map((px, idx) => (
            <group key={`np-col-${idx}`} position={[px, 0, 0.28]}>
              <mesh
                position={[0, 0.22, 0]}
                material={materials.darkWalnut}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.42, 0.44, 0.42]} />
              </mesh>
              <mesh
                position={[0, 2.15, 0]}
                geometry={geoms.portalSolomonic}
                material={materials.walnut}
                castShadow
                raycast={NO_RAYCAST}
              />
              <mesh
                position={[0, 4.18, 0]}
                material={materials.brightGold}
                castShadow
                raycast={NO_RAYCAST}
              >
                <cylinderGeometry args={[0.24, 0.16, 0.26, 12]} />
              </mesh>
              <mesh
                position={[0, 4.32, 0]}
                material={materials.giltBrass}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.46, 0.08, 0.46]} />
              </mesh>
            </group>
          ))}
          {/* Molded Entablature & Readable `COLLEGIUM CLEMENTINUM · MDCXLVIII` Tablet */}
          <mesh
            position={[0, 4.44, 0.32]}
            material={materials.walnut}
            castShadow
            raycast={NO_RAYCAST}
          >
            <boxGeometry args={[3.9, 0.34, 0.54]} />
          </mesh>
          <mesh
            position={[0, 4.44, 0.6]}
            material={getCartoucheMat("COLLEGIUM CLEMENTINUM · MDCXLVIII")}
            raycast={NO_RAYCAST}
          >
            <planeGeometry args={[3.2, 0.36]} />
          </mesh>
          {/* True Curved Broken-Scroll Baroque Pediment & Golden Jesuit Medallion */}
          <mesh
            position={[-0.36, 4.6, 0.38]}
            geometry={geoms.pedimentHalfLarge}
            material={materials.giltBrass}
            scale={[-1, 1, 1]}
            castShadow
            raycast={NO_RAYCAST}
          />
          <mesh
            position={[0.36, 4.6, 0.38]}
            geometry={geoms.pedimentHalfLarge}
            material={materials.giltBrass}
            castShadow
            raycast={NO_RAYCAST}
          />
          <mesh
            position={[0, 4.95, 0.44]}
            rotation={[Math.PI * 0.5, 0, 0]}
            material={materials.brightGold}
            castShadow
            raycast={NO_RAYCAST}
          >
            <cylinderGeometry args={[0.38, 0.38, 0.09, 16]} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          1C. CURVED JAN HIEBEL BARREL-VAULT FRESCO SPRINGINGS, LUNETTE RIBS
              & GILDED JESUIT SCHOLAR MEDALLIONS (`y = 7.8m..9.95m`)
         ===================================================================== */}
      {showP1Full && (
        <group>
          {/* West Curved Barrel-Vault Springing */}
          {!hideWest && (
            <group position={[hallBounds.wxW + 0.08, hallBounds.wy2, hallBounds.midZ]}>
              <mesh
                geometry={geoms.vaultLong}
                material={materials.vaultFrescoMat}
                raycast={NO_RAYCAST}
              />
              {/* Curved Gilded Stucco Transverse Vault Ribs */}
              {[-9.6, -4.8, 0, 4.8, 9.6].map((rz, idx) => (
                <mesh
                  key={`w-rib-${idx}`}
                  position={[0.02, -0.02, rz]}
                  geometry={geoms.vaultRib}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                />
              ))}
              {/* Gilded Oval Jesuit Scholar Medallions above the Cornice */}
              {[-7.2, -2.4, 2.4, 7.2].map((mz, idx) => (
                <group key={`w-med-${idx}`} position={[0.45, 0.72, mz]} rotation={[0, Math.PI * 0.5, 0]}>
                  <mesh material={materials.brightGold} raycast={NO_RAYCAST}>
                    <torusGeometry args={[0.36, 0.048, 8, 18]} />
                  </mesh>
                  <mesh material={materials.crimsonVelvet} raycast={NO_RAYCAST}>
                    <circleGeometry args={[0.32, 16]} />
                  </mesh>
                </group>
              ))}
            </group>
          )}

          {/* East Curved Barrel-Vault Springing */}
          {!hideEast && (
            <group
              position={[hallBounds.wxE - 0.08, hallBounds.wy2, hallBounds.midZ]}
              rotation={[0, Math.PI, 0]}
            >
              <mesh
                geometry={geoms.vaultLong}
                material={materials.vaultFrescoMat}
                raycast={NO_RAYCAST}
              />
              {[-9.6, -4.8, 0, 4.8, 9.6].map((rz, idx) => (
                <mesh
                  key={`e-rib-${idx}`}
                  position={[0.02, -0.02, rz]}
                  geometry={geoms.vaultRib}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                />
              ))}
              {[-7.2, -2.4, 2.4, 7.2].map((mz, idx) => (
                <group key={`e-med-${idx}`} position={[0.45, 0.72, mz]} rotation={[0, Math.PI * 0.5, 0]}>
                  <mesh material={materials.brightGold} raycast={NO_RAYCAST}>
                    <torusGeometry args={[0.36, 0.048, 8, 18]} />
                  </mesh>
                  <mesh material={materials.crimsonVelvet} raycast={NO_RAYCAST}>
                    <circleGeometry args={[0.32, 16]} />
                  </mesh>
                </group>
              ))}
            </group>
          )}

          {/* North Curved Barrel-Vault Springing */}
          {!hideNorth && (
            <group
              position={[hallBounds.midX, hallBounds.wy2, hallBounds.wzN + 0.08]}
              rotation={[0, -Math.PI * 0.5, 0]}
            >
              <mesh
                geometry={geoms.vaultShort}
                material={materials.vaultFrescoMat}
                raycast={NO_RAYCAST}
              />
              {[-8.0, -3.2, 3.2, 8.0].map((rx, idx) => (
                <mesh
                  key={`n-rib-${idx}`}
                  position={[0.02, -0.02, rx]}
                  geometry={geoms.vaultRib}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                />
              ))}
            </group>
          )}

          {/* South Curved Barrel-Vault Springing */}
          {!hideSouth && (
            <group
              position={[hallBounds.midX, hallBounds.wy2, hallBounds.wzS - 0.08]}
              rotation={[0, Math.PI * 0.5, 0]}
            >
              <mesh
                geometry={geoms.vaultShort}
                material={materials.vaultFrescoMat}
                raycast={NO_RAYCAST}
              />
              {[-8.0, -3.2, 3.2, 8.0].map((rx, idx) => (
                <mesh
                  key={`s-rib-${idx}`}
                  position={[0.02, -0.02, rx]}
                  geometry={geoms.vaultRib}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                />
              ))}
            </group>
          )}
        </group>
      )}

      {/* =====================================================================
          1D. SCULPTED BAROQUE PILLAR BASES, GILDED CORINTHIAN CAPITALS &
              DOUBLE-ARM BRASS CANDELABRA SCONCES (`y = 2.35m`)
         ===================================================================== */}
      {[8, 12, 16, 20].flatMap((pz) =>
        [7, 16].map((px) => {
          const [wx, wy, wz] = gridToWorld({ x: px, y: 0, z: pz });
          return (
            <group key={`pillar-dress-${px}-${pz}`} position={[wx, wy, wz]}>
              {/* Molded Dark-Walnut & Gilt Baroque Column Pedestal Plinth */}
              <mesh
                position={[0, 0.16, 0]}
                material={materials.darkWalnut}
                castShadow
                receiveShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[1.18, 0.32, 1.18]} />
              </mesh>
              <mesh
                position={[0, 0.35, 0]}
                material={materials.giltBrass}
                raycast={NO_RAYCAST}
              >
                <cylinderGeometry args={[0.58, 0.62, 0.08, 16]} />
              </mesh>
              {/* Gilded Astragal Necking Ring & Flared Corinthian Capital visible beneath P1 Cornice */}
              <mesh
                position={[0, 3.84, 0]}
                material={materials.giltBrass}
                raycast={NO_RAYCAST}
              >
                <torusGeometry args={[0.48, 0.042, 8, 18]} />
              </mesh>
              <mesh
                position={[0, 4.04, 0]}
                material={materials.brightGold}
                castShadow
                raycast={NO_RAYCAST}
              >
                <cylinderGeometry args={[0.64, 0.48, 0.34, 16]} />
              </mesh>
              <mesh
                position={[0, 4.24, 0]}
                material={materials.giltBrass}
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[1.28, 0.12, 1.28]} />
              </mesh>
            </group>
          );
        }),
      )}
      {sconcePillars.map(([px, py, pz], idx) => {
        const [wx, wy, wz] = gridToWorld({ x: px, y: py as 0, z: pz });
        const inwardDir = px < 11 ? 1 : -1;
        return (
          <group
            key={`pillar-sconce-${idx}`}
            position={[wx + inwardDir * 0.56, wy + 2.35, wz]}
            rotation={[0, inwardDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]}
          >
            <mesh material={materials.giltBrass} castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[0.24, 0.46, 0.06]} />
            </mesh>
            {[-0.19, 0.19].map((ax, aIdx) => (
              <group key={aIdx} position={[ax, -0.02, 0.18]}>
                <mesh
                  rotation={[0.2, 0, 0]}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[0.04, 0.04, 0.34]} />
                </mesh>
                <mesh
                  position={[0, 0.04, 0.14]}
                  material={materials.brightGold}
                  raycast={NO_RAYCAST}
                >
                  <cylinderGeometry args={[0.065, 0.04, 0.04, 10]} />
                </mesh>
                <mesh
                  position={[0, 0.16, 0.14]}
                  material={materials.vellumPage}
                  raycast={NO_RAYCAST}
                >
                  <cylinderGeometry args={[0.028, 0.032, 0.22, 8]} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}

      {/* =====================================================================
          1E. TWO JAN KLEIN JESUIT ASTRONOMICAL FLOOR CLOCKS (South Apse)
              Ebony & Walnut Cases, Spiral Colonnettes, Twin Tychonic/Copernican Dials
         ===================================================================== */}
      {clockCoords.map(([cx, cy, cz], idx) => {
        const [wx, wy, wz] = continuousGridToWorld(cx, cy, cz);
        return (
          <group key={`astro-clock-${idx}`} position={[wx, wy, wz]}>
            {/* Stepped Ebony & Gilt Plinth */}
            <mesh
              position={[0, 0.22, 0]}
              material={materials.ebony}
              castShadow
              receiveShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.76, 0.44, 0.58]} />
            </mesh>
            <mesh
              position={[0, 0.45, 0]}
              material={materials.giltBrass}
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.8, 0.05, 0.62]} />
            </mesh>
            {/* Tall Sculpted Walnut Waist Case with Flanking Twisted Colonnettes */}
            <mesh
              position={[0, 1.38, 0]}
              material={materials.walnut}
              castShadow
              receiveShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.58, 1.84, 0.46]} />
            </mesh>
            {[-0.31, 0.31].map((sx, sIdx) => (
              <mesh
                key={`ck-col-${sIdx}`}
                position={[sx, 1.36, -0.22]}
                geometry={geoms.clockSolomonic}
                material={materials.giltBrass}
                raycast={NO_RAYCAST}
              />
            ))}
            {/* Visible Brass Pendulum & Lower Planetary Sub-Dial */}
            <mesh
              position={[0, 1.32, -0.24]}
              material={materials.giltBrass}
              raycast={NO_RAYCAST}
            >
              <cylinderGeometry args={[0.012, 0.012, 0.92, 6]} />
            </mesh>
            <mesh
              position={[0, 0.88, -0.25]}
              rotation={[Math.PI * 0.5, 0, 0]}
              material={materials.brightGold}
              raycast={NO_RAYCAST}
            >
              <cylinderGeometry args={[0.11, 0.11, 0.03, 14]} />
            </mesh>
            {/* Baroque Hood with Twin-Ring Astronomical Dial (Tychonic / Copernican) */}
            <mesh
              position={[0, 2.58, 0]}
              material={materials.ebony}
              castShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.74, 0.72, 0.54]} />
            </mesh>
            <mesh
              position={[0, 2.58, -0.28]}
              rotation={[0, Math.PI, 0]}
              material={materials.clockDialMat}
              raycast={NO_RAYCAST}
            >
              <planeGeometry args={[0.56, 0.56]} />
            </mesh>
            {/* Arched Gilded Hood Crest & Crowned Celestial Globe Finial */}
            <mesh
              position={[0, 2.98, 0]}
              material={materials.giltBrass}
              castShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.78, 0.09, 0.58]} />
            </mesh>
            <mesh
              position={[0, 3.16, 0]}
              material={materials.brightGold}
              castShadow
              raycast={NO_RAYCAST}
            >
              <sphereGeometry args={[0.13, 12, 12]} />
            </mesh>
            <mesh
              position={[0, 3.16, 0]}
              rotation={[0.4, 0, 0.3]}
              material={materials.giltBrass}
              raycast={NO_RAYCAST}
            >
              <torusGeometry args={[0.17, 0.016, 6, 16]} />
            </mesh>
          </group>
        );
      })}

      {/* =====================================================================
          2. FOUR MUSEUM-GRADE BLAEU / CORONELLI CELESTIAL & TERRESTRIAL GLOBES
         ===================================================================== */}
      {GLOBE_COORDS.map((coord, idx) => {
        const [gx, gy, gz] = gridToWorld(coord);
        const isCelestial = idx % 2 === 0;
        return (
          <group key={`blaeu-globe-${idx}`} position={[gx, gy, gz]}>
            {/* Molded Circular Walnut Base & Compass-Rose Cross Stretcher */}
            <mesh
              position={[0, 0.06, 0]}
              material={materials.darkWalnut}
              castShadow
              receiveShadow
              raycast={NO_RAYCAST}
            >
              <cylinderGeometry args={[0.52, 0.58, 0.12, 16]} />
            </mesh>
            <mesh
              position={[0, 0.16, 0]}
              material={materials.walnut}
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.72, 0.05, 0.12]} />
            </mesh>
            <mesh
              position={[0, 0.16, 0]}
              rotation={[0, Math.PI * 0.5, 0]}
              material={materials.walnut}
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.72, 0.05, 0.12]} />
            </mesh>
            {/* Central Brass Compass Rose Bowl on Lower Stretcher */}
            <mesh
              position={[0, 0.2, 0]}
              material={materials.giltBrass}
              raycast={NO_RAYCAST}
            >
              <cylinderGeometry args={[0.15, 0.17, 0.07, 14]} />
            </mesh>
            <mesh
              position={[0, 0.24, 0]}
              rotation={[-Math.PI * 0.5, 0, 0]}
              material={materials.horizonRingMat}
              raycast={NO_RAYCAST}
            >
              <circleGeometry args={[0.13, 14]} />
            </mesh>

            {/* Four Lathe-Turned Baroque Walnut Baluster Cradle Legs */}
            {[
              [-0.29, -0.29],
              [0.29, -0.29],
              [-0.29, 0.29],
              [0.29, 0.29],
            ].map(([lx, lz], lIdx) => (
              <mesh
                key={lIdx}
                position={[lx!, 0.09, lz!]}
                geometry={geoms.baluster}
                material={materials.walnut}
                scale={[1.05, 0.85, 1.05]}
                castShadow
                raycast={NO_RAYCAST}
              />
            ))}

            {/* Engraved Octagonal Zodiacal Horizon Ring (Paper-on-Walnut + Brass Rim) */}
            <mesh
              position={[0, 0.74, 0]}
              material={materials.walnut}
              castShadow
              raycast={NO_RAYCAST}
            >
              <cylinderGeometry args={[0.56, 0.54, 0.075, 8]} />
            </mesh>
            <mesh
              position={[0, 0.785, 0]}
              rotation={[-Math.PI * 0.5, 0, Math.PI / 8]}
              material={materials.horizonRingMat}
              raycast={NO_RAYCAST}
            >
              <ringGeometry args={[0.42, 0.55, 8]} />
            </mesh>
            <mesh
              position={[0, 0.77, 0]}
              rotation={[Math.PI * 0.5, 0, 0]}
              material={materials.giltBrass}
              raycast={NO_RAYCAST}
            >
              <torusGeometry args={[0.55, 0.02, 6, 24]} />
            </mesh>

            {/* Calibrated Brass Meridian Ring (50° Prague Latitude) & 512×256 Blaeu Sphere */}
            <group position={[0, 0.86, 0]} rotation={[0.18, idx * 0.85, 0.41]}>
              <mesh
                material={materials.giltBrass}
                castShadow
                raycast={NO_RAYCAST}
              >
                <torusGeometry args={[0.46, 0.03, 10, 28]} />
              </mesh>
              <mesh
                material={
                  isCelestial
                    ? materials.celestialGlobeMat
                    : materials.terrestrialGlobeMat
                }
                castShadow
                receiveShadow
                raycast={NO_RAYCAST}
              >
                <sphereGeometry args={[0.4, 24, 20]} />
              </mesh>
              <mesh material={materials.brightGold} raycast={NO_RAYCAST}>
                <cylinderGeometry args={[0.018, 0.018, 0.98, 8]} />
              </mesh>
              <mesh
                position={[0, 0.49, 0]}
                material={materials.brightGold}
                raycast={NO_RAYCAST}
              >
                <sphereGeometry args={[0.042, 8, 8]} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* =====================================================================
          3. CENTERPIECE TYCHO BRAHE GILDED ARMILLARY ORRERY (`[11, 0, 14]`)
         ===================================================================== */}
      <group position={[armX, armY, armZ]}>
        <mesh
          position={[0, 0.16, 0]}
          material={materials.creamStucco}
          castShadow
          receiveShadow
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.6, 0.7, 0.32, 8]} />
        </mesh>
        <mesh
          position={[0, 0.34, 0]}
          material={materials.giltBrass}
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.56, 0.62, 0.05, 8]} />
        </mesh>
        <mesh
          position={[0, 0.58, 0]}
          material={materials.walnut}
          castShadow
          receiveShadow
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.36, 0.46, 0.46, 8]} />
        </mesh>
        <mesh
          position={[0, 0.83, 0]}
          material={materials.giltBrass}
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.44, 0.38, 0.08, 8]} />
        </mesh>
        {/* Brass Horizon Ring & Cradle Semicircle */}
        <mesh
          position={[0, 1.38, 0]}
          rotation={[Math.PI * 0.5, 0, 0]}
          material={materials.giltBrass}
          raycast={NO_RAYCAST}
        >
          <torusGeometry args={[0.68, 0.032, 8, 32]} />
        </mesh>
        <mesh
          position={[0, 0.98, 0]}
          material={materials.giltBrass}
          castShadow
          raycast={NO_RAYCAST}
        >
          <torusGeometry args={[0.64, 0.038, 10, 28, Math.PI]} />
        </mesh>

        <group position={[0, 1.38, 0]}>
          <mesh
            ref={armillaryOuterRef}
            material={materials.giltBrass}
            castShadow
            raycast={NO_RAYCAST}
          >
            <torusGeometry args={[0.62, 0.038, 10, 32]} />
          </mesh>
          <mesh
            rotation={[Math.PI * 0.36, 0.4, 0]}
            material={materials.brightGold}
            castShadow
            raycast={NO_RAYCAST}
          >
            <torusGeometry args={[0.55, 0.058, 8, 32]} />
          </mesh>
          <mesh
            ref={armillaryInnerRef}
            material={materials.giltBrass}
            castShadow
            raycast={NO_RAYCAST}
          >
            <torusGeometry args={[0.42, 0.028, 8, 26]} />
          </mesh>
          {/* Polar Axis Needle & Radiant Sun Core */}
          <mesh
            rotation={[0, 0, 0.41]}
            material={materials.brightGold}
            raycast={NO_RAYCAST}
          >
            <cylinderGeometry args={[0.016, 0.016, 1.38, 8]} />
          </mesh>
          <mesh
            material={materials.brightGold}
            castShadow
            raycast={NO_RAYCAST}
          >
            <sphereGeometry args={[0.16, 16, 14]} />
          </mesh>
        </group>
      </group>

      {/* =====================================================================
          4. THREE ILLUMINATED ROYAL CODEX LECTERNS + DROPPED CODEX PORTFOLIOS
         ===================================================================== */}
      {CODEX_LECTERN_COORDS.map((coord, idx) => {
        const [lx, ly, lz] = gridToWorld(coord);
        const codexState = m7?.codices[idx];
        const onLectern =
          !codexState ||
          (codexState.status === "lectern" &&
            codexState.pos.x === coord.x &&
            codexState.pos.y === coord.y &&
            codexState.pos.z === coord.z);
        if (coord.y === 1 && !showP1Full) return null;

        return (
          <group key={`codex-lectern-${idx}`} position={[lx, ly, lz]}>
            <mesh
              position={[0, 0.08, 0]}
              material={materials.darkWalnut}
              castShadow
              receiveShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.72, 0.16, 0.62]} />
            </mesh>
            <mesh
              position={[0, 0.14, 0]}
              geometry={geoms.baluster}
              material={materials.walnut}
              scale={[2.6, 1.0, 2.6]}
              castShadow
              raycast={NO_RAYCAST}
            />
            <group position={[0, 0.94, 0]} rotation={[0.38, 0, 0]}>
              <mesh
                material={materials.walnut}
                castShadow
                receiveShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.76, 0.07, 0.56]} />
              </mesh>
              <mesh
                position={[0, 0.045, 0]}
                material={materials.crimsonVelvet}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.68, 0.035, 0.48]} />
              </mesh>
              <mesh
                position={[0, 0.04, 0.25]}
                material={materials.giltBrass}
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.74, 0.04, 0.03]} />
              </mesh>

              {onLectern && (
                <group position={[0, 0.095, 0]}>
                  <mesh
                    material={materials.crimsonVelvet}
                    castShadow
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.52, 0.05, 0.38]} />
                  </mesh>
                  <mesh
                    position={[-0.12, 0.035, 0]}
                    rotation={[0, 0, 0.08]}
                    material={materials.vellumPage}
                    castShadow
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.23, 0.03, 0.34]} />
                  </mesh>
                  <mesh
                    position={[0.12, 0.035, 0]}
                    rotation={[0, 0, -0.08]}
                    material={materials.vellumPage}
                    castShadow
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.23, 0.03, 0.34]} />
                  </mesh>
                  <mesh
                    position={[-0.11, 0.055, 0]}
                    material={materials.brightGold}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.12, 0.01, 0.18]} />
                  </mesh>
                </group>
              )}
            </group>

            {onLectern && (
              <mesh
                position={[0, 0.035, 0]}
                rotation={[-Math.PI * 0.5, 0, 0]}
                raycast={NO_RAYCAST}
              >
                <ringGeometry args={[0.48, 0.58, 24]} />
                <meshBasicMaterial
                  color="#facc15"
                  transparent
                  opacity={0.72}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Dropped Codices on the Battlefield Floor */}
      {m7?.codices
        .filter(
          (c) =>
            c.status === "lectern" &&
            (c.pos.x !== c.homeLectern.x ||
              c.pos.y !== c.homeLectern.y ||
              c.pos.z !== c.homeLectern.z),
        )
        .map((c) => {
          const [dx, dy, dz] = gridToWorld(c.pos);
          return (
            <group key={`dropped-${c.id}`} position={[dx, dy + 0.08, dz]}>
              <mesh
                rotation={[-Math.PI * 0.5, 0, 0]}
                position={[0, -0.04, 0]}
                raycast={NO_RAYCAST}
              >
                <ringGeometry args={[0.38, 0.52, 24]} />
                <meshBasicMaterial
                  color="#facc15"
                  transparent
                  opacity={0.85}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh
                material={materials.crimsonVelvet}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.44, 0.11, 0.34]} />
              </mesh>
              <mesh
                position={[0, 0.06, 0]}
                material={materials.brightGold}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.28, 0.02, 0.22]} />
              </mesh>
            </group>
          );
        })}

      {/* =====================================================================
          5. CANTILEVERED P1 SCHOLARS' GALLERY: COVED CORNICE, S-SCROLL CORBELS,
             LATHE-TURNED BALUSTERS & FORGED WROUGHT-IRON / GILT SCROLLWORK
         ===================================================================== */}
      {showP1Full && (
        <group>
          {/* North & South Gallery Runs */}
          {[gallerySegments.wzMin, gallerySegments.wzMax].map((wz, idx) => {
            const inwardRotY = idx === 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
            const inwardZ = idx === 0 ? 1 : -1;
            return (
              <group
                key={`gal-ns-${idx}`}
                position={[gallerySegments.centerX, gallerySegments.wy1, wz]}
              >
                {/* Coved Cream-Stucco & Gilt Overhang Fascia */}
                <mesh
                  position={[0, -0.2, 0]}
                  material={materials.creamStucco}
                  castShadow
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[gallerySegments.widthX + 0.24, 0.36, 0.28]} />
                </mesh>
                <mesh
                  position={[0, -0.04, inwardZ * 0.14]}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[gallerySegments.widthX + 0.28, 0.045, 0.04]} />
                </mesh>
                <mesh
                  position={[0, -0.37, 0]}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[gallerySegments.widthX + 0.28, 0.065, 0.32]} />
                </mesh>
                {/* Sculpted Baroque S-Scroll Console Corbels & Crimson-Gold Fascia Medallions */}
                {Array.from({ length: 8 }, (_, ci) => {
                  const cx =
                    -gallerySegments.widthX * 0.44 +
                    (ci / 7) * (gallerySegments.widthX * 0.88);
                  return (
                    <group key={`corb-ns-${ci}`} position={[cx, -0.36, 0]}>
                      <mesh
                        rotation={[0, inwardRotY, 0]}
                        geometry={geoms.scrollCorbel}
                        material={materials.walnut}
                        raycast={NO_RAYCAST}
                      />
                      {ci % 2 === 0 && (
                        <mesh
                          position={[0, 0.16, inwardZ * 0.155]}
                          material={materials.brightGold}
                          raycast={NO_RAYCAST}
                        >
                          <boxGeometry args={[0.28, 0.16, 0.03]} />
                        </mesh>
                      )}
                    </group>
                  );
                })}

                {/* Walnut Base Plinth, Handrail & Gilt Cresting */}
                <mesh
                  position={[0, 0.09, 0]}
                  material={materials.darkWalnut}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[gallerySegments.widthX, 0.15, 0.2]} />
                </mesh>
                <mesh
                  position={[0, 0.91, 0]}
                  material={materials.walnut}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[gallerySegments.widthX + 0.1, 0.095, 0.24]} />
                </mesh>
                <mesh
                  position={[0, 0.97, 0]}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[gallerySegments.widthX + 0.08, 0.026, 0.14]} />
                </mesh>

                {/* Alternating Lathe-Turned Balusters & Refined Forged Wrought-Iron / Gilt S-Scrollwork */}
                {Array.from({ length: 17 }, (_, bi) => {
                  const bx =
                    -gallerySegments.widthX * 0.46 +
                    (bi / 16) * (gallerySegments.widthX * 0.92);
                  const isScroll = bi % 2 === 1;
                  return isScroll ? (
                    <group key={bi} position={[bx, 0.51, 0]}>
                      {/* Slender Vertical Iron Stanchion + Twin Delicate Gilded Baroque C-Scrolls */}
                      <mesh material={materials.wroughtIron} raycast={NO_RAYCAST}>
                        <cylinderGeometry args={[0.012, 0.012, 0.72, 6]} />
                      </mesh>
                      <mesh
                        position={[-0.085, 0.12, 0]}
                        material={materials.wroughtIron}
                        raycast={NO_RAYCAST}
                      >
                        <torusGeometry args={[0.1, 0.013, 6, 12, Math.PI * 1.45]} />
                      </mesh>
                      <mesh
                        position={[0.085, -0.12, 0]}
                        rotation={[0, 0, Math.PI]}
                        material={materials.wroughtIron}
                        raycast={NO_RAYCAST}
                      >
                        <torusGeometry args={[0.1, 0.013, 6, 12, Math.PI * 1.45]} />
                      </mesh>
                      <mesh material={materials.brightGold} raycast={NO_RAYCAST}>
                        <octahedronGeometry args={[0.055, 0]} />
                      </mesh>
                    </group>
                  ) : (
                    <mesh
                      key={bi}
                      position={[bx, 0.14, 0]}
                      geometry={geoms.baluster}
                      material={materials.walnut}
                      raycast={NO_RAYCAST}
                    />
                  );
                })}
              </group>
            );
          })}

          {/* West & East Gallery Runs */}
          {[gallerySegments.wxMin, gallerySegments.wxMax].map((wx, idx) => {
            const inwardRotY = idx === 0 ? 0 : Math.PI;
            const inwardX = idx === 0 ? 1 : -1;
            return (
              <group
                key={`gal-we-${idx}`}
                position={[wx, gallerySegments.wy1, gallerySegments.centerZ]}
              >
                <mesh
                  position={[0, -0.2, 0]}
                  material={materials.creamStucco}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[0.28, 0.36, gallerySegments.depthZ + 0.24]} />
                </mesh>
                <mesh
                  position={[inwardX * 0.14, -0.04, 0]}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[0.04, 0.045, gallerySegments.depthZ + 0.28]} />
                </mesh>
                <mesh
                  position={[0, -0.37, 0]}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[0.32, 0.065, gallerySegments.depthZ + 0.28]} />
                </mesh>
                {Array.from({ length: 11 }, (_, ci) => {
                  const cz =
                    -gallerySegments.depthZ * 0.45 +
                    (ci / 10) * (gallerySegments.depthZ * 0.9);
                  return (
                    <group key={`corb-we-${ci}`} position={[0, -0.36, cz]}>
                      <mesh
                        rotation={[0, inwardRotY, 0]}
                        geometry={geoms.scrollCorbel}
                        material={materials.walnut}
                        raycast={NO_RAYCAST}
                      />
                      {ci % 2 === 0 && (
                        <mesh
                          position={[inwardX * 0.155, 0.16, 0]}
                          material={materials.brightGold}
                          raycast={NO_RAYCAST}
                        >
                          <boxGeometry args={[0.03, 0.16, 0.28]} />
                        </mesh>
                      )}
                    </group>
                  );
                })}

                <mesh
                  position={[0, 0.09, 0]}
                  material={materials.darkWalnut}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[0.2, 0.15, gallerySegments.depthZ]} />
                </mesh>
                <mesh
                  position={[0, 0.91, 0]}
                  material={materials.walnut}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[0.24, 0.095, gallerySegments.depthZ + 0.1]} />
                </mesh>
                <mesh
                  position={[0, 0.97, 0]}
                  material={materials.giltBrass}
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[0.14, 0.026, gallerySegments.depthZ + 0.08]} />
                </mesh>
                {Array.from({ length: 23 }, (_, bi) => {
                  const bz =
                    -gallerySegments.depthZ * 0.47 +
                    (bi / 22) * (gallerySegments.depthZ * 0.94);
                  const isScroll = bi % 2 === 1;
                  return isScroll ? (
                    <group
                      key={bi}
                      position={[0, 0.51, bz]}
                      rotation={[0, Math.PI * 0.5, 0]}
                    >
                      <mesh material={materials.wroughtIron} raycast={NO_RAYCAST}>
                        <cylinderGeometry args={[0.012, 0.012, 0.72, 6]} />
                      </mesh>
                      <mesh
                        position={[-0.085, 0.12, 0]}
                        material={materials.wroughtIron}
                        raycast={NO_RAYCAST}
                      >
                        <torusGeometry args={[0.1, 0.013, 6, 12, Math.PI * 1.45]} />
                      </mesh>
                      <mesh
                        position={[0.085, -0.12, 0]}
                        rotation={[0, 0, Math.PI]}
                        material={materials.wroughtIron}
                        raycast={NO_RAYCAST}
                      >
                        <torusGeometry args={[0.1, 0.013, 6, 12, Math.PI * 1.45]} />
                      </mesh>
                      <mesh material={materials.brightGold} raycast={NO_RAYCAST}>
                        <octahedronGeometry args={[0.055, 0]} />
                      </mesh>
                    </group>
                  ) : (
                    <mesh
                      key={bi}
                      position={[0, 0.14, bz]}
                      geometry={geoms.baluster}
                      material={materials.walnut}
                      raycast={NO_RAYCAST}
                    />
                  );
                })}
              </group>
            );
          })}

          {/* Four Corner Gallery Newel Pedestals with Gilded Baroque Urn Finials */}
          {[
            [gallerySegments.wxMin, gallerySegments.wzMin],
            [gallerySegments.wxMax, gallerySegments.wzMin],
            [gallerySegments.wxMin, gallerySegments.wzMax],
            [gallerySegments.wxMax, gallerySegments.wzMax],
          ].map(([nx, nz], idx) => (
            <group
              key={`gal-post-${idx}`}
              position={[nx!, gallerySegments.wy1, nz!]}
            >
              <mesh
                position={[0, 0.54, 0]}
                material={materials.walnut}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.3, 1.08, 0.3]} />
              </mesh>
              <mesh
                position={[0, 1.08, 0]}
                material={materials.giltBrass}
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.35, 0.06, 0.35]} />
              </mesh>
              <mesh
                position={[0, 1.22, 0]}
                material={materials.brightGold}
                castShadow
                raycast={NO_RAYCAST}
              >
                <sphereGeometry args={[0.125, 12, 10]} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* =====================================================================
          6. TALL SEMICIRCULAR ARCHED BAROQUE CLERESTORY WINDOWS IN SPLAYED
             CREAM-STUCCO REVEALS + SLANTED WEST TWILIGHT GOD-RAY SHAFTS
         ===================================================================== */}
      {showP1Full && (
        <group>
          {/* West Clerestory Arched Windows (z = 9, 14, 19) */}
          {!hideWest &&
            clerestoryZ.map((gz) => {
              const isValve = gz === 14.0;
              const isOpen = isValve && Boolean(m7?.westWindowOpen);
              const [wx, wy, wz] = isValve
                ? [winWX - 0.55, winWY, winWZ]
                : continuousGridToWorld(3.65, 1, gz);
              return (
                <group key={`clere-w-${gz}`} position={[wx, wy, wz]}>
                  {/* Under-window Carved Walnut 2-Shelf Book Credenza */}
                  <mesh
                    position={[0.08, 0.48, 0]}
                    material={materials.darkWalnut}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.38, 0.94, 1.88]} />
                  </mesh>
                  <mesh
                    position={[0.14, 0.95, 0]}
                    material={materials.walnut}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.46, 0.08, 1.96]} />
                  </mesh>
                  {/* Deep Splayed Cream-Stucco Window Jambs & Semicircular Arched Archivolt Hood */}
                  {[-0.82, 0.82].map((jz, jIdx) => (
                    <mesh
                      key={jIdx}
                      position={[0.04, 1.72, jz]}
                      material={materials.creamStucco}
                      castShadow
                      raycast={NO_RAYCAST}
                    >
                      <boxGeometry args={[0.38, 1.48, 0.26]} />
                    </mesh>
                  ))}
                  <mesh
                    position={[0.04, 2.42, 0]}
                    rotation={[0, Math.PI * 0.5, 0]}
                    geometry={geoms.windowArchHood}
                    material={materials.creamStucco}
                    castShadow
                    raycast={NO_RAYCAST}
                  />
                  {/* Gilded Rocaille Arch Keystone */}
                  <mesh
                    position={[0.24, 3.22, 0]}
                    material={materials.brightGold}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.14, 0.28, 0.34]} />
                  </mesh>
                  {/* Semicircular Fanlight Transom Glass + 3D Wrought-Iron Radial Spokes */}
                  <mesh
                    position={[0.17, 2.42, 0]}
                    rotation={[0, Math.PI * 0.5, 0]}
                    material={
                      isOpen
                        ? materials.leadedGlassOpenMat
                        : materials.leadedGlassClosedMat
                    }
                    raycast={NO_RAYCAST}
                  >
                    <circleGeometry args={[0.68, 18, 0, Math.PI]} />
                  </mesh>
                  <mesh
                    position={[0.18, 2.42, 0]}
                    material={materials.wroughtIron}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.05, 0.06, 1.38]} />
                  </mesh>
                  {[-0.55, 0, 0.55].map((ang, sIdx) => (
                    <mesh
                      key={`w-spoke-${sIdx}`}
                      position={[0.19, 2.42 + Math.cos(ang) * 0.34, Math.sin(ang) * 0.34]}
                      rotation={[ang, 0, 0]}
                      material={materials.wroughtIron}
                      raycast={NO_RAYCAST}
                    >
                      <boxGeometry args={[0.035, 0.68, 0.035]} />
                    </mesh>
                  ))}
                  {/* Swinging Divided-Light Casement Sash */}
                  <group
                    position={[0.14, 1.72, -0.66]}
                    rotation={[0, isOpen ? 0.85 : 0.04, 0]}
                  >
                    <mesh
                      position={[0, 0, 0.66]}
                      material={materials.wroughtIron}
                      raycast={NO_RAYCAST}
                    >
                      <boxGeometry args={[0.07, 1.46, 1.32]} />
                    </mesh>
                    <mesh
                      position={[0.03, 0, 0.66]}
                      material={
                        isOpen
                          ? materials.leadedGlassOpenMat
                          : materials.leadedGlassClosedMat
                      }
                      raycast={NO_RAYCAST}
                    >
                      <boxGeometry args={[0.04, 1.34, 1.2]} />
                    </mesh>
                  </group>

                  {/* Slanted Warm Twilight Volumetric God-Ray Shaft streaming into the Nave */}
                  <mesh
                    position={[2.55, 0.45, 0]}
                    rotation={[0, 0, 0.86]}
                    raycast={NO_RAYCAST}
                  >
                    <cylinderGeometry args={[0.58, 1.55, 6.2, 16, 1, true]} />
                    <shaderMaterial
                      ref={isValve ? godRayMatRef : undefined}
                      vertexShader={BAROQUE_VOLUMETRIC_VERT}
                      fragmentShader={BAROQUE_VOLUMETRIC_FRAG}
                      uniforms={godRayUniforms}
                      transparent
                      depthWrite={false}
                      blending={THREE.AdditiveBlending}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                </group>
              );
            })}

          {/* East Clerestory Arched Windows (z = 9, 14, 19) */}
          {!hideEast &&
            clerestoryZ.map((gz) => {
              const isValve = gz === 14.0;
              const isOpen = isValve && Boolean(m7?.eastWindowOpen);
              const [wx, wy, wz] = isValve
                ? [winEX + 0.55, winEY, winEZ]
                : continuousGridToWorld(19.35, 1, gz);
              return (
                <group key={`clere-e-${gz}`} position={[wx, wy, wz]}>
                  <mesh
                    position={[-0.08, 0.48, 0]}
                    material={materials.darkWalnut}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.38, 0.94, 1.88]} />
                  </mesh>
                  <mesh
                    position={[-0.14, 0.95, 0]}
                    material={materials.walnut}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.46, 0.08, 1.96]} />
                  </mesh>
                  {[-0.82, 0.82].map((jz, jIdx) => (
                    <mesh
                      key={jIdx}
                      position={[-0.04, 1.72, jz]}
                      material={materials.creamStucco}
                      castShadow
                      raycast={NO_RAYCAST}
                    >
                      <boxGeometry args={[0.38, 1.48, 0.26]} />
                    </mesh>
                  ))}
                  <mesh
                    position={[-0.04, 2.42, 0]}
                    rotation={[0, -Math.PI * 0.5, 0]}
                    geometry={geoms.windowArchHood}
                    material={materials.creamStucco}
                    castShadow
                    raycast={NO_RAYCAST}
                  />
                  <mesh
                    position={[-0.24, 3.22, 0]}
                    material={materials.brightGold}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.14, 0.28, 0.34]} />
                  </mesh>
                  <mesh
                    position={[-0.17, 2.42, 0]}
                    rotation={[0, -Math.PI * 0.5, 0]}
                    material={
                      isOpen
                        ? materials.leadedGlassOpenMat
                        : materials.leadedGlassClosedMat
                    }
                    raycast={NO_RAYCAST}
                  >
                    <circleGeometry args={[0.68, 18, 0, Math.PI]} />
                  </mesh>
                  <mesh
                    position={[-0.18, 2.42, 0]}
                    material={materials.wroughtIron}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[0.05, 0.06, 1.38]} />
                  </mesh>
                  {[-0.55, 0, 0.55].map((ang, sIdx) => (
                    <mesh
                      key={`e-spoke-${sIdx}`}
                      position={[-0.19, 2.42 + Math.cos(ang) * 0.34, Math.sin(ang) * 0.34]}
                      rotation={[ang, 0, 0]}
                      material={materials.wroughtIron}
                      raycast={NO_RAYCAST}
                    >
                      <boxGeometry args={[0.035, 0.68, 0.035]} />
                    </mesh>
                  ))}
                  <group
                    position={[-0.14, 1.72, -0.66]}
                    rotation={[0, isOpen ? -0.85 : -0.04, 0]}
                  >
                    <mesh
                      position={[0, 0, 0.66]}
                      material={materials.wroughtIron}
                      raycast={NO_RAYCAST}
                    >
                      <boxGeometry args={[0.07, 1.46, 1.32]} />
                    </mesh>
                    <mesh
                      position={[-0.03, 0, 0.66]}
                      material={
                        isOpen
                          ? materials.leadedGlassOpenMat
                          : materials.leadedGlassClosedMat
                      }
                      raycast={NO_RAYCAST}
                    >
                      <boxGeometry args={[0.04, 1.34, 1.2]} />
                    </mesh>
                  </group>
                </group>
              );
            })}
        </group>
      )}

      {/* =====================================================================
          6B. CARVED WALNUT SCHOLAR READING DESKS (P0), GALLERY FOLIO CHESTS (P1)
              & TIMBER ROOF TRUSSES (P2)
         ===================================================================== */}
      {M7_READING_DESKS_P0.map((coord, idx) => {
        const [dx, dy, dz] = gridToWorld(coord);
        const rotateTable = coord.x === 9 || coord.x === 14 ? Math.PI * 0.5 : 0;
        return (
          <group
            key={`reading-desk-${idx}`}
            position={[dx, dy, dz]}
            rotation={[0, rotateTable, 0]}
          >
            {[
              [-0.36, -0.26],
              [0.36, -0.26],
              [-0.36, 0.26],
              [0.36, 0.26],
            ].map(([lx, lz], lIdx) => (
              <mesh
                key={lIdx}
                position={[lx!, 0.0, lz!]}
                geometry={geoms.baluster}
                material={materials.darkWalnut}
                scale={[1.1, 0.94, 1.1]}
                castShadow
                raycast={NO_RAYCAST}
              />
            ))}
            <mesh
              position={[0, 0.74, 0]}
              material={materials.walnut}
              castShadow
              receiveShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.92, 0.09, 0.72]} />
            </mesh>
            <mesh
              position={[0, 0.79, 0]}
              material={materials.crimsonVelvet}
              castShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.76, 0.02, 0.46]} />
            </mesh>
            <mesh
              position={[0, 0.795, 0.24]}
              material={materials.giltBrass}
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.78, 0.015, 0.025]} />
            </mesh>
            <mesh
              position={[0.04, 0.825, 0.04]}
              rotation={[0, -0.14, 0]}
              material={materials.vellumPage}
              castShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.3, 0.035, 0.22]} />
            </mesh>
            <mesh
              position={[0.34, 0.86, -0.18]}
              material={materials.giltBrass}
              castShadow
              raycast={NO_RAYCAST}
            >
              <cylinderGeometry args={[0.025, 0.06, 0.14, 8]} />
            </mesh>
          </group>
        );
      })}

      {showP1Full &&
        M7_GALLERY_TABLES_P1.map((coord, idx) => {
          const [gx, gy, gz] = gridToWorld(coord);
          return (
            <group key={`gallery-chest-${idx}`} position={[gx, gy, gz]}>
              <mesh
                position={[0, 0.36, 0]}
                material={materials.darkWalnut}
                castShadow
                receiveShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.84, 0.72, 0.66]} />
              </mesh>
              <mesh
                position={[0, 0.75, 0]}
                material={materials.walnut}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.9, 0.08, 0.72]} />
              </mesh>
              <mesh
                position={[0, 0.56, 0.34]}
                material={materials.giltBrass}
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.18, 0.14, 0.03]} />
              </mesh>
              <mesh
                position={[-0.14, 0.83, 0]}
                rotation={[0, 0.25, 0]}
                material={materials.vellumPage}
                castShadow
                raycast={NO_RAYCAST}
              >
                <cylinderGeometry args={[0.045, 0.045, 0.42, 10]} />
              </mesh>
              <mesh
                position={[0.18, 0.84, -0.06]}
                material={materials.crimsonVelvet}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.28, 0.09, 0.24]} />
              </mesh>
            </group>
          );
        })}

      {showP2Full &&
        M7_CATWALK_TRUSSES_P2.map((coord, idx) => {
          const [tx, ty, tz] = gridToWorld(coord);
          return (
            <group key={`catwalk-truss-${idx}`} position={[tx, ty, tz]}>
              <mesh
                position={[0, 0.42, 0]}
                material={materials.darkWalnut}
                castShadow
                receiveShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.86, 0.84, 0.72]} />
              </mesh>
              <mesh
                position={[0, 0.86, 0]}
                material={materials.walnut}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.94, 0.1, 0.8]} />
              </mesh>
              <mesh
                position={[0, 0.44, 0.37]}
                material={materials.wroughtIron}
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.88, 0.12, 0.04]} />
              </mesh>
              <mesh
                position={[0, 0.44, -0.37]}
                material={materials.wroughtIron}
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.88, 0.12, 0.04]} />
              </mesh>
            </group>
          );
        })}

      {/* =====================================================================
          7. GREAT BAROQUE BRASS CHANDELIER (Suspended in the 4.6m+ Nave Well)
         ===================================================================== */}
      {showP2Full && (
        <group position={[winchX, winchY, winchZ]}>
          <mesh
            position={[0, 0.36, 0]}
            material={materials.darkWalnut}
            castShadow
            raycast={NO_RAYCAST}
          >
            <boxGeometry args={[0.88, 0.72, 0.68]} />
          </mesh>
          <mesh
            position={[0, 0.56, 0]}
            rotation={[0, 0, Math.PI * 0.5]}
            material={materials.wroughtIron}
            castShadow
            raycast={NO_RAYCAST}
          >
            <cylinderGeometry args={[0.22, 0.22, 0.76, 12]} />
          </mesh>
          <mesh
            position={[0.44, 0.56, 0]}
            material={materials.giltBrass}
            castShadow
            raycast={NO_RAYCAST}
          >
            <torusGeometry args={[0.28, 0.035, 8, 18]} />
          </mesh>
        </group>
      )}

      {!m7?.chandelierDropped ? (
        <group
          ref={chandelierSwingRef}
          position={[dropX, M7_GROUND_FLOOR_HEIGHT + 0.48, dropZ]}
        >
          {showP1Full && (
            <mesh
              position={[0, 1.55, 0]}
              material={materials.wroughtIron}
              raycast={NO_RAYCAST}
            >
              <cylinderGeometry args={[0.048, 0.048, 2.85, 8]} />
            </mesh>
          )}
          <mesh
            position={[0, 0.15, 0]}
            material={materials.giltBrass}
            castShadow
            raycast={NO_RAYCAST}
          >
            <cylinderGeometry args={[0.16, 0.24, 1.45, 14]} />
          </mesh>
          <mesh
            position={[0, -0.66, 0]}
            material={materials.brightGold}
            castShadow
            raycast={NO_RAYCAST}
          >
            <sphereGeometry args={[0.28, 16, 14]} />
          </mesh>
          <mesh
            rotation={[Math.PI * 0.5, 0, 0]}
            material={materials.giltBrass}
            castShadow
            raycast={NO_RAYCAST}
          >
            <torusGeometry args={[1.38, 0.06, 10, 28]} />
          </mesh>
          <mesh
            position={[0, 0.54, 0]}
            rotation={[Math.PI * 0.5, 0, 0]}
            material={materials.giltBrass}
            castShadow
            raycast={NO_RAYCAST}
          >
            <torusGeometry args={[0.88, 0.05, 10, 24]} />
          </mesh>
          {Array.from({ length: 12 }, (_, i) => {
            const ang = (i / 12) * Math.PI * 2;
            const cx = Math.cos(ang) * 1.38;
            const cz = Math.sin(ang) * 1.38;
            return (
              <group key={i}>
                <mesh
                  position={[cx * 0.5, -0.05, cz * 0.5]}
                  rotation={[0, -ang, 0]}
                  material={materials.giltBrass}
                  castShadow
                  raycast={NO_RAYCAST}
                >
                  <boxGeometry args={[1.34, 0.045, 0.045]} />
                </mesh>
                <mesh
                  position={[cx, 0.12, cz]}
                  material={materials.vellumPage}
                  castShadow
                  raycast={NO_RAYCAST}
                >
                  <cylinderGeometry args={[0.036, 0.042, 0.24, 8]} />
                </mesh>
              </group>
            );
          })}
        </group>
      ) : (
        <group position={[dropX, dropY, dropZ]}>
          <mesh
            position={[0, 0.14, 0]}
            rotation={[Math.PI * 0.42, 0.3, 0.2]}
            material={materials.giltBrass}
            castShadow
            receiveShadow
            raycast={NO_RAYCAST}
          >
            <torusGeometry args={[1.18, 0.06, 10, 24]} />
          </mesh>
          <mesh
            position={[0.28, 0.2, -0.18]}
            rotation={[0.5, 0.4, 1.1]}
            material={materials.brightGold}
            castShadow
            raycast={NO_RAYCAST}
          >
            <cylinderGeometry args={[0.14, 0.22, 0.95, 12]} />
          </mesh>
          {[
            [-0.45, 0.08, -0.42],
            [0.48, 0.08, 0.44],
            [-0.46, 0.08, 0.41],
            [0.44, 0.08, -0.45],
          ].map(([ex, ey, ez], idx) => (
            <mesh
              key={idx}
              position={[ex!, ey!, ez!]}
              rotation={[0.3 * idx, 0.6 * idx, 0.4]}
              material={materials.giltBrass}
              castShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.52, 0.06, 0.08]} />
            </mesh>
          ))}
        </group>
      )}

      {/* =====================================================================
          8. GRAND SOUTH APSE 1648 CEREMONIAL BALDACHIN, SOLOMONIC COLUMNS,
             `SAPIENTIA AEDIFICAVIT SIBI DOMUM` & ARCHIVE VAULT
         ===================================================================== */}
      <group position={[vaultCenterX, vaultY, vaultZ]}>
        {!hideSouth && (
          <>
            {/* Ornate Wrought-Iron & Gilt Archive Vault Grille Bars */}
            {[-2.4, -1.65, 1.65, 2.4].map((gx, idx) => (
              <mesh
                key={`vault-bar-${idx}`}
                position={[gx, 2.05, -1.55]}
                material={materials.wroughtIron}
                castShadow
                raycast={NO_RAYCAST}
              >
                <cylinderGeometry args={[0.048, 0.048, 4.1, 8]} />
              </mesh>
            ))}

            {/* Paired Twisted Solomonic Apse Columns & Sculpted Crimson Velvet Baldachin Drapery */}
            {[-2.12, 2.12].map((dx, idx) => (
              <group key={`apse-drape-${idx}`} position={[dx, 0, -1.68]}>
                <mesh
                  position={[0, 2.1, 0]}
                  geometry={geoms.portalSolomonic}
                  material={materials.creamStucco}
                  castShadow
                  raycast={NO_RAYCAST}
                />
                <mesh
                  position={[0, 4.16, 0]}
                  material={materials.brightGold}
                  castShadow
                  raycast={NO_RAYCAST}
                >
                  <cylinderGeometry args={[0.25, 0.16, 0.26, 12]} />
                </mesh>
                <mesh
                  position={[dx > 0 ? -0.26 : 0.26, 2.15, 0.08]}
                  material={materials.crimsonVelvet}
                  castShadow
                  raycast={NO_RAYCAST}
                >
                  <cylinderGeometry args={[0.22, 0.34, 4.1, 10]} />
                </mesh>
                <mesh
                  position={[dx > 0 ? -0.26 : 0.26, 1.65, 0.08]}
                  material={materials.brightGold}
                  raycast={NO_RAYCAST}
                >
                  <torusGeometry args={[0.26, 0.036, 6, 14]} />
                </mesh>
              </group>
            ))}

            {/* Sculpted Crimson Velvet Baldachin Valance, Gilded Cornice & `SAPIENTIA` Motto */}
            <mesh
              position={[0, 4.24, -1.62]}
              material={materials.walnut}
              castShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[4.9, 0.32, 0.48]} />
            </mesh>
            <mesh
              position={[0, 4.02, -1.72]}
              material={materials.crimsonVelvet}
              castShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[4.4, 0.28, 0.22]} />
            </mesh>
            <mesh
              position={[0, 4.24, -1.87]}
              rotation={[0, Math.PI, 0]}
              material={getCartoucheMat("SAPIENTIA AEDIFICAVIT SIBI DOMUM")}
              raycast={NO_RAYCAST}
            >
              <planeGeometry args={[3.5, 0.34]} />
            </mesh>
            {/* Broken-Scroll Pediment & Radiant Jesuit IHS Sunburst Crown */}
            <mesh
              position={[-0.4, 4.44, -1.74]}
              rotation={[0, Math.PI, 0]}
              geometry={geoms.pedimentHalfLarge}
              material={materials.giltBrass}
              castShadow
              raycast={NO_RAYCAST}
            />
            <mesh
              position={[0.4, 4.44, -1.74]}
              rotation={[0, Math.PI, 0]}
              geometry={geoms.pedimentHalfLarge}
              material={materials.giltBrass}
              scale={[-1, 1, 1]}
              castShadow
              raycast={NO_RAYCAST}
            />
            <group position={[0, 4.78, -1.84]}>
              <mesh
                rotation={[Math.PI * 0.5, 0, 0]}
                material={materials.brightGold}
                castShadow
                raycast={NO_RAYCAST}
              >
                <cylinderGeometry args={[0.42, 0.42, 0.09, 16]} />
              </mesh>
              {Array.from({ length: 16 }, (_, ri) => {
                const ang = (ri / 16) * Math.PI * 2;
                return (
                  <mesh
                    key={ri}
                    position={[Math.cos(ang) * 0.58, Math.sin(ang) * 0.58, 0]}
                    rotation={[0, 0, ang]}
                    material={materials.giltBrass}
                    raycast={NO_RAYCAST}
                  >
                    <boxGeometry args={[ri % 2 === 0 ? 0.42 : 0.28, 0.042, 0.04]} />
                  </mesh>
                );
              })}
            </group>
          </>
        )}

        {/* Carved Stone & Walnut Archive Altar Table inside `[11..12, 0, 23]` */}
        <mesh
          position={[0, 0.42, 0.15]}
          material={materials.walnut}
          castShadow
          receiveShadow
          raycast={NO_RAYCAST}
        >
          <boxGeometry args={[2.1, 0.84, 0.92]} />
        </mesh>
        <mesh
          position={[0, 0.86, 0.15]}
          material={materials.crimsonVelvet}
          castShadow
          raycast={NO_RAYCAST}
        >
          <boxGeometry args={[1.96, 0.05, 0.82]} />
        </mesh>
        <mesh
          position={[0, 0.88, 0.15]}
          material={materials.giltBrass}
          raycast={NO_RAYCAST}
        >
          <boxGeometry args={[2.02, 0.025, 0.86]} />
        </mesh>

        {/* Golden/Azure Vault Floor Beacon Ring */}
        <mesh
          position={[0, 0.035, 0]}
          rotation={[-Math.PI * 0.5, 0, 0]}
          raycast={NO_RAYCAST}
        >
          <ringGeometry args={[0.92, 1.08, 28]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Visually Stack Each Secured Royal Codex inside the Archive Vault */}
        {m7?.codices
          .filter((c) => c.status === "secured")
          .map((c, sIdx) => (
            <group
              key={`secured-${c.id}`}
              position={[-0.55 + sIdx * 0.55, 0.94, 0.15]}
            >
              <mesh
                material={materials.crimsonVelvet}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.42, 0.1, 0.34]} />
              </mesh>
              <mesh
                position={[0, 0.055, 0]}
                material={materials.brightGold}
                castShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.28, 0.02, 0.22]} />
              </mesh>
            </group>
          ))}

        {/* Monumental Arched Gilded 1648 Baroque Ceremonial Portrait on South Apse Wall */}
        {!hideSouth && (
          <group position={[0, 2.68, 0.72]}>
            <mesh
              material={materials.giltBrass}
              castShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[2.15, 2.85, 0.14]} />
            </mesh>
            <mesh
              position={[0, 0, -0.08]}
              rotation={[0, Math.PI, 0]}
              material={materials.apsePortraitMat}
              raycast={NO_RAYCAST}
            >
              <planeGeometry args={[1.86, 2.58]} />
            </mesh>
            {/* Gilded Crest Crown above the Portrait Frame */}
            <mesh
              position={[0, 1.54, -0.02]}
              material={materials.brightGold}
              castShadow
              raycast={NO_RAYCAST}
            >
              <cylinderGeometry args={[0.48, 0.62, 0.28, 12]} />
            </mesh>
          </group>
        )}
      </group>

      {/* =====================================================================
          9. IRON BOLT BARS ON BOLTED DOORS (`m7.boltedDoors`)
         ===================================================================== */}
      {m7?.boltedDoors.map((doorId) => {
        const doorCoord =
          doorId === "lib-vault-gate-w" || doorId === "lib-vault-gate-e"
            ? { x: 11.5, y: 0 as const, z: 22 }
            : doorId === "lib-door-cloister-w"
              ? { x: 3, y: 0 as const, z: 12 }
              : doorId === "lib-door-cloister-e"
                ? { x: 20, y: 0 as const, z: 12 }
                : { x: 11.5, y: 0 as const, z: 5 };
        if (doorCoord.y > activeFloor) return null;
        const [bx, by, bz] = continuousGridToWorld(
          doorCoord.x,
          doorCoord.y,
          doorCoord.z,
        );
        return (
          <group key={`bolt-${doorId}`} position={[bx, by + 1.05, bz]}>
            <mesh
              material={materials.wroughtIron}
              castShadow
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[1.25, 0.14, 0.18]} />
            </mesh>
            <mesh
              position={[0, 0, 0.1]}
              material={materials.brightGold}
              raycast={NO_RAYCAST}
            >
              <boxGeometry args={[0.24, 0.22, 0.06]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
