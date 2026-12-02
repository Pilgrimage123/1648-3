/**
 * Mission 5: Klementinum Astronomical Observatory, Belfry, Courtyard & Jesuit Printing Shop
 * (`/src/components/canvas/KlementinumDressing.tsx`).
 *
 * Strictly obeys ADR-0007 (60-30-10 Baroque Chiaroscuro, calm walkable ground, perimeter dressing)
 * and ADR-0022 (ZERO `<pointLight>` elements — steady fixtures live in `KLEMENTINUM_FIXTURES`,
 * while the parabolic signal beam and ember glows use additive emissive meshes).
 */

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  BELL_PULL,
  MIRROR_STAND,
  PRESS_A,
  PRESS_B,
  PRINT_DOOR_E,
  PRINT_DOOR_E_ID,
  PRINT_DOOR_S,
  PRINT_DOOR_S_ID,
  PRINT_DOOR_W,
  PRINT_DOOR_W_ID,
} from "../../core/mission5";
import type { GridCoord } from "../../core/types";
import { useGameStore } from "../../store/useGameStore";
import { continuousGridToWorld, FLOOR_HEIGHT, gridToWorld, TILE_SIZE } from "./worldCoords";

const NO_RAYCAST = () => null;

const BARRICADE_DOOR_COORDS: Record<string, GridCoord> = {
  [PRINT_DOOR_W_ID]: PRINT_DOOR_W,
  [PRINT_DOOR_E_ID]: PRINT_DOOR_E,
  [PRINT_DOOR_S_ID]: PRINT_DOOR_S,
};

function ParabolicMirrorAssembly({
  mirrorLit,
  beamBlocked,
  alignProgress,
  visible,
}: {
  mirrorLit: boolean;
  beamBlocked: boolean;
  alignProgress: number;
  visible: boolean;
}) {
  const beamRef = useRef<THREE.Mesh>(null);
  const coreBeamRef = useRef<THREE.Mesh>(null);
  const dishGlowRef = useRef<THREE.MeshStandardMaterial>(null);
  const dishGroupRef = useRef<THREE.Group>(null);

  const [mx, my, mz] = useMemo(() => gridToWorld(MIRROR_STAND), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (dishGroupRef.current) {
      // Gently pitch downward toward the open courtyard & northern Křižovnická gate
      const targetPitch = mirrorLit ? 0.14 : alignProgress > 0 ? 0.04 : -0.22;
      dishGroupRef.current.rotation.x += (targetPitch - dishGroupRef.current.rotation.x) * 0.1;
    }
    if (dishGlowRef.current) {
      const targetEmissive = mirrorLit
        ? beamBlocked
          ? 0.55 + Math.sin(t * 7.5) * 0.15
          : 1.15 + Math.sin(t * 4.2) * 0.18
        : 0.14;
      dishGlowRef.current.emissiveIntensity = targetEmissive;
    }
    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = mirrorLit
        ? beamBlocked
          ? 0.04 + Math.sin(t * 5.0) * 0.012
          : 0.095 + Math.sin(t * 3.1) * 0.018
        : 0;
    }
    if (coreBeamRef.current) {
      const mat = coreBeamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = mirrorLit && !beamBlocked ? 0.11 + Math.sin(t * 4.4) * 0.02 : 0;
    }
  });

  if (!visible) return null;

  return (
    <group position={[mx, my, mz]}>
      {/* Carved octagonal sandstone astronomer pedestal */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow raycast={NO_RAYCAST}>
        <cylinderGeometry args={[0.42, 0.54, 0.68, 8]} />
        <meshStandardMaterial color="#7d7267" roughness={0.86} metalness={0.05} />
      </mesh>
      {/* Brass meridian yoke */}
      <mesh position={[0, 0.88, 0]} castShadow raycast={NO_RAYCAST}>
        <cylinderGeometry args={[0.08, 0.11, 0.48, 8]} />
        <meshStandardMaterial color="#b48a34" roughness={0.38} metalness={0.78} />
      </mesh>
      <mesh position={[-0.36, 1.18, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.08, 0.52, 0.08]} />
        <meshStandardMaterial color="#b48a34" roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh position={[0.36, 1.18, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.08, 0.52, 0.08]} />
        <meshStandardMaterial color="#b48a34" roughness={0.35} metalness={0.8} />
      </mesh>

      {/* Tilting brass parabolic dish & oil-lamp focal burner */}
      <group ref={dishGroupRef} position={[0, 1.28, 0]}>
        <mesh rotation={[Math.PI * 0.5, 0, 0]} castShadow raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.56, 0.22, 0.24, 16]} />
          <meshStandardMaterial color="#9a7228" roughness={0.32} metalness={0.84} />
        </mesh>
        {/* Polished concave silver-gold reflector face facing North (-Z) */}
        <mesh position={[0, 0, -0.13]} rotation={[Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
          <circleGeometry args={[0.5, 16]} />
          <meshStandardMaterial
            ref={dishGlowRef}
            color={mirrorLit ? "#facc15" : "#c8b074"}
            emissive={mirrorLit ? "#d97706" : "#422006"}
            emissiveIntensity={mirrorLit ? 1.15 : 0.14}
            roughness={0.18}
            metalness={0.88}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Focal lantern cage in front of dish */}
        <mesh position={[0, 0, -0.34]} raycast={NO_RAYCAST}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshBasicMaterial color={mirrorLit ? "#fde047" : "#78350f"} />
        </mesh>

        {/* Subtle translucent Baroque golden light cone sweeping North across the courtyard */}
        {mirrorLit && (
          <group position={[0, 0, -0.4]} rotation={[-Math.PI * 0.5, 0, 0]}>
            <mesh ref={beamRef} position={[0, 7.2, 0]} raycast={NO_RAYCAST}>
              <cylinderGeometry args={[0.38, beamBlocked ? 1.4 : 2.15, 14.4, 20, 1, true]} />
              <meshBasicMaterial
                color={beamBlocked ? "#c2410c" : "#d4a73f"}
                transparent
                opacity={0.095}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.FrontSide}
              />
            </mesh>
            {!beamBlocked && (
              <mesh ref={coreBeamRef} position={[0, 6.8, 0]} raycast={NO_RAYCAST}>
                <cylinderGeometry args={[0.14, 0.58, 13.6, 16, 1, true]} />
                <meshBasicMaterial
                  color="#facc15"
                  transparent
                  opacity={0.11}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                  side={THREE.FrontSide}
                />
              </mesh>
            )}
          </group>
        )}
      </group>
    </group>
  );
}

