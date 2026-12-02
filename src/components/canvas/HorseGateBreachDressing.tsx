/**
 * Mission 6 — Koňská brána & Podkop Kontraminy (`/src/components/canvas/HorseGateBreachDressing.tsx`).
 *
 * Historical 3D architectural dressing for 25 October 1648 storm night at the Horse Gate breach:
 * - P0: Timber-shored subterranean countermine gallery (perimeter posts only; ceiling beams hide in P0 cutaway),
 *   Swedish powder sacks & timber cribbing in the breach chamber, brittle timber bulkhead (`WEAK_BULKHEAD`),
 *   pulsing blast-zone warning strip once the bell petard is armed, and collapsed rubble boulders after detonation.
 * - Dynamic Cast-Bronze Bell Petard (`zvonová petarda`) rendered at `m6.petardPos` when uncarried, with
 *   animated fuse spark when armed.
 * - Vertical Hemp Rope Hoist & Winch running through `ROPE_SHAFT (9, 0..2, 14)`.
 * - P1: Horse Gate inner retrenchment parapet, bell-armory bronze mold & timber rack, breach rubble outside x=18.
 * - P2: Bastion watchtower crenellations, iron storm-beacon brazier, and timber davit hoist beam.
 *
 * Strictly obeys ADR-0007 (perimeter debris only, calm 60-30-10 palette) and ADR-0022 (ZERO <pointLight> tags).
 */

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  BELL_ARMORY,
  BREACH_CHAMBER,
  ROPE_SHAFT_P0,
  WEAK_BULKHEAD,
} from "../../core/mission6";
import { useGameStore } from "../../store/useGameStore";
import { getBaroqueTextureSet } from "./baroqueMaterials";
import { continuousGridToWorld, FLOOR_HEIGHT, gridToWorld, TILE_SIZE } from "./worldCoords";

const NO_RAYCAST = () => null;

const SHORING_X = [7, 9, 11, 13, 15, 17] as const;
const COLLAPSED_BOULDERS: ReadonlyArray<{
  gx: number;
  gz: number;
  sx: number;
  sy: number;
  sz: number;
  ry: number;
}> = [
  { gx: 11.4, gz: 13.6, sx: 0.72, sy: 0.65, sz: 0.68, ry: 0.3 },
  { gx: 12.2, gz: 14.5, sx: 0.85, sy: 0.78, sz: 0.74, ry: 1.1 },
  { gx: 13.3, gz: 13.5, sx: 0.9, sy: 0.82, sz: 0.78, ry: 0.6 },
  { gx: 14.4, gz: 14.7, sx: 0.78, sy: 0.72, sz: 0.82, ry: 2.0 },
  { gx: 15.5, gz: 13.8, sx: 0.96, sy: 0.92, sz: 0.86, ry: 0.9 },
  { gx: 16.2, gz: 14.4, sx: 1.05, sy: 1.05, sz: 0.94, ry: 1.5 },
  { gx: 17.0, gz: 13.6, sx: 0.84, sy: 0.76, sz: 0.72, ry: 2.5 },
];

