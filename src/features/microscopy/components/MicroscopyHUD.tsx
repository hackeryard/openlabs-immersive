"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Microscope,
  RotateCcw,
  FileText,
  Eye,
  Layers,
  Sparkles,
  Droplet,
  Compass,
} from "lucide-react";
import { useMicroscopyStore } from "../store/useMicroscopyStore";
import { SPECIMEN_SLIDES, OBJECTIVE_LENSES } from "../data/microscopyData";
import { EyepieceViewfinderModal } from "./EyepieceViewfinderModal";
import { CytologyReportModal } from "./CytologyReportModal";
import { MicroscopyGuideHUD } from "./MicroscopyGuideHUD";
import { SpecimenId, ObjectivePower } from "../types";

interface MicroscopyHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function MicroscopyHUD({ onLockPointer, isPointerLocked }: MicroscopyHUDProps) {
  const params = useMicroscopyStore((s) => s.params);
  const telemetry = useMicroscopyStore((s) => s.telemetry);
  const setSpecimen = useMicroscopyStore((s) => s.setSpecimen);
  const setObjective = useMicroscopyStore((s) => s.setObjective);
  const toggleImmersionOil = useMicroscopyStore((s) => s.toggleImmersionOil);
  const resetToDefaults = useMicroscopyStore((s) => s.resetToDefaults);
  const openEyepiece = useMicroscopyStore((s) => s.openEyepiece);
  const openReport = useMicroscopyStore((s) => s.openReport);
  const trials = useMicroscopyStore((s) => s.trials);

  const activeSpecimen = SPECIMEN_SLIDES.find((s) => s.id === params.specimenId) || SPECIMEN_SLIDES[0];

  return (
    <div className="pointer-events-none absolute inset-0 select-none overflow-hidden z-20 font-sans">
      {/* ========================================================
          1. TOP NAVIGATION / STATUS BAR
         ======================================================== */}
      <header className="pointer-events-auto flex items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-6 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link
            href="/biology"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Biology Corridor</span>
          </Link>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2">
            <Microscope className="h-4 w-4 text-emerald-400" />
            <span className="text-sm font-bold text-white">
              Lab 301: Cellular Microscopy & Cytology
            </span>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
              ACTIVE
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={resetToDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
            title="Reset focus and parameters"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
            <span>Reset</span>
          </button>

          <button
            onClick={openReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
          >
            <FileText className="h-3.5 w-3.5 text-emerald-400" />
            <span>Lab Report ({trials.length})</span>
          </button>
        </div>
      </header>

      {/* Guide HUD */}
      <MicroscopyGuideHUD />

      {/* ========================================================
          2. BOTTOM SCIENTIFIC CONTROL DOCK
         ======================================================== */}
      <footer className="pointer-events-auto absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 rounded-3xl border border-slate-700/80 bg-slate-950/95 px-6 py-3.5 shadow-2xl backdrop-blur-md">
        {/* Specimen Selector Tabs */}
        <div className="flex items-center gap-1.5 border-r border-slate-800 pr-4">
          <span className="text-[11px] font-bold uppercase text-slate-400 mr-1">
            Slide:
          </span>
          {SPECIMEN_SLIDES.map((s) => (
            <button
              key={s.id}
              onClick={() => setSpecimen(s.id)}
              className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                params.specimenId === s.id
                  ? "bg-emerald-500 text-slate-950 shadow-md font-bold"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {s.name.split(" ")[0]}
            </button>
          ))}
        </div>

        {/* Objective Power Turret Quick Toggle */}
        <div className="flex items-center gap-1.5 border-r border-slate-800 pr-4">
          <span className="text-[11px] font-bold uppercase text-slate-400 mr-1">
            Lens:
          </span>
          {OBJECTIVE_LENSES.map((lens) => (
            <button
              key={lens.power}
              onClick={() => setObjective(lens.power as ObjectivePower)}
              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold transition border ${
                params.objective === lens.power
                  ? "border-emerald-500 bg-emerald-950/60 text-white"
                  : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              <div
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: lens.colorRing }}
              />
              <span>{lens.power}x</span>
            </button>
          ))}
        </div>

        {/* Quick Optical Telemetry Badges */}
        <div className="flex items-center gap-3 border-r border-slate-800 pr-4 font-mono text-xs">
          <div>
            <span className="text-[10px] uppercase text-slate-400 block">Total Mag</span>
            <span className="font-bold text-sky-400">{telemetry.totalMagnification}x</span>
          </div>
          <div>
            <span className="text-[10px] uppercase text-slate-400 block">Resolution</span>
            <span className="font-bold text-emerald-400">{telemetry.resolutionLimitUm} µm</span>
          </div>
          <div>
            <span className="text-[10px] uppercase text-slate-400 block">Blur</span>
            <span className={`font-bold ${telemetry.focusBlurScore <= 0.2 ? "text-emerald-400" : "text-amber-400"}`}>
              {Math.round(telemetry.focusBlurScore * 100)}%
            </span>
          </div>
        </div>

        {/* Big Prominent Action: Open Eyepiece Viewfinder */}
        <button
          onClick={openEyepiece}
          className="flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 active:scale-95"
        >
          <Eye className="h-4 w-4" />
          <span>Open Eyepiece Viewfinder</span>
        </button>
      </footer>

      {/* Crosshair */}
      {isPointerLocked && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative flex items-center justify-center">
            <div className="h-1.5 w-1.5 rounded-full bg-white/70 shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
            <div className="absolute h-6 w-6 rounded-full border border-white/20" />
          </div>
        </div>
      )}

      {/* Click-to-Play Overlay */}
      {!isPointerLocked && (
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm">
          <div className="max-w-md rounded-2xl border border-slate-700 bg-slate-900/95 p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
              <Microscope className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-white">
              Cellular Microscopy & Cytology Workstation
            </h2>
            <p className="mt-2 text-xs text-slate-300">
              Explore plant and animal cells under high-power optical magnification. Adjust coarse and fine focus, calibrate the Abbe condenser, and look down the oculars.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">W</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">A</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">S</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">D</span>
              <span>to Walk</span>
              <span className="mx-1">•</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">Mouse</span>
              <span>to Look</span>
            </div>
            <button
              onClick={onLockPointer}
              className="mt-6 w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 shadow-lg shadow-emerald-500/25"
            >
              Take Control [Click to Begin]
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <EyepieceViewfinderModal />
      <CytologyReportModal />
    </div>
  );
}

