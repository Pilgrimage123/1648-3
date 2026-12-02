/**
 * Mission Status Chip (/src/components/ui/MissionStatusChip.tsx).
 * Ultratenká jednořádková barokní stužka v levém horním rohu (Pilíře 1 & 4):
 * - Žádné vnořené rámečky ani duplicitní pilulky (čistá typografie s oddělovači ·)
 * - Automaticky se skryje při přechodu do akční kamery přes rameno (míření / výstřel)
 */

import {
  ChevronLeft,
  ChevronRight,
  CloudFog,
  CloudRain,
  GripVertical,
  RotateCcw,
  ShieldAlert,
  Sun,
  Swords,
} from "lucide-react";
import { useState } from "react";
import { text, useLocale } from "../../i18n";
import { useGameStore } from "../../store/useGameStore";
import { useIsCinematicHudHidden } from "./hudUtils";
import { useDraggableHud } from "./useDraggableHud";
import type { Mission3Clock } from "../../core/mission3";
import { getBargeTurnsToImpact } from "../../core/mission4";
import { countMission7Codices, M7_SECURED_TARGET } from "../../core/mission7";

function mission3SparkPhrase(
  clock: Mission3Clock,
): "ui.mission.m3.burning" | "ui.mission.m3.spark" | "ui.mission.m3.stamped" | "ui.mission.m3.silent" {
  if (clock.cookedOff) return "ui.mission.m3.burning";
  if (clock.lit) return "ui.mission.m3.spark";
  if (clock.cord.length > 0 && clock.sparkIndex > 0) return "ui.mission.m3.stamped";
  return "ui.mission.m3.silent";
}

