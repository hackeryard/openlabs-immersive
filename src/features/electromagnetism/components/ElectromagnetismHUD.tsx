"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Compass,
  Play,
  RotateCcw,
  BookOpen,
  Radio,
  Award,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Zap,
  Repeat,
  BookmarkPlus,
} from "lucide-react";
import { useElectromagnetismStore } from "../store/useElectromagnetismStore";
import { OperationMode, CoilConfiguration } from "../types";

interface ElectromagnetismHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function ElectromagnetismHUD({ onLockPointer, isPointerLocked }: ElectromagnetismHUDProps) {
  const params = useElectromagnetismStore((s) => s.params);
  const telemetry = useElectromagnetismStore((s) => s.telemetry);
  const workflowSteps = useElectromagnetismStore((s) => s.workflowSteps);
  const isPlunging = useElectromagnetismStore((s) => s.isPlunging);

  const setMode = useElectromagnetismStore((s) => s.setMode);
  const selectCoil = useElectromagnetismStore((s) => s.selectCoil);
  const setMagnetVelocity = useElectromagnetismStore((s) => s.setMagnetVelocity);
  const togglePolarity = useElectromagnetismStore((s) => s.togglePolarity);
  const toggleIronCore = useElectromagnetismStore((s) => s.toggleIronCore);
  const setDynamoRpm = useElectromagnetismStore((s) => s.setDynamoRpm);
  const toggleOscillation = useElectromagnetismStore((s) => s.toggleOscillation);
  const triggerPlunge = useElectromagnetismStore((s) => s.triggerPlunge);
  const recordTrial = useElectromagnetismStore((s) => s.recordTrial);
  const resetExperiment = useElectromagnetismStore((s) => s.resetExperiment);

  const openInspector = useElectromagnetismStore((s) => s.openInspector);
  const openReport = useElectromagnetismStore((s) => s.openReport);
  const openProtocol = useElectromagnetismStore((s) => s.openProtocol);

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
            <Compass className="h-4 w-4 text-blue-400" />
            <span className="text-sm font-bold text-white">
              Lab 203: Electromagnetic Induction & Faraday&apos;s Law
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={openProtocol}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-400" />
            <span>Protocol</span>
            <span className="rounded-full bg-blue-500/20 px-1.5 py-0.2 text-[10px] font-bold text-blue-300">
              {completedCount}/{workflowSteps.length}
            </span>
          </button>

          <button
            onClick={openInspector}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
          >
            <Radio className="h-3.5 w-3.5 text-sky-400" />
            <span>DSO Oscilloscope</span>
          </button>

