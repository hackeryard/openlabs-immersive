"use client";

import React, { useState } from "react";
import { useTitrationStore } from "../store/useTitrationStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { useSimulationStore } from "@/features/simulation/store/useSimulationStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  FlaskConical,
  Eye,
  Calculator,
  Award,
  ShieldCheck,
  Droplet,
  Play,
  Pause,
  FastForward,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";

export function TitrationGuideHUD() {
  const isGuideOpen = useTitrationStore((s) => s.isGuideOpen);
  const toggleGuide = useTitrationStore((s) => s.toggleGuide);
  const currentStep = useTitrationStore((s) => s.currentStep);
  const stepIndex = useTitrationStore((s) => s.stepIndex);
  const totalSteps = useTitrationStore((s) => s.totalSteps);
  const advanceStep = useTitrationStore((s) => s.advanceStep);
  const openMeniscusReader = useTitrationStore((s) => s.openMeniscusReader);
  const recordMeniscusReading = useTitrationStore((s) => s.recordMeniscusReading);
  const openCalculationModal = useTitrationStore((s) => s.openCalculationModal);
  const openReportModal = useTitrationStore((s) => s.openReportModal);
  const resetExperiment = useTitrationStore((s) => s.resetExperiment);
  const finalReport = useTitrationStore((s) => s.finalReport);

  const isLabCoatEquipped = useInventoryStore((s) => s.isLabCoatEquipped);
  const isGogglesEquipped = useInventoryStore((s) => s.isGogglesEquipped);
  const isGlovesEquipped = useInventoryStore((s) => s.isGlovesEquipped);
  const equipAllPPE = useInventoryStore((s) => s.equipAllPPE);
  const mountEquipment = useInventoryStore((s) => s.mountEquipment);
  const openSafetyModal = useInventoryStore((s) => s.openSafetyModal);

  const vesselMixtures = useSimulationStore((s) => s.vesselMixtures);
  const isStopcockOpen = useSimulationStore((s) => s.isStopcockOpen);
  const toggleStopcock = useSimulationStore((s) => s.toggleStopcock);
  const dispenseBurette = useSimulationStore((s) => s.dispenseBurette);
  const pipetteAnalyteToFlask = useSimulationStore((s) => s.pipetteAnalyteToFlask);
  const addIndicatorToFlask = useSimulationStore((s) => s.addIndicatorToFlask);
  const fillBuretteWithTitrant = useSimulationStore((s) => s.fillBuretteWithTitrant);
  const setNotification = useInteractionStore((s) => s.setNotification);

  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  if (!isGuideOpen) return null;

  const progressPct = Math.round(((stepIndex + 1) / totalSteps) * 100);

  // Live state helpers
  const flaskMixture = vesselMixtures["flask-conical-250"];
  const buretteMixture = vesselMixtures["burette-50"];
  const titrantDispensedML = Math.max(0, 50.0 - (buretteMixture?.volume ?? 50.0));
  const currentPH = flaskMixture?.pH ?? 13.0;
  const isEndpointReached = currentPH <= 8.5;

  // Step 1: Equip PPE and advance
  const handleEquipAllPPE = () => {
    equipAllPPE();
    setNotification("Equipped Lab Coat, Safety Goggles, and Nitrile Gloves.");
    setTimeout(() => {
      advanceStep();
    }, 150);
  };

  // Step 2: Auto-assemble apparatus
  const handleAssembleApparatus = () => {
    mountEquipment("burette-50", "stand-burette", "clamp");
    mountEquipment("flask-conical-250", "stand-burette", "base");
    setNotification("Assembled 50 mL Precision Burette and Conical Flask onto Retort Stand.");
    setTimeout(() => {
      advanceStep();
    }, 150);
  };

  // Step 3: Pipette analyte
  const handlePipette = () => {
    const ok = pipetteAnalyteToFlask();
    if (ok) {
      setNotification("Transferred 25.00 mL NaOH analyte into Conical Flask.");
      setTimeout(() => {
        advanceStep();
      }, 150);
    }
  };

  // Step 4: Add indicator
  const handleAddIndicator = () => {
    const ok = addIndicatorToFlask("phenolphthalein");
    if (ok) {
      setNotification("Added 3 drops Phenolphthalein indicator (alkaline pink color displayed).");
      setTimeout(() => {
        advanceStep();
      }, 150);
    }
  };

  // Step 5: Fill burette
  const handleFillBurette = () => {
    const ok = fillBuretteWithTitrant();
    if (ok) {
      setNotification("Filled Burette to 0.00 mL with standardized 0.100 M HCl titrant.");
      setTimeout(() => {
        advanceStep();
      }, 150);
    }
  };

  // Step 7: Fast forward near equivalence
  const handleFastForward = () => {
    const needed = Math.max(0, 24.0 - titrantDispensedML);
    if (needed > 0) {
      dispenseBurette(needed);
      setNotification(`Fast-forwarded: Dispensed ${needed.toFixed(1)} mL HCl near equivalence.`);
    }
  };

  return (
    <div className="pointer-events-auto absolute top-20 left-4 z-30 max-w-sm w-full animate-in fade-in slide-in-from-left-4 duration-200">
      <div className="rounded-2xl border border-sky-500/40 bg-slate-950/92 shadow-2xl backdrop-blur-md overflow-hidden text-slate-200 transition-all">
        {/* Header bar */}
        <div
          className="flex items-center justify-between px-4 py-3 bg-slate-900/80 border-b border-slate-800 cursor-pointer select-none"
          onClick={() => setIsMinimized(!isMinimized)}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <FlaskConical className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-sky-400">
                  Titration Guide
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {stepIndex + 1} / {totalSteps}
                </span>
              </div>
              <h3 className="text-xs font-extrabold text-sky-200 truncate max-w-[210px]">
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
              title="Close Guide [G] or [Esc]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 w-full bg-slate-900">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Collapsible Card Content */}
        {!isMinimized && (
          <div className="p-4 space-y-3">
            {/* Instruction text in high-contrast box */}
            <div className="rounded-xl bg-slate-900 border border-slate-700 p-3 shadow-inner">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-sky-400 block mb-1">
                Current Objective:
              </span>
              <p className="text-xs font-semibold text-slate-100 leading-relaxed">
                {currentStep.instruction}
              </p>
            </div>

            {/* Hint Box in high-contrast amber */}
            {currentStep.hint && (
              <div className="rounded-xl border border-amber-500/50 bg-amber-950/40 p-3 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-amber-300">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Protocol Guidance:</span>
                </div>
                <p className="text-xs leading-relaxed text-amber-100 font-medium">
                  {currentStep.hint}
                </p>
              </div>
            )}

            {/* Live Telemetry Banner for Step 7 (Titration Endpoint) */}
            {currentStep.step === "titrate_endpoint" && (
              <div className="rounded-xl border border-emerald-500/30 bg-slate-900/90 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Live Reaction Status</span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                      isEndpointReached
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-pink-500/20 text-pink-300 border border-pink-500/40"
                    }`}
                  >
                    {isEndpointReached ? "Equivalence Reached" : "Alkaline"}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                  <div className="rounded-lg bg-slate-950 p-1.5 text-center">
                    <span className="text-[9px] text-slate-400 block font-sans">Flask pH</span>
                    <span className="font-bold text-white">{currentPH.toFixed(2)}</span>
                  </div>
                  <div className="rounded-lg bg-slate-950 p-1.5 text-center">
                    <span className="text-[9px] text-slate-400 block font-sans">HCl Added</span>
                    <span className="font-bold text-sky-400">{titrantDispensedML.toFixed(2)} mL</span>
                  </div>
                  <div className="rounded-lg bg-slate-950 p-1.5 text-center flex flex-col items-center justify-center">
                    <span className="text-[9px] text-slate-400 block font-sans">Color</span>
                    <div
                      className="h-3 w-3 rounded-full border border-white/20 mt-0.5"
                      style={{ backgroundColor: flaskMixture?.color || "#f43f5e" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Target Apparatus badge */}
            {currentStep.targetApparatus && (
              <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-900 pt-2">
                <span>Target Apparatus:</span>
                <span className="font-mono text-emerald-400 font-semibold">
                  [{currentStep.targetApparatus}]
                </span>
              </div>
            )}

            {/* Direct Contextual Action Buttons */}
            <div className="space-y-2 pt-1">
              {/* STEP 1: SAFETY PPE */}
              {currentStep.step === "safety_ppe" && (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={handleEquipAllPPE}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Equip All PPE Gear & Proceed</span>
                  </button>

                  <button
                    type="button"
                    onClick={openSafetyModal}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 transition cursor-pointer"
                  >
                    <span>View Safety Eyewash Station</span>
                  </button>
                </div>
              )}

              {/* STEP 2: APPARATUS ASSEMBLY */}
              {currentStep.step === "apparatus_assembly" && (
                <button
                  type="button"
                  onClick={handleAssembleApparatus}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-sky-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition shadow cursor-pointer"
                >
                  <FlaskConical className="h-4 w-4" />
                  <span>Mount Burette & Flask onto Stand</span>
                </button>
              )}

              {/* STEP 3: PIPETTE ANALYTE */}
              {currentStep.step === "pipette_analyte" && (
                <button
                  type="button"
                  onClick={handlePipette}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-sky-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition shadow cursor-pointer"
                >
                  <FlaskConical className="h-4 w-4" />
                  <span>Transfer 25.00 mL NaOH into Flask</span>
                </button>
              )}

              {/* STEP 4: ADD INDICATOR */}
              {currentStep.step === "add_indicator" && (
                <button
                  type="button"
                  onClick={handleAddIndicator}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-pink-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-pink-400 transition shadow cursor-pointer"
                >
                  <Droplet className="h-4 w-4" />
                  <span>Add 3 Drops Phenolphthalein Indicator</span>
                </button>
              )}

              {/* STEP 5: FILL BURETTE */}
              {currentStep.step === "fill_burette" && (
                <button
                  type="button"
                  onClick={handleFillBurette}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow cursor-pointer"
                >
                  <FlaskConical className="h-4 w-4" />
                  <span>Fill Burette with 0.100 M HCl Titrant</span>
                </button>
              )}

              {/* STEP 6: INITIAL MENISCUS READING */}
              {currentStep.step === "initial_reading" && (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => openMeniscusReader("initial")}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-sky-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition shadow cursor-pointer"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Open Meniscus Reader [M]</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => recordMeniscusReading(0.00)}
                    className="w-full flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 transition cursor-pointer"
                  >
                    <span>Quick Record Initial: 0.00 mL</span>
                  </button>
                </div>
              )}

              {/* STEP 7: DROPWISE TITRATION TO ENDPOINT */}
              {currentStep.step === "titrate_endpoint" && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => dispenseBurette(0.05)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow cursor-pointer"
                    >
                      <Droplet className="h-3.5 w-3.5" />
                      <span>Dispense Drop [E]</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleStopcock}
                      className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition shadow cursor-pointer border ${
                        isStopcockOpen
                          ? "border-amber-500/50 bg-amber-500 text-slate-950"
                          : "border-sky-500/50 bg-sky-500/20 text-sky-300 hover:bg-sky-500/30"
                      }`}
                    >
                      {isStopcockOpen ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      <span>{isStopcockOpen ? "Stop Flow [T]" : "Flow [T]"}</span>
                    </button>
                  </div>

                  {titrantDispensedML < 23.5 && (
                    <button
                      type="button"
                      onClick={handleFastForward}
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-sky-500/30 bg-slate-900 py-1.5 text-xs font-medium text-sky-300 hover:bg-slate-800 transition cursor-pointer"
                    >
                      <FastForward className="h-3.5 w-3.5" />
                      <span>Fast-Forward Near Equivalence (24.0 mL)</span>
                    </button>
                  )}

                  {isEndpointReached && (
                    <button
                      type="button"
                      onClick={advanceStep}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow animate-pulse cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Endpoint Reached! Record Final Reading</span>
                    </button>
                  )}
                </div>
              )}

              {/* STEP 8: FINAL MENISCUS READING */}
              {currentStep.step === "final_reading" && (
                <button
                  type="button"
                  onClick={() => openMeniscusReader("final")}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  <span>Open Meniscus Reader [M]</span>
                </button>
              )}

              {/* STEP 9: CALCULATION WORKBENCH */}
              {currentStep.step === "calculate_concentration" && (
                <button
                  type="button"
                  onClick={openCalculationModal}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow cursor-pointer"
                >
                  <Calculator className="h-4 w-4" />
                  <span>Stoichiometry Workbench [C]</span>
                </button>
              )}

              {/* STEP 10: EXPERIMENT REPORT */}
              {(currentStep.step === "view_report" || finalReport) && (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={openReportModal}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow cursor-pointer"
                  >
                    <Award className="h-4 w-4" />
                    <span>View Lab Certificate & Report</span>
                  </button>

                  <button
                    type="button"
                    onClick={resetExperiment}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-1.5 text-xs font-medium text-amber-300 hover:bg-slate-800 transition cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset / Perform Another Trial</span>
                  </button>
                </div>
              )}

              {/* Universal Verify & Advance Button */}
              {currentStep.step !== "view_report" && (
                <button
                  type="button"
                  onClick={advanceStep}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 py-1.5 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Verify & Advance Step</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