function KlementinumBelfry({
  ringing,
  visible,
}: {
  ringing: boolean;
  visible: boolean;
}) {
  const bellRef = useRef<THREE.Group>(null);
  const [bx, by, bz] = useMemo(() => gridToWorld(BELL_PULL), []);

  useFrame(({ clock }) => {
    if (!bellRef.current) return;
    const t = clock.getElapsedTime();
    bellRef.current.rotation.z = ringing
      ? Math.sin(t * 7.5) * 0.42
      : Math.sin(t * 1.1) * 0.03;
  });

  if (!visible) return null;

  return (
    <group position={[bx, by, bz]}>
      {/* Timber belfry A-frame straddling tile perimeter */}
      <mesh position={[-0.64, 1.35, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.16, 2.7, 0.16]} />
        <meshStandardMaterial color="#3c281a" roughness={0.9} />
      </mesh>
      <mesh position={[0.64, 1.35, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.16, 2.7, 0.16]} />
        <meshStandardMaterial color="#3c281a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.62, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[1.55, 0.2, 0.24]} />
        <meshStandardMaterial color="#3c281a" roughness={0.88} />
      </mesh>
      {/* Small pitched copper belfry hood */}
      <mesh position={[0, 2.98, 0]} rotation={[0, Math.PI * 0.25, 0]} raycast={NO_RAYCAST}>
        <coneGeometry args={[1.1, 0.65, 4]} />
        <meshStandardMaterial color="#2f564c" roughness={0.62} metalness={0.35} />
      </mesh>
      {/* Swinging bronze St. Wenceslas bell */}
      <group ref={bellRef} position={[0, 2.42, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.2, 0.42, 0.62, 12]} />
          <meshStandardMaterial
            color={ringing ? "#eab308" : "#8b6d38"}
            emissive={ringing ? "#ca8a04" : "#000000"}
            emissiveIntensity={ringing ? 0.55 : 0}
            roughness={0.35}
            metalness={0.82}
          />
        </mesh>
        <mesh position={[0, -0.7, 0]} raycast={NO_RAYCAST}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshStandardMaterial color="#d4a73f" roughness={0.3} metalness={0.85} />
        </mesh>
      </group>
      {/* Bell pull hemp rope down to perimeter */}
      <mesh position={[0.45, 1.3, 0.28]} raycast={NO_RAYCAST}>
        <cylinderGeometry args={[0.025, 0.025, 2.1, 6]} />
        <meshStandardMaterial color="#9c8257" roughness={0.95} />
      </mesh>
    </group>
  );
}