export function HorseGateBreachDressing() {
  const scenario = useGameStore((s) => s.scenario);
  const m6 = useGameStore((s) => s.m6);
  const activeFloor = useGameStore((s) => s.activeFloor);
  const tex = useMemo(() => getBaroqueTextureSet(), []);

  const fuseSparkRef = useRef<THREE.Mesh>(null);
  const beaconFlameRef = useRef<THREE.Mesh>(null);
  const dangerStripRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (fuseSparkRef.current) {
      const s = 0.85 + Math.sin(t * 18) * 0.28 + Math.cos(t * 29) * 0.14;
      fuseSparkRef.current.scale.set(s, s * 1.2, s);
    }
    if (beaconFlameRef.current) {
      const s = 0.9 + Math.sin(t * 10.5) * 0.16 + Math.cos(t * 17.2) * 0.08;
      beaconFlameRef.current.scale.set(s, s * 1.25, s);
    }
    if (dangerStripRef.current) {
      dangerStripRef.current.opacity = 0.34 + Math.sin(t * 4.8) * 0.18;
    }
  });

  if (scenario !== "mission6" || !m6) return null;

  const [bulkX, bulkY, bulkZ] = gridToWorld(WEAK_BULKHEAD);
  const [chamberX, chamberY, chamberZ] = gridToWorld(BREACH_CHAMBER);
  const [armoryX, armoryY, armoryZ] = gridToWorld(BELL_ARMORY);
  const [ropeX, ropeY0, ropeZ] = gridToWorld(ROPE_SHAFT_P0);
  const [petX, petY, petZ] = gridToWorld(m6.petardPos);

  const showPetardOnFloor =
    m6.petardCarrierId === null &&
    !m6.counterMineDetonated &&
    m6.petardPos.y <= activeFloor;

  const ropeHeight =
    activeFloor >= 2
      ? FLOOR_HEIGHT * 2 + 1.55
      : activeFloor === 1
        ? FLOOR_HEIGHT + 0.95
        : FLOOR_HEIGHT - 0.15;

  const [dangerCenterX, , dangerCenterZ] = continuousGridToWorld(14.0, 0, 14.0);
  const dangerWidth = 7 * TILE_SIZE - 0.25;
  const dangerDepth = 3 * TILE_SIZE - 0.25;

  return (
    <group>
      {/* =================================================================== */}
      {/* P0 — SUBTERRANEAN COUNTERMINE GALLERY & MOAT SHORING                */}
      {/* =================================================================== */}
      <group>
        {/* Perimeter timber shoring posts along gallery walls (clear of tile centers) */}
        {SHORING_X.map((gx) => {
          const [px, py, northZ] = continuousGridToWorld(gx, 0, 12.56);
          const [, , southZ] = continuousGridToWorld(gx, 0, 15.44);
          const [, , midZ] = continuousGridToWorld(gx, 0, 14.0);
          return (
            <group key={`shore-${gx}`}>
              <mesh position={[px, py + FLOOR_HEIGHT * 0.48, northZ]} raycast={NO_RAYCAST}>
                <boxGeometry args={[0.18, FLOOR_HEIGHT * 0.94, 0.18]} />
                <meshStandardMaterial
                  color="#4a3525"
                  roughness={0.88}
                  bumpMap={tex.carvedWalnutBump}
                  bumpScale={0.03}
                />
              </mesh>
              <mesh position={[px, py + FLOOR_HEIGHT * 0.48, southZ]} raycast={NO_RAYCAST}>
                <boxGeometry args={[0.18, FLOOR_HEIGHT * 0.94, 0.18]} />
                <meshStandardMaterial
                  color="#4a3525"
                  roughness={0.88}
                  bumpMap={tex.carvedWalnutBump}
                  bumpScale={0.03}
                />
              </mesh>
              {/* Overhead oak shoring beam hidden when inspecting P0 directly */}
              {activeFloor >= 1 && (
                <mesh position={[px, py + FLOOR_HEIGHT - 0.14, midZ]} raycast={NO_RAYCAST}>
                  <boxGeometry args={[0.2, 0.22, TILE_SIZE * 2.95]} />
                  <meshStandardMaterial color="#3d2b1d" roughness={0.9} />
                </mesh>
              )}
            </group>
          );
        })}

        {/* Wall-mounted mining lantern sconces (emissive flame only — steady lights come from diegeticLights.ts) */}
        {[8, 12, 16].map((gx) => {
          const [sx, sy, sz] = continuousGridToWorld(gx, 0, 15.42);
          return (
            <group key={`sconce-${gx}`} position={[sx, sy + 1.48, sz]}>
              <mesh raycast={NO_RAYCAST}>
                <boxGeometry args={[0.12, 0.24, 0.12]} />
                <meshStandardMaterial color="#292524" metalness={0.75} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.16, -0.06]} raycast={NO_RAYCAST}>
                <octahedronGeometry args={[0.075, 0]} />
                <meshStandardMaterial
                  color="#facc15"
                  emissive="#f97316"
                  emissiveIntensity={2.6}
                />
              </mesh>
            </group>
          );
        })}

        {/* Brittle Timber Bulkhead at WEAK_BULKHEAD (13, 0, 12) */}
        {!m6.bulkheadBreached ? (
          <group position={[bulkX, bulkY, bulkZ]}>
            <mesh position={[0, 0.78, 0]} castShadow receiveShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[TILE_SIZE * 0.88, 1.48, 0.22]} />
              <meshStandardMaterial
                color="#6b4b32"
                roughness={0.86}
                bumpMap={tex.carvedWalnutBump}
                bumpScale={0.04}
              />
            </mesh>
            {/* Crossed diagonal timber braces signaling destructible bulkhead */}
            <mesh position={[0, 0.78, 0.12]} rotation={[0, 0, 0.42]} raycast={NO_RAYCAST}>
              <boxGeometry args={[TILE_SIZE * 0.86, 0.12, 0.06]} />
              <meshStandardMaterial color="#8a6544" roughness={0.84} />
            </mesh>
            <mesh position={[0, 0.78, 0.12]} rotation={[0, 0, -0.42]} raycast={NO_RAYCAST}>
              <boxGeometry args={[TILE_SIZE * 0.86, 0.12, 0.06]} />
              <meshStandardMaterial color="#8a6544" roughness={0.84} />
            </mesh>
          </group>
        ) : (
          <group position={[bulkX, bulkY, bulkZ]}>
            {/* Splintered jamb stubs at tile edges after venting */}
            {[-0.58, 0.58].map((ox) => (
              <mesh key={ox} position={[ox, 0.22, 0]} raycast={NO_RAYCAST}>
                <boxGeometry args={[0.18, 0.44, 0.2]} />
                <meshStandardMaterial color="#4a3525" roughness={0.92} />
              </mesh>
            ))}
          </group>
        )}

        {/* Swedish Siege Mine Cribbing & Powder Sacks packed along eastern face of BREACH_CHAMBER */}
        {!m6.counterMineDetonated && (
          <group position={[chamberX + 0.56, chamberY, chamberZ]}>
            <mesh position={[0.18, 0.35, -0.35]} raycast={NO_RAYCAST}>
              <cylinderGeometry args={[0.24, 0.26, 0.62, 10]} />
              <meshStandardMaterial color="#5c422c" roughness={0.88} />
            </mesh>
            <mesh position={[0.2, 0.32, 0.32]} raycast={NO_RAYCAST}>
              <cylinderGeometry args={[0.22, 0.24, 0.56, 10]} />
              <meshStandardMaterial color="#523a26" roughness={0.88} />
            </mesh>
            {/* Iron band & crimson danger marker on Swedish powder barrel */}
            <mesh position={[0.18, 0.38, -0.35]} raycast={NO_RAYCAST}>
              <cylinderGeometry args={[0.255, 0.255, 0.07, 10]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.55} />
            </mesh>
          </group>
        )}

        {/* Pulsing Evacuation Warning Border across P0 x >= 11 while Bell Petard is armed */}
        {m6.petardArmed && !m6.counterMineDetonated && (
          <group position={[dangerCenterX, 0.055, dangerCenterZ]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
              <planeGeometry args={[dangerWidth, dangerDepth]} />
              <meshBasicMaterial
                ref={dangerStripRef}
                color="#dc2626"
                transparent
                opacity={0.34}
                depthWrite={false}
              />
            </mesh>
          </group>
        )}

        {/* Collapsed Subterranean Rubble Boulders once the Countermine Detonates */}
        {m6.counterMineDetonated && (
          <group>
            {COLLAPSED_BOULDERS.map((b, idx) => {
              const [bx, by, bz] = continuousGridToWorld(b.gx, 0, b.gz);
              return (
                <mesh
                  key={`m6-rubble-${idx}`}
                  position={[bx, by + b.sy * 0.42, bz]}
                  rotation={[0.2 * idx, b.ry, 0.15 * idx]}
                  scale={[b.sx, b.sy, b.sz]}
                  castShadow
                  receiveShadow
                  raycast={NO_RAYCAST}
                >
                  <dodecahedronGeometry args={[0.56, 0]} />
                  <meshStandardMaterial
                    color={idx % 2 === 0 ? "#4a433d" : "#3a3430"}
                    roughness={0.94}
                    bumpMap={tex.masonryAshlarBump}
                    bumpScale={0.04}
                  />
                </mesh>
              );
            })}
            {/* Glowing ember fissure line under collapsed earth */}
            <mesh
              position={[chamberX - 1.2, 0.06, chamberZ]}
              rotation={[-Math.PI / 2, 0, 0]}
              raycast={NO_RAYCAST}
            >
              <planeGeometry args={[TILE_SIZE * 3.8, TILE_SIZE * 1.4]} />
              <meshStandardMaterial
                color="#29150d"
                emissive="#ea580c"
                emissiveIntensity={1.45}
                roughness={0.95}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* =================================================================== */}
      {/* VERTICAL HEMP ROPE HOIST SHAFT AT (9, 0..2, 14)                     */}
      {/* =================================================================== */}
      <group position={[ropeX - 0.56, ropeY0, ropeZ]}>
        {/* Iron floor anchor ring */}
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
          <torusGeometry args={[0.14, 0.03, 6, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.38} />
        </mesh>
        {/* Taut vertical hemp rope */}
        <mesh position={[0, ropeHeight * 0.5, 0]} raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.042, 0.042, ropeHeight, 8]} />
          <meshStandardMaterial color="#b89867" roughness={0.92} />
        </mesh>
        {/* Rope knots for visual verticality */}
        {Array.from({ length: Math.max(2, Math.floor(ropeHeight / 0.85)) }, (_, i) => (
          <mesh key={`knot-${i}`} position={[0, 0.55 + i * 0.85, 0]} raycast={NO_RAYCAST}>
            <sphereGeometry args={[0.068, 6, 6]} />
            <meshStandardMaterial color="#9c7c4c" roughness={0.94} />
          </mesh>
        ))}
      </group>

      {/* =================================================================== */}
      {/* DYNAMIC CAST-BRONZE BELL PETARD (ZVONOVÁ PETARDA)                   */}
      {/* =================================================================== */}
      {showPetardOnFloor && (
        <group position={[petX, petY + 0.04, petZ]}>
          {/* Golden tactical base halo so the objective bell is unmistakably legible */}
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
            <ringGeometry args={[0.38, 0.5, 20]} />
            <meshBasicMaterial
              color={m6.petardArmed ? "#f97316" : "#facc15"}
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Heavy oak madrier recoil plank */}
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow raycast={NO_RAYCAST}>
            <boxGeometry args={[0.68, 0.1, 0.68]} />
            <meshStandardMaterial color="#593c26" roughness={0.86} />
          </mesh>
          {/* Cast-bronze bell-metal petard mortar */}
          <mesh position={[0, 0.42, 0]} castShadow raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.19, 0.3, 0.58, 14]} />
            <meshStandardMaterial
              color="#b48a34"
              metalness={0.72}
              roughness={0.32}
              emissive={m6.petardArmed ? "#7c2d12" : "#3a2508"}
              emissiveIntensity={m6.petardArmed ? 0.6 : 0.2}
            />
          </mesh>
          {/* Decorative bronze crown ring */}
          <mesh position={[0, 0.72, 0]} raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.12, 0.19, 0.09, 12]} />
            <meshStandardMaterial color="#d4a73f" metalness={0.82} roughness={0.26} />
          </mesh>
          {/* Active fizzing fuse spark when armed */}
          {m6.petardArmed && (
            <mesh ref={fuseSparkRef} position={[0, 0.88, 0]} raycast={NO_RAYCAST}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#fb923c"
                emissiveIntensity={3.4}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Carried Bronze Bell Petard indicator travelling beside carrier */}
      {!m6.counterMineDetonated &&
        !m6.petardPlanted &&
        m6.petardCarrierId !== null &&
        activeFloor >= m6.petardPos.y && (
          <group position={[petX, petY + 0.04, petZ]}>
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
              <ringGeometry args={[0.48, 0.57, 24]} />
              <meshBasicMaterial
                color="#facc15"
                transparent
                opacity={0.85}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <group position={[0.38, 0.22, 0.36]}>
              <mesh raycast={NO_RAYCAST}>
                <cylinderGeometry args={[0.1, 0.17, 0.32, 12]} />
                <meshStandardMaterial
                  color="#d4a73f"
                  metalness={0.78}
                  roughness={0.28}
                  emissive="#854d0e"
                  emissiveIntensity={0.45}
                />
              </mesh>
            </group>
          </group>
        )}

      {/* =================================================================== */}
      {/* P1 — HORSE GATE RETRENCHMENT, ARMORY & BREACH RUBBLE                */}
      {/* =================================================================== */}
      {activeFloor >= 1 && (
        <group>
          {/* Bell-armory timber bench & dark iron foundry anvil beside (8, 1, 17) */}
          <group position={[armoryX - 0.62, armoryY, armoryZ + 0.56]}>
            <mesh position={[0, 0.4, 0]} castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[0.32, 0.8, 0.86]} />
              <meshStandardMaterial color="#4a3525" roughness={0.88} />
            </mesh>
            <mesh position={[0.02, 0.87, -0.14]} raycast={NO_RAYCAST}>
              <boxGeometry args={[0.2, 0.14, 0.32]} />
              <meshStandardMaterial color="#2c2927" metalness={0.78} roughness={0.48} />
            </mesh>
          </group>

          {/* Northern bastion parapet merlons along z = 11.55 */}
          {[7, 9, 11, 13, 15, 17].map((gx) => {
            const [mx, my, mz] = continuousGridToWorld(gx, 1, 11.45);
            return (
              <mesh
                key={`merlon-n-${gx}`}
                position={[mx, my + 0.52, mz]}
                castShadow
                receiveShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[1.08, 0.96, 0.36]} />
                <meshStandardMaterial
                  color="#6c6358"
                  roughness={0.9}
                  bumpMap={tex.masonryAshlarBump}
                  bumpScale={0.04}
                />
              </mesh>
            );
          })}

          {/* Eastern breach rubble talus & splintered palisade stakes outside x = 18.6 */}
          {[12.6, 14.0, 15.4, 16.8, 18.1].map((gz, idx) => {
            const [rx, ry, rz] = continuousGridToWorld(18.65 + (idx % 2) * 0.28, 1, gz);
            return (
              <group key={`breach-talus-${idx}`} position={[rx, ry, rz]}>
                <mesh position={[0, 0.28, 0]} rotation={[0.2, idx * 0.7, 0.1]} raycast={NO_RAYCAST}>
                  <dodecahedronGeometry args={[0.58 + (idx % 2) * 0.14, 0]} />
                  <meshStandardMaterial
                    color={idx % 2 === 0 ? "#665c52" : "#544c44"}
                    roughness={0.94}
                  />
                </mesh>
                {/* Cheval-de-frise sharpened timber stake */}
                <mesh
                  position={[-0.25, 0.62, 0]}
                  rotation={[0.25 * (idx % 2 === 0 ? 1 : -1), 0, -0.52]}
                  raycast={NO_RAYCAST}
                >
                  <cylinderGeometry args={[0.04, 0.08, 1.35, 6]} />
                  <meshStandardMaterial color="#4a3322" roughness={0.9} />
                </mesh>
              </group>
            );
          })}

          {/* Southern inner-retrenchment fascine sandbags along z = 19.55 */}
          {[7.5, 9.5, 11.5, 13.5, 15.5, 17.5].map((gx) => {
            const [fx, fy, fz] = continuousGridToWorld(gx, 1, 19.55);
            return (
              <mesh
                key={`fascine-${gx}`}
                position={[fx, fy + 0.34, fz]}
                rotation={[0, 0, Math.PI / 2]}
                raycast={NO_RAYCAST}
              >
                <cylinderGeometry args={[0.24, 0.24, 1.5, 8]} />
                <meshStandardMaterial color="#5e5243" roughness={0.95} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* =================================================================== */}
      {/* P2 — BASTION WATCHTOWER CRENELLATIONS, DAVIT HOIST & STORM BEACON   */}
      {/* =================================================================== */}
      {activeFloor >= 2 && (
        <group>
          {/* Timber rope-hoist davit beam overhanging ROPE_SHAFT (9, 2, 14) */}
          <group position={[ropeX - 0.56, FLOOR_HEIGHT * 2, ropeZ]}>
            <mesh position={[-0.18, 0.85, 0]} castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[0.16, 1.7, 0.16]} />
              <meshStandardMaterial color="#4a3525" roughness={0.88} />
            </mesh>
            <mesh position={[0.06, 1.62, 0]} castShadow raycast={NO_RAYCAST}>
              <boxGeometry args={[0.72, 0.16, 0.16]} />
              <meshStandardMaterial color="#59402c" roughness={0.86} />
            </mesh>
            {/* Iron pulley wheel */}
            <mesh position={[0, 1.48, 0]} rotation={[0, Math.PI / 2, 0]} raycast={NO_RAYCAST}>
              <cylinderGeometry args={[0.14, 0.14, 0.08, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.35} />
            </mesh>
          </group>

          {/* Bastion watchtower corner stone merlons */}
          {[
            [6.58, 11.58],
            [8.5, 11.58],
            [10.42, 11.58],
            [6.58, 13.0],
            [6.58, 14.42],
          ].map(([gx, gz], idx) => {
            const [bx, by, bz] = continuousGridToWorld(gx, 2, gz);
            return (
              <mesh
                key={`p2-merlon-${idx}`}
                position={[bx, by + 0.56, bz]}
                castShadow
                receiveShadow
                raycast={NO_RAYCAST}
              >
                <boxGeometry args={[0.76, 1.05, 0.36]} />
                <meshStandardMaterial
                  color="#756b60"
                  roughness={0.88}
                  bumpMap={tex.masonryAshlarBump}
                  bumpScale={0.04}
                />
              </mesh>
            );
          })}

          {/* Iron storm-beacon brazier at NW bastion corner (7.2, 2, 12.1) */}
          {(() => {
            const [bx, by, bz] = continuousGridToWorld(7.15, 2, 12.15);
            return (
              <group position={[bx, by, bz]}>
                <mesh position={[0, 0.45, 0]} castShadow raycast={NO_RAYCAST}>
                  <cylinderGeometry args={[0.28, 0.18, 0.88, 8]} />
                  <meshStandardMaterial color="#1f2937" metalness={0.78} roughness={0.42} />
                </mesh>
                <mesh ref={beaconFlameRef} position={[0, 1.02, 0]} raycast={NO_RAYCAST}>
                  <octahedronGeometry args={[0.2, 0]} />
                  <meshStandardMaterial
                    color="#fde047"
                    emissive="#f97316"
                    emissiveIntensity={3.2}
                  />
                </mesh>
              </group>
            );
          })()}
        </group>
      )}
    </group>
  );
}
