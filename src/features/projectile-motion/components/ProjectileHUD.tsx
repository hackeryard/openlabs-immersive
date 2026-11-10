"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Compass,
  Play,
  RotateCcw,
  BookOpen,
  Activity,
  Award,
  Wind,
  Target,
  Sparkles,
  Layers,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useProjectileStore } from "../store/useProjectileStore";
import { PLANET_GRAVITIES, PROJECTILE_PRESETS } from "../data/projectileData";
import { PlanetGravityPreset, ProjectilePreset } from "../types";

interface ProjectileHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function ProjectileHUD({ onLockPointer, isPointerLocked }: ProjectileHUDProps) {
  const params = useProjectileStore((s) => s.params);
  const activeTrajectory = useProjectileStore((s) => s.activeTrajectory);
  const isFiring = useProjectileStore((s) => s.isFiring);
  const flightHistory = useProjectileStore((s) => s.flightHistory);
  const workflowSteps = useProjectileStore((s) => s.workflowSteps);

  const setAngle = useProjectileStore((s) => s.setAngle);
  const setLaunchSpeed = useProjectileStore((s) => s.setLaunchSpeed);
  const setElevationHeight = useProjectileStore((s) => s.setElevationHeight);
  const setPlanetGravity = useProjectileStore((s) => s.setPlanetGravity);
  const setProjectileType = useProjectileStore((s) => s.setProjectileType);
  const toggleAirResistance = useProjectileStore((s) => s.toggleAirResistance);
  const setTargetDistance = useProjectileStore((s) => s.setTargetDistance);

  const fireCannon = useProjectileStore((s) => s.fireCannon);
  const resetRange = useProjectileStore((s) => s.resetRange);

  const openInspector = useProjectileStore((s) => s.openInspector);
  const openReport = useProjectileStore((s) => s.openReport);
  const openProtocol = useProjectileStore((s) => s.openProtocol);

  const [isDockExpanded, setIsDockExpanded] = useState(true);

  const completedCount = workflowSteps.filter((s) => s.isCompleted).length;

