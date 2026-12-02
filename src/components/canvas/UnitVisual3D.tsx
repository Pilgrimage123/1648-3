/**
 * 3D Model Renderer (/src/components/canvas/UnitVisual3D.tsx).
 * Renders an articulated composite 3D soldier rig (legs, torso/cuirass, cloak, head,
 * properly fitted headgear pulled down over the brow, class-specific silhouette weapons,
 * and wind-animated plumes/banners).
 */

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type {
  CardinalDir,
  Faction,
  FirearmLockType,
  UnitArchetype,
  WeatherType,
} from "../../core/types";
import { useGameStore } from "../../store/useGameStore";
import { FACING_YAW, LOCK_FORWARD_M, LOCK_HEIGHT_M, LOCK_RIGHT_M } from "./diegeticLights";

interface UnitVisual3DProps {
  archetype: UnitArchetype;
  faction: Faction;
  facing: CardinalDir;
  hitTimestamp?: number;
  opacity?: number;
  lockType?: FirearmLockType;
  weather?: WeatherType;
  roofed?: boolean;
  unitId?: string;
}

export function MatchcordCoal({
  weather = "clear",
  roofed = false,
}: {
  weather?: WeatherType;
  roofed?: boolean;
}) {
  const coalRef = useRef<THREE.Mesh>(null);
  const sparkA = useRef<THREE.Mesh>(null);
  const sparkB = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const outdoorRain = weather === "rain" && !roofed;
    const flicker = outdoorRain
      ? 0.25 + Math.abs(Math.sin(t * 23.0)) * 1.15
      : 0.78 + Math.sin(t * 9.2) * 0.28;
    for (const mesh of [coalRef.current, sparkA.current, sparkB.current]) {
      if (!mesh) continue;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 2.6 * flicker;
    }
    if (sparkA.current) {
      sparkA.current.position.y = 0.05 + Math.abs(Math.sin(t * 14)) * 0.05;
    }
    if (sparkB.current) {
      sparkB.current.visible = !outdoorRain || Math.sin(t * 19) > -0.2;
    }
  });
  return (
    <group position={[LOCK_RIGHT_M, LOCK_HEIGHT_M, LOCK_FORWARD_M]}>
      <mesh ref={coalRef}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshStandardMaterial
          color="#f97316"
          emissive="#ea580c"
          emissiveIntensity={2.6}
        />
      </mesh>
      <mesh ref={sparkA} position={[0.02, 0.05, 0.02]}>
        <sphereGeometry args={[0.012, 6, 6]} />
        <meshStandardMaterial
          color="#fdba74"
          emissive="#f97316"
          emissiveIntensity={3}
        />
      </mesh>
      <mesh ref={sparkB} position={[-0.015, 0.04, 0.03]}>
        <sphereGeometry args={[0.009, 6, 6]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive="#ea580c"
          emissiveIntensity={2.4}
        />
      </mesh>
    </group>
  );
}

