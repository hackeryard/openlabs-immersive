"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Compass,
  Power,
  RotateCcw,
  BookOpen,
  Activity,
  Award,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Sliders,
  BookmarkPlus,
} from "lucide-react";
import { useOpticsStore } from "../store/useOpticsStore";
import { LASER_PRESETS } from "../data/opticsData";
import { OpticsEngine } from "../services/OpticsEngine";
import { ApertureMode, LaserWavelengthPreset } from "../types";

interface OpticsHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function OpticsHUD({ onLockPointer, isPointerLocked }: OpticsHUDProps) {
  const params = useOpticsStore((s) => s.params);
  const activeAnalysis = useOpticsStore((s) => s.activeAnalysis);
  const workflowSteps = useOpticsStore((s) => s.workflowSteps);

  const setWavelength = useOpticsStore((s) => s.setWavelength);
  const selectLaserPreset = useOpticsStore((s) => s.selectLaserPreset);
  const setApertureMode = useOpticsStore((s) => s.setApertureMode);
  const setSlitWidth = useOpticsStore((s) => s.setSlitWidth);
  const setSlitSpacing = useOpticsStore((s) => s.setSlitSpacing);
  const setScreenDistance = useOpticsStore((s) => s.setScreenDistance);
  const setPhotodetectorPosition = useOpticsStore((s) => s.setPhotodetectorPosition);
  const toggleLaser = useOpticsStore((s) => s.toggleLaser);
  const recordTrial = useOpticsStore((s) => s.recordTrial);
  const resetExperiment = useOpticsStore((s) => s.resetExperiment);

  const openInspector = useOpticsStore((s) => s.openInspector);
  const openReport = useOpticsStore((s) => s.openReport);
  const openProtocol = useOpticsStore((s) => s.openProtocol);

  const [isDockExpanded, setIsDockExpanded] = useState(true);

  const rgb = useMemo(() => {
    return OpticsEngine.getInstance().wavelengthToRgb(params.wavelengthNm);
  }, [params.wavelengthNm]);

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
            <Compass className="h-4 w-4 text-red-400" />
            <span className="text-sm font-bold text-white">
              Lab 202: Laser Wave Optics & Diffraction Studio
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={openProtocol}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
          >
            <BookOpen className="h-3.5 w-3.5 text-red-400" />
            <span>Protocol</span>
            <span className="rounded-full bg-red-500/20 px-1.5 py-0.2 text-[10px] font-bold text-red-300">
              {completedCount}/{workflowSteps.length}
            </span>
          </button>

          <button
            onClick={openInspector}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
          >
            <Activity className="h-3.5 w-3.5 text-sky-400" />
            <span>Waveform Inspector</span>
          </button>

