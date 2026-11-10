"use client";

import React, { useMemo } from "react";
import { useElectrochemStore } from "../store/useElectrochemStore";
import { ElectrochemEngine } from "../services/ElectrochemEngine";
import { X, Sliders, Zap, Calculator, RotateCcw, ArrowRight } from "lucide-react";

export function NernstInspectorModal() {
  const isNernstModalOpen = useElectrochemStore((s) => s.isNernstModalOpen);
  const closeNernstModal = useElectrochemStore((s) => s.closeNernstModal);
  const leftCell = useElectrochemStore((s) => s.leftCell);
  const rightCell = useElectrochemStore((s) => s.rightCell);
  const setLeftConcentration = useElectrochemStore((s) => s.setLeftConcentration);
  const setRightConcentration = useElectrochemStore((s) => s.setRightConcentration);
  const liveVoltage = useElectrochemStore((s) => s.liveVoltage);

  const engine = useMemo(() => ElectrochemEngine.getInstance(), []);

  if (!isNernstModalOpen) return null;

  const anodeEl = leftCell.electrode!;
  const cathodeEl = rightCell.electrode!;

  const calc = engine.calculateCell(
    anodeEl,
    cathodeEl,
    leftCell.concentrationM,
    rightCell.concentrationM
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl rounded-3xl border border-emerald-500/30 bg-slate-900/95 p-6 shadow-2xl text-slate-100 flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Nernst Equation Concentration Inspector
                <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-xs font-mono text-emerald-300 border border-emerald-500/40">
                  {calc.nernstPotential.toFixed(3)} V
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Explore logarithmic cell potential shifts as ion concentration ratios vary
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeNernstModal}
            className="rounded-xl p-2 text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close Nernst Inspector [Esc]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Dynamic Formula Banner */}
        <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 font-mono text-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-emerald-400">
            <Calculator className="h-4 w-4" />
            <span>
              E<sub>cell</sub> = E°<sub>cell</sub> - (0.0592 / n) · log₁₀(Q)
            </span>
          </div>
          <div className="text-slate-300 text-[11px]">
            <span>
              Q = [{anodeEl.cationFormula}]<sup>{calc.nElectronsTransferred / anodeEl.nElectrons}</sup> / [{cathodeEl.cationFormula}]<sup>{calc.nElectronsTransferred / cathodeEl.nElectrons}</sup> ={" "}
              <strong className="text-white">{calc.reactionQuotientQ.toFixed(4)}</strong>
            </span>
          </div>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Anode Half-Cell (Left) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Anode Half-Cell (Oxidation)
                </span>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  {anodeEl.name} ({anodeEl.symbol})
                  <span className="text-xs font-mono text-amber-400">
                    E° = {anodeEl.standardReductionPotential > 0 ? "+" : ""}{anodeEl.standardReductionPotential.toFixed(3)} V
                  </span>
                </h3>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {leftCell.concentrationM.toFixed(3)} M
                </span>
              </div>
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1.5">
                [{anodeEl.cationFormula}] Molarity (0.001 M – 2.500 M)
              </label>
              <input
                type="range"
                min="0.001"
                max="2.5"
                step="0.005"
                value={leftCell.concentrationM}
                onChange={(e) => setLeftConcentration(parseFloat(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <div className="flex gap-2">
              {[0.001, 0.01, 0.1, 1.0].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLeftConcentration(preset)}
                  className={`px-2 py-1 rounded text-[10px] font-mono border transition ${
                    Math.abs(leftCell.concentrationM - preset) < 0.002
                      ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                      : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {preset} M
                </button>
              ))}
            </div>
          </div>

          {/* Cathode Half-Cell (Right) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Cathode Half-Cell (Reduction)
                </span>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  {cathodeEl.name} ({cathodeEl.symbol})
                  <span className="text-xs font-mono text-sky-400">
                    E° = {cathodeEl.standardReductionPotential > 0 ? "+" : ""}{cathodeEl.standardReductionPotential.toFixed(3)} V
                  </span>
                </h3>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-sky-400">
                  {rightCell.concentrationM.toFixed(3)} M
                </span>
              </div>
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1.5">
                [{cathodeEl.cationFormula}] Molarity (0.001 M – 2.500 M)
              </label>
              <input
                type="range"
                min="0.001"
                max="2.5"
                step="0.005"
                value={rightCell.concentrationM}
                onChange={(e) => setRightConcentration(parseFloat(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="flex gap-2">
              {[0.001, 0.01, 0.1, 1.0, 2.0].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRightConcentration(preset)}
                  className={`px-2 py-1 rounded text-[10px] font-mono border transition ${
                    Math.abs(rightCell.concentrationM - preset) < 0.002
                      ? "border-sky-500 bg-sky-500/20 text-sky-300"
                      : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {preset} M
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Thermodynamic Calculation Readout */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <span className="text-[10px] text-slate-400 block">E° Cell (Standard)</span>
            <span className="text-base font-mono font-bold text-white">
              {calc.standardCellPotential > 0 ? "+" : ""}{calc.standardCellPotential.toFixed(3)} V
            </span>
          </div>

          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3">
            <span className="text-[10px] text-emerald-300 block">E Cell (Nernst Shift)</span>
            <span className="text-base font-mono font-bold text-emerald-400">
              {calc.nernstPotential > 0 ? "+" : ""}{calc.nernstPotential.toFixed(3)} V
            </span>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <span className="text-[10px] text-slate-400 block">Gibbs Free Energy ΔG°</span>
            <span className="text-base font-mono font-bold text-amber-300">
              {calc.freeEnergyDeltaGkJ} kJ/mol
            </span>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <span className="text-[10px] text-slate-400 block">Thermodynamic State</span>
            <span
              className={`text-xs font-bold ${
                calc.isSpontaneous ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {calc.isSpontaneous ? "Spontaneous (Galvanic)" : "Non-spontaneous"}
            </span>
          </div>
        </div>

        {/* Footer controls */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={() => {
              setLeftConcentration(1.0);
              setRightConcentration(1.0);
            }}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset to Standard State (1.0 M)</span>
          </button>

          <button
            type="button"
            onClick={closeNernstModal}
            className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2 text-xs font-bold text-white transition shadow-lg shadow-emerald-600/30"
          >
            Apply & Return to Lab View
          </button>
        </div>
      </div>
    </div>
  );
}

