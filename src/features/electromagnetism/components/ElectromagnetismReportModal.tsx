"use client";

import React, { useMemo } from "react";
import {
  X,
  Award,
  Printer,
  FileCheck,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { useElectromagnetismStore } from "../store/useElectromagnetismStore";

export function ElectromagnetismReportModal() {
  const isReportOpen = useElectromagnetismStore((s) => s.isReportOpen);
  const closeReport = useElectromagnetismStore((s) => s.closeReport);
  const trials = useElectromagnetismStore((s) => s.trials);
  const workflowSteps = useElectromagnetismStore((s) => s.workflowSteps);
  const telemetry = useElectromagnetismStore((s) => s.telemetry);

  const certificateId = useMemo(() => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "OPENLABS-EM-";
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }, []);

  const completedCount = workflowSteps.filter((s) => s.isCompleted).length;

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
            <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-400 print:bg-blue-100 print:text-blue-800">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white print:text-slate-900">
                Certified Electromagnetic Induction Laboratory Report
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Certificate Banner */}
          <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-500/10 via-slate-900 to-blue-500/10 p-6 text-center print:border-2 print:border-blue-600 print:bg-blue-50">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-300 print:text-blue-900">
              <FileCheck className="h-3.5 w-3.5" />
              <span>OFFICIAL PHYSICS ACCREDITATION</span>
            </div>
            <h3 className="mt-3 text-2xl font-black tracking-tight text-white print:text-slate-900">
              FARADAY&apos;S LAW & ELECTROMAGNETIC INDUCTION MASTERY
            </h3>
            <p className="mt-1 text-xs text-slate-400 print:text-slate-600">
              Certificate Serial:{" "}
              <span className="font-mono font-bold text-blue-400 print:text-blue-800">
                {certificateId}
              </span>
            </p>

            {/* Performance Strip */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 print:border-slate-300 print:bg-white">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  Peak Induced EMF
                </span>
                <p className="mt-1 text-xl font-black text-sky-400 print:text-sky-700">
                  {telemetry.peakEmfV} V
                </p>
                <span className="text-[10px] text-slate-500">Maximum generated voltage</span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 print:border-slate-300 print:bg-white">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  Peak Power (P)
                </span>
                <p className="mt-1 text-xl font-black text-amber-400 print:text-amber-700">
                  {telemetry.electricalPowerW} W
                </p>
                <span className="text-[10px] text-slate-500">Delivered to load</span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 print:border-slate-300 print:bg-white">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  Recorded Trials
                </span>
                <p className="mt-1 text-xl font-black text-white print:text-slate-900">
                  {trials.length}
                </p>
                <span className="text-[10px] text-slate-500">Induction runs logged</span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 print:border-slate-300 print:bg-white">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  Protocol Completed
                </span>
                <p className="mt-1 text-xl font-black text-emerald-400 print:text-emerald-700">
                  {completedCount} / {workflowSteps.length}
                </p>
                <span className="text-[10px] text-slate-500">Required steps</span>
              </div>
            </div>
          </div>

          {/* Workflow Steps Record */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 print:border-slate-300 print:bg-white">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 print:text-slate-900 mb-3">
              Experimental Induction Protocol Verification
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

          {/* Recorded Trials Table */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 print:border-slate-300 print:bg-white">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 print:text-slate-900 mb-3">
              Recorded Induction Runs ({trials.length} Total)
            </h4>

            {trials.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                No trials logged yet. Click &quot;Record Trial&quot; in the bottom dock to save experimental data.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400 print:border-slate-400 print:text-slate-700">
                    <tr>
                      <th className="py-2 px-2 font-semibold">#</th>
                      <th className="py-2 px-2 font-semibold">Mode</th>
                      <th className="py-2 px-2 font-semibold">Coil Turns (N)</th>
                      <th className="py-2 px-2 font-semibold">Speed / RPM</th>
                      <th className="py-2 px-2 font-semibold">Iron Core</th>
                      <th className="py-2 px-2 font-semibold">Peak EMF</th>
                      <th className="py-2 px-2 font-semibold">Power (W)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300 print:divide-slate-200 print:text-slate-800">
                    {trials.slice(0, 8).map((trial) => (
                      <tr key={trial.id}>
                        <td className="py-2 px-2 font-mono font-bold text-blue-400">
                          #{trial.trialNumber}
                        </td>
                        <td className="py-2 px-2 uppercase">{trial.params.mode.replace("_", " ")}</td>
                        <td className="py-2 px-2">{trial.params.coil.turns} Turns</td>
                        <td className="py-2 px-2">
                          {trial.params.mode === "ac_dynamo"
                            ? `${trial.params.dynamoRpm} RPM`
                            : `${trial.params.magnetVelocityMs} m/s`}
                        </td>
                        <td className="py-2 px-2">
                          {trial.params.hasIronCore ? "Inserted (μ_r=25)" : "Air Core"}
                        </td>
                        <td className="py-2 px-2 font-bold text-white print:text-black">
                          {trial.telemetry.peakEmfV} V
                        </td>
                        <td className="py-2 px-2 text-amber-400">
                          {trial.telemetry.electricalPowerW} W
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
            className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Close Report
          </button>
        </div>
      </div>
    </div>
  );
}

