"use client";

import React from "react";
import Link from "next/link";
import { useFlameTestStore } from "../store/useFlameTestStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { FlameTestGuideHUD } from "./FlameTestGuideHUD";
import { SpectroscopeModal } from "./SpectroscopeModal";
import { FlameReportModal } from "./FlameReportModal";
import {
  ArrowLeft,
  Flame,
  Eye,
  Sliders,
  Award,
  BookOpen,
  Lock,
  Unlock,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

interface FlameTestHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function FlameTestHUD({ onLockPointer, isPointerLocked }: FlameTestHUDProps) {
  const burner = useFlameTestStore((s) => s.burner);
  const wireLoop = useFlameTestStore((s) => s.wireLoop);
  const isLoopInFlame = useFlameTestStore((s) => s.isLoopInFlame);
  const isCobaltGlassEquipped = useFlameTestStore((s) => s.isCobaltGlassEquipped);
  const toggleCobaltGlass = useFlameTestStore((s) => s.toggleCobaltGlass);
  const openSpectroscope = useFlameTestStore((s) => s.openSpectroscope);
  const openReportModal = useFlameTestStore((s) => s.openReportModal);
  const toggleGuide = useFlameTestStore((s) => s.toggleGuide);

  const targetedObject = useInteractionStore((s) => s.targetedObject);
  const notification = useInteractionStore((s) => s.notification);

  const isLabCoatEquipped = useInventoryStore((s) => s.isLabCoatEquipped);
  const isGogglesEquipped = useInventoryStore((s) => s.isGogglesEquipped);
  const isGlovesEquipped = useInventoryStore((s) => s.isGlovesEquipped);
  const hasFullPPE = isLabCoatEquipped && isGogglesEquipped && isGlovesEquipped;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between overflow-hidden select-none">
      {/* ========================================================================= */}
      {/* 1. COBALT BLUE GLASS OPTICAL FILTER OVERLAY                               */}
      {/* ========================================================================= */}
      {isCobaltGlassEquipped && (
        <div className="absolute inset-0 z-10 pointer-events-none bg-indigo-950/45 mix-blend-multiply backdrop-contrast-125 transition-all duration-300">
          <div className="absolute inset-4 rounded-3xl border-4 border-indigo-400/40 shadow-[inset_0_0_120px_rgba(30,27,75,0.85)] pointer-events-none flex items-start justify-end p-6">
            <span className="rounded-xl bg-indigo-950/90 border border-indigo-500/40 px-3 py-1.5 text-xs font-mono font-bold text-indigo-300 shadow">
              [C] COBALT BLUE GLASS ACTIVE — ABSORBING 589nm Na FLARES
            </span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. TOP BAR                                                               */}
      {/* ========================================================================= */}
      <header className="pointer-events-auto flex items-center justify-between p-4 bg-gradient-to-b from-slate-950/80 to-transparent">
        {/* Left: Navigation back to Chemistry Hallway */}
        <div className="flex items-center gap-3">
          <Link
            href="/chemistry"
            className="flex items-center gap-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 px-3 py-2 text-xs font-semibold text-slate-200 transition shadow backdrop-blur-md"
          >
            <ArrowLeft className="h-4 w-4 text-sky-400" />
            <span>Chemistry Hallway</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-900/60 border border-slate-800 px-3 py-1.5 backdrop-blur-md">
            <div className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-bold text-white">Lab 102: Flame Spectroscopy</span>
          </div>
        </div>

        {/* Right: Quick Tool Buttons & PPE status */}
        <div className="flex items-center gap-2">
          {/* Guide toggle button */}
          <button
            type="button"
            onClick={toggleGuide}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 px-3 py-2 text-xs font-semibold text-amber-300 transition shadow backdrop-blur-md"
          >
            <BookOpen className="h-4 w-4" />
            <span>Guide [G]</span>
          </button>

          {/* Spectroscope Shortcut */}
          <button
            type="button"
            onClick={openSpectroscope}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 px-3 py-2 text-xs font-semibold text-sky-300 transition shadow backdrop-blur-md"
          >
            <Eye className="h-4 w-4" />
            <span>Spectroscope [S]</span>
          </button>

          {/* Cobalt Glass Shortcut */}
          <button
            type="button"
            onClick={toggleCobaltGlass}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition shadow backdrop-blur-md ${
              isCobaltGlassEquipped
                ? "bg-indigo-600/40 border-indigo-400 text-indigo-200"
                : "bg-slate-900/80 hover:bg-slate-800 border-slate-700 text-slate-300"
            }`}
          >
            <Sliders className="h-4 w-4" />
            <span>Cobalt Glass [C]</span>
          </button>

          {/* Report Button */}
          <button
            type="button"
            onClick={openReportModal}
            className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-2 text-xs font-bold transition shadow-lg shadow-amber-500/20"
          >
            <Award className="h-4 w-4" />
            <span>Report</span>
          </button>

          {/* PPE Badge */}
          <div
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold border backdrop-blur-md ${
              hasFullPPE
                ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
                : "bg-amber-950/60 border-amber-500/40 text-amber-300"
            }`}
          >
            {hasFullPPE ? <CheckCircle2 className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{hasFullPPE ? "PPE OK" : "NO PPE"}</span>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 3. CENTER CROSSHAIR & RETICLE                                            */}
      {/* ========================================================================= */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        {/* Reticle */}
        <div
          className={`h-3 w-3 rounded-full border-2 transition-all duration-150 ${
            targetedObject
              ? "scale-125 border-amber-400 bg-amber-400/40 shadow-[0_0_12px_rgba(251,191,36,0.8)]"
              : "border-white/50 bg-transparent"
          }`}
        />

        {/* Dynamic Context Card when pointing at objects */}
        {targetedObject && (
          <div className="mt-4 rounded-xl bg-slate-950/90 border border-slate-700 px-4 py-2 shadow-2xl backdrop-blur-md text-center max-w-sm animate-in fade-in zoom-in-95 duration-150">
            <h4 className="text-xs font-bold text-white tracking-wide">
              {targetedObject.name}
            </h4>

            <div className="flex items-center justify-center gap-2 mt-1.5 text-[11px] font-mono">
              {targetedObject.id === "apparatus-burner" ? (
                <>
                  <span className="rounded bg-slate-800 border border-slate-700 px-1.5 py-0.5 text-amber-300 font-bold">
                    [Space / E] {burner.isLit ? (isLoopInFlame ? "Remove Loop" : "Insert Loop") : "Ignite"}
                  </span>
                  <span className="rounded bg-slate-800 border border-slate-700 px-1.5 py-0.5 text-sky-300 font-bold">
                    [T] Air Collar
                  </span>
                </>
              ) : targetedObject.id === "beaker-hcl" ? (
                <span className="rounded bg-slate-800 border border-slate-700 px-1.5 py-0.5 text-emerald-300 font-bold">
                  [Space / E] Clean Loop in 6M HCl
                </span>
              ) : targetedObject.id.startsWith("dish-") ? (
                <span className="rounded bg-slate-800 border border-slate-700 px-1.5 py-0.5 text-amber-300 font-bold">
                  [Space / E] Coat Loop with Salt Crystals
                </span>
              ) : targetedObject.id === "door-exit" ? (
                <span className="rounded bg-sky-600/90 border border-sky-400 px-2 py-0.5 text-white font-bold">
                  [E] Exit to Chemistry Hallway
                </span>
              ) : (
                <span className="rounded bg-slate-800 border border-slate-700 px-1.5 py-0.5 text-slate-300 font-bold">
                  [E] Interact
                </span>
              )}
            </div>
          </div>
        )}

        {/* Click to Lock Pointer overlay if cursor is free */}
        {!isPointerLocked && (
          <div
            onClick={onLockPointer}
            className="pointer-events-auto absolute bottom-24 rounded-2xl bg-slate-900/95 border-2 border-amber-500/60 px-6 py-3.5 shadow-2xl text-center cursor-pointer hover:bg-slate-800 transition"
          >
            <div className="flex items-center justify-center gap-2 text-amber-300 text-sm font-bold">
              <Unlock className="h-4 w-4" />
              Click Viewport to Control First-Person Camera
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Use [W, A, S, D] to walk • Mouse to look • Hold [Alt] to free cursor
            </p>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 4. NOTIFICATION BANNER                                                   */}
      {/* ========================================================================= */}
      {notification && (
        <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 z-30">
          <div className="rounded-2xl border border-sky-400/40 bg-slate-950/95 px-5 py-2.5 text-xs font-semibold text-sky-200 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-150">
            {notification}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. MODALS & SUB-COMPONENTS                                               */}
      {/* ========================================================================= */}
      <FlameTestGuideHUD />
      <SpectroscopeModal />
      <FlameReportModal />
    </div>
  );
}
