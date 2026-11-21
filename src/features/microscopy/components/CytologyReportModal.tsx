"use client";

import React, { useMemo } from "react";
import {
  X,
  FileText,
  Download,
  Trash2,
  CheckCircle2,
  Sparkles,
  Dna,
  Microscope,
} from "lucide-react";
import { useMicroscopyStore } from "../store/useMicroscopyStore";
import { SPECIMEN_SLIDES } from "../data/microscopyData";

export function CytologyReportModal() {
  const isOpen = useMicroscopyStore((s) => s.isReportOpen);
  const closeReport = useMicroscopyStore((s) => s.closeReport);
  const trials = useMicroscopyStore((s) => s.trials);
  const clearTrials = useMicroscopyStore((s) => s.clearTrials);
  const params = useMicroscopyStore((s) => s.params);
  const telemetry = useMicroscopyStore((s) => s.telemetry);

  const activeSpecimen = useMemo(
    () => SPECIMEN_SLIDES.find((s) => s.id === params.specimenId) || SPECIMEN_SLIDES[0],
    [params.specimenId]
  );

  const exportCSV = () => {
    if (trials.length === 0) return;
    const headers = [
      "Trial",
      "Timestamp",
      "Specimen",
      "Objective Power",
      "Total Magnification",
      "Effective NA",
      "Resolution Limit (um)",
      "Field of View (um)",
      "Depth of Field (um)",
      "Filter Mode",
      "Immersion Oil",
      "Notes",
    ];

    const rows = trials.map((t) => [
      t.trialNumber,
      new Date(t.timestamp).toISOString(),
      t.specimen.name,
      `${t.params.objective}x`,
      `${t.telemetry.totalMagnification}x`,
      t.telemetry.effectiveNA,
      t.telemetry.resolutionLimitUm,
      t.telemetry.fieldOfViewUm,
      t.telemetry.depthOfFieldUm,
      t.params.filterMode,
      t.params.hasImmersionOil ? "YES" : "NO",
      `"${t.notes.replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `cytology_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden font-sans">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Cytological Investigation & Microscopy Report
              </h2>
              <p className="text-xs text-slate-400">
                Department of Biology & Life Sciences • OpenLabs Immersive
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {trials.length > 0 && (
              <>
                <button
                  onClick={exportCSV}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Export CSV</span>
                </button>
                <button
                  onClick={clearTrials}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-rose-400 transition hover:bg-rose-950 hover:border-rose-700"
                  title="Clear Logged Observations"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
            <button
              onClick={closeReport}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 overflow-y-auto p-6">
          {/* Specimen Profile Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Active Specimen Profile
                </span>
                <h3 className="text-lg font-bold text-white mt-1">
                  {activeSpecimen.name} (<i>{activeSpecimen.scientificName}</i>)
                </h3>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20">
                {activeSpecimen.category.toUpperCase()} CYTOLOGY
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-300 leading-relaxed">
              {activeSpecimen.description}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div className="rounded-xl bg-slate-900 p-2.5 border border-slate-800">
                <span className="text-slate-400">Preparation Stain</span>
                <p className="mt-0.5 font-semibold text-slate-200">{activeSpecimen.stain}</p>
              </div>
              <div className="rounded-xl bg-slate-900 p-2.5 border border-slate-800">
                <span className="text-slate-400">Reference Dimensions</span>
                <p className="mt-0.5 font-mono font-semibold text-slate-200">
                  {activeSpecimen.referenceDimensionsMicrons.length} × {activeSpecimen.referenceDimensionsMicrons.width} µm
                </p>
              </div>
              <div className="rounded-xl bg-slate-900 p-2.5 border border-slate-800">
                <span className="text-slate-400">Optimal Focal Plane</span>
                <p className="mt-0.5 font-mono font-semibold text-slate-200">
                  {activeSpecimen.optimalFocusZUm} µm
                </p>
              </div>
              <div className="rounded-xl bg-slate-900 p-2.5 border border-slate-800">
                <span className="text-slate-400">Current Magnification</span>
                <p className="mt-0.5 font-mono font-semibold text-emerald-400">
                  {telemetry.totalMagnification}x
                </p>
              </div>
            </div>
          </div>

          {/* Optical Telemetry Matrix */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <span className="text-xs text-slate-400">Effective NA</span>
              <p className="mt-1 font-mono text-xl font-bold text-sky-400">
                {telemetry.effectiveNA.toFixed(2)}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {params.objective === 100 && params.hasImmersionOil
                  ? "Oil Immersion (n=1.515)"
                  : "Dry Air Interface"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <span className="text-xs text-slate-400">Resolution Limit (δ)</span>
              <p className="mt-1 font-mono text-xl font-bold text-emerald-400">
                {telemetry.resolutionLimitUm} µm
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Abbe Diffraction Barrier</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <span className="text-xs text-slate-400">Field of View</span>
              <p className="mt-1 font-mono text-xl font-bold text-amber-400">
                {telemetry.fieldOfViewUm} µm
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Eyepiece FN 20mm</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <span className="text-xs text-slate-400">Depth of Field</span>
              <p className="mt-1 font-mono text-xl font-bold text-purple-400">
                {telemetry.depthOfFieldUm} µm
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Focal Plane Thickness</p>
            </div>
          </div>

          {/* Organelle Catalog */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Resolved Cellular Structures & Organelles
            </span>
            <div className="mt-3 space-y-2">
              {activeSpecimen.organelles.map((organelle, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-2.5 border border-slate-800/80"
                >
                  <div>
                    <h4 className="text-xs font-bold text-white">{organelle.name}</h4>
                    <p className="text-[11px] text-slate-400">{organelle.description}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xs font-bold text-emerald-400">
                      ~{organelle.avgSizeMicrons} µm
                    </span>
                    <p className="text-[10px] text-slate-500">{organelle.stainAffinity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Logged Observations Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Recorded Observations ({trials.length})
            </span>

            {trials.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
                No observations logged yet. Open the Eyepiece Viewfinder and click &quot;Capture Snapshot&quot; to add data.
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 font-mono text-[11px] uppercase text-slate-400">
                    <tr>
                      <th className="pb-2">#</th>
                      <th className="pb-2">Specimen</th>
                      <th className="pb-2">Objective</th>
                      <th className="pb-2">Total Mag</th>
                      <th className="pb-2">Resolution</th>
                      <th className="pb-2">Mode</th>
                      <th className="pb-2">Immersion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 font-mono text-slate-300">
                    {trials.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-900/50">
                        <td className="py-2.5 font-bold text-emerald-400">{t.trialNumber}</td>
                        <td className="py-2.5 text-white font-sans">{t.specimen.name}</td>
                        <td className="py-2.5">{t.params.objective}x</td>
                        <td className="py-2.5 text-sky-400">{t.telemetry.totalMagnification}x</td>
                        <td className="py-2.5">{t.telemetry.resolutionLimitUm} µm</td>
                        <td className="py-2.5 uppercase">{t.params.filterMode.replace("_", " ")}</td>
                        <td className="py-2.5">
                          {t.params.hasImmersionOil ? (
                            <span className="text-emerald-400">YES</span>
                          ) : (
                            <span className="text-slate-500">NO</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

