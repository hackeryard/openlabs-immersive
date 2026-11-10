"use client";

import React, { useEffect, useRef, useMemo } from "react";
import {
  X,
  Camera,
  Layers,
  ZoomIn,
  Sun,
  Eye,
  Sliders,
  Sparkles,
  Droplet,
  Info,
} from "lucide-react";
import { useMicroscopyStore } from "../store/useMicroscopyStore";
import { OBJECTIVE_LENSES, SPECIMEN_SLIDES } from "../data/microscopyData";
import { MicroscopyEngine } from "../services/MicroscopyEngine";
import { FilterMode, ObjectivePower } from "../types";

export function EyepieceViewfinderModal() {
  const isOpen = useMicroscopyStore((s) => s.isEyepieceOpen);
  const closeEyepiece = useMicroscopyStore((s) => s.closeEyepiece);

  const params = useMicroscopyStore((s) => s.params);
  const telemetry = useMicroscopyStore((s) => s.telemetry);
  const setObjective = useMicroscopyStore((s) => s.setObjective);
  const setCoarseFocus = useMicroscopyStore((s) => s.setCoarseFocus);
  const setFineFocus = useMicroscopyStore((s) => s.setFineFocus);
  const setStageX = useMicroscopyStore((s) => s.setStageX);
  const setStageY = useMicroscopyStore((s) => s.setStageY);
  const setLightIntensity = useMicroscopyStore((s) => s.setLightIntensity);
  const setCondenser = useMicroscopyStore((s) => s.setCondenser);
  const toggleImmersionOil = useMicroscopyStore((s) => s.toggleImmersionOil);
  const toggleReticle = useMicroscopyStore((s) => s.toggleReticle);
  const setFilterMode = useMicroscopyStore((s) => s.setFilterMode);
  const recordTrial = useMicroscopyStore((s) => s.recordTrial);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engine = useMemo(() => new MicroscopyEngine(), []);

  const activeSpecimen = useMemo(
    () => SPECIMEN_SLIDES.find((s) => s.id === params.specimenId) || SPECIMEN_SLIDES[0],
    [params.specimenId]
  );

  useEffect(() => {
    if (isOpen && canvasRef.current) {
      engine.renderEyepieceCanvas(canvasRef.current, params, telemetry);
    }
  }, [isOpen, params, telemetry, engine]);

  if (!isOpen) return null;

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md">
      <div className="relative flex max-h-[95vh] w-full max-w-5xl flex-col rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden font-sans">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Binocular Eyepiece Viewfinder
                </span>
                <span className="text-xs text-slate-500">•</span>
                <span className="text-xs text-slate-300 font-medium">
                  {activeSpecimen.name} ({activeSpecimen.scientificName})
                </span>
              </div>
              <p className="text-sm font-semibold text-white">
                {telemetry.totalMagnification}x Total Magnification • Abbe Resolution Limit: {telemetry.resolutionLimitUm} µm
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => recordTrial()}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
            >
              <Camera className="h-4 w-4" />
              <span>Capture Snapshot</span>
            </button>
            <button
              onClick={closeEyepiece}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Main Body: Viewfinder Canvas on left, controls on right */}
        <div className="grid flex-1 grid-cols-1 gap-6 p-6 md:grid-cols-12 overflow-y-auto">
          {/* Left Column: Eyepiece Circular View (7 cols) */}
          <div className="flex flex-col items-center justify-center md:col-span-7">
            <div className="relative flex items-center justify-center rounded-full p-2 bg-slate-950 shadow-2xl border-4 border-slate-800">
              <canvas
                ref={canvasRef}
                width={480}
                height={480}
                className="rounded-full shadow-inner cursor-grab active:cursor-grabbing"
              />

              {/* Optical Indicator Badges Over Viewfinder */}
              <div className="absolute top-6 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/80 px-3 py-1 font-mono text-[11px] font-bold text-emerald-400 border border-emerald-500/30 backdrop-blur">
                FOV: {telemetry.fieldOfViewUm} µm
              </div>

              {telemetry.isOptimalImage && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-emerald-950/90 px-3.5 py-1 text-[11px] font-bold text-emerald-300 border border-emerald-500/50 backdrop-blur">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Optimal Optical Focus</span>
                </div>
              )}
            </div>

            {/* Stage Navigation Mini D-pad */}
            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-400">Stage X-Y:</span>
              <button
                onClick={() => setStageX(params.stageXUm - 40)}
                className="rounded-lg bg-slate-800 px-2 py-1 text-xs font-mono text-slate-200 hover:bg-slate-700"
              >
                ◀ X-
              </button>
              <button
                onClick={() => setStageX(params.stageXUm + 40)}
                className="rounded-lg bg-slate-800 px-2 py-1 text-xs font-mono text-slate-200 hover:bg-slate-700"
              >
                X+ ▶
              </button>
              <button
                onClick={() => setStageY(params.stageYUm - 40)}
                className="rounded-lg bg-slate-800 px-2 py-1 text-xs font-mono text-slate-200 hover:bg-slate-700"
              >
                ▲ Y-
              </button>
              <button
                onClick={() => setStageY(params.stageYUm + 40)}
                className="rounded-lg bg-slate-800 px-2 py-1 text-xs font-mono text-slate-200 hover:bg-slate-700"
              >
                ▼ Y+
              </button>
              <button
                onClick={() => {
                  setStageX(0);
                  setStageY(0);
                }}
                className="rounded-lg bg-slate-800 px-2 py-1 text-xs text-slate-400 hover:bg-slate-700"
              >
                Center
              </button>
            </div>
          </div>

          {/* Right Column: Optics Calibration & Sliders (5 cols) */}
          <div className="space-y-4 md:col-span-5">
            {/* 1. Objective Power Turret */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Objective Turret
              </label>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {OBJECTIVE_LENSES.map((lens) => {
                  const isActive = params.objective === lens.power;
                  return (
                    <button
                      key={lens.power}
                      onClick={() => setObjective(lens.power as ObjectivePower)}
                      className={`flex flex-col items-center justify-center rounded-xl p-2.5 transition border ${
                        isActive
                          ? "border-emerald-500 bg-emerald-950/50 text-white"
                          : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                      }`}
                    >
                      <div
                        className="h-2 w-8 rounded-full mb-1.5"
                        style={{ backgroundColor: lens.colorRing }}
                      />
                      <span className="font-mono text-sm font-bold">{lens.power}x</span>
                      <span className="text-[10px] text-slate-400">NA {lens.na}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Coaxial Focus Knobs */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Focus Calibration
                </span>
                <span className={`font-mono text-xs font-bold ${telemetry.focusBlurScore <= 0.2 ? "text-emerald-400" : "text-amber-400"}`}>
                  Blur: {Math.round(telemetry.focusBlurScore * 100)}%
                </span>
              </div>

              {/* Coarse Focus Slider */}
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Coarse Focus</span>
                  <span className="font-mono text-slate-400">{params.coarseFocusUm} µm</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="5"
                  value={params.coarseFocusUm}
                  onChange={(e) => setCoarseFocus(Number(e.target.value))}
                  className="w-full accent-emerald-500 h-1.5 rounded-lg bg-slate-800 cursor-pointer"
                />
              </div>

              {/* Fine Focus Slider */}
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Fine Focus Micrometer</span>
                  <span className="font-mono text-slate-400">{params.fineFocusUm} µm</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={params.fineFocusUm}
                  onChange={(e) => setFineFocus(Number(e.target.value))}
                  className="w-full accent-sky-500 h-1.5 rounded-lg bg-slate-800 cursor-pointer"
                />
              </div>
            </div>

            {/* 3. Substage Condenser & Light Rheostat */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Köhler Illumination
                </span>
                <span className="font-mono text-xs text-slate-300">
                  Contrast: {Math.round(telemetry.contrastScore * 100)}%
                </span>
              </div>

              {/* LED Rheostat */}
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                    <span>LED Illuminator Lux</span>
                  </span>
                  <span className="font-mono text-slate-400">{params.lightIntensityPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={params.lightIntensityPercent}
                  onChange={(e) => setLightIntensity(Number(e.target.value))}
                  className="w-full accent-amber-500 h-1.5 rounded-lg bg-slate-800 cursor-pointer"
                />
              </div>

              {/* Iris Diaphragm */}
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5 text-slate-400" />
                    <span>Iris Diaphragm Aperture</span>
                  </span>
                  <span className="font-mono text-slate-400">{params.irisAperturePercent}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="1"
                  value={params.irisAperturePercent}
                  onChange={(e) => setCondenser(params.condenserHeightPercent, Number(e.target.value))}
                  className="w-full accent-slate-400 h-1.5 rounded-lg bg-slate-800 cursor-pointer"
                />
              </div>
            </div>

            {/* 4. Filter Modes & Toggles */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={toggleImmersionOil}
                className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition ${
                  params.hasImmersionOil
                    ? "border-amber-500 bg-amber-950/60 text-amber-300"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                }`}
              >
                <Droplet className="h-4 w-4" />
                <span>{params.hasImmersionOil ? "Oil Applied (n=1.515)" : "Apply Immersion Oil"}</span>
              </button>

              <button
                onClick={toggleReticle}
                className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition ${
                  params.reticleScaleEnabled
                    ? "border-emerald-500 bg-emerald-950/60 text-emerald-300"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                }`}
              >
                <Layers className="h-4 w-4" />
                <span>{params.reticleScaleEnabled ? "Reticle Ruler: ON" : "Reticle Ruler: OFF"}</span>
              </button>
            </div>

            {/* Filter Modes */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/50 p-1.5 text-xs">
              {(["brightfield", "darkfield", "fluorescence_gfp", "fluorescence_dapi"] as FilterMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setFilterMode(mode)}
                  className={`flex-1 rounded-lg py-1.5 font-medium transition text-[11px] ${
                    params.filterMode === mode
                      ? "bg-emerald-500 text-slate-950 font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {mode === "brightfield"
                    ? "Bright"
                    : mode === "darkfield"
                    ? "Dark"
                    : mode === "fluorescence_gfp"
                    ? "GFP"
                    : "DAPI"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

