/**
 * Mission 4 — Jez a mlýnice (Staroměstské mlýny, 12 August 1648 dawn)
 * High-detail 17th-century Prague mill diorama & diegetic 3D tactical telegraphs
 * (`/src/components/canvas/OldTownMillDressing.tsx`).
 *
 * Strictly obeys ADR-0007 (60-30-10 Baroque palette, calm walkable tile centers,
 * perimeter props at ±0.35–0.42m) and ADR-0022 (ZERO extra `<pointLight>` elements —
 * all steady lights are routed through `diegeticLights.ts` `MILL_FIXTURES`).
 */

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  BANK_GRAPPLE_TILES,
  BARGE_IMPACT_X,
  BARGE_Z,
  canOperateSluice,
  canShootBargeKeg,
  FLOUR_TILES,
  getBargeNextTurnX,
  MILL_DOOR_N,
  MILL_DOOR_W,
  SLUICE_TOWER,
  SLUICE_WEST,
} from "../../core/mission4";
import { useGameStore } from "../../store/useGameStore";
import { getBaroqueTextureSet } from "./baroqueMaterials";
import { continuousGridToWorld, FLOOR_HEIGHT, gridToWorld, TILE_SIZE } from "./worldCoords";

const NO_RAYCAST = () => null;

// Pre-allocated scratch transforms (zero per-frame GC inside useFrame)
const _dummy = new THREE.Object3D();

const WHEEL_DROPLET_COUNT = 12;
const BARGE_EMBER_COUNT = 18;
const FLOUR_MOTE_COUNT = 28;
const FLOOD_STREAK_COUNT = 10;

/**
 * Detailed 17th-century undershot oak & wrought-iron mill waterwheel
 * anchored into a weathered sandstone wheel-pit abutment with animated splash spray.
 */
function MillWaterwheel({
  position,
  flooded,
  phaseOffset = 0,
}: {
  position: [number, number, number];
  flooded: boolean;
  phaseOffset?: number;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  const dropletsRef = useRef<THREE.InstancedMesh>(null);
  const foamRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getBaroqueTextureSet(), []);
  const paddleAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    [],
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const speed = flooded ? 2.6 : 0.78;
    if (wheelRef.current) {
      wheelRef.current.rotation.x -= dt * speed;
    }
    if (foamRef.current) {
      const pulse = 1 + Math.sin(t * (flooded ? 6.5 : 3.1) + phaseOffset) * 0.08;
      foamRef.current.scale.set(pulse, pulse * 1.15, 1);
    }
    if (dropletsRef.current) {
      for (let i = 0; i < WHEEL_DROPLET_COUNT; i++) {
        const cycle = ((t * (flooded ? 2.2 : 1.05) + i / WHEEL_DROPLET_COUNT + phaseOffset) % 1);
        const arcZ = -0.35 - cycle * (flooded ? 1.55 : 0.95);
        const arcY = -0.78 + Math.sin(cycle * Math.PI) * (flooded ? 0.62 : 0.34);
        const jitterX = Math.sin(i * 4.3) * 0.28;
        const sc = Math.sin(cycle * Math.PI) * (flooded ? 0.075 : 0.052);
        _dummy.position.set(jitterX, arcY, arcZ);
        _dummy.scale.setScalar(Math.max(0.001, sc));
        _dummy.rotation.set(0, 0, 0);
        _dummy.updateMatrix();
        dropletsRef.current.setMatrixAt(i, _dummy.matrix);
      }
      dropletsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={position}>
      {/* Sandstone wheel-pit abutment pier on the quay side (+X) with wet mossy waterline */}
      <mesh position={[0.64, -0.26, 0]} castShadow receiveShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.42, 1.08, 1.32]} />
        <meshStandardMaterial
          color="#6b6359"
          roughness={0.9}
          bumpMap={tex.masonryAshlarBump}
          bumpScale={0.04}
        />
      </mesh>
      <mesh position={[0.64, -0.68, 0]} raycast={NO_RAYCAST}>
        <boxGeometry args={[0.45, 0.24, 1.36]} />
        <meshStandardMaterial color="#3c463d" roughness={0.96} />
      </mesh>
      {/* Heavy oak bearing pillow block & iron strap */}
      <mesh position={[0.44, 0.04, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.26, 0.28, 0.42]} />
        <meshStandardMaterial color="#3b2617" roughness={0.86} />
      </mesh>
      <mesh position={[0.44, 0.14, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.28, 0.05, 0.34]} />
        <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.34} />
      </mesh>

      {/* Main timber axle shaft & wrought-iron hub collar */}
      <mesh rotation={[0, 0, Math.PI * 0.5]} castShadow raycast={NO_RAYCAST}>
        <cylinderGeometry args={[0.13, 0.13, 1.24, 12]} />
        <meshStandardMaterial
          color="#3b2718"
          roughness={0.85}
          bumpMap={tex.carvedWalnutBump}
          bumpScale={0.035}
        />
      </mesh>
      {[-0.3, 0, 0.3].map((hx) => (
        <mesh key={hx} position={[hx, 0, 0]} rotation={[0, 0, Math.PI * 0.5]} raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.155, 0.155, 0.06, 12]} />
          <meshStandardMaterial color="#2c3542" metalness={0.82} roughness={0.32} />
        </mesh>
      ))}

      {/* Rotating iron-banded oak wheel assembly */}
      <group ref={wheelRef} rotation={[phaseOffset, 0, 0]}>
        {/* Dual oak outer rims + riveted wrought-iron outer tire bands */}
        {[-0.27, 0.27].map((ox) => (
          <group key={ox} position={[ox, 0, 0]}>
            <mesh rotation={[0, Math.PI * 0.5, 0]} castShadow raycast={NO_RAYCAST}>
              <torusGeometry args={[1.14, 0.08, 8, 28]} />
              <meshStandardMaterial
                color="#4d321f"
                roughness={0.84}
                bumpMap={tex.carvedWalnutBump}
                bumpScale={0.03}
              />
            </mesh>
            <mesh rotation={[0, Math.PI * 0.5, 0]} raycast={NO_RAYCAST}>
              <torusGeometry args={[1.22, 0.022, 6, 28]} />
              <meshStandardMaterial color="#364152" metalness={0.78} roughness={0.34} />
            </mesh>
            <mesh rotation={[0, Math.PI * 0.5, 0]} raycast={NO_RAYCAST}>
              <torusGeometry args={[0.64, 0.042, 6, 20]} />
              <meshStandardMaterial color="#3d2717" roughness={0.86} />
            </mesh>
          </group>
        ))}

        {/* Radial timber arms (8 full spokes) */}
        {[0, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75].map((ang) => (
          <mesh key={ang} rotation={[ang, 0, 0]} castShadow raycast={NO_RAYCAST}>
            <boxGeometry args={[0.11, 2.3, 0.085]} />
            <meshStandardMaterial color="#3f2918" roughness={0.88} />
          </mesh>
        ))}

        {/* 12 Timber undershot float paddles with wet darkened outer tips */}
        {paddleAngles.map((ang) => (
          <group
            key={ang}
            position={[0, Math.sin(ang) * 1.14, Math.cos(ang) * 1.14]}
            rotation={[ang, 0, 0]}
          >
            <mesh castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[0.64, 0.06, 0.32]} />
              <meshStandardMaterial color="#5b3d25" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.14]} raycast={NO_RAYCAST}>
              <boxGeometry args={[0.66, 0.068, 0.05]} />
              <meshStandardMaterial color="#2d3744" metalness={0.68} roughness={0.38} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Animated whitewater splash droplets tumbling off paddles */}
      <instancedMesh
        ref={dropletsRef}
        args={[undefined, undefined, WHEEL_DROPLET_COUNT]}
        frustumCulled={false}
        raycast={NO_RAYCAST}
      >
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.62} depthWrite={false} />
      </instancedMesh>

      {/* Churning millrace foam wake beneath the wheel */}
      <mesh
        ref={foamRef}
        position={[-0.08, -0.76, -0.25]}
        rotation={[-Math.PI * 0.5, 0, 0]}
        raycast={NO_RAYCAST}
      >
        <circleGeometry args={[flooded ? 1.32 : 0.88, 20]} />
        <meshBasicMaterial
          color="#bae6fd"
          transparent
          opacity={flooded ? 0.42 : 0.24}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>
    </group>
  );
}

