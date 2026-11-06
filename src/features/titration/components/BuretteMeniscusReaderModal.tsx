"use client";

import React, { useState } from "react";
import { useTitrationStore } from "../store/useTitrationStore";
import { useSimulationStore } from "@/features/simulation/store/useSimulationStore";
import {
  Eye,
  CheckCircle2,
  X,
  Sliders,
  HelpCircle,
  FlaskConical,
  Sparkles,
} from "lucide-react";

interface BuretteMeniscusReaderModalProps {
  onClose: () => void;
}

export function BuretteMeniscusReaderModal({ onClose }: BuretteMeniscusReaderModalProps) {
  const meniscusReadingType = useTitrationStore((s) => s.meniscusReadingType);
  const recordMeniscusReading = useTitrationStore((s) => s.recordMeniscusReading);

  const buretteMixture = useSimulationStore((s) => s.vesselMixtures["burette-50"]);
  // In a 50 mL burette, volume consumed = 50.0 - mixture.volume
  const currentActualVolumeDispensed = Math.max(0, 50.0 - (buretteMixture?.volume ?? 50.0));

  const [eyeLevel, setEyeLevel] = useState<number>(50); // 50% = perfectly aligned eye level
  const [readingInput, setReadingInput] = useState<string>(
    meniscusReadingType === "initial" ? "0.00" : currentActualVolumeDispensed.toFixed(2)
  );

  // Parallax error simulation: viewing from above or below shifts the apparent meniscus position
  const parallaxOffset = ((eyeLevel - 50) / 50) * 0.45; // up to +-0.45 mL visual distortion
  const apparentReading = Math.max(0, currentActualVolumeDispensed + parallaxOffset);

  const isEyeLevelCentered = Math.abs(eyeLevel - 50) <= 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(readingInput);
    if (isNaN(val) || val < 0 || val > 50) {
      alert("Please enter a valid volume reading between 0.00 mL and 50.00 mL.");
      return;
    }
    recordMeniscusReading(val);
    onClose();
  };

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-150"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative w-full max-w-2xl rounded-2xl border border-sky-500/40 bg-slate-900/95 p-6 shadow-2xl text-slate-200">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-semibold text-sky-400">
                Class A Volumetric Magnifier (±0.05 mL)
              </span>
              <h2 className="text-xl font-bold text-white mt-1">
                {meniscusReadingType === "initial"
                  ? "Record Initial Burette Reading"
                  : "Record Final Burette Reading"}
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

        {/* Parallax Magnifier Screen */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          {/* Virtual Magnifier Tube */}
          <div className="relative h-64 rounded-2xl border border-sky-500/40 bg-slate-950/90 overflow-hidden flex items-center justify-center shadow-inner">
            {/* Background grid markings */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:12px_12px] opacity-40" />

            {/* Burette Glass Column Cross Section */}
            <div className="relative w-28 h-56 border-x-2 border-sky-400/40 bg-sky-950/20 flex flex-col justify-between p-2">
              {/* Calibration Tick Lines (0.1 mL subdivisions) */}
              {[-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2].map((offset, i) => {
                const markVal = (apparentReading + offset).toFixed(1);
                const isMajor = Math.abs(offset % 1) < 0.1;
                return (
                  <div key={i} className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span className="w-6 text-right pr-1 font-semibold text-sky-300">
                      {isMajor ? markVal : ""}
                    </span>
                    <div
                      className={`h-[1.5px] bg-sky-400/80 ${isMajor ? "w-7" : "w-4"}`}
                    />
                  </div>
                );
              })}

              {/* Curved Concave Liquid Meniscus */}
              <div
                className="absolute inset-x-2 h-7 border-b-2 border-sky-300 rounded-b-[48%] bg-sky-400/30 backdrop-blur-sm transition-all duration-150 pointer-events-none"
                style={{
                  top: `calc(50% + ${parallaxOffset * 40}px)`,
                }}
              >
                {/* Meniscus bottom marker arrow */}
                <div className="absolute -left-3 bottom-0 w-2.5 h-[2px] bg-emerald-400" />
                <div className="absolute -right-3 bottom-0 w-2.5 h-[2px] bg-emerald-400" />
              </div>

              {/* Optical Sight Line */}
              <div className="absolute inset-x-0 top-1/2 h-[1px] bg-emerald-500/50 border-t border-dashed border-emerald-400/80 pointer-events-none" />
            </div>

            {/* Parallax Warning Badge if sight line skewed */}
            {!isEyeLevelCentered && (
              <div className="absolute bottom-2 inset-x-2 rounded-lg bg-amber-950/80 border border-amber-500/40 p-1.5 text-center text-[11px] text-amber-300">
                Parallax distortion active! Align eye level.
              </div>
            )}
            {isEyeLevelCentered && (
              <div className="absolute bottom-2 inset-x-2 rounded-lg bg-emerald-950/80 border border-emerald-500/40 p-1.5 text-center text-[11px] text-emerald-300 flex items-center justify-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Eye level aligned with bottom of meniscus</span>
              </div>
            )}
          </div>

          {/* Controls & Measurement Form */}
          <div className="space-y-4">
            {/* Eye Level Alignment Slider */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-300 flex items-center gap-1">
                  <Sliders className="h-3.5 w-3.5 text-sky-400" />
                  <span>Sight Angle (Avoid Parallax)</span>
                </span>
                <span className="font-mono text-[11px] text-sky-400">
                  {eyeLevel === 50 ? "0° (True Eye Level)" : `${eyeLevel - 50}° Skew`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={eyeLevel}
                onChange={(e) => setEyeLevel(Number(e.target.value))}
                className="w-full accent-sky-400 h-1.5 rounded-lg bg-slate-800 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>View from above</span>
                <button
                  type="button"
                  onClick={() => setEyeLevel(50)}
                  className="text-sky-400 hover:underline"
                >
                  Auto-Align Eye Level
                </button>
                <span>View from below</span>
              </div>
            </div>

            {/* Instructions box */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-slate-300">
                <HelpCircle className="h-3.5 w-3.5 text-sky-400" />
                <span>Scientific Reading Rule</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Always record the reading at the <strong>lowest point of the concave meniscus</strong>.
                Read to the nearest 0.05 mL subdivision.
              </p>
            </div>

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-white mb-1">
                  Recorded Burette Reading (mL):
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="50"
                    value={readingInput}
                    onChange={(e) => setReadingInput(e.target.value)}
                    className="w-full rounded-xl border border-sky-500/40 bg-slate-950 px-3.5 py-2 font-mono text-base font-bold text-emerald-400 focus:outline-none focus:border-sky-400 shadow-inner"
                    placeholder="0.00"
                    required
                  />
                  <span className="absolute right-3.5 top-2.5 font-mono text-xs text-slate-400">
                    mL
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Submit & Record Reading</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

