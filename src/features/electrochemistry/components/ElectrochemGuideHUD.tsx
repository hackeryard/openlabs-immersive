"use client";

import React from "react";
import { useElectrochemStore } from "../store/useElectrochemStore";
import { ELECTROCHEM_WORKFLOW_STEPS } from "../data/electrochemData";
import { BookOpen, CheckCircle2, ChevronRight, X, Info } from "lucide-react";

export function ElectrochemGuideHUD() {
  const isGuideOpen = useElectrochemStore((s) => s.isGuideOpen);
  const toggleGuide = useElectrochemStore((s) => s.toggleGuide);
  const stepIndex = useElectrochemStore((s) => s.stepIndex);
  const setStepIndex = useElectrochemStore((s) => s.setStepIndex);
  const advanceStep = useElectrochemStore((s) => s.advanceStep);
  const currentStep = useElectrochemStore((s) => s.currentStep);

  if (!isGuideOpen) return null;

  return (
    <div className="fixed top-16 right-6 z-40 w-96 rounded-3xl border border-emerald-500/40 bg-slate-950/95 p-5 shadow-2xl backdrop-blur-md text-slate-100 flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-emerald-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Electrochemistry Lab Protocol
          </h3>
        </div>
        <button
          type="button"
          onClick={toggleGuide}
          className="rounded-lg p-1 text-slate-400 hover:text-white transition"
          aria-label="Close Guide [G]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Progress Pill Bar */}
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>Step {stepIndex + 1} of {ELECTROCHEM_WORKFLOW_STEPS.length}</span>
        <span className="text-emerald-400 font-bold">
          {Math.round(((stepIndex + 1) / ELECTROCHEM_WORKFLOW_STEPS.length) * 100)}% Complete
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{
            width: `${((stepIndex + 1) / ELECTROCHEM_WORKFLOW_STEPS.length) * 100}%`,
          }}
        />
      </div>

      {/* Active Step Details */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 flex flex-col gap-2">
        <h4 className="text-xs font-bold text-white leading-snug">
          {currentStep.title}
        </h4>
        <p className="text-[11px] text-slate-300 leading-relaxed">
          {currentStep.instruction}
        </p>

        <div className="mt-2 rounded-xl border border-slate-800 bg-slate-900/80 p-2.5 flex items-start gap-2 text-[10px] text-slate-400">
          <Info className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
          <span>{currentStep.hint}</span>
        </div>
      </div>

      {/* Step List navigation */}
      <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
        {ELECTROCHEM_WORKFLOW_STEPS.map((s, idx) => {
          const isDone = idx < stepIndex;
          const isCurrent = idx === stepIndex;

          return (
            <button
              key={s.step}
              type="button"
              onClick={() => setStepIndex(idx)}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-[11px] transition cursor-pointer ${
                isCurrent
                  ? "border border-emerald-500/50 bg-emerald-500/10 text-white font-bold"
                  : isDone
                  ? "text-slate-400 hover:text-slate-200"
                  : "text-slate-600 hover:text-slate-400"
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                {isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                ) : (
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-mono font-bold flex-shrink-0 ${
                      isCurrent
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {idx + 1}
                  </span>
                )}
                <span className="truncate">{s.title.split(": ")[1] || s.title}</span>
              </div>
              <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            </button>
          );
        })}
      </div>

      {/* Advance Step Action Button */}
      {stepIndex < ELECTROCHEM_WORKFLOW_STEPS.length - 1 && (
        <button
          type="button"
          onClick={() => advanceStep()}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 text-xs font-bold text-white transition shadow-lg shadow-emerald-600/30 cursor-pointer"
        >
          <span>Next Protocol Step</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