/**
 * Composite 14-part 17th-century Swedish pitch fire-barge with iron-shod prow ram,
 * high tarred timber bulwarks, birchwood fascines, 2 banded crimson-gold powder kegs,
 * multi-layered flames, twin V-wake foam chevrons, and rising ember/smoke particles.
 */
function SwedishFireBarge({
  bargeX,
  bargeZ,
  kegsRemaining,
  flooded,
  showBlastRadius,
}: {
  bargeX: number;
  bargeZ: number;
  kegsRemaining: number;
  flooded: boolean;
  showBlastRadius: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const flameCoreRef = useRef<THREE.Mesh>(null);
  const flameMidRef = useRef<THREE.Mesh>(null);
  const flameTipRef = useRef<THREE.Mesh>(null);
  const embersRef = useRef<THREE.InstancedMesh>(null);
  const currentXRef = useRef<number | null>(null);
  const tex = useMemo(() => getBaroqueTextureSet(), []);

  const targetWorld = useMemo(
    () => continuousGridToWorld(bargeX, 0, bargeZ),
    [bargeX, bargeZ],
  );
  const sunk = kegsRemaining <= 0;

  useFrame(({ clock }, delta) => {
    const grp = groupRef.current;
    if (!grp) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    const destX = flooded ? targetWorld[0] - 2.8 : targetWorld[0];
    const destZ = flooded ? targetWorld[2] - 2.4 : targetWorld[2];
    if (currentXRef.current === null) {
      currentXRef.current = destX;
      grp.position.x = destX;
      grp.position.z = destZ;
    } else {
      const k = 1 - Math.exp(-4.8 * dt);
      currentXRef.current = THREE.MathUtils.lerp(currentXRef.current, destX, k);
      grp.position.x = currentXRef.current;
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, destZ, k);
    }

    const baseY = sunk ? -0.36 : -0.09;
    grp.position.y = baseY + Math.sin(t * 2.1) * (sunk ? 0.01 : 0.032);
    grp.rotation.z = sunk ? 0.28 : Math.sin(t * 1.7) * 0.032;
    grp.rotation.y = flooded ? -0.62 : Math.sin(t * 0.9) * 0.025;

    if (!sunk) {
      if (flameCoreRef.current) {
        flameCoreRef.current.scale.set(1, 0.88 + Math.sin(t * 12.2) * 0.2, 1);
      }
      if (flameMidRef.current) {
        flameMidRef.current.scale.set(1, 0.92 + Math.cos(t * 9.6 + 1.3) * 0.18, 1);
      }
      if (flameTipRef.current) {
        flameTipRef.current.scale.set(1, 0.86 + Math.sin(t * 14.1 + 2.4) * 0.24, 1);
      }
    }

    // Rising glowing ember sparks & drifting pitch-smoke motes
    if (embersRef.current) {
      for (let i = 0; i < BARGE_EMBER_COUNT; i++) {
        if (sunk) {
          _dummy.scale.setScalar(0.0001);
          _dummy.updateMatrix();
          embersRef.current.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        const phase = (t * 0.55 + i / BARGE_EMBER_COUNT) % 1;
        const driftX = 0.58 - phase * 0.72 + Math.sin(t * 2.6 + i * 1.9) * 0.14;
        const driftY = 0.62 + phase * 1.75;
        const driftZ = Math.cos(i * 3.1) * 0.28 + Math.sin(t * 2.1 + i) * 0.12;
        const sc = Math.sin(phase * Math.PI) * (i % 3 === 0 ? 0.068 : 0.044);
        _dummy.position.set(driftX, driftY, driftZ);
        _dummy.scale.setScalar(Math.max(0.001, sc));
        _dummy.rotation.set(t + i, t * 0.7, 0);
        _dummy.updateMatrix();
        embersRef.current.setMatrixAt(i, _dummy.matrix);
      }
      embersRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} position={[targetWorld[0], -0.09, targetWorld[2]]}>
      {/* 1. Tarred oak river-barge lower hull */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[2.68, 0.36, 1.34]} />
        <meshStandardMaterial
          color="#3a2517"
          roughness={0.86}
          bumpMap={tex.carvedWalnutBump}
          bumpScale={0.05}
        />
      </mesh>
      {/* 2. Planked inner deck with dark tarred seams */}
      <mesh position={[0, 0.33, 0]} receiveShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[2.52, 0.04, 1.14]} />
        <meshStandardMaterial
          color="#4b3221"
          roughness={0.88}
          bumpMap={tex.carvedWalnutBump}
          bumpScale={0.04}
        />
      </mesh>
      {/* 3. High timber gunwale bulwarks (explains ground-level bulwark shielding visually!) */}
      {[-0.63, 0.63].map((gz) => (
        <group key={gz} position={[0, 0.42, gz]}>
          <mesh castShadow raycast={NO_RAYCAST}>
            <boxGeometry args={[2.58, 0.24, 0.1]} />
            <meshStandardMaterial color="#2b1b11" roughness={0.88} />
          </mesh>
          {/* Iron reinforcement ribs along bulwarks */}
          {[-0.88, -0.28, 0.32, 0.88].map((rx) => (
            <mesh key={rx} position={[rx, 0, gz > 0 ? 0.055 : -0.055]} raycast={NO_RAYCAST}>
              <boxGeometry args={[0.06, 0.26, 0.03]} />
              <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.34} />
            </mesh>
          ))}
        </group>
      ))}
      {/* 4. Iron-shod ramming prow beakhead facing east toward the mill wheels */}
      <mesh position={[1.56, 0.2, 0]} rotation={[0, 0, -Math.PI * 0.5]} castShadow raycast={NO_RAYCAST}>
        <coneGeometry args={[0.62, 0.72, 4]} />
        <meshStandardMaterial color="#312117" roughness={0.82} />
      </mesh>
      <mesh position={[1.86, 0.24, 0]} rotation={[0, 0, -Math.PI * 0.5]} castShadow raycast={NO_RAYCAST}>
        <coneGeometry args={[0.16, 0.46, 6]} />
        <meshStandardMaterial color="#3f4a59" metalness={0.84} roughness={0.3} />
      </mesh>
      {/* 5. Stern transom & steering sweep oar */}
      <mesh position={[-1.44, 0.2, 0]} rotation={[0, 0, Math.PI * 0.5]} castShadow raycast={NO_RAYCAST}>
        <coneGeometry args={[0.52, 0.46, 4]} />
        <meshStandardMaterial color="#312117" roughness={0.84} />
      </mesh>
      <mesh position={[-1.68, 0.34, 0.08]} rotation={[0, 0.16, 0.24]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.92, 0.05, 0.12]} />
        <meshStandardMaterial color="#593c24" roughness={0.82} />
      </mesh>
      {/* 6. Stacked pitch-soaked birchwood faggot logs & glowing ember grate on prow */}
      <mesh position={[0.64, 0.39, 0]} raycast={NO_RAYCAST}>
        <boxGeometry args={[0.96, 0.14, 0.86]} />
        <meshStandardMaterial
          color="#241510"
          emissive={sunk ? "#000000" : "#ea580c"}
          emissiveIntensity={sunk ? 0 : 1.15}
          roughness={0.92}
        />
      </mesh>
      {[-0.26, 0, 0.26].map((lz, i) => (
        <mesh
          key={lz}
          position={[0.64, 0.5, lz]}
          rotation={[0, i * 0.12 - 0.1, Math.PI * 0.5]}
          castShadow
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.075, 0.085, 0.88, 7]} />
          <meshStandardMaterial color="#332016" roughness={0.94} />
        </mesh>
      ))}

      {/* 7. Powder keg #1 (crimson stave barrel + brass hoops + wood bung + fuse loop) */}
      {kegsRemaining >= 1 && (
        <group position={[-0.54, 0.58, -0.22]}>
          <mesh castShadow raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.21, 0.24, 0.54, 14]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.275, 0]} raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.19, 0.19, 0.025, 14]} />
            <meshStandardMaterial color="#4a311e" roughness={0.84} />
          </mesh>
          {[-0.17, 0, 0.17].map((hy) => (
            <mesh key={hy} position={[0, hy, 0]} rotation={[Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
              <torusGeometry args={[0.232, 0.019, 6, 16]} />
              <meshStandardMaterial color="#d4a73f" metalness={0.78} roughness={0.28} />
            </mesh>
          ))}
        </group>
      )}

      {/* 8. Powder keg #2 */}
      {kegsRemaining >= 2 && (
        <group position={[-0.08, 0.58, 0.24]}>
          <mesh castShadow raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.21, 0.24, 0.54, 14]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.275, 0]} raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.19, 0.19, 0.025, 14]} />
            <meshStandardMaterial color="#4a311e" roughness={0.84} />
          </mesh>
          {[-0.17, 0, 0.17].map((hy) => (
            <mesh key={hy} position={[0, hy, 0]} rotation={[Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
              <torusGeometry args={[0.232, 0.019, 6, 16]} />
              <meshStandardMaterial color="#d4a73f" metalness={0.78} roughness={0.28} />
            </mesh>
          ))}
        </group>
      )}

      {/* 9. Layered volumetric burning pitch flames (emissive only, zero extra pointLights per ADR-0022) */}
      {!sunk && (
        <>
          <mesh ref={flameCoreRef} position={[0.62, 0.86, -0.1]} raycast={NO_RAYCAST}>
            <coneGeometry args={[0.26, 0.78, 8]} />
            <meshStandardMaterial
              color="#ea580c"
              emissive="#f97316"
              emissiveIntensity={2.9}
              transparent
              opacity={0.9}
              roughness={0.25}
            />
          </mesh>
          <mesh ref={flameMidRef} position={[0.84, 0.76, 0.16]} raycast={NO_RAYCAST}>
            <coneGeometry args={[0.2, 0.6, 8]} />
            <meshStandardMaterial
              color="#fb923c"
              emissive="#f59e0b"
              emissiveIntensity={2.8}
              transparent
              opacity={0.88}
              roughness={0.25}
            />
          </mesh>
          <mesh ref={flameTipRef} position={[0.66, 0.96, 0.02]} raycast={NO_RAYCAST}>
            <coneGeometry args={[0.13, 0.5, 7]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fde047"
              emissiveIntensity={3.1}
              transparent
              opacity={0.92}
              roughness={0.2}
            />
          </mesh>
        </>
      )}

      {/* 10. Pooled rising glowing embers above the burning pitch */}
      <instancedMesh
        ref={embersRef}
        args={[undefined, undefined, BARGE_EMBER_COUNT]}
        frustumCulled={false}
        raycast={NO_RAYCAST}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#f97316"
          emissiveIntensity={2.6}
          roughness={0.3}
        />
      </instancedMesh>

      {/* 11. Animated V-wake foam chevrons trailing behind the hull */}
      {!sunk && (
        <>
          <mesh
            position={[-1.45, 0.025, -0.58]}
            rotation={[-Math.PI * 0.5, 0, 0.32]}
            raycast={NO_RAYCAST}
          >
            <planeGeometry args={[1.65, 0.18]} />
            <meshBasicMaterial
              color="#e0f2fe"
              transparent
              opacity={0.3}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-1}
            />
          </mesh>
          <mesh
            position={[-1.45, 0.025, 0.58]}
            rotation={[-Math.PI * 0.5, 0, -0.32]}
            raycast={NO_RAYCAST}
          >
            <planeGeometry args={[1.65, 0.18]} />
            <meshBasicMaterial
              color="#e0f2fe"
              transparent
              opacity={0.3}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-1}
            />
          </mesh>
        </>
      )}

      {/* 12. Diegetic blast-radius tactical preview ring when active unit can shoot a keg */}
      {showBlastRadius && !sunk && (
        <mesh
          position={[0, 0.05, 0]}
          rotation={[-Math.PI * 0.5, 0, 0]}
          raycast={NO_RAYCAST}
        >
          <ringGeometry args={[TILE_SIZE * 2.02, TILE_SIZE * 2.16, 40]} />
          <meshBasicMaterial
            color="#f97316"
            transparent
            opacity={0.36}
            side={THREE.DoubleSide}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>
      )}
    </group>
  );
}

