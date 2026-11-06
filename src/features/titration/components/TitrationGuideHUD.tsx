"use client";

import React, { useState } from "react";
import { useTitrationStore } from "../store/useTitrationStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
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
  Sparkles,
} from "lucide-react";

export function TitrationGuideHUD() {
  const isGuideOpen = useTitrationStore((s) => s.isGuideOpen);
  const toggleGuide = useTitrationStore((s) => s.toggleGuide);
  const currentStep = useTitrationStore((s) => s.currentStep);
  const stepIndex = useTitrationStore((s) => s.stepIndex);
  const totalSteps = useTitrationStore((s) => s.totalSteps);
  const advanceStep = useTitrationStore((s) => s.advanceStep);
  const openMeniscusReader = useTitrationStore((s) => s.openMeniscusReader);
  const openCalculationModal = useTitrationStore((s) => s.openCalculationModal);
  const openReportModal = useTitrationStore((s) => s.openReportModal);
  const finalReport = useTitrationStore((s) => s.finalReport);

  const openSafetyModal = useInventoryStore((s) => s.openSafetyModal);

  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  if (!isGuideOpen) return null;

  const progressPct = Math.round(((stepIndex + 1) / totalSteps) * 100);

  const handleContextAction = () => {
    switch (currentStep.step) {
      case "safety_ppe":
        openSafetyModal();
        break;
      case "initial_reading":
        openMeniscusReader("initial");
        break;
      case "final_reading":
        openMeniscusReader("final");
        break;
      case "calculate_concentration":
        openCalculationModal();
        break;
      case "view_report":
        openReportModal();
        break;
      default:
        advanceStep();
        break;
    }
  };

  return (
    <div className="pointer-events-auto absolute top-20 left-4 z-30 max-w-sm w-full animate-in fade-in slide-in-from-left-4 duration-200">
      <div className="rounded-2xl border border-sky-500/40 bg-slate-950/90 shadow-2xl backdrop-blur-md overflow-hidden text-slate-200 transition-all">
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
              <h3 className="text-xs font-bold text-white truncate max-w-[210px]">
                {currentStep.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            className="rounded-lg p-1 text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label={isMinimized ? "Expand Guide" : "Collapse Guide"}
          >
            {isMinimized ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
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
            {/* Instruction text */}
            <p className="text-xs text-slate-300 leading-relaxed">
              {currentStep.instruction}
            </p>

            {/* Hint Box */}
            {currentStep.hint && (
              <div className="rounded-xl border border-sky-500/20 bg-sky-950/30 p-2.5 text-[11px] text-sky-300 space-y-1">
                <div className="flex items-center gap-1 font-semibold text-sky-200">
                  <HelpCircle className="h-3 w-3" />
                  <span>Lab Hint</span>
                </div>
                <p className="text-[11px] leading-tight text-slate-300">{currentStep.hint}</p>
              </div>
            )}

            {/* Target Apparatus badge if applicable */}
            {currentStep.targetApparatus && (
              <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-900 pt-2">
                <span>Target Apparatus:</span>
                <span className="font-mono text-emerald-400 font-semibold">
                  [{currentStep.targetApparatus}]
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              {/* Context Specific Action */}
              {currentStep.step === "safety_ppe" && (
                <button
                  type="button"
                  onClick={handleContextAction}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Access PPE Station</span>
                </button>
              )}

              {currentStep.step === "initial_reading" && (
                <button
                  type="button"
                  onClick={handleContextAction}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-sky-500 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 transition shadow cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  <span>Open Meniscus Reader [M]</span>
                </button>
              )}

              {currentStep.step === "final_reading" && (
                <button
                  type="button"
                  onClick={handleContextAction}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  <span>Record Final Reading [M]</span>
                </button>
              )}

              {currentStep.step === "calculate_concentration" && (
                <button
                  type="button"
                  onClick={handleContextAction}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow cursor-pointer"
                >
                  <Calculator className="h-4 w-4" />
                  <span>Stoichiometry Workbench [C]</span>
                </button>
              )}

              {(currentStep.step === "view_report" || finalReport) && (
                <button
                  type="button"
                  onClick={openReportModal}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow cursor-pointer"
                >
                  <Award className="h-4 w-4" />
                  <span>View Lab Certificate & Report</span>
                </button>
              )}

              {/* Check & Advance button (available for all steps) */}
              <button
                type="button"
                onClick={advanceStep}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Verify & Advance Step</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
