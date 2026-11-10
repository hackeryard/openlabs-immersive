"use client";

import React, { useMemo } from "react";
import {
  X,
  Activity,
  Layers,
  Sparkles,
  TrendingUp,
  Gauge,
  CheckCircle2,
} from "lucide-react";
import { useOpticsStore } from "../store/useOpticsStore";
import { OpticsEngine } from "../services/OpticsEngine";

export function WaveIntensityInspectorModal() {
  const isInspectorOpen = useOpticsStore((s) => s.isInspectorOpen);
  const closeInspector = useOpticsStore((s) => s.closeInspector);
  const params = useOpticsStore((s) => s.params);
  const activeAnalysis = useOpticsStore((s) => s.activeAnalysis);

  const rgb = useMemo(() => {
    return OpticsEngine.getInstance().wavelengthToRgb(params.wavelengthNm);
  }, [params.wavelengthNm]);

  if (!isInspectorOpen) return null;

  const samples = activeAnalysis.samples;

  // SVG dimensions
  const svgWidth = 640;
  const svgHeight = 260;
  const margin = { top: 20, right: 30, bottom: 35, left: 50 };
  const plotWidth = svgWidth - margin.left - margin.right;
  const plotHeight = svgHeight - margin.top - margin.bottom;

  const spanMm = 30.0;
  const scaleX = (yMm: number) => margin.left + ((yMm + spanMm) / (spanMm * 2)) * plotWidth;
  const scaleY = (intensity: number) => margin.top + plotHeight - intensity * plotHeight;

  // Net physical intensity curve
  const netIntensitySvgPath = samples
    .map(
      (p, idx) =>
        `${idx === 0 ? "M" : "L"} ${scaleX(p.yMm).toFixed(1)} ${scaleY(p.intensity).toFixed(1)}`
    )
    .join(" ");

  // Single-slit diffraction envelope curve
  const envelopeSvgPath = samples
    .map(
      (p, idx) =>
        `${idx === 0 ? "M" : "L"} ${scaleX(p.yMm).toFixed(1)} ${scaleY(p.envelopeIntensity).toFixed(1)}`
    )
    .join(" ");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-500/10 p-2 text-red-400">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Fraunhofer Diffraction & Wave Interference Inspector
              </h2>
              <p className="text-xs text-slate-400">
                Mathematical irradiance distribution I(y) across projection screen
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={closeInspector}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* 2D SVG Graph */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300">
                Normalized Irradiance I/I₀ vs Screen Position y (mm)
              </span>
              <div className="flex items-center gap-4 text-[11px]">
                <span className="flex items-center gap-1.5" style={{ color: rgb.hex }}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: rgb.hex }} />
                  Net Interference I(y)
                </span>
                <span className="flex items-center gap-1.5 text-amber-400">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  Diffraction Envelope sinc²(β)
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-auto select-none"
              >
                {/* Horizontal grid lines */}
                {[0, 0.25, 0.5, 0.75, 1.0].map((frac) => {
                  const yPos = scaleY(frac);
                  return (
                    <g key={`opt-y-${frac}`}>
                      <line
                        x1={margin.left}
                        y1={yPos}
                        x2={margin.left + plotWidth}
                        y2={yPos}
                        stroke="#1e293b"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={margin.left - 8}
                        y={yPos + 4}
                        fill="#64748b"
                        fontSize="10"
                        textAnchor="end"
                        fontFamily="monospace"
                      >
                        {frac.toFixed(2)}
                      </text>
                    </g>
                  );
                })}

                {/* Vertical grid lines */}
                {[-30, -20, -10, 0, 10, 20, 30].map((mm) => {
                  const xPos = scaleX(mm);
                  return (
                    <g key={`opt-x-${mm}`}>
                      <line
                        x1={xPos}
                        y1={margin.top}
                        x2={xPos}
                        y2={margin.top + plotHeight}
                        stroke="#1e293b"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={xPos}
                        y={margin.top + plotHeight + 18}
                        fill="#64748b"
                        fontSize="10"
                        textAnchor="middle"
                        fontFamily="monospace"
                      >
                        {mm}mm
                      </text>
                    </g>
                  );
                })}

                {/* Ground / Zero baseline */}
                <line
                  x1={margin.left}
                  y1={scaleY(0)}
                  x2={margin.left + plotWidth}
                  y2={scaleY(0)}
                  stroke="#475569"
                  strokeWidth="2"
                />

                {/* Single-Slit Diffraction Envelope (Orange Dashed) */}
                <path
                  d={envelopeSvgPath}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  opacity="0.8"
                />

                {/* Net Physical Intensity Curve */}
                <path
                  d={netIntensitySvgPath}
                  fill="none"
                  stroke={rgb.hex}
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>

          {/* KPI Analytics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
              <span className="text-[11px] font-medium text-slate-400">Fringe Width (β)</span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-bold text-white">
                  {activeAnalysis.fringeWidthMm}
                </span>
                <span className="text-xs text-slate-400">mm</span>
              </div>
              <span className="text-[10px] text-slate-500">β = λD / d</span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
              <span className="text-[11px] font-medium text-slate-400">Central Max Width (W₀)</span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-bold text-amber-400">
                  {activeAnalysis.centralMaxWidthMm}
                </span>
                <span className="text-xs text-slate-400">mm</span>
              </div>
              <span className="text-[10px] text-slate-500">W₀ = 2λD / a</span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
              <span className="text-[11px] font-medium text-slate-400">Missing Orders</span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-bold text-sky-400">
                  {activeAnalysis.missingOrders.length > 0
                    ? `m = ±${activeAnalysis.missingOrders.join(", ±")}`
                    : "None"}
                </span>
              </div>
              <span className="text-[10px] text-slate-500">d = m · a</span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
              <span className="text-[11px] font-medium text-slate-400">Irradiance at Probe</span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-bold text-emerald-400">
                  {activeAnalysis.irradianceAtDetector}
                </span>
                <span className="text-xs text-slate-400">mW/cm²</span>
              </div>
              <span className="text-[10px] text-slate-500">
                At y = {params.photodetectorPositionMm}mm
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/80 px-6 py-3">
          <span className="text-xs text-slate-400">
            OpenLabs Physical Optics Simulator • Monochromatic Coherence
          </span>
          <button
            onClick={closeInspector}
            className="rounded-lg bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
}