export function UnitVisual3D({
  archetype,
  faction,
  facing,
  hitTimestamp = 0,
  opacity = 1,
  lockType,
  weather = "clear",
  roofed = false,
  unitId,
}: UnitVisual3DProps) {
  const cloakRef = useRef<THREE.Mesh>(null);
  const plumeRef = useRef<THREE.Group>(null);
  const bannerRef = useRef<THREE.Group>(null);
  const torsoMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const scenario = useGameStore((s) => s.scenario);
  const isPlayer = faction === "player";
  const isPlachy = unitId === "player-plachy";
  const isHavel = unitId === "player-havel";
  const isOndrej = unitId === "player-ondrej";
  const isStudent =
    (unitId?.startsWith("player-zak") ?? false) ||
    (unitId?.startsWith("player-lib-student-") ?? false);
  const isSipek = unitId === "player-sipek";
  const isKlara = unitId === "player-klara";
  const isMatyas = unitId === "player-matyas";
  const isTadeas = unitId === "player-tadeas";
  const isElias = unitId === "player-elias";
  const isBarbora = unitId === "player-barbora";
  const isKrystof = unitId === "player-krystof";
  const isLudvik = unitId === "player-ludvik";
  const isDorota = unitId === "player-dorota";
  const isBalbin = unitId === "player-balbin";
  const isKaspar = unitId === "player-kaspar";
  const isVeronika = unitId === "player-veronika";
  const isFemale = isKlara || isBarbora || isDorota || isVeronika;
  const isCivilianArtisan = isKaspar || isSipek || isElias || isLudvik || isHavel;
  const isHolm = unitId === "enemy-holm";
  const isLooter = unitId?.startsWith("enemy-looter-") ?? false;
  const isHarrier = unitId?.startsWith("enemy-harrier") ?? false;
  const isArsonist = unitId?.startsWith("enemy-arsonist-") ?? false;
  const isMiner = unitId?.startsWith("enemy-miner-") ?? false;
  const isCuirassier =
    (unitId?.startsWith("enemy-cuirassier-") ?? false) ||
    (unitId?.startsWith("enemy-breach-") ?? false) ||
    (unitId?.startsWith("enemy-lib-cuirassier-") ?? false);
  const isOccultist = unitId === "enemy-occultist";
  const isSwedishBearer = unitId?.startsWith("enemy-bearer") ?? false;
  const isM3MusketSwede = scenario === "mission3" && !isPlayer;
  const isM4MusketSwede = scenario === "mission4" && !isPlayer;
  const isM7MusketSwede = scenario === "mission7" && !isPlayer;
  const isPistolUser =
    isPlachy ||
    isBalbin ||
    isHavel ||
    isOndrej ||
    isSipek ||
    isTadeas ||
    isKrystof ||
    isHolm ||
    isMiner ||
    isArsonist ||
    isHarrier ||
    isOccultist ||
    (isPlayer && archetype === "commander");
  const coatColor = isPlachy || isBalbin
    ? "#1e1b24" // Deep Jesuit black-violet scholar cassock
    : isKaspar
      ? "#6b3424" // Bookbinder oxblood-russet leather apron & doublet
      : isVeronika
        ? "#1e463c" // Engraver's daughter emerald-malachite coat
        : isHolm
          ? "#4c1d4b" // Royal Commissar Johan Holm plum-velvet court coat
          : isLooter
            ? "#1e3a5f" // Swedish manuscript looter navy coat
            : isKrystof
      ? "#8c1d24" // New Town militia captain scarlet coat
      : isLudvik
        ? "#5c4331" // Bell-founder buff leather & bronze-smudged apron
        : isDorota
          ? "#24474e" // Podskalí raftswoman storm-teal mantle
          : isTadeas
            ? "#1e2948" // Midnight astronomical scholar robe
            : isElias
              ? "#3b344d" // Optician deep plum-slate coat
              : isBarbora
                ? "#8c2d2d" // Klementinum printer crimson-ochre tunic
                : isSipek
                  ? "#cfc6b4" // Flour-dusted Old Town miller doublet
                  : isKlara
                    ? "#214e4a" // Apothecary deep emerald-slate mantle
                    : isMatyas
                      ? "#5c3926" // Forge smith russet leather apron
                      : isHavel
                        ? "#854935"
                        : isMiner
                          ? "#2b3b54" // Mud-caked Swedish tunnel miner coat
                          : isCuirassier
                            ? "#1e3a8a" // Dark royal-blue cuirassier coat under plate
                            : isHarrier || isArsonist
                              ? "#334155"
                              : isPlayer
                                ? archetype === "commander"
                                  ? "#f8fafc" // White baroque nightshirt of Marshal Colloredo
                                  : archetype === "sniper"
                                    ? "#2b4f7e" // Clementinum indigo-slate coat
                                    : "#b91c1c" // Rich Imperial Crimson Dragoon coat
                                : archetype === "sectoid"
                                  ? "#1e3a8a" // Elite Carolean dark royal blue
                                  : "#2563eb"; // Vivid Swedish royal blue

  const accentColor =
    scenario === "mission3" && !isPlayer
      ? "#dc2626"
      : isBalbin || isKaspar || isVeronika || isHolm
        ? "#d4a73f"
        : isKrystof || isLudvik
          ? "#d4a73f"
          : isDorota
            ? "#dc2626"
            : isMiner
              ? "#f97316"
              : isTadeas || isElias || isKlara
                ? "#d4a73f"
                : isArsonist
                  ? "#f97316"
                  : archetype === "commander"
                    ? "#dc2626"
                    : isPlayer
                      ? "#eab308"
                      : "#facc15";
  const steelColor = "#cbd5e1";
  const transparent = opacity < 0.99;

  // Secondary wind animation & zero-alloc hit-flash decay
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cloakRef.current) {
      cloakRef.current.rotation.x = 0.18 + Math.sin(t * 3.4) * 0.08;
      cloakRef.current.rotation.z = Math.cos(t * 2.6) * 0.05;
    }
    if (plumeRef.current) {
      plumeRef.current.rotation.z = 0.45 + Math.sin(t * 4.5) * 0.14;
    }
    if (bannerRef.current) {
      bannerRef.current.rotation.y = Math.sin(t * 4.2) * 0.24;
    }
    if (torsoMatRef.current) {
      let flash = 0;
      if (hitTimestamp > 0) {
        const elapsed = (performance.now() - hitTimestamp) / 1000;
        if (elapsed >= 0 && elapsed < 1.05) {
          flash = Math.pow(1 - elapsed / 1.05, 1.5);
        }
      }
      if (flash > 0.05) {
        torsoMatRef.current.emissive.set("#ef4444");
        torsoMatRef.current.emissiveIntensity = flash * 1.5;
      } else {
        torsoMatRef.current.emissive.set("#000000");
        torsoMatRef.current.emissiveIntensity = 0;
      }
    }
  });

  return (
    <group rotation={[0, FACING_YAW[facing], 0]}>
      {/* Left & Right Boots */}
      <mesh position={[-0.16, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.19, 0.48, 0.23]} />
        <meshStandardMaterial
          color="#1c1613"
          roughness={0.7}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0.16, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.19, 0.48, 0.23]} />
        <meshStandardMaterial
          color="#1c1613"
          roughness={0.7}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Billowing Baroque Cloak in the Wind (omitted for females & guild artisans) */}
      {!isFemale &&
        !isCivilianArtisan &&
        ((archetype === "ranger" && !isSwedishBearer && !isLooter) ||
          archetype === "sniper" ||
          archetype === "sectoid" ||
          isPlachy ||
          isBalbin) && (
        <mesh
          ref={cloakRef}
          position={[0, 0.72, -0.2]}
          rotation={[0.18, 0, 0]}
          castShadow
        >
          <boxGeometry
            args={[
              archetype === "sniper" ? 0.84 : 0.68,
              0.86,
              0.06,
            ]}
          />
          <meshStandardMaterial
            color={
              isPlachy || isBalbin
                ? "#272528"
                : isHarrier
                  ? "#374151"
                  : archetype === "ranger"
                    ? "#991b1b"
                    : archetype === "sniper"
                      ? "#223e63"
                      : "#172554"
            }
            roughness={0.65}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      )}

      {/* Coat / Torso — Baroque Flared Skirt & Laced Bodice for Females, Craft Apron for Guild Artisans */}
      {isFemale ? (
        <group>
          {/* Full Ankle-Length Flared Baroque Skirt */}
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.19, 0.46, 0.76, 16]} />
            <meshStandardMaterial
              ref={torsoMatRef}
              color={coatColor}
              roughness={0.56}
              metalness={0.08}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {/* Quilted Silk Petticoat Front Panel (Veronika) or Crisp Linen Apron (Klára, Barbora, Dorota) */}
          <mesh position={[0, 0.42, 0.24]} rotation={[-0.28, 0, 0]} castShadow>
            <boxGeometry args={[0.34, 0.68, 0.05]} />
            <meshStandardMaterial
              color={isVeronika ? "#e8dcc2" : "#f5f0e4"}
              roughness={0.62}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {/* Fitted V-Waisted Baroque Bodice */}
          <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.23, 0.17, 0.36, 12]} />
            <meshStandardMaterial
              color={coatColor}
              roughness={0.48}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {/* Draped White Linen Shoulder Fichu Kerchief */}
          <mesh position={[0, 1.07, 0.03]} castShadow>
            <cylinderGeometry args={[0.25, 0.27, 0.11, 14]} />
            <meshStandardMaterial
              color="#faf6ee"
              roughness={0.72}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <cylinderGeometry
            args={[
              archetype === "ranger" ? 0.3 : 0.26,
              archetype === "sniper" ? 0.38 : 0.34,
              0.68,
              12,
            ]}
          />
          <meshStandardMaterial
            ref={torsoMatRef}
            color={coatColor}
            roughness={0.48}
            metalness={0.15}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      )}

      {/* Guild Craftsman Leather or Butcher Linen Apron */}
      {isCivilianArtisan && !isElias && (
        <mesh position={[0, 0.68, 0.21]} castShadow>
          <boxGeometry args={[0.42, 0.66, 0.06]} />
          <meshStandardMaterial
            color={isHavel ? "#efe8d8" : "#6b3e22"}
            roughness={0.74}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      )}

      {/* Steel Breastplate / Cuirass & Broad Pauldrons (Military units only — NEVER females, guild artisans, or looters) */}
      {(archetype === "ranger" || archetype === "sectoid" || isMatyas) &&
        !isFemale &&
        !isCivilianArtisan &&
        !isLooter &&
        !isHarrier &&
        !isSwedishBearer && (
        <group>
          <mesh position={[0, 0.84, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.44, 0.29]} />
            <meshStandardMaterial
              color={steelColor}
              roughness={0.25}
              metalness={0.8}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {/* Left & Right Armored Pauldrons */}
          <mesh position={[-0.31, 1.02, 0]} castShadow>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial
              color={steelColor}
              roughness={0.28}
              metalness={0.78}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0.31, 1.02, 0]} castShadow>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial
              color={steelColor}
              roughness={0.28}
              metalness={0.78}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
        </group>
      )}

      {/* Sash / Cross Belt (military & officers only — omitted for Baroque women & guild artisans) */}
      {!isFemale && !isCivilianArtisan && !isBalbin && (
        <mesh position={[0, 0.82, 0.16]} rotation={[0, 0, 0.55]} castShadow>
          <boxGeometry args={[0.13, 0.58, 0.06]} />
          <meshStandardMaterial
            color={
              isM3MusketSwede
                ? "#dc2626"
                : archetype === "ranger"
                  ? "#dc2626"
                  : accentColor
            }
            roughness={0.35}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      )}

      {/* Head (Centered at y = 1.24, radius = 0.18 -> top of head = 1.42, brow = 1.28) */}
      <mesh position={[0, 1.24, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.18, 14, 14]} />
        <meshStandardMaterial
          color="#ecc19c"
          roughness={0.55}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>

      {/* Hat / Helmet / Hair — Pulled Snugly Down Over the Head & Brow (y = 1.29) */}
      {isPlayer ? (
        archetype === "commander" ? (
          isPlachy || isBalbin ? (
            <>
              {/* Jesuit 4-ridged biretta seated low on brow (no censer) */}
              <group position={[0, 1.28, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.35, 0.085, 0.35]} />
                  <meshStandardMaterial color="#2e2e33" roughness={0.68} transparent={transparent} opacity={opacity} />
                </mesh>
                {/* Raised biretta blades / horns */}
                <mesh position={[0, 0.055, 0.14]} castShadow>
                  <boxGeometry args={[0.32, 0.055, 0.045]} />
                  <meshStandardMaterial color="#2e2e33" roughness={0.65} transparent={transparent} opacity={opacity} />
                </mesh>
                <mesh position={[0, 0.055, -0.14]} castShadow>
                  <boxGeometry args={[0.32, 0.055, 0.045]} />
                  <meshStandardMaterial color="#2e2e33" roughness={0.65} transparent={transparent} opacity={opacity} />
                </mesh>
                <mesh position={[0.14, 0.055, 0]} castShadow>
                  <boxGeometry args={[0.045, 0.055, 0.32]} />
                  <meshStandardMaterial color="#2e2e33" roughness={0.65} transparent={transparent} opacity={opacity} />
                </mesh>
                <mesh position={[0, 0.075, 0]}>
                  <sphereGeometry args={[0.046, 8, 6]} />
                  <meshStandardMaterial color={isBalbin ? "#d4a73f" : "#b91c1c"} roughness={0.5} transparent={transparent} opacity={opacity} />
                </mesh>
              </group>
              {/* Steel gorget on Father Plachý; crisp white clerical kolárek on Historian Balbín */}
              {isPlachy ? (
                <mesh position={[0, 1.07, 0.04]} castShadow>
                  <cylinderGeometry args={[0.22, 0.27, 0.06, 14]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} transparent={transparent} opacity={opacity} />
                </mesh>
              ) : (
                <mesh position={[0, 1.08, 0.13]} castShadow>
                  <boxGeometry args={[0.16, 0.09, 0.04]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.7} transparent={transparent} opacity={opacity} />
                </mesh>
              )}
            </>
          ) : isSipek ? (
          // Master Miller Prokop Šípek: dark wool guild flat-cap seated snugly on brow
          <group position={[0, 1.29, 0]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.31, 0.31, 0.04, 18]} />
              <meshStandardMaterial color="#3a2e25" roughness={0.78} transparent={transparent} opacity={opacity} />
            </mesh>
            <mesh position={[0, 0.07, 0]} castShadow>
              <cylinderGeometry args={[0.19, 0.21, 0.14, 14]} />
              <meshStandardMaterial color="#4a3a2e" roughness={0.74} transparent={transparent} opacity={opacity} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.215, 0.218, 0.035, 14]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.45} transparent={transparent} opacity={opacity} />
            </mesh>
          </group>
          ) : (
          // Marshal Colloredo: Velvet nightcap + silver hair covering top & sides of head
          <group position={[0, 1.28, 0]}>
            {/* Silver Hair locks framing head */}
            <mesh position={[0, -0.02, -0.03]} castShadow receiveShadow>
              <sphereGeometry args={[0.195, 12, 12]} />
              <meshStandardMaterial
                color="#f8fafc"
                roughness={0.85}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
            {/* Crimson Velvet Cap with Gold Trim sitting snugly on crown */}
            <mesh position={[0, 0.08, 0]} castShadow>
              <cylinderGeometry args={[0.17, 0.195, 0.12, 14]} />
              <meshStandardMaterial
                color="#991b1b"
                roughness={0.6}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
          </group>
          )
        ) : isFemale ? (
          // Authentic 1648 Bohemian Baroque Women's Headgear: Velvet & Lace Bonnet (Veronika), Linen Coif (Klára/Barbora), or Knotted Kerchief (Dorota)
          <group position={[0, 1.28, 0]}>
            {/* Braided Hair Chignon Bun at Nape */}
            <mesh position={[0, -0.02, -0.17]} castShadow>
              <sphereGeometry args={[0.11, 10, 10]} />
              <meshStandardMaterial color="#4a2c18" roughness={0.75} transparent={transparent} opacity={opacity} />
            </mesh>
            {/* Bonnet / Linen Coif / Crimson Headscarf Crown */}
            <mesh position={[0, 0.03, -0.04]} castShadow>
              <sphereGeometry args={[0.205, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshStandardMaterial
                color={isVeronika ? "#7c1d26" : isDorota ? "#9f1f24" : "#f5efe3"}
                roughness={0.68}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
            {/* Lace Halo Trim (Veronika/Klára/Barbora) or Cream Kerchief Band (Dorota) */}
            <mesh position={[0, 0.03, 0.05]} rotation={[0.35, 0, 0]} castShadow>
              <torusGeometry args={[0.17, 0.032, 8, 18, Math.PI]} />
              <meshStandardMaterial
                color={isVeronika ? "#faf6ee" : isDorota ? "#f5efe0" : "#ffffff"}
                roughness={0.7}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
          </group>
        ) : isCivilianArtisan && !isHavel ? (
          // 17th-Century Prague Guild Master's Soft Velvet/Wool Cap (`čapka`) with Fur/Cloth Cuff
          <group position={[0, 1.29, 0]}>
            <mesh position={[0, 0.02, 0]} castShadow>
              <cylinderGeometry args={[0.21, 0.22, 0.08, 16]} />
              <meshStandardMaterial color="#5c4738" roughness={0.82} transparent={transparent} opacity={opacity} />
            </mesh>
            <mesh position={[0, 0.09, -0.01]} castShadow>
              <sphereGeometry args={[0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color="#2e221a" roughness={0.76} transparent={transparent} opacity={opacity} />
            </mesh>
          </group>
        ) : (
          // Wide-Brimmed Baroque Cavalier Hat Pulled Down Over the Brow (y = 1.29)
          <group
            position={[0, 1.29, 0]}
            rotation={[0.06, 0, archetype === "sniper" ? -0.08 : 0.05]}
          >
            {/* Wide Brim Sitting Right at Brow Level */}
            <mesh castShadow receiveShadow>
              <cylinderGeometry
                args={[
                  archetype === "sniper" ? 0.44 : 0.41,
                  archetype === "sniper" ? 0.44 : 0.41,
                  0.04,
                  20,
                ]}
              />
              <meshStandardMaterial
                color="#3d3027"
                roughness={0.7}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
            {/* Hat Crown Enclosing the Upper Skull */}
            <mesh position={[0, 0.08, 0]} castShadow>
              <cylinderGeometry args={[0.185, 0.21, 0.18, 16]} />
              <meshStandardMaterial
                color="#4a3b30"
                roughness={0.65}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
            {/* Royal Gold Hatband */}
            <mesh position={[0, 0.025, 0]}>
              <cylinderGeometry args={[0.212, 0.215, 0.04, 16]} />
              <meshStandardMaterial
                color="#facc15"
                roughness={0.35}
                metalness={0.6}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
            {/* Wind-Animated Ostrich Plume */}
            <group ref={plumeRef} position={[-0.18, 0.14, -0.04]} rotation={[0, 0, 0.45]}>
              <mesh castShadow>
                <coneGeometry args={[0.085, 0.34, 8]} />
                <meshStandardMaterial
                  color={archetype === "sniper" ? "#fef08a" : "#ef4444"}
                  roughness={0.45}
                  transparent={transparent}
                  opacity={opacity}
                />
              </mesh>
            </group>
          </group>
        )
      ) : archetype === "sectoid" ? (
        // Tall Grenadier Mitre Cap Pulled Snugly Over Forehead (y = 1.28)
        <group position={[0, 1.28, 0]}>
          {/* Gold Headband Ring Enclosing Brow */}
          <mesh position={[0, 0.01, 0]} castShadow>
            <cylinderGeometry args={[0.205, 0.205, 0.06, 16]} />
            <meshStandardMaterial
              color="#facc15"
              roughness={0.3}
              metalness={0.7}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {/* Tall Pointed Mitre Cone */}
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <coneGeometry args={[0.205, 0.42, 14]} />
            <meshStandardMaterial
              color="#1e3a8a"
              roughness={0.45}
              metalness={0.3}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {/* Brass Front Plate */}
          <mesh position={[0, 0.18, 0.14]} rotation={[-0.32, 0, 0]}>
            <boxGeometry args={[0.18, 0.28, 0.04]} />
            <meshStandardMaterial
              color="#facc15"
              roughness={0.25}
              metalness={0.8}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
        </group>
      ) : isHarrier ? (
        <group position={[0, 1.3, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.2, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color="#3f3f46" roughness={0.8} transparent={transparent} opacity={opacity} />
          </mesh>
        </group>
      ) : (
        // Swedish Pappenheimer / Morion Steel Helmet Pulled Snugly Over Forehead (y = 1.28)
        <group position={[0, 1.28, 0]}>
          {/* Curved Steel Brim Around Brow */}
          <mesh position={[0, 0.01, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.035, 16]} />
            <meshStandardMaterial
              color={steelColor}
              roughness={0.3}
              metalness={0.75}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {/* Steel Skull Dome Enclosing Top of Head */}
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
            <sphereGeometry args={[0.205, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
            <meshStandardMaterial
              color={steelColor}
              roughness={0.3}
              metalness={0.75}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {/* High Golden Helmet Comb / Crest */}
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.04, 0.16, 0.28]} />
            <meshStandardMaterial
              color="#facc15"
              roughness={0.3}
              metalness={0.7}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
        </group>
      )}

      {/* Class-Specific Silhouette Weapons & Banners */}
      {/* 1. Trooper Towering Vertical Pike / Halberd with Fluttering Pennant (omitted for M3/M4/M7 musketeers, Matyáš & students) */}
      {archetype === "trooper" && !isM3MusketSwede && !isM4MusketSwede && !isM7MusketSwede && !isMatyas && !isStudent && (
        <group position={[-0.26, 0, 0.1]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.028, 2.3, 8]} />
            <meshStandardMaterial
              color="#78350f"
              roughness={0.7}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {/* Steel Spearhead */}
          <mesh position={[0, 2.38, 0]} castShadow>
            <coneGeometry args={[0.06, 0.26, 6]} />
            <meshStandardMaterial
              color="#f8fafc"
              roughness={0.2}
              metalness={0.85}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {/* Fluttering Swedish Gold/Blue Pennant */}
          <group ref={bannerRef} position={[0.14, 2.05, 0]}>
            <mesh castShadow>
              <planeGeometry args={[0.32, 0.16]} />
              <meshStandardMaterial
                color="#facc15"
                roughness={0.5}
                side={THREE.DoubleSide}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* 2. Sectoid Asymmetric Back Standard & Raised Lit Grenade */}
      {archetype === "sectoid" && (
        <group>
          {/* Back Banner Pole & Fluttering Standard */}
          <group position={[0.2, 1.45, -0.18]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.02, 0.02, 1.1, 6]} />
              <meshStandardMaterial color="#78350f" roughness={0.7} transparent={transparent} opacity={opacity} />
            </mesh>
            <group ref={bannerRef} position={[0.18, 0.32, 0]}>
              <mesh castShadow>
                <planeGeometry args={[0.38, 0.46]} />
                <meshStandardMaterial
                  color="#facc15"
                  roughness={0.5}
                  side={THREE.DoubleSide}
                  transparent={transparent}
                  opacity={opacity}
                />
              </mesh>
            </group>
          </group>
          {/* Raised hand: occultist's censer, otherwise the grenade mesh recolored. */}
          <group position={[-0.34, 1.26, 0.16]}>
            <mesh castShadow>
              <sphereGeometry args={[isOccultist ? 0.09 : 0.1, 10, 10]} />
              <meshStandardMaterial
                color={isOccultist ? "#b45309" : "#1e293b"}
                roughness={0.45}
                metalness={0.65}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
            <mesh position={[0, isOccultist ? 0.02 : 0.11, 0]}>
              <sphereGeometry args={[isOccultist ? 0.05 : 0.045, 8, 8]} />
              <meshStandardMaterial
                color="#f97316"
                emissive="#fb923c"
                emissiveIntensity={isOccultist ? 1.4 : 2.2}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* 3. Primary Firearm (Musket / Carbine / Pistol) */}
      <group position={[0.24, 0.84, 0.22]}>
        {/* Wooden Stock */}
        <mesh position={[0, -0.03, -0.12]} castShadow>
          <boxGeometry
            args={[0.08, 0.11, isPistolUser ? 0.24 : 0.45]}
          />
          <meshStandardMaterial
            color="#5c3a21"
            roughness={0.7}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
        {/* Steel Barrel */}
        <mesh
          position={[0, 0.02, isPistolUser ? 0.15 : 0.38]}
          rotation={[Math.PI * 0.5, 0, 0]}
          castShadow
        >
          <cylinderGeometry
            args={[
              0.03,
              0.035,
              isPistolUser
                ? 0.38
                : archetype === "sniper"
                  ? 1.28
                  : 0.85,
              8,
            ]}
          />
          <meshStandardMaterial
            color="#e2e8f0"
            roughness={0.22}
            metalness={0.85}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
        {archetype === "sniper" && !isOndrej && (
          <group>
            <mesh position={[0, -0.42, 0.55]} castShadow>
              <cylinderGeometry args={[0.018, 0.018, 0.84, 6]} />
              <meshStandardMaterial color="#78350f" roughness={0.7} transparent={transparent} opacity={opacity} />
            </mesh>
          </group>
        )}
      </group>

      {lockType === "matchlock" && (
        <MatchcordCoal weather={weather} roofed={roofed} />
      )}

      {/* 4. Left hand accessory: Jesuit crucifix for Plachý, iron mill pole-hook for Šípek, walking cane for Colloredo */}
      {archetype === "commander" && !isPlachy && !isSipek && (
        <mesh position={[-0.28, 0.52, 0.08]} castShadow>
          <cylinderGeometry args={[0.022, 0.02, 1.05, 8]} />
          <meshStandardMaterial
            color="#5c3821"
            roughness={0.7}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      )}
      {isSipek && (
        <group position={[-0.28, 0.72, 0.1]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.022, 0.024, 1.48, 8]} />
            <meshStandardMaterial color="#5c3821" roughness={0.74} transparent={transparent} opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.78, 0.04]} rotation={[0, Math.PI * 0.5, 0]} castShadow>
            <torusGeometry args={[0.09, 0.02, 6, 12, Math.PI * 1.25]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.28} transparent={transparent} opacity={opacity} />
          </mesh>
        </group>
      )}
      {isPlachy && (
        <group position={[-0.26, 0.96, 0.22]} rotation={[0.2, 0, -0.15]}>
          {/* Vertical crucifix beam */}
          <mesh castShadow>
            <boxGeometry args={[0.024, 0.28, 0.018]} />
            <meshStandardMaterial color="#78350f" roughness={0.6} transparent={transparent} opacity={opacity} />
          </mesh>
          {/* Horizontal crucifix crosspiece */}
          <mesh position={[0, 0.06, 0]} castShadow>
            <boxGeometry args={[0.16, 0.024, 0.018]} />
            <meshStandardMaterial color="#78350f" roughness={0.6} transparent={transparent} opacity={opacity} />
          </mesh>
          {/* Gilded corpus */}
          <mesh position={[0, 0.04, 0.012]} castShadow>
            <boxGeometry args={[0.06, 0.1, 0.012]} />
            <meshStandardMaterial color="#d4a73f" metalness={0.7} roughness={0.3} transparent={transparent} opacity={opacity} />
          </mesh>
        </group>
      )}
    </group>
  );
}
