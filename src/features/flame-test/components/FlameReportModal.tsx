"use client";

import React, { useState } from "react";
import { useFlameTestStore } from "../store/useFlameTestStore";
import { SALT_SAMPLES } from "../data/flameTestData";
import { Award, CheckCircle2, XCircle, X, RotateCcw, Share2, Sparkles, BookOpen } from "lucide-react";

export function FlameReportModal() {
  const isReportModalOpen = useFlameTestStore((s) => s.isReportModalOpen);
  const closeReportModal = useFlameTestStore((s) => s.closeReportModal);
  const finalReport = useFlameTestStore((s) => s.finalReport);
  const submitReport = useFlameTestStore((s) => s.submitReport);
  const resetExperiment = useFlameTestStore((s) => s.resetExperiment);

  const [studentName, setStudentName] = useState<string>("");
  const [selectedCation, setSelectedCation] = useState<string>("Cu");

  if (!isReportModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReport(studentName || "OpenLabs Chemistry Scholar", selectedCation);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl border border-sky-500/30 bg-slate-900/95 p-6 shadow-2xl text-slate-100 flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Flame Spectroscopy Certification & Analytical Report
              </h2>
              <p className="text-xs text-slate-400">
                Quantitative Cation Identification & Spectroscopic Verification
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeReportModal}
            className="rounded-xl p-2 text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content: Form vs Certificate */}
        {!finalReport ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Student Investigator Name
                </label>
                <input
                  type="text"
                  placeholder="Enter your name or laboratory ID"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Identify Unknown Metal Cation (&apos;Sample X&apos;)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {[
                    { symbol: "Cu", name: "Copper(II)", color: "#10b981", flame: "Emerald Green" },
                    { symbol: "Sr", name: "Strontium", color: "#ef4444", flame: "Crimson Red" },
                    { symbol: "Ba", name: "Barium", color: "#84cc16", flame: "Apple Green" },
                    { symbol: "Na", name: "Sodium", color: "#facc15", flame: "Golden Yellow" },
                    { symbol: "K", name: "Potassium", color: "#c084fc", flame: "Lilac / Violet" },
                    { symbol: "Ca", name: "Calcium", color: "#f97316", flame: "Brick Red" },
                    { symbol: "Li", name: "Lithium", color: "#f43f5e", flame: "Carmine Red" },
                  ].map((cat) => (
                    <button
                      key={cat.symbol}
                      type="button"
                      onClick={() => setSelectedCation(cat.symbol)}
                      className={`p-3 rounded-xl border text-left transition flex flex-col gap-1 ${
                        selectedCation === cat.symbol
                          ? "bg-amber-500/20 border-amber-400 text-amber-200 shadow"
                          : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-sm font-bold text-white">{cat.symbol}²⁺/⁺</strong>
                        <div
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                      </div>
                      <span className="text-xs text-slate-300">{cat.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{cat.flame}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeReportModal}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition"
              >
                Back to Lab
              </button>
              <button
                type="submit"
                className="rounded-xl bg-amber-500 hover:bg-amber-400 px-6 py-2.5 text-xs font-bold text-slate-950 transition shadow-lg shadow-amber-500/20"
              >
                Submit Analytical Certification
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            {/* Certificate Card */}
            <div className="relative rounded-3xl border-2 border-amber-500/50 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-6 shadow-2xl text-center space-y-4 overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Award className="h-32 w-32 text-amber-400" />
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-xs font-mono text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                OpenLabs Laboratory Certificate of Competence
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-white tracking-wide">
                  Flame Emission Spectroscopy Certification
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Awarded to: <strong className="text-sky-300">{finalReport.studentName}</strong>
                </p>
              </div>

              {/* Identification result banner */}
              <div
                className={`rounded-2xl p-4 border flex items-center justify-between text-left ${
                  finalReport.isIdentificationCorrect
                    ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-200"
                    : "bg-amber-950/40 border-amber-500/50 text-amber-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  {finalReport.isIdentificationCorrect ? (
                    <CheckCircle2 className="h-8 w-8 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="h-8 w-8 text-amber-400 shrink-0" />
                  )}
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      {finalReport.isIdentificationCorrect
                        ? "Analytical Identification Verified"
                        : "Identification Inconclusive"}
                    </h4>
                    <p className="text-xs text-slate-300">
                      Identified Cation: <strong>{finalReport.identifiedCation}</strong> —{" "}
                      {finalReport.isIdentificationCorrect
                        ? "Matches ground truth spectral fingerprint."
                        : `Ground truth unknown was ${SALT_SAMPLES[finalReport.unknownSampleId]?.cation}.`}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-mono uppercase text-slate-400 block">Score</span>
                  <span className="text-2xl font-black font-mono text-white">
                    {finalReport.accuracyScore}%
                  </span>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <div className="rounded-xl bg-slate-900/80 p-3 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-sans">Tests Conducted</span>
                  <strong className="text-white text-sm">{finalReport.testedCount}</strong>
                </div>
                <div className="rounded-xl bg-slate-900/80 p-3 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-sans">Time Elapsed</span>
                  <strong className="text-white text-sm">{finalReport.completionTimeSec}s</strong>
                </div>
                <div className="rounded-xl bg-slate-900/80 p-3 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-sans">Certificate ID</span>
                  <strong className="text-amber-400 text-xs">{finalReport.certificateId}</strong>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => {
                  resetExperiment();
                }}
                className="rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 flex items-center gap-1.5 transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset & Test New Unknown
              </button>

              <button
                type="button"
                onClick={closeReportModal}
                className="rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2 text-xs font-bold text-white transition shadow-lg shadow-sky-600/20"
              >
                Close & Continue Lab
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