function JesuitPrintingPress({
  coord,
  damaged,
  hasCopperplates,
}: {
  coord: GridCoord;
  damaged: boolean;
  hasCopperplates?: boolean;
}) {
  const [px, py, pz] = useMemo(() => gridToWorld(coord), [coord]);
  const emberRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (!emberRef.current || !damaged) return;
    emberRef.current.emissiveIntensity = 1.4 + Math.sin(clock.getElapsedTime() * 6.5) * 0.45;
  });

  return (
    <group position={[px, py, pz]}>
      {/* Heavy oak screw-press frame */}
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[1.18, 0.92, 0.88]} />
        <meshStandardMaterial
          color={damaged ? "#34221a" : "#4f3220"}
          roughness={0.85}
        />
      </mesh>
      {/* Vertical wooden cheeks */}
      <mesh position={[-0.44, 1.24, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.16, 0.95, 0.22]} />
        <meshStandardMaterial color="#3c2416" roughness={0.86} />
      </mesh>
      <mesh position={[0.44, 1.24, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.16, 0.95, 0.22]} />
        <meshStandardMaterial color="#3c2416" roughness={0.86} />
      </mesh>
      {/* Head beam & iron screw spindle */}
      <mesh position={[0, 1.66, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[1.12, 0.18, 0.26]} />
        <meshStandardMaterial color="#3c2416" roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.28, 0]} raycast={NO_RAYCAST}>
        <cylinderGeometry args={[0.07, 0.07, 0.65, 8]} />
        <meshStandardMaterial color="#475569" roughness={0.42} metalness={0.78} />
      </mesh>
      {/* Printer's iron lever bar sticking outward */}
      <mesh position={[0.35, 1.12, 0.24]} rotation={[0, 0.4, Math.PI * 0.48]} raycast={NO_RAYCAST}>
        <cylinderGeometry args={[0.03, 0.03, 0.78, 6]} />
        <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.82} />
      </mesh>

      {/* Stacked copperplate engraving matrices (disappears once Barbora evacuates them) */}
      {hasCopperplates && (
        <group position={[0.15, 0.97, 0.12]}>
          <mesh raycast={NO_RAYCAST}>
            <boxGeometry args={[0.46, 0.12, 0.34]} />
            <meshStandardMaterial
              color="#d97706"
              emissive="#b45309"
              emissiveIntensity={0.35}
              roughness={0.32}
              metalness={0.84}
            />
          </mesh>
          <mesh position={[0.02, 0.08, -0.02]} rotation={[0, 0.08, 0]} raycast={NO_RAYCAST}>
            <boxGeometry args={[0.42, 0.06, 0.3]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#d97706"
              emissiveIntensity={0.45}
              roughness={0.28}
              metalness={0.88}
            />
          </mesh>
        </group>
      )}

      {/* Scorched ember glow if arsonists damaged the presses */}
      {damaged && (
        <mesh position={[0, 0.96, 0.36]} raycast={NO_RAYCAST}>
          <boxGeometry args={[0.68, 0.14, 0.18]} />
          <meshStandardMaterial
            ref={emberRef}
            color="#f97316"
            emissive="#ea580c"
            emissiveIntensity={1.6}
            roughness={0.5}
          />
        </mesh>
      )}
    </group>
  );
}

