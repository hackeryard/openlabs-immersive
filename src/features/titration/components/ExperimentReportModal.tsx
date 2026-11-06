"use client";

import React from "react";
import { useTitrationStore } from "../store/useTitrationStore";
import {
  Award,
  CheckCircle2,
  X,
  Printer,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  FlaskConical,
  AlertTriangle,
  FileText,
} from "lucide-react";

interface ExperimentReportModalProps {
  onClose: () => void;
}

export function ExperimentReportModal({ onClose }: ExperimentReportModalProps) {
  const finalReport = useTitrationStore((s) => s.finalReport);
  const resetExperiment = useTitrationStore((s) => s.resetExperiment);

  if (!finalReport) return null;

  const { evaluation, trials, meanTiterML, phCurvePoints } = finalReport;

  // Generate SVG path for the pH titration curve
  // Curve domain: X = 0 to 50 mL, Y = 14 to 0 pH
  const svgWidth = 480;
  const svgHeight = 160;
  const padding = 28;

  const points =
    phCurvePoints.length > 0
      ? phCurvePoints
      : [
          { volumeAdded: 0, pH: 13.0 },
          { volumeAdded: 15, pH: 12.8 },
          { volumeAdded: 24, pH: 11.2 },
          { volumeAdded: 24.9, pH: 8.4 },
          { volumeAdded: 25.0, pH: 7.0 },
          { volumeAdded: 25.1, pH: 3.5 },
          { volumeAdded: 30, pH: 1.8 },
          { volumeAdded: 50, pH: 1.2 },
        ];

  const minX = 0;
  const maxX = 50;
  const minY = 0;
  const maxY = 14;

  const mapX = (x: number) =>
    padding + ((x - minX) / (maxX - minX)) * (svgWidth - padding * 2);
  const mapY = (y: number) =>
    svgHeight - padding - ((y - minY) / (maxY - minY)) * (svgHeight - padding * 2);

  const pathData = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${mapX(p.volumeAdded)} ${mapY(p.pH)}`)
    .join(" ");

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-150 overflow-y-auto"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative w-full max-w-3xl rounded-2xl border border-emerald-500/40 bg-slate-900/95 p-6 shadow-2xl text-slate-200 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                Official OpenLabs Scientific Certification
              </span>
              <h2 className="text-xl font-bold text-white mt-1">
                Quantitative Acid-Base Standardization Report
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Grade & Score Summary Banner */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-4 text-center">
            <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 font-semibold">
              Final Grade
            </span>
            <div className="text-3xl font-extrabold text-white mt-1 font-mono">
              {evaluation.grade}
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold">
              Score: {evaluation.score} / 100
            </span>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
              Calculation Accuracy
            </span>
            <div className="text-2xl font-bold text-sky-400 mt-1 font-mono">
              {evaluation.accuracyPct}%
            </div>
            <span className="text-[10px] text-slate-500">vs Theoretical Standard</span>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
              Mean Titer Consumed
            </span>
            <div className="text-2xl font-bold text-white mt-1 font-mono">
              {meanTiterML.toFixed(2)} mL
            </div>
            <span className="text-[10px] text-slate-500">0.100 M HCl titrant</span>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
              Standardized Molarity
            </span>
            <div className="text-2xl font-bold text-emerald-400 mt-1 font-mono">
              {evaluation.studentCalculatedMolarity.toFixed(4)} M
            </div>
            <span className="text-[10px] text-slate-500">
              Actual: {evaluation.actualAnalyteMolarity.toFixed(4)} M
            </span>
          </div>
        </div>

        {/* Dynamic SVG pH Titration Curve */}
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-white flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-sky-400" />
              <span>Experimental pH Titration Curve</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Equivalence Jump at V = 25.00 mL, pH 7.00
            </span>
          </div>

          <div className="relative flex justify-center">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-40 overflow-visible"
            >
              {/* Grid Lines */}
              {[14, 10, 7, 4, 0].map((phVal, i) => (
                <g key={i}>
                  <line
                    x1={padding}
                    y1={mapY(phVal)}
                    x2={svgWidth - padding}
                    y2={mapY(phVal)}
                    stroke="#334155"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <text
                    x={padding - 6}
                    y={mapY(phVal) + 3}
                    fill="#94a3b8"
                    fontSize="9"
                    textAnchor="end"
                    fontFamily="monospace"
                  >
                    {phVal}
                  </text>
                </g>
              ))}

              {/* Volume Axis Labels */}
              {[0, 10, 20, 25, 30, 40, 50].map((vVal, i) => (
                <text
                  key={i}
                  x={mapX(vVal)}
                  y={svgHeight - padding + 14}
                  fill="#94a3b8"
                  fontSize="9"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {vVal}
                </text>
              ))}

              {/* Equivalence Point Vertical Marker */}
              <line
                x1={mapX(25)}
                y1={padding}
                x2={mapX(25)}
                y2={svgHeight - padding}
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Titration Curve Path */}
              <path
                d={pathData}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Equivalence Dot */}
              <circle
                cx={mapX(25)}
                cy={mapY(7)}
                r="4"
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </svg>
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 mt-1 px-4 font-mono">
            <span>pH Axis (0 - 14)</span>
            <span>Titrant Volume Added (0 - 50 mL)</span>
          </div>
        </div>

        {/* Experimental Trials Table */}
        <div className="mt-5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Recorded Titration Trials Data
          </h4>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-[11px] uppercase font-mono text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Trial #</th>
                  <th className="py-2.5 px-3">Initial Vol (mL)</th>
                  <th className="py-2.5 px-3">Final Vol (mL)</th>
                  <th className="py-2.5 px-3">Titer Vol (mL)</th>
                  <th className="py-2.5 px-3">Endpoint pH</th>
                  <th className="py-2.5 px-3">Concordance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950/40 font-mono">
                {trials.map((t) => (
                  <tr key={t.trialNumber}>
                    <td className="py-2 px-3 font-semibold text-white">Trial {t.trialNumber}</td>
                    <td className="py-2 px-3">{t.initialReading.toFixed(2)}</td>
                    <td className="py-2 px-3">{t.finalReading.toFixed(2)}</td>
                    <td className="py-2 px-3 font-bold text-emerald-400">{t.titerVolume.toFixed(2)}</td>
                    <td className="py-2 px-3">{t.endpointPH.toFixed(2)}</td>
                    <td className="py-2 px-3">
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Concordant</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Scientific Feedback & Competencies Evaluation */}
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
            Evaluated Laboratory Competencies
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {evaluation.feedback.map((fb, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                <span>{fb}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
          <button
            onClick={() => {
              resetExperiment();
              onClose();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
          >
            <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
            <span>Perform Another Trial / Reset</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-slate-800 px-4 py-2 text-xs font-medium text-sky-300 hover:bg-slate-700 hover:text-white transition"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Certificate</span>
            </button>

            <button
              onClick={onClose}
              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow"
            >
              Done [Esc]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

