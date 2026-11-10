"use client";

import React from "react";
import {
  X,
  BookOpen,
  CheckCircle2,
  Circle,
  ChevronRight,
  Target,
  Sparkles,
} from "lucide-react";
import { useProjectileStore } from "../store/useProjectileStore";

export function ProjectileGuideHUD() {
  const isProtocolOpen = useProjectileStore((s) => s.isProtocolOpen);
  const closeProtocol = useProjectileStore((s) => s.closeProtocol);
  const workflowSteps = useProjectileStore((s) => s.workflowSteps);

  if (!isProtocolOpen) return null;

  const completedCount = workflowSteps.filter((s) => s.isCompleted).length;

  return (
    <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-slate-800 bg-slate-950/95 p-6 shadow-2xl backdrop-blur-xl animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-amber-500/10 p-2 text-amber-400">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Experimental Protocol</h3>
            <p className="text-xs text-slate-400">
              Lab 201: Projectile Motion & Kinematics
            </p>
          </div>
        </div>

        <button
          onClick={closeProtocol}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="my-4">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
          <span>Overall Protocol Completion</span>
          <span className="font-bold text-amber-400">
            {completedCount} / {workflowSteps.length} Steps
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${(completedCount / workflowSteps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Steps List */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {workflowSteps.map((step) => (
          <div
            key={step.id}
            className={`rounded-xl border p-4 transition ${
              step.isCompleted
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-slate-800 bg-slate-900/40 hover:border-slate-700"
            }`}
          >
            <div className="flex items-start gap-3">
              {step.isCompleted ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-slate-600 mt-0.5" />
              )}
              <div className="flex-1">
                <h4
                  className={`text-xs font-bold ${
                    step.isCompleted ? "text-emerald-300" : "text-white"
                  }`}
                >
                  {step.title}
                </h4>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  {step.description}
                </p>
                <div className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 text-[11px] text-amber-300">
                  <span className="font-semibold text-slate-400">Objective: </span>
                  {step.targetGoal}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-800 pt-4 mt-2">
        <button
          onClick={closeProtocol}
          className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400"
        >
          Resume Experiment
        </button>
      </div>
    </div>
  );
}