function MortarTelegraphRings({
  targets,
}: {
  targets: Array<{ x: number; y: 0 | 1 | 2; z: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const pulse = 0.88 + Math.sin(clock.getElapsedTime() * 5.2) * 0.12;
    for (const child of groupRef.current.children) {
      child.scale.set(pulse, 1, pulse);
    }
  });

  if (targets.length === 0) return null;

  return (
    <group ref={groupRef}>
      {targets.map((c, idx) => {
        const [wx, wy, wz] = gridToWorld(c);
        const radius = TILE_SIZE * 1.48;
        return (
          <group key={`${c.x}-${c.y}-${c.z}-${idx}`} position={[wx, wy + 0.08, wz]}>
            {/* Outer crimson-gold 3x3 mortar blast perimeter ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
              <ringGeometry args={[radius - 0.16, radius, 32]} />
              <meshBasicMaterial
                color="#ef4444"
                transparent
                opacity={0.85}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Inner danger fill */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
              <circleGeometry args={[radius - 0.18, 28]} />
              <meshBasicMaterial
                color="#dc2626"
                transparent
                opacity={0.18}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Center golden crosshair ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} raycast={NO_RAYCAST}>
              <ringGeometry args={[0.24, 0.38, 16]} />
              <meshBasicMaterial
                color="#facc15"
                transparent
                opacity={0.9}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function KlementinumDressing() {
  const scenario = useGameStore((s) => s.scenario);
  const m5 = useGameStore((s) => s.m5);
  const activeFloor = useGameStore((s) => s.activeFloor);

  const observatoryCenter = useMemo(
    () => continuousGridToWorld(12, 2, 17.8),
    [],
  );
  const fountainCenter = useMemo(
    () => continuousGridToWorld(11.5, 0, 13),
    [],
  );

  if (scenario !== "mission5" || !m5) return null;

  const showP2 = activeFloor >= 2;

  return (
    <group>
      {/* P0 Central Courtyard Baroque Stone Basin (calm low-relief curb between fountain covers) */}
      <group position={[fountainCenter[0], fountainCenter[1], fountainCenter[2]]}>
        <mesh position={[0, 0.12, 0]} receiveShadow raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.72, 0.84, 0.24, 12]} />
          <meshStandardMaterial color="#57514b" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
          <circleGeometry args={[0.58, 12]} />
          <meshStandardMaterial color="#17384d" roughness={0.18} metalness={0.35} />
        </mesh>
      </group>

      {/* P0 Jesuit Printing Presses & Copperplate Matrices */}
      <JesuitPrintingPress coord={PRESS_A} damaged={m5.pressHp < 12} />
      <JesuitPrintingPress
        coord={PRESS_B}
        damaged={m5.pressHp < 8}
        hasCopperplates={!m5.platesSaved}
      />

      {/* P0 Barricaded Door Timber Cross-Beams */}
      {m5.barricadedDoors.map((doorId) => {
        const c = BARRICADE_DOOR_COORDS[doorId];
        if (!c) return null;
        const [dx, dy, dz] = gridToWorld(c);
        return (
          <group key={doorId} position={[dx, dy + 0.95, dz]}>
            <mesh rotation={[0, 0, 0.28]} castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[1.45, 0.16, 0.26]} />
              <meshStandardMaterial color="#6e4726" roughness={0.86} />
            </mesh>
            <mesh rotation={[0, 0, -0.28]} castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[1.45, 0.16, 0.26]} />
              <meshStandardMaterial color="#5c3a1d" roughness={0.88} />
            </mesh>
          </group>
        );
      })}

      {/* P2 Observatory Cupola & Astronomical Brass Railings (south edge of P2 platform) */}
      {showP2 && (
        <group position={[observatoryCenter[0], observatoryCenter[1], observatoryCenter[2]]}>
          {/* Decorative bronze armillary sphere atop south cupola */}
          <group position={[0, 0.72, 2.3]}>
            <mesh castShadow raycast={NO_RAYCAST}>
              <cylinderGeometry args={[0.18, 0.26, 1.4, 8]} />
              <meshStandardMaterial color="#6b6157" roughness={0.82} />
            </mesh>
            <mesh position={[0, 1.02, 0]} raycast={NO_RAYCAST}>
              <torusGeometry args={[0.42, 0.035, 8, 20]} />
              <meshStandardMaterial color="#d4a73f" roughness={0.3} metalness={0.86} />
            </mesh>
            <mesh position={[0, 1.02, 0]} rotation={[0, Math.PI * 0.5, 0.45]} raycast={NO_RAYCAST}>
              <torusGeometry args={[0.38, 0.03, 8, 20]} />
              <meshStandardMaterial color="#b48a34" roughness={0.32} metalness={0.84} />
            </mesh>
          </group>
        </group>
      )}

      {/* P2 Parabolic Signal Mirror & Volumetric Beam */}
      <ParabolicMirrorAssembly
        mirrorLit={m5.mirrorLit}
        beamBlocked={m5.beamBlockedBySmoke}
        alignProgress={m5.mirrorAlignProgress}
        visible={showP2}
      />

      {/* P2 Klementinum Belfry & Swinging Bronze Bell */}
      <KlementinumBelfry ringing={m5.bellLureTurns > 0} visible={showP2} />

      {/* P1 Cloister Gallery Brass Sconce Brackets (visual geometry only; light comes from KLEMENTINUM_FIXTURES) */}
      {activeFloor >= 1 && (
        <group>
          {[
            [8.2, 1, 10.6],
            [14.8, 1, 10.6],
            [8.2, 1, 15.6],
            [14.8, 1, 15.6],
          ].map(([gx, gy, gz], i) => {
            const [wx, wy, wz] = continuousGridToWorld(gx!, gy!, gz!);
            return (
              <mesh key={i} position={[wx, wy + FLOOR_HEIGHT * 0.62, wz]} raycast={NO_RAYCAST}>
                <cylinderGeometry args={[0.08, 0.14, 0.28, 8]} />
                <meshStandardMaterial
                  color="#d97706"
                  emissive="#f59e0b"
                  emissiveIntensity={1.3}
                  roughness={0.4}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Pulsing Crimson-Gold 3x3 Letná Mortar Telegraph Target Rings */}
      <MortarTelegraphRings targets={m5.telegraphedMortars} />
    </group>
  );
}
