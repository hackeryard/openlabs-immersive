"use client";

import React, { useState } from "react";
import { useFlameTestStore } from "../store/useFlameTestStore";
import { SALT_SAMPLES } from "../data/flameTestData";
import { SaltSample } from "../types";
import { X, Eye, Sparkles, Sliders, Info, Zap } from "lucide-react";

export function SpectroscopeModal() {
  const isSpectroscopeOpen = useFlameTestStore((s) => s.isSpectroscopeOpen);
  const closeSpectroscope = useFlameTestStore((s) => s.closeSpectroscope);
  const burner = useFlameTestStore((s) => s.burner);
  const wireLoop = useFlameTestStore((s) => s.wireLoop);
  const isLoopInFlame = useFlameTestStore((s) => s.isLoopInFlame);

  const [referenceSaltId, setReferenceSaltId] = useState<string>("active");

  if (!isSpectroscopeOpen) return null;

  // Active emitting salt if loop is in flame
  const activeSalt: SaltSample | null =
    isLoopInFlame && wireLoop.coatedSalt ? wireLoop.coatedSalt : null;

  // Display salt based on reference selection
  const displayedSalt: SaltSample | null =
    referenceSaltId === "active"
      ? activeSalt
      : SALT_SAMPLES[referenceSaltId] || null;

  const minNM = 380;
  const maxNM = 740;
  const rangeNM = maxNM - minNM;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl rounded-3xl border border-sky-500/30 bg-slate-900/95 p-6 shadow-2xl text-slate-100 flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Handheld Optical Diffraction Spectroscope
                <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-xs font-mono text-sky-300 border border-sky-500/40">
                  {burner.isLit ? (activeSalt ? "EMITTING" : "BACKGROUND") : "DARK"}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Precision optical grating graticule (380 nm – 740 nm) for atomic line emission analysis
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeSpectroscope}
            className="rounded-xl p-2 text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close Spectroscope [P] or [Esc]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Optical Grating Eyepiece Simulation Viewport */}
        <div className="relative rounded-2xl bg-black border-2 border-slate-700 p-6 overflow-hidden shadow-inner flex flex-col items-center">
          {/* Eyepiece circular bezel simulation */}
          <div className="absolute inset-0 pointer-events-none rounded-2xl shadow-[inset_0_0_80px_rgba(0,0,0,0.95)]" />

          {/* Upper Info Banner */}
          <div className="w-full flex items-center justify-between text-xs font-mono text-slate-400 mb-4 z-10">
            <span className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              Target:{" "}
              <strong className="text-white">
                {displayedSalt
                  ? `${displayedSalt.name} (${displayedSalt.cationSymbol})`
                  : burner.isLit
                  ? "Unsalted Hydrocarbon Flame (Continuous Low Background)"
                  : "No Light Source (Burner Extinguished)"}
              </strong>
            </span>
            <span>Grating: 600 lines/mm</span>
          </div>

          {/* Spectrum Bar Container */}
          <div className="relative w-full h-28 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 flex flex-col justify-end">
            {/* Background Rainbow (Visible Spectrum) - dimmed if no active light */}
            <div
              className={`absolute inset-0 transition-opacity duration-300 ${
                burner.isLit ? (displayedSalt ? "opacity-15" : "opacity-40") : "opacity-5"
              }`}
              style={{
                background:
                  "linear-gradient(to right, #4c1d95, #3b82f6, #06b6d4, #10b981, #eab308, #f97316, #ef4444)",
              }}
            />

            {/* Render Discrete Emission Lines */}
            {burner.isLit &&
              displayedSalt &&
              displayedSalt.spectralLines.map((line, idx) => {
                const leftPct = ((line.wavelengthNM - minNM) / rangeNM) * 100;
                if (leftPct < 0 || leftPct > 100) return null;

                return (
                  <div
                    key={idx}
                    className="absolute top-0 bottom-0 pointer-events-none flex flex-col items-center animate-pulse"
                    style={{
                      left: `${leftPct}%`,
                      width: "3px",
                      transform: "translateX(-50%)",
                    }}
                  >
                    {/* Glowing Spectral Line */}
                    <div
                      className="w-full h-full shadow-[0_0_12px]"
                      style={{
                        backgroundColor: line.colorHex,
                        boxShadow: `0 0 10px ${line.colorHex}, 0 0 20px ${line.colorHex}`,
                        opacity: 0.2 + line.intensity * 0.8,
                      }}
                    />

                    {/* Wavelength tooltip/badge */}
                    <div
                      className="absolute top-1 rounded bg-slate-900/90 border border-slate-700 px-1 py-0.5 text-[9px] font-mono text-white whitespace-nowrap shadow"
                      style={{ color: line.colorHex }}
                    >
                      {line.wavelengthNM.toFixed(1)} nm
                    </div>
                  </div>
                );
              })}

            {/* Empty state overlay if dark */}
            {!burner.isLit && (
              <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-slate-500">
                Light slit dark — ignite Bunsen burner to view atomic emission lines
              </div>
            )}
          </div>

          {/* Graticule Scale Axis (380 nm - 740 nm) */}
          <div className="relative w-full h-8 mt-1 border-t border-slate-700 text-[10px] font-mono text-slate-400">
            {[400, 450, 500, 550, 600, 650, 700].map((nm) => {
              const leftPct = ((nm - minNM) / rangeNM) * 100;
              return (
                <div
                  key={nm}
                  className="absolute top-0 flex flex-col items-center -translate-x-1/2"
                  style={{ left: `${leftPct}%` }}
                >
                  <div className="h-2 w-px bg-slate-500" />
                  <span className="mt-0.5">{nm}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Spectral Data Card & Reference Selector */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Active Spectral Data */}
          <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-sky-400 font-bold block">
              Observed Emission Profile
            </span>
            {displayedSalt ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{displayedSalt.name}</span>
                  <span
                    className="font-mono text-xs px-2 py-0.5 rounded font-bold"
                    style={{
                      color: displayedSalt.flameColor,
                      backgroundColor: `${displayedSalt.flameColor}22`,
                      border: `1px solid ${displayedSalt.flameColor}55`,
                    }}
                  >
                    {displayedSalt.flameName}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {displayedSalt.emissionDescription}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {displayedSalt.spectralLines.map((line, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-slate-900 border border-slate-700 px-2 py-1 text-[11px] font-mono text-slate-200"
                    >
                      <strong style={{ color: line.colorHex }}>{line.wavelengthNM} nm</strong>{" "}
                      (int: {line.intensity})
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                No salt is actively emitting. Dip the nichrome wire loop into a salt dish and place it into the flame.
              </p>
            )}
          </div>

          {/* Reference Catalog Selector */}
          <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-sky-400 font-bold block">
              Reference Spectral Standards
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setReferenceSaltId("active")}
                className={`rounded-xl p-2 text-left border transition font-medium ${
                  referenceSaltId === "active"
                    ? "bg-sky-500/20 border-sky-400 text-sky-200"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                ● Active Flame
              </button>

              {Object.values(SALT_SAMPLES).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setReferenceSaltId(s.id)}
                  className={`rounded-xl p-2 text-left border transition truncate flex items-center gap-1.5 ${
                    referenceSaltId === s.id
                      ? "bg-sky-500/20 border-sky-400 text-sky-200"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  <div
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: s.flameColor }}
                  />
                  <span className="truncate">{s.name} ({s.cationSymbol})</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer controls */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <Info className="h-4 w-4 text-sky-400" />
            Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-white font-mono text-[10px]">P</kbd> or click Close to return to laboratory view.
          </span>
          <button
            type="button"
            onClick={closeSpectroscope}
            className="rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2 text-xs font-bold text-white transition shadow-lg shadow-sky-600/30"
          >
            Close Spectroscope
          </button>
        </div>
      </div>
    </div>
  );
}