  return (
    <div className="pointer-events-none absolute inset-0 select-none overflow-hidden z-20 font-sans">
      {/* ========================================================
          1. TOP NAVIGATION HEADER
         ======================================================== */}
      <header className="pointer-events-auto flex items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-6 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link
            href="/physics"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Physics Corridor</span>
          </Link>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-amber-400" />
            <span className="text-sm font-bold text-white">
              Lab 201: Projectile Motion & Kinematics Ballistics Lab
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={openProtocol}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-400" />
            <span>Protocol</span>
            <span className="rounded-full bg-amber-500/20 px-1.5 py-0.2 text-[10px] font-bold text-amber-300">
              {completedCount}/{workflowSteps.length}
            </span>
          </button>

          <button
            onClick={openInspector}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
          >
            <Activity className="h-3.5 w-3.5 text-sky-400" />
            <span>Telemetry Inspector</span>
          </button>

          <button
            onClick={openReport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-400"
          >
            <Award className="h-3.5 w-3.5" />
            <span>Lab Report</span>
          </button>
        </div>
      </header>

      {/* ========================================================
          2. CENTRAL RETICLE & CROSSHAIR
         ======================================================== */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-2 w-2 rounded-full border border-white/60 bg-white/20" />
      </div>

      {/* ========================================================
          3. POINTER LOCK PROMPT (WHEN UNLOCKED)
         ======================================================== */}
      {!isPointerLocked && (
        <div className="pointer-events-auto absolute top-20 left-1/2 -translate-x-1/2">
          <button
            onClick={onLockPointer}
            className="group flex items-center gap-2 rounded-full border border-amber-500/40 bg-slate-950/90 px-5 py-2 text-xs font-semibold text-white shadow-2xl backdrop-blur-md transition hover:border-amber-400 hover:bg-slate-900"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400 transition group-hover:scale-110" />
            <span>Click to Roam Lab • [Space] to Fire Cannon • Alt to Unlock</span>
          </button>
        </div>
      )}

      {/* ========================================================
          4. LIVE TELEMETRY STRIP (TOP RIGHT)
         ======================================================== */}
      <div className="pointer-events-auto absolute top-18 right-6 flex flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-950/85 p-3.5 backdrop-blur-md shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Ballistic Telemetry
          </span>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
              activeTrajectory.hitBullseye
                ? "bg-emerald-500/20 text-emerald-400"
                : activeTrajectory.hitTarget
                ? "bg-amber-500/20 text-amber-400"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {activeTrajectory.hitBullseye
              ? "BULLSEYE 100%"
              : `${activeTrajectory.accuracyScore}% ACCURACY`}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          <div>
            <span className="text-[10px] text-slate-500">Range (R)</span>
            <p className="font-mono font-bold text-white">
              {activeTrajectory.actualRange} m
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">Apex Height (H)</span>
            <p className="font-mono font-bold text-sky-400">
              {activeTrajectory.apexHeight} m
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">Flight Time (T)</span>
            <p className="font-mono font-bold text-amber-400">
              {activeTrajectory.flightTime} s
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">Impact Speed</span>
            <p className="font-mono font-bold text-emerald-400">
              {activeTrajectory.impactVelocity.speed} m/s
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================
          5. BOTTOM APPARATUS CONTROL DOCK
         ======================================================== */}
      <div className="pointer-events-auto absolute bottom-4 left-1/2 -translate-x-1/2 w-full max-w-5xl px-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/90 shadow-2xl backdrop-blur-md p-4">
          {/* Dock Top Strip */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Pneumatic Cannon Apparatus Controls
              </span>
              <span className="text-xs text-slate-400">
                Gravity: <strong className="text-white">{params.gravityPreset.name}</strong> • Projectile:{" "}
                <strong className="text-white">{params.projectilePreset.name}</strong>
              </span>
            </div>

            <button
              onClick={() => setIsDockExpanded(!isDockExpanded)}
              className="text-slate-400 hover:text-white p-1 rounded"
            >
              {isDockExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </button>
          </div>

          {isDockExpanded && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Column 1: Angle & Speed */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Launch Angle (θ)</span>
                    <span className="font-mono font-bold text-amber-400">{params.angleDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    step="1"
                    value={params.angleDeg}
                    onChange={(e) => setAngle(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Muzzle Speed (v₀)</span>
                    <span className="font-mono font-bold text-sky-400">{params.launchSpeed} m/s</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="45"
                    step="0.5"
                    value={params.launchSpeed}
                    onChange={(e) => setLaunchSpeed(Number(e.target.value))}
                    className="w-full accent-sky-500"
                  />
                </div>
              </div>

              {/* Column 2: Elevation & Target Distance */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Elevation Height (y₀)</span>
                    <span className="font-mono font-bold text-emerald-400">{params.elevationHeight} m</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={params.elevationHeight}
                    onChange={(e) => setElevationHeight(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Target Distance</span>
                    <span className="font-mono font-bold text-amber-400">{params.targetDistance} m</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="40"
                    step="1"
                    value={params.targetDistance}
                    onChange={(e) => setTargetDistance(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>

              {/* Column 3: Presets (Planet & Drag) */}
              <div className="space-y-3">
                <div>
                  <span className="block text-[11px] text-slate-400 mb-1">Planetary Gravity</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["earth", "moon", "mars", "jupiter"] as Array<PlanetGravityPreset["id"]>).map((pId) => {
                      const p = PLANET_GRAVITIES[pId];
                      const isSelected = params.gravityPreset.id === pId;
                      return (
                        <button
                          key={pId}
                          onClick={() => setPlanetGravity(pId)}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                            isSelected
                              ? "border-amber-500 bg-amber-500/20 text-amber-300"
                              : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
                          }`}
                        >
                          {p.name.split(" ")[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <button
                    onClick={toggleAirResistance}
                    className={`flex items-center justify-between w-full rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      params.enableAirResistance
                        ? "border-sky-500 bg-sky-500/20 text-sky-300"
                        : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Wind className="h-3.5 w-3.5" />
                      Air Drag (C_d = {params.projectilePreset.dragCoefficient})
                    </span>
                    <span className="font-mono text-[10px]">
                      {params.enableAirResistance ? "ON" : "OFF"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Column 4: Fire Cannon & Action Buttons */}
              <div className="flex flex-col justify-between space-y-2">
                <button
                  onClick={fireCannon}
                  disabled={isFiring}
                  className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-black tracking-wide shadow-xl transition ${
                    isFiring
                      ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                      : "bg-amber-500 text-slate-950 shadow-amber-500/25 hover:bg-amber-400 active:scale-95"
                  }`}
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>{isFiring ? "SHELL IN FLIGHT..." : "FIRE CANNON [Space]"}</span>
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={resetRange}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>

                  <select
                    value={params.projectilePreset.id}
                    onChange={(e) => setProjectileType(e.target.value as ProjectilePreset["id"])}
                    className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs font-medium text-slate-200"
                  >
                    <option value="iron_cannonball">Iron Shot (3kg)</option>
                    <option value="tungsten_core">Tungsten (8.5kg)</option>
                    <option value="wood_sphere">Hardwood (0.8kg)</option>
                    <option value="aerodynamic_dart">Dart (0.45kg)</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