export function MissionStatusChip() {
  const locale = useLocale();
  const round = useGameStore((s) => s.round);
  const turn = useGameStore((s) => s.turn);
  const weather = useGameStore((s) => s.weather);
  const units = useGameStore((s) => s.units);
  const fogOfWarEnabled = useGameStore((s) => s.fogOfWarEnabled);
  const fogSnapshot = useGameStore((s) => s.fogSnapshot);
  const cycleWeather = useGameStore((s) => s.cycleWeather);
  const reinforcementsSpawned = useGameStore((s) => s.reinforcementsSpawned);
  const reinforcementRound = useGameStore((s) => s.reinforcementRound);
  const scenario = useGameStore((s) => s.scenario);
  const m2 = useGameStore((s) => s.m2);
  const m3 = useGameStore((s) => s.m3);
  const m4 = useGameStore((s) => s.m4);
  const m5 = useGameStore((s) => s.m5);
  const m6 = useGameStore((s) => s.m6);
  const m7 = useGameStore((s) => s.m7);

  const [collapsed, setCollapsed] = useState(false);
  const { dragStyle, onPointerDown, hasMoved, resetOffset } = useDraggableHud();
  const isHiddenInActionCam = useIsCinematicHudHidden(true);

  if (isHiddenInActionCam) {
    return null;
  }

  const enemiesAlive = units.filter(
    (u) => u.faction === "enemy" && u.alive,
  ).length;
  const spottedEnemies = units.filter(
    (u) =>
      u.faction === "enemy" &&
      u.alive &&
      fogSnapshot.visibleEnemyIds.has(u.id),
  ).length;

  const colloredo = units.find((u) => u.id === "player-colloredo");
  const distToBoat = colloredo
    ? Math.max(
        Math.min(Math.abs(colloredo.pos.x - 3), Math.abs(colloredo.pos.x - 4)),
        Math.abs(colloredo.pos.z - 2),
      )
    : 0;
  const detainedTurns = colloredo?.detainedTurns ?? 0;
  const isDetained = detainedTurns > 0;
  const isColloredoInThroes = Boolean(colloredo?.inDeathThroes && !isDetained);
  const roundsUntilReinforcements = Math.max(0, reinforcementRound - round);

  const weatherLabel =
    weather === "rain"
      ? text("ui.weather.rain", undefined, locale)
      : weather === "fog"
        ? text("ui.weather.fog", undefined, locale)
        : text("ui.weather.clear", undefined, locale);

  return (
    <aside
      aria-label={text("ui.mission.aria", undefined, locale)}
      style={dragStyle}
      className="pointer-events-auto flex items-center gap-2 baroque-cartouche baroque-border rounded-xl px-2.5 py-1 text-amber-50 select-none shadow-[0_4px_20px_rgba(0,0,0,0.88)] bg-[#120d09]/92 border-amber-500/65 w-fit"
    >
      {/* Přetahovatelný úchyt + Kolo & Tah */}
      <div
        onPointerDown={onPointerDown}
        title={text("ui.mission.drag", undefined, locale)}
        className="flex items-center gap-1.5 cursor-grab active:cursor-grabbing whitespace-nowrap"
      >
        <GripVertical className="w-3 h-3 text-amber-400/60 shrink-0" />
        {turn === "player" ? (
          <Swords className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        ) : (
          <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-pulse shrink-0" />
        )}
        <span className="font-cinzel font-black text-[11px] tracking-wider text-amber-200 uppercase tabular-nums">
          {text("ui.mission.round", { count: round }, locale)}
        </span>
        <span className="text-amber-500/70" aria-hidden="true">
          ·
        </span>
        <span
          className={`font-cinzel text-[11px] font-black uppercase tracking-wide ${
            turn === "player" ? "text-amber-300" : "text-rose-400"
          }`}
        >
          {text(turn === "player" ? "ui.mission.defenders" : "ui.mission.swedes", undefined, locale)}
        </span>
      </div>

      {!collapsed && (
        <div className="flex items-center gap-2 text-[11px] text-amber-100/90 whitespace-nowrap tabular-nums pl-2 border-l border-amber-900/70">
          {scenario === "mission7" && m7 ? (
            <>
              {(() => {
                const counts = countMission7Codices(m7);
                const activeCarriers = m7.codices
                  .filter(
                    (c) =>
                      (c.status === "carried_player" || c.status === "carried_enemy") &&
                      c.carrierId,
                  )
                  .map((c) => units.find((u) => u.id === c.carrierId))
                  .filter((u): u is NonNullable<typeof u> => Boolean(u));
                const enemyCarrier = activeCarriers.find((u) => u.faction === "enemy");
                const playerCarrier = activeCarriers.find((u) => u.faction === "player");
                const windowsVented = m7.westWindowOpen || m7.eastWindowOpen;

                return (
                  <>
                    <span
                      className={`font-cinzel font-black ${
                        counts.secured >= M7_SECURED_TARGET
                          ? "text-emerald-300"
                          : "text-amber-200"
                      }`}
                    >
                      {text(
                        "ui.mission.m7.codices",
                        { progress: counts.secured, required: M7_SECURED_TARGET },
                        locale,
                      )}
                    </span>
                    <span className="text-amber-500/60" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={`font-cinzel font-bold ${
                        counts.stolen > 0 ? "text-rose-400 animate-pulse" : "text-slate-300"
                      }`}
                    >
                      {text("ui.mission.m7.stolen", { count: counts.stolen }, locale)}
                    </span>
                    {enemyCarrier ? (
                      <>
                        <span className="text-amber-500/60" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-cinzel font-black text-rose-400 animate-pulse">
                          {text("ui.mission.m7.looterAlert", undefined, locale)}
                        </span>
                      </>
                    ) : playerCarrier ? (
                      <>
                        <span className="text-amber-500/60" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-cinzel font-bold text-amber-300">
                          {text(
                            "ui.mission.m7.carried",
                            { names: playerCarrier.shortName ?? playerCarrier.name },
                            locale,
                          )}
                        </span>
                      </>
                    ) : null}
                    <span className="text-amber-500/60" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={
                        m7.chandelierDropped
                          ? "font-literata text-slate-300"
                          : "font-literata text-amber-200"
                      }
                    >
                      {text(
                        m7.chandelierDropped
                          ? "ui.mission.m7.chandelierDropped"
                          : "ui.mission.m7.chandelierReady",
                        undefined,
                        locale,
                      )}
                    </span>
                    <span className="text-amber-500/60" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={
                        windowsVented
                          ? "font-literata text-emerald-300 font-bold"
                          : "font-literata text-amber-200/85"
                      }
                    >
                      {text(
                        windowsVented
                          ? "ui.mission.m7.windowsVented"
                          : "ui.mission.m7.windowsClosed",
                        undefined,
                        locale,
                      )}
                    </span>
                  </>
                );
              })()}
            </>
          ) : scenario === "mission6" && m6 ? (
            <>
              <span
                className={`font-cinzel font-black ${
                  m6.counterMineDetonated
                    ? "text-emerald-300"
                    : m6.mineProgress >= m6.mineLimit - 1
                      ? "text-rose-400 animate-pulse"
                      : "text-amber-200"
                }`}
              >
                {text(
                  "ui.mission.m6.mine",
                  { progress: m6.mineProgress, required: m6.mineLimit },
                  locale,
                )}
              </span>
              <span className="text-amber-500/60" aria-hidden="true">
                ·
              </span>
              {(() => {
                if (m6.counterMineDetonated) {
                  return (
                    <span className="font-cinzel font-black text-emerald-300">
                      {text("ui.mission.m6.detonated", undefined, locale)}
                    </span>
                  );
                }
                if (m6.petardArmed) {
                  return (
                    <span className="font-cinzel font-black text-rose-400 animate-pulse">
                      {text("ui.mission.m6.petardArmed", undefined, locale)}
                    </span>
                  );
                }
                if (m6.petardPlanted) {
                  return (
                    <span className="font-cinzel font-bold text-amber-300">
                      {text(
                        "ui.mission.m6.petardPlanted",
                        { progress: m6.petardFuseProgress },
                        locale,
                      )}
                    </span>
                  );
                }
                if (m6.petardCarrierId) {
                  const carrier = units.find((u) => u.id === m6.petardCarrierId);
                  const parts = (carrier?.name ?? "").split(" ");
                  const shortName =
                    parts[0] === "Hejtman" && parts[1] ? parts[1] : (parts[0] ?? "");
                  return (
                    <span className="font-cinzel font-bold text-amber-200">
                      {text("ui.mission.m6.petardCarried", { names: shortName }, locale)}
                    </span>
                  );
                }
                return (
                  <span className="font-literata text-slate-300">
                    {text("ui.mission.m6.petardGround", undefined, locale)}
                  </span>
                );
              })()}
              <span className="text-amber-500/60" aria-hidden="true">
                ·
              </span>
              <span
                className={
                  m6.bulkheadBreached
                    ? "font-literata text-emerald-300 font-bold"
                    : "font-literata text-amber-200/85"
                }
              >
                {text(
                  m6.bulkheadBreached ? "ui.mission.m6.vented" : "ui.mission.m6.sealed",
                  undefined,
                  locale,
                )}
              </span>
            </>
          ) : scenario === "mission5" && m5 ? (
            <>
              <span
                className={`font-cinzel font-black ${
                  m5.signalTurns >= 1 ? "text-amber-300" : "text-amber-200"
                }`}
              >
                {text("ui.mission.m5.signal", { progress: m5.signalTurns }, locale)}
              </span>
              <span className="text-amber-500/60" aria-hidden="true">
                ·
              </span>
              <span
                className={
                  m5.mirrorLit && m5.beamBlockedBySmoke
                    ? "font-cinzel font-black text-rose-400 animate-pulse"
                    : m5.mirrorLit
                      ? "font-cinzel font-bold text-amber-300"
                      : "font-literata text-slate-300"
                }
              >
                {text(
                  m5.mirrorLit && m5.beamBlockedBySmoke
                    ? "ui.mission.m5.beamBlocked"
                    : m5.mirrorLit
                      ? "ui.mission.m5.mirrorLit"
                      : "ui.mission.m5.mirrorDark",
                  undefined,
                  locale,
                )}
              </span>
              {m5.telegraphedMortars.length > 0 && (
                <>
                  <span className="text-amber-500/60" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-cinzel font-black text-rose-400 animate-pulse">
                    {text("ui.mission.m5.mortars", { count: m5.telegraphedMortars.length }, locale)}
                  </span>
                </>
              )}
              <span className="text-amber-500/60" aria-hidden="true">
                ·
              </span>
              <span
                className={
                  m5.pressHp <= 4
                    ? "font-cinzel font-black text-rose-400 animate-pulse"
                    : "font-literata text-amber-200"
                }
              >
                {text("ui.mission.m5.pressHp", { hp: m5.pressHp }, locale)}
              </span>
              {m5.platesSaved && (
                <>
                  <span className="text-amber-500/60" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-literata text-emerald-300 font-bold">
                    {text("ui.mission.m5.platesSaved", undefined, locale)}
                  </span>
                </>
              )}
              {m5.bellLureTurns > 0 && (
                <>
                  <span className="text-amber-500/60" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-cinzel font-bold text-amber-300 animate-pulse">
                    {text("ui.mission.m5.bellLure", undefined, locale)}
                  </span>
                </>
              )}
            </>
          ) : scenario === "mission4" && m4 ? (
            <>
              {(() => {
                const eta = getBargeTurnsToImpact(m4);
                return (
                  <span
                    className={`font-cinzel font-black ${
                      m4.bargeX >= 11 || (eta > 0 && eta <= 2)
                        ? "text-rose-400"
                        : "text-amber-200"
                    }`}
                  >
                    {text("ui.mission.m4.barge", { x: m4.bargeX }, locale)}
                    {eta > 0 && (
                      <span className="font-literata font-normal text-amber-300/85 ml-1">
                        ({text("ui.mission.m4.bargeEta", { count: eta }, locale)})
                      </span>
                    )}
                  </span>
                );
              })()}
              <span className="text-amber-500/60" aria-hidden="true">
                ·
              </span>
              <span className="font-literata">
                {text("ui.mission.m4.kegs", { count: m4.bargeKegsRemaining }, locale)}
              </span>
              {m4.grappleCount > 0 && (
                <>
                  <span className="text-amber-500/60" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-cinzel font-black text-rose-300">
                    {text("ui.mission.m4.grapples", { count: m4.grappleCount }, locale)}
                  </span>
                </>
              )}
              <span className="text-amber-500/60" aria-hidden="true">
                ·
              </span>
              <span
                className={`font-literata ${
                  m4.flooded ? "text-emerald-300 font-bold" : "text-amber-200"
                }`}
              >
                {m4.flooded
                  ? text("ui.mission.m4.flooded", undefined, locale)
                  : text(
                      "ui.mission.m4.sluices",
                      {
                        count:
                          (m4.sluiceWestOpen ? 1 : 0) + (m4.sluiceTowerOpen ? 1 : 0),
                      },
                      locale,
                    )}
              </span>
              <span className="text-amber-500/60" aria-hidden="true">
                ·
              </span>
              <span
                className={
                  m4.millBurningTurns > 0
                    ? "font-cinzel font-black text-rose-400 animate-pulse"
                    : !m4.flourVented
                      ? "font-cinzel font-bold text-amber-300"
                      : "font-literata text-emerald-300/90"
                }
              >
                {m4.millBurningTurns > 0
                  ? text("ui.mission.m4.millFire", { count: m4.millBurningTurns }, locale)
                  : text(
                      m4.flourVented ? "ui.mission.m4.vented" : "ui.mission.m4.unvented",
                      undefined,
                      locale,
                    )}
              </span>
            </>
          ) : scenario === "mission3" && m3 ? (
            <>
              <span className="font-cinzel font-black text-amber-200">
                {text("ui.mission.m3.carts", { count: m3.deliveries }, locale)}
              </span>
              <span className="text-amber-500/60" aria-hidden="true">
                ·
              </span>
              <span
                className={`font-literata ${
                  m3.cookedOff ? "text-amber-400 font-bold" : m3.lit ? "text-amber-300" : ""
                }`}
              >
                {text(mission3SparkPhrase(m3), undefined, locale)}
              </span>
            </>
          ) : scenario === "mission2" && m2 ? (
            <>
              <span className="font-literata">
                {text(
                  "ui.mission.rite",
                  { progress: m2.riteProgress, required: m2.riteRequired },
                  locale,
                )}
              </span>
              <span className="text-amber-500/60" aria-hidden="true">
                ·
              </span>
              <span className="font-literata">
                {m2.seated ? (
                  text("ui.epilogue.m2.title", undefined, locale)
                ) : m2.pawlUnpinned ? (
                  <strong className="font-cinzel text-rose-400 animate-pulse">
                    {text("ui.mission.ropeTaut", undefined, locale)}
                  </strong>
                ) : (
                  text(
                    "ui.mission.windlass",
                    {
                      progress: m2.windlassProgress,
                      required: m2.windlassWorkerId === "player-ondrej" ? 1 : 2,
                    },
                    locale,
                  )
                )}
              </span>
              <span className="text-amber-500/60" aria-hidden="true">
                ·
              </span>
              <span
                className={`font-literata ${
                  m2.windlassBurning ? "text-amber-400 font-bold animate-pulse" : ""
                }`}
              >
                {m2.windlassBurning
                  ? `${text("ui.mission.windlassBurning", undefined, locale)} · `
                  : ""}
                {text("ui.mission.windlassHp", { hp: m2.windlassHp }, locale)}
              </span>
            </>
          ) : (
          <>
          <span
            title={
              isDetained
                ? text("ui.mission.detainedTip", { progress: detainedTurns }, locale)
                : isColloredoInThroes
                  ? text("inspect.cond.throes", undefined, locale)
                  : text("ui.mission.boatTip", { distance: distToBoat }, locale)
            }
            className={
              isDetained || isColloredoInThroes
                ? "font-cinzel font-black text-rose-300 animate-pulse"
                : "font-literata"
            }
          >
            {isDetained ? (
              text("ui.mission.detained", { progress: detainedTurns }, locale)
            ) : isColloredoInThroes ? (
              text("ui.loss.throesBadge", { hp: colloredo?.hp ?? 0 }, locale)
            ) : (
              <>
                {text("ui.mission.boat", undefined, locale)}{" "}
                <strong className="font-cinzel text-amber-300 font-black">
                  {distToBoat === 0
                    ? text("ui.mission.escape", undefined, locale)
                    : `${distToBoat}m`}
                </strong>
              </>
            )}
          </span>

          <span className="text-amber-500/60" aria-hidden="true">
            ·
          </span>

          {/* Odpočet posil */}
          <span
            title={
              reinforcementsSpawned
                ? text("ui.mission.reinforcementHere", undefined, locale)
                : text("ui.mission.reinforcementIn", { count: roundsUntilReinforcements }, locale)
            }
            className={
              reinforcementsSpawned || roundsUntilReinforcements <= 1
                ? "font-cinzel font-black text-rose-300"
                : "font-literata"
            }
          >
            {reinforcementsSpawned ? (
              text("ui.mission.reinforcementGarden", undefined, locale)
            ) : (
              <>
                {text("ui.mission.reinforcement", undefined, locale)}{" "}
                <strong className="font-cinzel text-amber-300 font-black">
                  {roundsUntilReinforcements}k
                </strong>
              </>
            )}
          </span>
          </>
          )}

          <span className="text-amber-500/60" aria-hidden="true">
            ·
          </span>

          {/* Počet nepřátel */}
          <span
            title={
              fogOfWarEnabled
                ? text(
                    "ui.mission.enemyTipSeen",
                    { count: enemiesAlive, required: spottedEnemies },
                    locale,
                  )
                : text("ui.mission.enemyTip", { count: enemiesAlive }, locale)
            }
            className="font-literata"
          >
            {text("ui.mission.enemies", undefined, locale)}{" "}
            <strong className="font-cinzel text-rose-300 font-black">
              {enemiesAlive}
            </strong>
            {fogOfWarEnabled && (
              <span className="text-[10px] text-amber-300/85">
                {" "}
                {text("ui.mission.seen", { count: spottedEnemies }, locale)}
              </span>
            )}
          </span>

          <span className="text-amber-500/60" aria-hidden="true">
            ·
          </span>

          {/* Přepínač počasí */}
          <button
            type="button"
            onClick={cycleWeather}
            title={text("ui.mission.weatherCycle", { names: weatherLabel }, locale)}
            className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-amber-950/80 text-amber-200 hover:text-amber-100 transition-colors cursor-pointer"
          >
            {weather === "rain" ? (
              <CloudRain className="w-3 h-3 text-sky-400" />
            ) : weather === "fog" ? (
              <CloudFog className="w-3 h-3 text-slate-300" />
            ) : (
              <Sun className="w-3 h-3 text-amber-400" />
            )}
            <span className="hidden sm:inline font-cinzel text-[10px] font-bold text-amber-300">
              {text(
                weather === "rain"
                  ? "ui.weather.rain.short"
                  : weather === "fog"
                    ? "ui.weather.fog.short"
                    : "ui.weather.clear.short",
                undefined,
                locale,
              )}
            </span>
          </button>
        </div>
      )}

      {hasMoved && (
        <button
          type="button"
          onClick={resetOffset}
          title={text("ui.mission.reset", undefined, locale)}
          className="p-0.5 rounded text-amber-400 hover:text-amber-100 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      )}

      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        title={text(
          collapsed ? "ui.mission.expand" : "ui.mission.collapse",
          undefined,
          locale,
        )}
        className="p-0.5 rounded text-amber-400 hover:text-amber-100 transition-colors cursor-pointer"
      >
        {collapsed ? (
          <ChevronRight className="w-3.5 h-3.5" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5" />
        )}
      </button>
    </aside>
  );
}