/**
 * Timber weir log-dam & iron-tipped icebreaker pilings (ledolamy) framing the Vltava millrace.
 */
function VltavaWeirAndPiers() {
  const tex = useMemo(() => getBaroqueTextureSet(), []);
  const northWeir = useMemo(() => continuousGridToWorld(5.6, 0, 7.35), []);
  const southWeir = useMemo(() => continuousGridToWorld(5.6, 0, 18.65), []);

  const bollards = useMemo(
    () => [
      continuousGridToWorld(9.66, 0, 8.6),
      continuousGridToWorld(9.66, 0, 11.4),
      continuousGridToWorld(9.66, 0, 16.4),
      continuousGridToWorld(7.35, 0, 10.65),
      continuousGridToWorld(7.35, 0, 15.35),
    ],
    [],
  );

  return (
    <group>
      {/* North & South timber weir log dams with tumbling whitewater foam crests */}
      {[northWeir, southWeir].map(([wx, wy, wz], idx) => (
        <group key={`weir-${idx}`} position={[wx, wy - 0.08, wz]}>
          <mesh rotation={[0, 0, Math.PI * 0.5]} castShadow receiveShadow raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.19, 0.21, 9.2, 10]} />
            <meshStandardMaterial
              color="#3c291b"
              roughness={0.88}
              bumpMap={tex.carvedWalnutBump}
              bumpScale={0.04}
            />
          </mesh>
          {/* Icebreaker oak pilings spaced along the weir */}
          {[-3.6, -1.8, 0, 1.8, 3.6].map((px) => (
            <group key={px} position={[px, 0.22, 0]}>
              <mesh castShadow raycast={NO_RAYCAST}>
                <cylinderGeometry args={[0.12, 0.15, 0.92, 8]} />
                <meshStandardMaterial color="#342317" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.48, 0]} raycast={NO_RAYCAST}>
                <coneGeometry args={[0.125, 0.18, 8]} />
                <meshStandardMaterial color="#3b4757" metalness={0.72} roughness={0.38} />
              </mesh>
            </group>
          ))}
          {/* Whitewater foam sill */}
          <mesh position={[0, 0.06, idx === 0 ? 0.34 : -0.34]} rotation={[-Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
            <planeGeometry args={[9.0, 0.52]} />
            <meshBasicMaterial
              color="#e0f2fe"
              transparent
              opacity={0.28}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-1}
            />
          </mesh>
        </group>
      ))}

      {/* Quay oak mooring bollards with iron caps & coiled hemp mooring ropes */}
      {bollards.map(([bx, by, bz], idx) => (
        <group key={`bollard-${idx}`} position={[bx, by, bz]}>
          <mesh position={[0, 0.24, 0]} castShadow raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.1, 0.13, 0.48, 10]} />
            <meshStandardMaterial color="#3e2a1c" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.49, 0]} raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.11, 0.11, 0.05, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.34} />
          </mesh>
          <mesh position={[0, 0.14, 0]} rotation={[Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
            <torusGeometry args={[0.14, 0.032, 6, 12]} />
            <meshStandardMaterial color="#a68a64" roughness={0.92} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Diegetic 3D tactical telegraphs for Mission 4:
 * - Barge next-turn projected drift lane & prow chevron on the water (+2 amber / +3 crimson)
 * - Ford hydraulic flood kill-zone shimmer when 1 sluice is open or active unit stands at a sluice
 * - Sluice objective floor brackets & flooded ford surging whitewater streaks
 */
function Mission4TacticalTelegraphs({
  bargeX,
  bargeZ,
  nextBargeX,
  grappleCount,
  flooded,
  sluiceWestOpen,
  sluiceTowerOpen,
  highlightFloodZone,
  bargeSunk,
}: {
  bargeX: number;
  bargeZ: number;
  nextBargeX: number;
  grappleCount: number;
  flooded: boolean;
  sluiceWestOpen: boolean;
  sluiceTowerOpen: boolean;
  highlightFloodZone: boolean;
  bargeSunk: boolean;
}) {
  const floodStreaksRef = useRef<THREE.InstancedMesh>(null);
  const prowMarkerRef = useRef<THREE.Mesh>(null);

  const startWorld = useMemo(() => continuousGridToWorld(bargeX + 0.9, 0, bargeZ), [bargeX, bargeZ]);
  const nextWorld = useMemo(() => continuousGridToWorld(nextBargeX, 0, bargeZ), [nextBargeX, bargeZ]);
  const impactWorld = useMemo(() => continuousGridToWorld(BARGE_IMPACT_X - 0.5, 0, bargeZ), [bargeZ]);
  const fordCenter = useMemo(() => continuousGridToWorld(9, 0, 14), []);
  const westSluiceWorld = useMemo(() => gridToWorld(SLUICE_WEST), []);
  const towerSluiceWorld = useMemo(() => gridToWorld(SLUICE_TOWER), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (prowMarkerRef.current) {
      prowMarkerRef.current.position.y = 0.08 + Math.sin(t * 3.4) * 0.03;
    }
    if (floodStreaksRef.current) {
      for (let i = 0; i < FLOOD_STREAK_COUNT; i++) {
        if (!flooded && !highlightFloodZone) {
          _dummy.scale.setScalar(0.0001);
          _dummy.updateMatrix();
          floodStreaksRef.current.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        const phase = (t * (flooded ? 1.5 : 0.65) + i / FLOOD_STREAK_COUNT) % 1;
        const laneX = fordCenter[0] + ((i % 3) - 1) * TILE_SIZE * 0.92;
        const laneZ = fordCenter[2] - TILE_SIZE * 2.2 + phase * TILE_SIZE * 4.4;
        _dummy.position.set(laneX, 0.055, laneZ);
        _dummy.rotation.set(-Math.PI * 0.5, 0, 0);
        _dummy.scale.set(flooded ? 0.34 : 0.22, flooded ? 1.45 : 0.85, 1);
        _dummy.updateMatrix();
        floodStreaksRef.current.setMatrixAt(i, _dummy.matrix);
      }
      floodStreaksRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const urgent = grappleCount > 0 || nextBargeX >= BARGE_IMPACT_X - 1;
  const driftColor = urgent ? "#ef4444" : "#f59e0b";

  return (
    <group>
      {/* 1. Barge drift lane & next-turn prow chevron on the water */}
      {!flooded && !bargeSunk && bargeX < BARGE_IMPACT_X && (
        <group>
          <Line
            points={[
              [startWorld[0], 0.06, startWorld[2]],
              [nextWorld[0], 0.06, nextWorld[2]],
            ]}
            color={driftColor}
            lineWidth={3}
            dashed
            dashSize={0.35}
            gapSize={0.22}
          />
          {nextBargeX < BARGE_IMPACT_X && (
            <Line
              points={[
                [nextWorld[0], 0.05, nextWorld[2]],
                [impactWorld[0], 0.05, impactWorld[2]],
              ]}
              color="#94a3b8"
              lineWidth={1.5}
              dashed
              dashSize={0.25}
              gapSize={0.35}
              transparent
              opacity={0.42}
            />
          )}
          {/* Next-turn prow position chevron */}
          <mesh
            ref={prowMarkerRef}
            position={[nextWorld[0], 0.08, nextWorld[2]]}
            rotation={[Math.PI * 0.5, 0, -Math.PI * 0.5]}
            raycast={NO_RAYCAST}
          >
            <coneGeometry args={[0.28, 0.54, 3]} />
            <meshBasicMaterial color={driftColor} transparent opacity={0.78} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* 2. Hydraulic flood kill-zone outline across FORD_TILES (x: 8..10, z: 12..16) */}
      {(highlightFloodZone || flooded) && (
        <group position={[fordCenter[0], 0.045, fordCenter[2]]}>
          <Line
            points={[
              [-TILE_SIZE * 1.48, 0, -TILE_SIZE * 2.48],
              [TILE_SIZE * 1.48, 0, -TILE_SIZE * 2.48],
              [TILE_SIZE * 1.48, 0, TILE_SIZE * 2.48],
              [-TILE_SIZE * 1.48, 0, TILE_SIZE * 2.48],
              [-TILE_SIZE * 1.48, 0, -TILE_SIZE * 2.48],
            ]}
            color={flooded ? "#38bdf8" : "#7dd3fc"}
            lineWidth={flooded ? 2.8 : 2}
            dashed={!flooded}
            dashSize={0.4}
            gapSize={0.25}
          />
        </group>
      )}

      {/* Animated flood surge whitewater streaks (preview or active flood) */}
      <instancedMesh
        ref={floodStreaksRef}
        args={[undefined, undefined, FLOOD_STREAK_COUNT]}
        frustumCulled={false}
        raycast={NO_RAYCAST}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          color={flooded ? "#e0f2fe" : "#7dd3fc"}
          transparent
          opacity={flooded ? 0.44 : 0.24}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </instancedMesh>

      {/* 3. Grounded bronze/emerald tactical ring brackets at West Sluice & Tower Sluice */}
      <mesh
        position={[westSluiceWorld[0], westSluiceWorld[1] + 0.045, westSluiceWorld[2]]}
        rotation={[-Math.PI * 0.5, 0, 0]}
        raycast={NO_RAYCAST}
      >
        <ringGeometry args={[0.56, 0.68, 24]} />
        <meshBasicMaterial
          color={sluiceWestOpen ? "#22c55e" : "#facc15"}
          transparent
          opacity={0.48}
          side={THREE.DoubleSide}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>
      <mesh
        position={[towerSluiceWorld[0], towerSluiceWorld[1] + 0.045, towerSluiceWorld[2]]}
        rotation={[-Math.PI * 0.5, 0, 0]}
        raycast={NO_RAYCAST}
      >
        <ringGeometry args={[0.56, 0.68, 24]} />
        <meshBasicMaterial
          color={sluiceTowerOpen ? "#22c55e" : "#facc15"}
          transparent
          opacity={0.48}
          side={THREE.DoubleSide}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>
    </group>
  );
}

/**
 * Suspended airborne ivory flour-dust motes hovering gently inside the unvented millhouse;
 * disperses cleanly the moment either exterior mill door opens.
 */
function UnventedFlourDustCloud({ visible }: { visible: boolean }) {
  const motesRef = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: FLOUR_MOTE_COUNT }, (_, i) => {
        const x = 12.1 + ((i * 1.73) % 5.2);
        const z = 10.2 + ((i * 2.31) % 5.8);
        const [wx, wy, wz] = continuousGridToWorld(x, 0, z);
        return { wx, wy, wz, phase: i * 0.91, h: 0.45 + (i % 5) * 0.28 };
      }),
    [],
  );

  useFrame(({ clock }) => {
    if (!motesRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < FLOUR_MOTE_COUNT; i++) {
      if (!visible) {
        _dummy.scale.setScalar(0.0001);
        _dummy.updateMatrix();
        motesRef.current.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      const s = seeds[i]!;
      _dummy.position.set(
        s.wx + Math.sin(t * 0.65 + s.phase) * 0.22,
        s.wy + s.h + Math.cos(t * 0.8 + s.phase) * 0.14,
        s.wz + Math.cos(t * 0.55 + s.phase) * 0.22,
      );
      _dummy.scale.setScalar(0.048 + Math.sin(t * 1.4 + s.phase) * 0.012);
      _dummy.rotation.set(0, 0, 0);
      _dummy.updateMatrix();
      motesRef.current.setMatrixAt(i, _dummy.matrix);
    }
    motesRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={motesRef}
      args={[undefined, undefined, FLOUR_MOTE_COUNT]}
      frustumCulled={false}
      raycast={NO_RAYCAST}
    >
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#f5efe0" transparent opacity={0.34} depthWrite={false} />
    </instancedMesh>
  );
}

export function OldTownMillDressing() {
  const scenario = useGameStore((s) => s.scenario);
  const m4 = useGameStore((s) => s.m4);
  const activeFloor = useGameStore((s) => s.activeFloor);
  const grid = useGameStore((s) => s.grid);
  const units = useGameStore((s) => s.units);
  const selectedUnitId = useGameStore((s) => s.selectedUnitId);

  const tex = useMemo(() => getBaroqueTextureSet(), []);
  const pennantRef = useRef<THREE.Group>(null);
  const crownGearRef = useRef<THREE.Group>(null);
  const millFlameRefs = useRef<(THREE.Mesh | null)[]>([]);

  const westSluicePos = useMemo(() => gridToWorld(SLUICE_WEST), []);
  const towerSluicePos = useMemo(() => gridToWorld(SLUICE_TOWER), []);
  const doorNPos = useMemo(() => gridToWorld(MILL_DOOR_N), []);
  const doorWPos = useMemo(() => gridToWorld(MILL_DOOR_W), []);
  const wheelNorthPos = useMemo(() => continuousGridToWorld(9.35, 0, 9.6), []);
  const wheelSouthPos = useMemo(() => continuousGridToWorld(9.35, 0, 17.3), []);
  const crownGearPos = useMemo(() => continuousGridToWorld(11.62, 0, 10.62), []);
  const millstonePos = useMemo(() => continuousGridToWorld(17.42, 0, 11.15), []);
  const hoistJibPos = useMemo(() => continuousGridToWorld(13.25, 1, 13.5), []);
  const cisternPos = useMemo(() => continuousGridToWorld(17.45, 2, 16.55), []);
  const bargeWorldPos = useMemo(
    () => continuousGridToWorld(m4?.bargeX ?? 4, 0, m4?.bargeZ ?? BARGE_Z),
    [m4?.bargeX, m4?.bargeZ],
  );

  // Perimeter tied flour sacks hugging millhouse interior walls (±0.38m from walkable centers per ADR-0007)
  const perimeterSacks = useMemo(
    () => [
      { pos: continuousGridToWorld(12.35, 0, 10.58), rot: 0.25 },
      { pos: continuousGridToWorld(15.38, 0, 10.58), rot: -0.4 },
      { pos: continuousGridToWorld(17.38, 0, 12.15), rot: 0.7 },
      { pos: continuousGridToWorld(17.38, 0, 13.75), rot: -0.2 },
      { pos: continuousGridToWorld(12.65, 0, 16.38), rot: 0.5 },
    ],
    [],
  );

  const towerCorners = useMemo(
    () => [
      continuousGridToWorld(15.4, 2, 14.4),
      continuousGridToWorld(17.6, 2, 14.4),
      continuousGridToWorld(15.4, 2, 16.6),
      continuousGridToWorld(17.6, 2, 16.6),
    ],
    [],
  );

  const millFireCoords = useMemo(() => FLOUR_TILES.map((c) => gridToWorld(c)), []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    if (pennantRef.current) {
      pennantRef.current.rotation.y = Math.sin(t * 3.8) * 0.24;
    }
    if (crownGearRef.current && m4) {
      crownGearRef.current.rotation.y += dt * (m4.flooded ? 1.8 : 0.65);
    }
    for (let i = 0; i < millFlameRefs.current.length; i++) {
      const mesh = millFlameRefs.current[i];
      if (!mesh) continue;
      mesh.scale.y = 0.85 + Math.sin(t * 10.5 + i * 1.9) * 0.22;
    }
  });

  if (scenario !== "mission4" || !m4) return null;

  const selectedUnit = units.find((u) => u.id === selectedUnitId && u.alive) ?? null;
  const showBlastRadius = Boolean(selectedUnit && canShootBargeKeg(m4, grid, selectedUnit));
  const highlightFloodZone =
    !m4.flooded &&
    (m4.sluiceWestOpen ||
      m4.sluiceTowerOpen ||
      Boolean(selectedUnit && canOperateSluice(m4, selectedUnit)));

  const westGateLift = m4.sluiceWestOpen ? 0.82 : m4.sluiceWestProgress * 0.38;
  const towerGateLift = m4.sluiceTowerOpen ? 0.75 : m4.sluiceTowerProgress * 0.35;

  return (
    <group>
      {/* 1. Twin iron-banded rotating oak mill waterwheels with stone wheel-pits & whitewater spray */}
      <MillWaterwheel
        position={[wheelNorthPos[0], wheelNorthPos[1] + 0.72, wheelNorthPos[2]]}
        flooded={m4.flooded}
        phaseOffset={0}
      />
      <MillWaterwheel
        position={[wheelSouthPos[0], wheelSouthPos[1] + 0.72, wheelSouthPos[2]]}
        flooded={m4.flooded}
        phaseOffset={0.6}
      />

      {/* 2. Timber Vltava Weir Log-Dam, Icebreakers (Ledolamy) & Quay Mooring Bollards */}
      <VltavaWeirAndPiers />

      {/* 3. Diegetic 3D Tactical Telegraphs (Barge drift path, flood zone, sluice brackets) */}
      <Mission4TacticalTelegraphs
        bargeX={m4.bargeX}
        bargeZ={m4.bargeZ}
        nextBargeX={getBargeNextTurnX(m4)}
        grappleCount={m4.grappleCount}
        flooded={m4.flooded}
        sluiceWestOpen={m4.sluiceWestOpen}
        sluiceTowerOpen={m4.sluiceTowerOpen}
        highlightFloodZone={highlightFloodZone}
        bargeSunk={m4.bargeKegsRemaining <= 0}
      />

      {/* 4. West Sluice Gate & Geared Brass-Iron Handwheel facing Vltava channel at SLUICE_WEST (10, 0, 10) */}
      <group
        position={[westSluicePos[0] - 0.42, westSluicePos[1], westSluicePos[2]]}
        rotation={[0, Math.PI * 0.5, 0]}
      >
        {[-0.48, 0.48].map((px) => (
          <group key={px} position={[px, 0, 0]}>
            <mesh position={[0, 0.82, 0]} castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[0.16, 1.64, 0.18]} />
              <meshStandardMaterial color="#422c1b" roughness={0.85} />
            </mesh>
            <mesh position={[0, 1.66, 0]} raycast={NO_RAYCAST}>
              <boxGeometry args={[0.2, 0.08, 0.22]} />
              <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.34} />
            </mesh>
          </group>
        ))}
        {/* Overhead crossbeam & threaded iron lift screw */}
        <mesh position={[0, 1.58, 0]} castShadow raycast={NO_RAYCAST}>
          <boxGeometry args={[1.22, 0.18, 0.22]} />
          <meshStandardMaterial color="#422c1b" roughness={0.86} />
        </mesh>
        <mesh position={[0, 1.12 + westGateLift * 0.35, 0]} raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.04, 0.04, 1.15, 8]} />
          <meshStandardMaterial color="#475569" metalness={0.84} roughness={0.28} />
        </mesh>
        {/* Sliding iron-strapped oak sluice gate plank */}
        <mesh position={[0, 0.42 + westGateLift * 0.65, 0]} castShadow raycast={NO_RAYCAST}>
          <boxGeometry args={[0.84, 0.84, 0.09]} />
          <meshStandardMaterial
            color="#593c24"
            roughness={0.82}
            bumpMap={tex.carvedWalnutBump}
            bumpScale={0.03}
          />
        </mesh>
        {/* Tactical gilded iron handwheel with cross-spokes */}
        <group
          position={[0.6, 1.08, 0.1]}
          rotation={[0, 0, m4.sluiceWestProgress * 1.15]}
        >
          <mesh castShadow raycast={NO_RAYCAST}>
            <torusGeometry args={[0.26, 0.038, 8, 18]} />
            <meshStandardMaterial
              color={m4.sluiceWestOpen ? "#22c55e" : "#e5b84b"}
              metalness={0.78}
              roughness={0.26}
            />
          </mesh>
          {[0, Math.PI * 0.5].map((a) => (
            <mesh key={a} rotation={[0, 0, a]} raycast={NO_RAYCAST}>
              <boxGeometry args={[0.48, 0.04, 0.04]} />
              <meshStandardMaterial
                color={m4.sluiceWestOpen ? "#16a34a" : "#c79a32"}
                metalness={0.76}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>
        {m4.sluiceWestOpen && (
          <mesh position={[0, 0.08, -0.38]} rotation={[-Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
            <planeGeometry args={[0.98, 1.05]} />
            <meshBasicMaterial color="#7dd3fc" transparent opacity={0.38} depthWrite={false} />
          </mesh>
        )}
      </group>

      {/* 5. Working Millhouse Interior Machinery (perimeter-hugging per ADR-0007) */}
      <group position={[crownGearPos[0], crownGearPos[1], crownGearPos[2]]}>
        {/* Vertical oak spindle & rotating lantern-pinion crown cogwheel */}
        <mesh position={[0, 0.85, 0]} castShadow raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.09, 0.1, 1.7, 10]} />
          <meshStandardMaterial color="#3f2918" roughness={0.86} />
        </mesh>
        <group ref={crownGearRef} position={[0, 0.52, 0]}>
          <mesh rotation={[Math.PI * 0.5, 0, 0]} castShadow raycast={NO_RAYCAST}>
            <torusGeometry args={[0.42, 0.06, 6, 16]} />
            <meshStandardMaterial color="#593b24" roughness={0.84} />
          </mesh>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
            const ang = (idx / 8) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[Math.cos(ang) * 0.42, 0.08, Math.sin(ang) * 0.42]}
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.05, 0.12, 0.05]} />
                <meshStandardMaterial color="#7c5636" roughness={0.82} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* Leaning grooved sandstone millstone + oak grain hopper beside east mill wall */}
      <group position={[millstonePos[0], millstonePos[1], millstonePos[2]]}>
        <mesh
          position={[0, 0.45, 0]}
          rotation={[0, 0.2, Math.PI * 0.44]}
          castShadow
          receiveShadow
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.48, 0.48, 0.18, 20]} />
          <meshStandardMaterial
            color="#807568"
            roughness={0.88}
            bumpMap={tex.masonryAshlarBump}
            bumpScale={0.045}
          />
        </mesh>
        <mesh
          position={[-0.08, 0.45, 0]}
          rotation={[0, 0.2, Math.PI * 0.44]}
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.1, 0.1, 0.2, 10]} />
          <meshStandardMaterial color="#2a241f" roughness={0.95} />
        </mesh>
        {/* Wooden grain hopper box tucked behind the millstone */}
        <mesh position={[-0.05, 0.52, -0.58]} castShadow raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.28, 0.12, 0.42, 4]} />
          <meshStandardMaterial color="#5c3d25" roughness={0.86} />
        </mesh>
      </group>

      {/* Composite 3-part tied burlap flour sacks hugging millhouse interior walls */}
      {perimeterSacks.map((sack, idx) => (
        <group
          key={idx}
          position={[sack.pos[0], sack.pos[1], sack.pos[2]]}
          rotation={[0, sack.rot, 0.06]}
        >
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.16, 0.23, 0.4, 10]} />
            <meshStandardMaterial color="#b2a186" roughness={0.94} />
          </mesh>
          <mesh position={[0, 0.42, 0]} raycast={NO_RAYCAST}>
            <torusGeometry args={[0.12, 0.022, 6, 10]} />
            <meshStandardMaterial color="#6e5338" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.48, 0]} raycast={NO_RAYCAST}>
            <coneGeometry args={[0.11, 0.12, 8]} />
            <meshStandardMaterial color="#c4b59a" roughness={0.94} />
          </mesh>
        </group>
      ))}

      {/* Brass-hooped oak fire-water buckets seated beside MILL_DOOR_N & MILL_DOOR_W */}
      {[
        [doorNPos[0] + 0.54, doorNPos[1], doorNPos[2] + 0.44] as [number, number, number],
        [doorWPos[0] + 0.46, doorWPos[1], doorWPos[2] + 0.52] as [number, number, number],
      ].map(([bx, by, bz], idx) => (
        <group key={`bucket-${idx}`} position={[bx, by, bz]}>
          <mesh position={[0, 0.16, 0]} castShadow raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.14, 0.11, 0.32, 10]} />
            <meshStandardMaterial color="#593a22" roughness={0.84} />
          </mesh>
          <mesh position={[0, 0.22, 0]} rotation={[Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
            <torusGeometry args={[0.132, 0.012, 6, 12]} />
            <meshStandardMaterial color="#c79a32" metalness={0.78} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.28, 0]} rotation={[-Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
            <circleGeometry args={[0.12, 10]} />
            <meshStandardMaterial color="#1d5b75" roughness={0.18} metalness={0.35} />
          </mesh>
        </group>
      ))}

      {/* 6. Suspended Unvented Flour Dust Motes & Floor Rings / Active Mill Fire FX */}
      <UnventedFlourDustCloud visible={!m4.flourVented && activeFloor === 0} />
      {millFireCoords.map(([fx, fy, fz], idx) => (
        <group key={idx} position={[fx, fy, fz]}>
          {!m4.flourVented && m4.millBurningTurns === 0 && (
            <mesh position={[0, 0.045, 0]} rotation={[-Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
              <ringGeometry args={[0.46, 0.62, 18]} />
              <meshBasicMaterial
                color="#e7dec8"
                transparent
                opacity={0.28}
                side={THREE.DoubleSide}
                depthWrite={false}
                polygonOffset
                polygonOffsetFactor={-1}
              />
            </mesh>
          )}
          {m4.millBurningTurns > 0 && (
            <group>
              <mesh
                ref={(el) => {
                  millFlameRefs.current[idx] = el;
                }}
                position={[0.34, 0.36, -0.32]}
                raycast={NO_RAYCAST}
              >
                <coneGeometry args={[0.2, 0.62, 8]} />
                <meshStandardMaterial
                  color="#fb923c"
                  emissive="#ea580c"
                  emissiveIntensity={2.8}
                  transparent
                  opacity={0.92}
                />
              </mesh>
              <mesh position={[0, 0.045, 0]} rotation={[-Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
                <ringGeometry args={[0.48, 0.68, 18]} />
                <meshBasicMaterial
                  color="#f97316"
                  transparent
                  opacity={0.44}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                  polygonOffset
                  polygonOffsetFactor={-1}
                />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* 7. P1 Granary Hoist Jib Crane & Geared Tower Sluice Winch at SLUICE_TOWER (16, 1, 14) */}
      {activeFloor >= 1 && (
        <group>
          <group position={[towerSluicePos[0] + 0.36, towerSluicePos[1], towerSluicePos[2]]}>
            <mesh position={[0, 0.62, 0]} castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[0.24, 1.24, 0.78]} />
              <meshStandardMaterial color="#4a311e" roughness={0.85} />
            </mesh>
            {/* Iron chain drum */}
            <mesh
              position={[-0.08, 0.86, 0]}
              rotation={[Math.PI * 0.5, 0, towerGateLift]}
              castShadow
              raycast={NO_RAYCAST}
            >
              <cylinderGeometry args={[0.17, 0.17, 0.6, 14]} />
              <meshStandardMaterial color="#362417" roughness={0.82} />
            </mesh>
            {/* Gilded gear wheel with spokes */}
            <group
              position={[-0.08, 0.86, 0.36]}
              rotation={[0, 0, m4.sluiceTowerProgress * 1.2]}
            >
              <mesh castShadow raycast={NO_RAYCAST}>
                <torusGeometry args={[0.26, 0.038, 8, 18]} />
                <meshStandardMaterial
                  color={m4.sluiceTowerOpen ? "#22c55e" : "#e5b84b"}
                  metalness={0.78}
                  roughness={0.26}
                />
              </mesh>
              {[0, Math.PI * 0.5].map((a) => (
                <mesh key={a} rotation={[0, 0, a]} raycast={NO_RAYCAST}>
                  <boxGeometry args={[0.48, 0.04, 0.04]} />
                  <meshStandardMaterial
                    color={m4.sluiceTowerOpen ? "#16a34a" : "#c79a32"}
                    metalness={0.76}
                    roughness={0.3}
                  />
                </mesh>
              ))}
            </group>
          </group>

          {/* Cantilevered P1 Granary Sack-Hoist Jib Crane overhanging the west hoist bay */}
          <group position={[hoistJibPos[0], hoistJibPos[1], hoistJibPos[2]]}>
            <mesh position={[0, 0.95, 0]} castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[0.16, 1.9, 0.16]} />
              <meshStandardMaterial color="#452e1d" roughness={0.86} />
            </mesh>
            <mesh position={[-0.55, 1.82, 0]} castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[1.28, 0.14, 0.14]} />
              <meshStandardMaterial color="#4a311e" roughness={0.85} />
            </mesh>
            {/* Iron pulley wheel & hanging hemp rope */}
            <mesh position={[-1.02, 1.66, 0]} castShadow raycast={NO_RAYCAST}>
              <torusGeometry args={[0.12, 0.025, 6, 14]} />
              <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.32} />
            </mesh>
            <mesh position={[-1.02, 0.85, 0]} raycast={NO_RAYCAST}>
              <cylinderGeometry args={[0.02, 0.02, 1.55, 6]} />
              <meshStandardMaterial color="#b09268" roughness={0.94} />
            </mesh>
          </group>

          {/* P1 north-wall oak tie-beam framing the granary loft without obstructing walkable tiles */}
          <mesh
            position={(() => {
              const [bx, by, bz] = continuousGridToWorld(15.2, 1, 11.45);
              return [bx, by + 1.85, bz] as [number, number, number];
            })()}
            raycast={NO_RAYCAST}
          >
            <boxGeometry args={[4.2, 0.18, 0.22]} />
            <meshStandardMaterial color="#422c1b" roughness={0.88} />
          </mesh>
        </group>
      )}

      {/* 8. P2 Water-Tower Crown: Timber Corner Posts w/ Brass Finials, Copper Cistern & Guild Pennant */}
      {activeFloor >= 2 && (
        <group>
          {towerCorners.map(([cx, cy, cz], idx) => (
            <group key={idx} position={[cx, cy, cz]}>
              <mesh position={[0, 0.64, 0]} castShadow raycast={NO_RAYCAST}>
                <boxGeometry args={[0.17, 1.28, 0.17]} />
                <meshStandardMaterial color="#4a311e" roughness={0.84} />
              </mesh>
              <mesh position={[0, 1.34, 0]} raycast={NO_RAYCAST}>
                <sphereGeometry args={[0.075, 10, 10]} />
                <meshStandardMaterial color="#d4a73f" metalness={0.82} roughness={0.28} />
              </mesh>
            </group>
          ))}

          {/* Patinated copper Old Town water-tower cistern & bronze standpipe in SE corner */}
          <group position={[cisternPos[0], cisternPos[1], cisternPos[2]]}>
            <mesh position={[0, 0.34, 0]} castShadow raycast={NO_RAYCAST}>
              <cylinderGeometry args={[0.38, 0.4, 0.68, 16]} />
              <meshStandardMaterial color="#3b6b63" metalness={0.58} roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.68, 0]} rotation={[Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
              <torusGeometry args={[0.38, 0.032, 8, 18]} />
              <meshStandardMaterial color="#b48a3e" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.62, 0]} rotation={[-Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
              <circleGeometry args={[0.35, 16]} />
              <meshStandardMaterial color="#184d66" roughness={0.14} metalness={0.4} />
            </mesh>
          </group>

          {/* Fluttering Old Town crimson-and-gold guild pennant on NE corner */}
          <group position={[towerCorners[1]![0], towerCorners[1]![1] + 1.34, towerCorners[1]![2]]}>
            <mesh position={[0, 0.58, 0]} castShadow raycast={NO_RAYCAST}>
              <cylinderGeometry args={[0.026, 0.032, 1.18, 8]} />
              <meshStandardMaterial color="#5c3a21" roughness={0.78} />
            </mesh>
            <mesh position={[0, 1.2, 0]} raycast={NO_RAYCAST}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.24} />
            </mesh>
            <group ref={pennantRef} position={[0, 0.92, 0]}>
              <mesh position={[-0.28, 0, 0]} castShadow raycast={NO_RAYCAST}>
                <planeGeometry args={[0.56, 0.28]} />
                <meshStandardMaterial color="#b91c1c" roughness={0.52} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[-0.28, -0.09, 0.004]} raycast={NO_RAYCAST}>
                <planeGeometry args={[0.54, 0.07]} />
                <meshStandardMaterial color="#e5b84b" roughness={0.45} side={THREE.DoubleSide} />
              </mesh>
            </group>
          </group>
        </group>
      )}

      {/* 9. Swedish Anchor Grapple Hooks & Taut Towing Ropes from Bank to Fire-Barge */}
      {m4.grappleCount > 0 && !m4.flooded && (
        <group>
          {BANK_GRAPPLE_TILES.slice(0, m4.grappleCount).map((tile, idx) => {
            const [gx, gy, gz] = gridToWorld(tile);
            const hookX = gx - 0.55;
            const hookY = gy + 0.14;
            return (
              <group key={`grapple-${idx}`}>
                {/* Iron 3-prong anchor claw biting the bank */}
                <mesh
                  position={[hookX, hookY, gz]}
                  rotation={[0, 0.35, Math.PI * 0.25]}
                  castShadow
                  raycast={NO_RAYCAST}
                >
                  <torusGeometry args={[0.17, 0.038, 6, 12, Math.PI * 1.45]} />
                  <meshStandardMaterial color="#334155" metalness={0.84} roughness={0.3} />
                </mesh>
                {/* Urgent amber floor beacon around grappled bank tile */}
                <mesh position={[gx, gy + 0.045, gz]} rotation={[-Math.PI * 0.5, 0, 0]} raycast={NO_RAYCAST}>
                  <ringGeometry args={[0.52, 0.64, 20]} />
                  <meshBasicMaterial
                    color="#f97316"
                    transparent
                    opacity={0.46}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    polygonOffset
                    polygonOffsetFactor={-1}
                  />
                </mesh>
                <Line
                  points={[
                    [hookX, hookY, gz],
                    [
                      bargeWorldPos[0] + 1.25,
                      bargeWorldPos[1] + 0.24,
                      bargeWorldPos[2] + (idx === 0 ? -0.28 : 0.28),
                    ],
                  ]}
                  color="#f59e0b"
                  lineWidth={3}
                />
              </group>
            );
          })}
        </group>
      )}

      {/* 10. Composite Swedish Pitch Fire-Barge with 2 Targetable Powder Kegs */}
      <SwedishFireBarge
        bargeX={m4.bargeX}
        bargeZ={m4.bargeZ}
        kegsRemaining={m4.bargeKegsRemaining}
        flooded={m4.flooded}
        showBlastRadius={showBlastRadius}
      />
    </group>
  );
}
