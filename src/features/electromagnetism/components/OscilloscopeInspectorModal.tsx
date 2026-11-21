"use client";

import React, { useMemo } from "react";
import {
  X,
  Activity,
  Layers,
  Sparkles,
  Zap,
  TrendingUp,
  Radio,
} from "lucide-react";
import { useElectromagnetismStore } from "../store/useElectromagnetismStore";

export function OscilloscopeInspectorModal() {
  const isInspectorOpen = useElectromagnetismStore((s) => s.isInspectorOpen);
  const closeInspector = useElectromagnetismStore((s) => s.closeInspector);
  const params = useElectromagnetismStore((s) => s.params);
  const telemetry = useElectromagnetismStore((s) => s.telemetry);

  if (!isInspectorOpen) return null;

  const samples = telemetry.waveformSamples;
  const peakV = Math.max(0.5, telemetry.peakEmfV * 1.2);

  // SVG dimensions
  const svgWidth = 640;
  const svgHeight = 260;
  const margin = { top: 20, right: 30, bottom: 35, left: 50 };
  const plotWidth = svgWidth - margin.left - margin.right;
  const plotHeight = svgHeight - margin.top - margin.bottom;

  const maxT = samples.length > 0 ? samples[samples.length - 1].tMs : 300;
  const scaleX = (tMs: number) => margin.left + (tMs / (maxT || 1)) * plotWidth;
  const scaleY = (volts: number) => margin.top + plotHeight / 2 - (volts / peakV) * (plotHeight / 2);

  // EMF Waveform Path (Cyan)
  const emfSvgPath = samples
    .map(
      (p, idx) =>
        `${idx === 0 ? "M" : "L"} ${scaleX(p.tMs).toFixed(1)} ${scaleY(p.emf).toFixed(1)}`
    )
    .join(" ");

  // Magnetic Flux Path (Amber)
  const maxFlux = Math.max(0.1, ...samples.map((s) => Math.abs(s.flux)));
  const scaleFluxY = (fluxMWb: number) =>
    margin.top + plotHeight / 2 - (fluxMWb / maxFlux) * (plotHeight / 2);

  const fluxSvgPath = samples
    .map(
      (p, idx) =>
        `${idx === 0 ? "M" : "L"} ${scaleX(p.tMs).toFixed(1)} ${scaleFluxY(p.flux).toFixed(1)}`
    )
    .join(" ");

  const vRms = Number((telemetry.peakEmfV * 0.707).toFixed(2));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-2 text-blue-400">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Digital Storage Oscilloscope (DSO) — Induction Waveform Trace
              </h2>
              <p className="text-xs text-slate-400">
                Real-time Faraday electromotive force ε(t) & flux linkage Φ_B(t)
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
          {/* DSO CRT Display Grid */}
          <div className="rounded-xl border-2 border-slate-800 bg-slate-950 p-4 shadow-inner">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300">
                Dual Trace: Channel 1 [ε Induced EMF (V)] • Channel 2 [Φ_B Flux (mWb)]
              </span>
              <div className="flex items-center gap-4 text-[11px]">
                <span className="flex items-center gap-1.5 text-sky-400">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  CH1: EMF ε(t)
                </span>
                <span className="flex items-center gap-1.5 text-amber-400">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  CH2: Flux Φ(t)
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-auto select-none"
              >
                {/* Oscilloscope Reticle Grid (Green phosphor style) */}
                {[-1.0, -0.5, 0, 0.5, 1.0].map((frac) => {
                  const yPos = margin.top + plotHeight / 2 - frac * (plotHeight / 2);
                  return (
                    <g key={`dso-y-${frac}`}>
                      <line
                        x1={margin.left}
                        y1={yPos}
                        x2={margin.left + plotWidth}
                        y2={yPos}
                        stroke="#134e4a"
                        strokeDasharray={frac === 0 ? "none" : "2 4"}
                        strokeWidth={frac === 0 ? "1.5" : "1"}
                      />
                      <text
                        x={margin.left - 8}
                        y={yPos + 4}
                        fill="#2dd4bf"
                        fontSize="10"
                        textAnchor="end"
                        fontFamily="monospace"
                      >
                        {(frac * peakV).toFixed(1)}V
                      </text>
                    </g>
                  );
                })}

                {/* Vertical time divisions */}
                {[0, 0.25, 0.5, 0.75, 1.0].map((frac) => {
                  const xPos = margin.left + frac * plotWidth;
                  return (
                    <g key={`dso-x-${frac}`}>
                      <line
                        x1={xPos}
                        y1={margin.top}
                        x2={xPos}
                        y2={margin.top + plotHeight}
                        stroke="#134e4a"
                        strokeDasharray="2 4"
                      />
                      <text
                        x={xPos}
                        y={margin.top + plotHeight + 16}
                        fill="#2dd4bf"
                        fontSize="10"
                        textAnchor="middle"
                        fontFamily="monospace"
                      >
                        {(frac * maxT).toFixed(0)}ms
                      </text>
                    </g>
                  );
                })}

                {/* Channel 2: Flux (Amber Dashed) */}
                <path
                  d={fluxSvgPath}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                  opacity="0.8"
                />

                {/* Channel 1: Induced EMF (Bright Cyan) */}
                <path
                  d={emfSvgPath}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>

          {/* Telemetry Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
              <span className="text-[11px] font-medium text-slate-400">Peak Voltage (V_pk)</span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-bold text-sky-400">
                  {telemetry.peakEmfV}
                </span>
                <span className="text-xs text-slate-400">V</span>
              </div>
              <span className="text-[10px] text-slate-500">
                RMS: {vRms} V
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
              <span className="text-[11px] font-medium text-slate-400">AC Frequency</span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-bold text-white">
                  {telemetry.frequencyHz}
                </span>
                <span className="text-xs text-slate-400">Hz</span>
              </div>
              <span className="text-[10px] text-slate-500">
                {params.mode === "ac_dynamo" ? `${params.dynamoRpm} RPM` : "Pulse Mode"}
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
              <span className="text-[11px] font-medium text-slate-400">Electrical Power (P)</span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-bold text-amber-400">
                  {telemetry.electricalPowerW}
                </span>
                <span className="text-xs text-slate-400">W</span>
              </div>
              <span className="text-[10px] text-slate-500">P = I² R_load</span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
              <span className="text-[11px] font-medium text-slate-400">Bulb Illumination</span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-bold text-emerald-400">
                  {(telemetry.bulbLuminosity * 100).toFixed(0)}%
                </span>
              </div>
              <span className="text-[10px] text-slate-500">Incandescent filament</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/80 px-6 py-3">
          <span className="text-xs text-slate-400">
            OpenLabs Virtual Oscilloscope • 50 MS/s Real-Time Sampling
          </span>
          <button
            onClick={closeInspector}
            className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Close Scope
          </button>
        </div>
      </div>
    </div>
  );
}