          <button
            onClick={openReport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-500"
          >
            <Award className="h-3.5 w-3.5" />
            <span>Lab Report</span>
          </button>
        </div>
      </header>

      {/* ========================================================
          2. CENTRAL RETICLE
         ======================================================== */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-2 w-2 rounded-full border border-white/60 bg-white/20" />
      </div>

      {/* ========================================================
          3. POINTER LOCK PROMPT
         ======================================================== */}
      {!isPointerLocked && (
        <div className="pointer-events-auto absolute top-20 left-1/2 -translate-x-1/2">
          <button
            onClick={onLockPointer}
            className="group flex items-center gap-2 rounded-full border border-blue-500/40 bg-slate-950/90 px-5 py-2 text-xs font-semibold text-white shadow-2xl backdrop-blur-md transition hover:border-blue-400 hover:bg-slate-900"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-400 transition group-hover:scale-110" />
            <span>Click to Roam Lab • [Space] to Plunge Magnet • Alt to Unlock</span>
          </button>
        </div>
      )}

      {/* ========================================================
          4. LIVE TELEMETRY STRIP (TOP RIGHT)
         ======================================================== */}
      <div className="pointer-events-auto absolute top-18 right-6 flex flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-950/85 p-3.5 backdrop-blur-md shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Induction Telemetry
          </span>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
              telemetry.electricalPowerW >= 1.0
                ? "bg-amber-500/20 text-amber-400"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {telemetry.electricalPowerW >= 1.0 ? "BULB ILLUMINATED" : "STANDBY"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          <div>
            <span className="text-[10px] text-slate-500">Induced EMF (ε)</span>
            <p className="font-mono font-bold text-sky-400">
              {telemetry.inducedEmfV} V
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">Galvo Needle</span>
            <p className="font-mono font-bold text-white">
              {telemetry.galvanometerDeflectionDeg > 0 ? "+" : ""}
              {telemetry.galvanometerDeflectionDeg}°
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">Peak Voltage</span>
            <p className="font-mono font-bold text-amber-400">
              {telemetry.peakEmfV} V
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">Load Power (P)</span>
            <p className="font-mono font-bold text-emerald-400">
              {telemetry.electricalPowerW} W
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
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Faraday Induction Apparatus Controls
              </span>
              <span className="text-xs text-slate-400">
                Mode: <strong className="text-white uppercase">{params.mode.replace("_", " ")}</strong> • Coil:{" "}
                <strong className="text-white">{params.coil.turns} Turns</strong> • Core:{" "}
                <strong className="text-white">{params.hasIronCore ? "Soft Iron (μ_r=25)" : "Air"}</strong>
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
              {/* Column 1: Mode & Coil Selection */}
              <div className="space-y-3">
                <div>
                  <span className="block text-[11px] text-slate-400 mb-1">Experiment Mode</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: "bar_magnet", label: "Bar Magnet" },
                        { id: "ac_dynamo", label: "AC Dynamo" },
                      ] as Array<{ id: OperationMode; label: string }>
                    ).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setMode(m.id)}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                          params.mode === m.id
                            ? "border-blue-500 bg-blue-500/20 text-blue-300"
                            : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] text-slate-400 mb-1">Solenoid Winding</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: "coil_200", label: "200 Turns" },
                        { id: "coil_500", label: "500 Turns" },
                      ] as Array<{ id: CoilConfiguration["id"]; label: string }>
                    ).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => selectCoil(c.id)}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                          params.coil.id === c.id
                            ? "border-amber-500 bg-amber-500/20 text-amber-300"
                            : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Column 2: Velocity / RPM Control */}
              <div className="space-y-3">
                {params.mode === "bar_magnet" ? (
                  <>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">Magnet Speed (v)</span>
                        <span className="font-mono font-bold text-sky-400">
                          {params.magnetVelocityMs} m/s
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.2"
                        max="4.0"
                        step="0.1"
                        value={params.magnetVelocityMs}
                        onChange={(e) => setMagnetVelocity(Number(e.target.value))}
                        className="w-full accent-sky-500"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={togglePolarity}
                        className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold transition ${
                          params.magnetPolarity === "north_first"
                            ? "border-red-500/50 bg-red-500/10 text-red-300"
                            : "border-blue-500/50 bg-blue-500/10 text-blue-300"
                        }`}
                      >
                        {params.magnetPolarity === "north_first" ? "North First (N→)" : "South First (S→)"}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">Dynamo Rotor RPM</span>
                        <span className="font-mono font-bold text-sky-400">{params.dynamoRpm} RPM</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="2400"
                        step="60"
                        value={params.dynamoRpm}
                        onChange={(e) => setDynamoRpm(Number(e.target.value))}
                        className="w-full accent-sky-500"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Column 3: Soft Iron Core & Oscillation */}
              <div className="space-y-3">
                <button
                  onClick={toggleIronCore}
                  className={`w-full rounded-lg border p-2 text-xs font-semibold text-left transition ${
                    params.hasIronCore
                      ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                      : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>Soft Iron Core</span>
                    <span className="font-mono text-[10px] font-bold">
                      {params.hasIronCore ? "INSERTED (μ_r=25)" : "AIR CORE"}
                    </span>
                  </div>
                  <span className="block text-[10px] text-slate-500 mt-0.5">
                    Concentrates magnetic flux linkage
                  </span>
                </button>

                {params.mode === "bar_magnet" && (
                  <button
                    onClick={toggleOscillation}
                    className={`w-full flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      params.isOscillating
                        ? "border-purple-500 bg-purple-500/20 text-purple-300"
                        : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Repeat className="h-3.5 w-3.5" />
                      Auto Oscillation
                    </span>
                    <span className="font-mono text-[10px]">
                      {params.isOscillating ? "ON" : "OFF"}
                    </span>
                  </button>
                )}
              </div>

              {/* Column 4: Plunge & Action Buttons */}
              <div className="flex flex-col justify-between space-y-2">
                {params.mode === "bar_magnet" && (
                  <button
                    onClick={triggerPlunge}
                    disabled={isPlunging || params.isOscillating}
                    className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition shadow-lg ${
                      isPlunging
                        ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                        : "bg-blue-600 text-white shadow-blue-600/30 hover:bg-blue-500 active:scale-95"
                    }`}
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>{isPlunging ? "PLUNGING IN COIL..." : "PLUNGE MAGNET [Space]"}</span>
                  </button>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => recordTrial()}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <BookmarkPlus className="h-3 w-3" />
                    <span>Record Trial</span>
                  </button>

                  <button
                    onClick={resetExperiment}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

