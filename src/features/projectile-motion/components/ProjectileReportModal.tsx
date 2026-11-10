"use client";

import React, { useMemo } from "react";
import {
  X,
  Award,
  Download,
  Printer,
  CheckCircle2,
  Calendar,
  Compass,
  Target,
  FileCheck,
} from "lucide-react";
import { useProjectileStore } from "../store/useProjectileStore";

export function ProjectileReportModal() {
  const isReportOpen = useProjectileStore((s) => s.isReportOpen);
  const closeReport = useProjectileStore((s) => s.closeReport);
  const flightHistory = useProjectileStore((s) => s.flightHistory);
  const workflowSteps = useProjectileStore((s) => s.workflowSteps);

  // Generate deterministic certificate ID
  const certificateId = useMemo(() => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "OPENLABS-PHYS-";
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }, []);

  const completedCount = workflowSteps.filter((s) => s.isCompleted).length;
  const bestScore = flightHistory.reduce(
    (max, trial) => Math.max(max, trial.summary.accuracyScore),
    0
  );
  const bullseyeHits = flightHistory.filter((t) => t.hitBullseye).length;

  if (!isReportOpen) return null;

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden print:max-h-none print:w-full print:border-none print:bg-white print:text-black">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4 print:border-b-2 print:border-slate-900 print:bg-white">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-400 print:bg-amber-100 print:text-amber-800">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white print:text-slate-900">
                Certified Ballistics & Kinematics Laboratory Report
              </h2>
              <p className="text-xs text-slate-400 print:text-slate-600">
                Department of Physics • OpenLabs Virtual Science Institute
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Certificate</span>
            </button>
            <button
              onClick={closeReport}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Report Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Certificate Badge Banner */}
          <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-slate-900 to-amber-500/10 p-6 text-center print:border-2 print:border-amber-600 print:bg-amber-50">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300 print:text-amber-900">
              <FileCheck className="h-3.5 w-3.5" />
              <span>OFFICIAL CERTIFIED LAB RECORD</span>
            </div>
            <h3 className="mt-3 text-2xl font-black tracking-tight text-white print:text-slate-900">
              PROJECTILE MOTION & BALLISTICS MASTERY
            </h3>
            <p className="mt-1 text-xs text-slate-400 print:text-slate-600">
              Certificate Serial:{" "}
              <span className="font-mono font-bold text-amber-400 print:text-amber-800">
                {certificateId}
              </span>
            </p>

            {/* Performance Metric Strip */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 print:border-slate-300 print:bg-white">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  Best Accuracy
                </span>
                <p className="mt-1 text-xl font-black text-amber-400 print:text-amber-700">
                  {bestScore.toFixed(1)}%
                </p>
                <span className="text-[10px] text-slate-500">Target proximity</span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 print:border-slate-300 print:bg-white">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  Total Launches
                </span>
                <p className="mt-1 text-xl font-black text-white print:text-slate-900">
                  {flightHistory.length}
                </p>
                <span className="text-[10px] text-slate-500">Ballistic trials</span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 print:border-slate-300 print:bg-white">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  Bullseyes Hit
                </span>
                <p className="mt-1 text-xl font-black text-emerald-400 print:text-emerald-700">
                  {bullseyeHits}
                </p>
                <span className="text-[10px] text-slate-500">Direct center strikes</span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 print:border-slate-300 print:bg-white">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  Protocol Completed
                </span>
                <p className="mt-1 text-xl font-black text-sky-400 print:text-sky-700">
                  {completedCount} / {workflowSteps.length}
                </p>
                <span className="text-[10px] text-slate-500">Required steps</span>
              </div>
            </div>
          </div>

          {/* Workflow Steps Record */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 print:border-slate-300 print:bg-white">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 print:text-slate-900 mb-3">
              Experimental Protocol Verification
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {workflowSteps.map((step) => (
                <div
                  key={step.id}
                  className={`flex items-start gap-2.5 rounded-lg border p-3 ${
                    step.isCompleted
                      ? "border-emerald-500/30 bg-emerald-500/5 print:border-emerald-600 print:bg-emerald-50"
                      : "border-slate-800 bg-slate-900/40 opacity-70 print:border-slate-300"
                  }`}
                >
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 mt-0.5 ${
                      step.isCompleted
                        ? "text-emerald-400 print:text-emerald-700"
                        : "text-slate-600 print:text-slate-400"
                    }`}
                  />
                  <div>
                    <span className="text-xs font-bold text-white print:text-slate-900">
                      {step.title}
                    </span>
                    <p className="text-[11px] text-slate-400 print:text-slate-600">
                      {step.targetGoal}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Flight Trials Log Table */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 print:border-slate-300 print:bg-white">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 print:text-slate-900 mb-3">
              Recorded Ballistic Flight Trials ({flightHistory.length} Total)
            </h4>

            {flightHistory.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                No firing trials recorded yet. Fire the cannon to capture experimental ballistic trials.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400 print:border-slate-400 print:text-slate-700">
                    <tr>
                      <th className="py-2 px-2 font-semibold">#</th>
                      <th className="py-2 px-2 font-semibold">Angle</th>
                      <th className="py-2 px-2 font-semibold">Speed</th>
                      <th className="py-2 px-2 font-semibold">Elev (y₀)</th>
                      <th className="py-2 px-2 font-semibold">Planet</th>
                      <th className="py-2 px-2 font-semibold">Air Drag</th>
                      <th className="py-2 px-2 font-semibold">Range</th>
                      <th className="py-2 px-2 font-semibold">Target</th>
                      <th className="py-2 px-2 font-semibold">Error</th>
                      <th className="py-2 px-2 font-semibold">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300 print:divide-slate-200 print:text-slate-800">
                    {flightHistory.slice(0, 8).map((trial) => (
                      <tr key={trial.id}>
                        <td className="py-2 px-2 font-mono font-bold text-amber-400">
                          #{trial.trialNumber}
                        </td>
                        <td className="py-2 px-2">{trial.params.angleDeg}°</td>
                        <td className="py-2 px-2">{trial.params.launchSpeed} m/s</td>
                        <td className="py-2 px-2">{trial.params.elevationHeight} m</td>
                        <td className="py-2 px-2">{trial.params.gravityPreset.name}</td>
                        <td className="py-2 px-2">
                          {trial.params.enableAirResistance ? "Active" : "Vacuum"}
                        </td>
                        <td className="py-2 px-2 font-semibold text-white print:text-black">
                          {trial.summary.actualRange} m
                        </td>
                        <td className="py-2 px-2">{trial.params.targetDistance} m</td>
                        <td className="py-2 px-2 text-slate-400">
                          {trial.summary.targetError.toFixed(2)} m
                        </td>
                        <td className="py-2 px-2">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              trial.hitBullseye
                                ? "bg-emerald-500/20 text-emerald-300"
                                : trial.hitTarget
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {trial.summary.accuracyScore}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/80 px-6 py-3 print:hidden">
          <span className="text-xs text-slate-400">
            OpenLabs Physical Sciences Certification Authority
          </span>
          <button
            onClick={closeReport}
            className="rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            Close Report
          </button>
        </div>
      </div>
    </div>
  );
}

