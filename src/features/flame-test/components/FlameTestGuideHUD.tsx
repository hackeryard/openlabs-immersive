"use client";

import React, { useState } from "react";
import { useFlameTestStore } from "../store/useFlameTestStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import {
  Flame,
  ChevronDown,
  ChevronUp,
  X,
  HelpCircle,
  Eye,
  Award,
  Sparkles,
  Zap,
  RotateCcw,
  Sliders,
  CheckCircle2,
} from "lucide-react";

export function FlameTestGuideHUD() {
  const isGuideOpen = useFlameTestStore((s) => s.isGuideOpen);
  const toggleGuide = useFlameTestStore((s) => s.toggleGuide);
  const currentStep = useFlameTestStore((s) => s.currentStep);
  const stepIndex = useFlameTestStore((s) => s.stepIndex);
  const totalSteps = useFlameTestStore((s) => s.totalSteps);
  const advanceStep = useFlameTestStore((s) => s.advanceStep);
  const burner = useFlameTestStore((s) => s.burner);
  const wireLoop = useFlameTestStore((s) => s.wireLoop);
  const isLoopInFlame = useFlameTestStore((s) => s.isLoopInFlame);
  const isCobaltGlassEquipped = useFlameTestStore((s) => s.isCobaltGlassEquipped);
  const toggleCobaltGlass = useFlameTestStore((s) => s.toggleCobaltGlass);
  const openSpectroscope = useFlameTestStore((s) => s.openSpectroscope);
  const openReportModal = useFlameTestStore((s) => s.openReportModal);

  const equipAllPPE = useInventoryStore((s) => s.equipAllPPE);
  const setNotification = useInteractionStore((s) => s.setNotification);

  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  if (!isGuideOpen) return null;

  const progressPct = Math.round(((stepIndex + 1) / totalSteps) * 100);

  // Quick Action Handler for Step 1 PPE
  const handleEquipPPE = () => {
    equipAllPPE();
    setNotification("Equipped Flame-Retardant Lab Coat, Goggles, and Gloves.");
    setTimeout(() => {
      advanceStep();
    }, 150);
  };

  return (
    <div className="pointer-events-auto absolute top-20 left-4 z-30 max-w-sm w-full animate-in fade-in slide-in-from-left-4 duration-200">
      <div className="rounded-2xl border border-amber-500/40 bg-slate-950/92 shadow-2xl backdrop-blur-md overflow-hidden text-slate-200 transition-all">
        {/* Header bar */}
        <div
          className="flex items-center justify-between px-4 py-3 bg-slate-900/80 border-b border-slate-800 cursor-pointer select-none"
          onClick={() => setIsMinimized(!isMinimized)}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-400">
                  Flame Spectroscopy Guide
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {stepIndex + 1} / {totalSteps}
                </span>
              </div>
              <h3 className="text-xs font-extrabold text-amber-200 truncate max-w-[210px]">
                {currentStep.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMinimized(!isMinimized);
              }}
              className="rounded-lg p-1 text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label={isMinimized ? "Expand Guide" : "Collapse Guide"}
            >
              {isMinimized ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleGuide();
              }}
              className="rounded-lg p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
              aria-label="Close Guide [G]"
              title="Close Guide [G]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 w-full bg-slate-900">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-orange-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Card Body */}
        {!isMinimized && (
          <div className="p-4 space-y-3">
            {/* Instruction text */}
            <div className="rounded-xl bg-slate-900 border border-slate-700 p-3 shadow-inner">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-400 block mb-1">
                Current Protocol Objective:
              </span>
              <p className="text-xs font-semibold text-slate-100 leading-relaxed">
                {currentStep.instruction}
              </p>
            </div>

            {/* Hint Box */}
            {currentStep.hint && (
              <div className="rounded-xl border border-sky-500/40 bg-sky-950/30 p-3 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-sky-300">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Interactive Guidance:</span>
                </div>
                <p className="text-xs leading-relaxed text-sky-100 font-medium">
                  {currentStep.hint}
                </p>
              </div>
            )}

            {/* Live Burner & Wire Loop Status */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-sans text-[11px]">Burner State</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    burner.isLit
                      ? burner.airCollar === "open"
                        ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {burner.isLit
                    ? burner.airCollar === "open"
                      ? "ROARING BLUE (1500°C)"
                      : "SAFETY FLAME (800°C)"
                    : "EXTINGUISHED"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="rounded-lg bg-slate-950 p-1.5">
                  <span className="text-slate-400 block font-sans">Wire Loop</span>
                  <span className="text-white font-bold truncate block">
                    {wireLoop.coatedSalt
                      ? wireLoop.coatedSalt.name
                      : wireLoop.isClean
                      ? "Clean (HCl)"
                      : "Dirty (Needs HCl)"}
                  </span>
                </div>

                <div className="rounded-lg bg-slate-950 p-1.5">
                  <span className="text-slate-400 block font-sans">Flame Flare</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div
                      className="h-2.5 w-2.5 rounded-full border border-white/20 shrink-0"
                      style={{ backgroundColor: burner.currentActiveColor }}
                    />
                    <span className="text-white font-bold truncate">
                      {burner.activeCation ? `${burner.activeCation} Flare` : "Base Flame"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {currentStep.step === "safety_ppe" && (
                <button
                  type="button"
                  onClick={handleEquipPPE}
                  className="col-span-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 p-2.5 text-xs font-bold text-white transition flex items-center justify-center gap-2 shadow"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Equip Lab Coat, Goggles & Gloves
                </button>
              )}

              <button
                type="button"
                onClick={openSpectroscope}
                className="rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 p-2 text-xs font-semibold text-sky-300 flex items-center justify-center gap-1.5 transition"
                title="Open Handheld Spectroscope [S]"
              >
                <Eye className="h-3.5 w-3.5" />
                Spectroscope [S]
              </button>

              <button
                type="button"
                onClick={toggleCobaltGlass}
                className={`rounded-xl border p-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                  isCobaltGlassEquipped
                    ? "bg-indigo-600/30 border-indigo-400 text-indigo-200"
                    : "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300"
                }`}
                title="Toggle Cobalt Blue Glass Filter [C]"
              >
                <Sliders className="h-3.5 w-3.5" />
                Cobalt Glass [C]
              </button>

              <button
                type="button"
                onClick={openReportModal}
                className="col-span-2 rounded-xl bg-amber-500 hover:bg-amber-400 p-2 text-xs font-bold text-slate-950 flex items-center justify-center gap-1.5 transition shadow"
              >
                <Award className="h-3.5 w-3.5" />
                Identify Unknown & Submit Certificate
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
