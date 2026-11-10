"use client";

import React from "react";
import {
  CheckCircle2,
  Circle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Dna,
} from "lucide-react";
import { useMicroscopyStore } from "../store/useMicroscopyStore";

export function MicroscopyGuideHUD() {
  const isGuideOpen = useMicroscopyStore((s) => s.isGuideOpen);
  const toggleGuide = useMicroscopyStore((s) => s.toggleGuide);
  const workflowSteps = useMicroscopyStore((s) => s.workflowSteps);

  const completedCount = workflowSteps.filter((s) => s.isCompleted).length;
  const progressPercent = Math.round((completedCount / workflowSteps.length) * 100);

  return (
    <div className="pointer-events-auto absolute top-16 right-6 z-30 w-80 font-sans">
      <div className="rounded-2xl border border-slate-800/80 bg-slate-950/90 shadow-2xl backdrop-blur-md overflow-hidden">
        {/* Toggle Bar */}
        <button
          onClick={toggleGuide}
          className="flex w-full items-center justify-between border-b border-slate-800/80 px-4 py-3 text-left transition hover:bg-slate-900/60"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
              <Dna className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white">Cytology Curriculum</h3>
              <p className="text-[10px] text-slate-400">
                {completedCount} of {workflowSteps.length} Complete ({progressPercent}%)
              </p>
            </div>
          </div>
          {isGuideOpen ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-slate-900">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Collapsible Steps List */}
        {isGuideOpen && (
          <div className="max-h-80 space-y-2 overflow-y-auto p-3 text-xs">
            {workflowSteps.map((step) => (
              <div
                key={step.id}
                className={`rounded-xl border p-2.5 transition ${
                  step.isCompleted
                    ? "border-emerald-500/30 bg-emerald-950/20 text-slate-300"
                    : "border-slate-800 bg-slate-900/50 text-slate-400"
                }`}
              >
                <div className="flex items-start gap-2">
                  {step.isCompleted ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-600" />
                  )}
                  <div>
                    <h4 className={`font-semibold ${step.isCompleted ? "text-white" : "text-slate-300"}`}>
                      {step.title}
                    </h4>
                    <p className="mt-0.5 text-[11px] leading-tight text-slate-400">
                      {step.instruction}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

