"use client";

import React, { useState } from "react";
import { useElectrochemStore } from "../store/useElectrochemStore";
import { X, Award, CheckCircle2, ShieldCheck, Printer, RefreshCw } from "lucide-react";

export function ElectrochemReportModal() {
  const isReportModalOpen = useElectrochemStore((s) => s.isReportModalOpen);
  const closeReportModal = useElectrochemStore((s) => s.closeReportModal);
  const finalReport = useElectrochemStore((s) => s.finalReport);
  const submitReport = useElectrochemStore((s) => s.submitReport);
  const resetExperiment = useElectrochemStore((s) => s.resetExperiment);
  const leftCell = useElectrochemStore((s) => s.leftCell);
  const rightCell = useElectrochemStore((s) => s.rightCell);
  const liveVoltage = useElectrochemStore((s) => s.liveVoltage);

  const [studentName, setStudentName] = useState("Student Chemist");

  if (!isReportModalOpen) return null;

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    submitReport(studentName);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl border border-emerald-500/40 bg-slate-900/95 p-6 shadow-2xl text-slate-100 flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Electrochemistry Certification Report
              </h2>
              <p className="text-xs text-slate-400">
                Official laboratory record of standard electrode potential & Nernst analysis
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeReportModal}
            className="rounded-xl p-2 text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close Report [Esc]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* If no report yet, show generate form */}
        {!finalReport ? (
          <form onSubmit={handleGenerate} className="flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Investigator / Student Full Name
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Marie Curie"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
                <span className="text-slate-400 block text-[10px]">Anode (Oxidation)</span>
                <span className="font-bold text-white">{leftCell.electrode?.name}</span>
                <span className="block text-slate-400 text-[11px] font-mono">
                  Conc: {leftCell.concentrationM.toFixed(3)} M
                </span>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
                <span className="text-slate-400 block text-[10px]">Cathode (Reduction)</span>
                <span className="font-bold text-white">{rightCell.electrode?.name}</span>
                <span className="block text-slate-400 text-[11px] font-mono">
                  Conc: {rightCell.concentrationM.toFixed(3)} M
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-center">
              <span className="text-xs text-slate-400 block">Current Multimeter Terminal EMF</span>
              <span className="text-2xl font-mono font-bold text-emerald-400">
                {liveVoltage > 0 ? "+" : ""}{liveVoltage.toFixed(3)} V
              </span>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-xs font-bold text-white transition shadow-lg shadow-emerald-600/30 cursor-pointer"
            >
              Verify & Certify Experimental Results
            </button>
          </form>
        ) : (
          /* Official Certificate View */
          <div className="flex flex-col gap-5">
            {/* Certificate Header Banner */}
            <div className="rounded-2xl border-2 border-emerald-500/50 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-950 p-5 text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-300 border border-emerald-500/30 mb-2">
                <ShieldCheck className="h-3.5 w-3.5" />
                VERIFIED LABORATORY CERTIFICATION
              </div>
              <h3 className="text-base font-bold text-white">
                {finalReport.studentName}
              </h3>
              <p className="text-xs text-slate-400">
                OpenLabs Chemistry Department • Lab 103 Electrochemistry Certification
              </p>
              <p className="mt-1 font-mono text-[11px] text-emerald-400 font-bold">
                {finalReport.certificateId}
              </p>
            </div>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <span className="text-[10px] text-slate-400 block">Measured EMF</span>
                <span className="text-base font-mono font-bold text-emerald-400">
                  {finalReport.measuredEMF > 0 ? "+" : ""}{finalReport.measuredEMF.toFixed(3)} V
                </span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <span className="text-[10px] text-slate-400 block">Standard E° Cell</span>
                <span className="text-base font-mono font-bold text-white">
                  {finalReport.calculatedStandardEMF > 0 ? "+" : ""}{finalReport.calculatedStandardEMF.toFixed(3)} V
                </span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <span className="text-[10px] text-slate-400 block">Gibbs Free Energy</span>
                <span className="text-base font-mono font-bold text-amber-300">
                  {finalReport.deltaGkJ} kJ/mol
                </span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <span className="text-[10px] text-slate-400 block">Accuracy Score</span>
                <span className="text-base font-mono font-bold text-sky-400">
                  {finalReport.accuracyScore}%
                </span>
              </div>
            </div>

            {/* Cell Notation */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Standard IUPAC Cell Notation
              </span>
              <p className="font-mono text-xs text-emerald-300 break-all">
                {finalReport.cellNotation}
              </p>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={resetExperiment}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reset Experiment</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") window.print();
                }}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2 text-xs font-bold text-white transition shadow-lg shadow-emerald-600/30 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / Save Certificate</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