          <button
            onClick={openReport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-red-600/20 transition hover:bg-red-500"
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
            className="group flex items-center gap-2 rounded-full border border-red-500/40 bg-slate-950/90 px-5 py-2 text-xs font-semibold text-white shadow-2xl backdrop-blur-md transition hover:border-red-400 hover:bg-slate-900"
          >
            <Sparkles className="h-3.5 w-3.5 text-red-400 transition group-hover:scale-110" />
            <span>Click to Roam Optics Lab • [Space] to Toggle Laser • Alt to Unlock</span>
          </button>
        </div>
      )}

      {/* ========================================================
          4. LIVE TELEMETRY STRIP (TOP RIGHT)
         ======================================================== */}
      <div className="pointer-events-auto absolute top-18 right-6 flex flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-950/85 p-3.5 backdrop-blur-md shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Optical Telemetry
          </span>
          <div className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full shadow-sm"
              style={{ backgroundColor: rgb.hex }}
            />
            <span className="font-mono text-xs font-bold text-white">
              {params.wavelengthNm} nm
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          <div>
            <span className="text-[10px] text-slate-500">Fringe Width (β)</span>
            <p className="font-mono font-bold text-white">
              {activeAnalysis.fringeWidthMm} mm
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">Central Max (W₀)</span>
            <p className="font-mono font-bold text-amber-400">
              {activeAnalysis.centralMaxWidthMm} mm
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">Detector Probe (Y)</span>
            <p className="font-mono font-bold text-sky-400">
              {params.photodetectorPositionMm} mm
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">Irradiance (I)</span>
            <p className="font-mono font-bold text-emerald-400">
              {params.isLaserOn ? `${activeAnalysis.irradianceAtDetector} mW/cm²` : "OFF"}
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
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                Precision Optical Rail Apparatus Controls
              </span>
              <span className="text-xs text-slate-400">
                Aperture:{" "}
                <strong className="text-white uppercase">
                  {params.apertureMode.replace("_", " ")}
                </strong>{" "}
                • Screen Distance: <strong className="text-white">{params.screenDistanceM} m</strong>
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
              {/* Column 1: Monochromatic Wavelength & Laser Presets */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Laser Wavelength (λ)</span>
                    <span className="font-mono font-bold" style={{ color: rgb.hex }}>
                      {params.wavelengthNm} nm
                    </span>
                  </div>
                  <input
                    type="range"
                    min="380"
                    max="750"
                    step="1"
                    value={params.wavelengthNm}
                    onChange={(e) => setWavelength(Number(e.target.value))}
                    className="w-full accent-red-500"
                  />
                </div>

                <div>
                  <span className="block text-[11px] text-slate-400 mb-1">Wavelength Presets</span>
                  <div className="grid grid-cols-3 gap-1">
                    {(["violet_405", "blue_450", "green_532", "yellow_589", "red_633", "deepred_680"] as Array<
                      LaserWavelengthPreset["id"]
                    >).map((pId) => {
                      const p = LASER_PRESETS[pId];
                      const isSelected = Math.abs(params.wavelengthNm - p.wavelengthNm) < 1.0;
                      return (
                        <button
                          key={pId}
                          onClick={() => selectLaserPreset(pId)}
                          className={`rounded border px-1.5 py-0.8 text-[10px] font-semibold transition ${
                            isSelected
                              ? "border-white bg-white/20 text-white font-bold"
                              : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
                          }`}
                        >
                          <span
                            className="inline-block h-1.5 w-1.5 rounded-full mr-1"
                            style={{ backgroundColor: p.colorHex }}
                          />
                          {p.wavelengthNm}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Column 2: Aperture Mode & Geometry */}
              <div className="space-y-3">
                <div>
                  <span className="block text-[11px] text-slate-400 mb-1">Aperture Configuration</span>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: "double_slit", label: "Double Slit" },
                        { id: "single_slit", label: "Single Slit" },
                        { id: "diffraction_grating", label: "Grating" },
                      ] as Array<{ id: ApertureMode; label: string }>
                    ).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setApertureMode(m.id)}
                        className={`rounded-lg border px-1.5 py-1 text-[10px] font-semibold transition ${
                          params.apertureMode === m.id
                            ? "border-red-500 bg-red-500/20 text-red-300"
                            : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Slit Width (a)</span>
                    <span className="font-mono font-bold text-amber-400">{params.slitWidthMm} mm</span>
                  </div>
                  <input
                    type="range"
                    min="0.02"
                    max="0.20"
                    step="0.005"
                    value={params.slitWidthMm}
                    onChange={(e) => setSlitWidth(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>

              {/* Column 3: Slit Separation & Screen Distance */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Slit Spacing (d)</span>
                    <span className="font-mono font-bold text-sky-400">
                      {params.apertureMode === "double_slit" ? `${params.slitSpacingMm} mm` : "N/A"}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.06"
                    max="0.60"
                    step="0.01"
                    disabled={params.apertureMode !== "double_slit"}
                    value={params.slitSpacingMm}
                    onChange={(e) => setSlitSpacing(Number(e.target.value))}
                    className={`w-full accent-sky-500 ${
                      params.apertureMode !== "double_slit" ? "opacity-40" : ""
                    }`}
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Screen Distance (D)</span>
                    <span className="font-mono font-bold text-emerald-400">{params.screenDistanceM} m</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="3.0"
                    step="0.1"
                    value={params.screenDistanceM}
                    onChange={(e) => setScreenDistance(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>

              {/* Column 4: Photodetector Scan & Action Buttons */}
              <div className="flex flex-col justify-between space-y-2">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Detector Scan (Y)</span>
                    <span className="font-mono font-bold text-sky-400">
                      {params.photodetectorPositionMm} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-30"
                    max="30"
                    step="0.5"
                    value={params.photodetectorPositionMm}
                    onChange={(e) => setPhotodetectorPosition(Number(e.target.value))}
                    className="w-full accent-sky-500"
                  />
                </div>

                <button
                  onClick={toggleLaser}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition shadow-lg ${
                    params.isLaserOn
                      ? "bg-red-600 text-white shadow-red-600/30 hover:bg-red-500"
                      : "border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <Power className="h-4 w-4" />
                  <span>{params.isLaserOn ? "LASER EMITTER ACTIVE" : "POWER ON LASER [Space]"}</span>
                </button>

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

