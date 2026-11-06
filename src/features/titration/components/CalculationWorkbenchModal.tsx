"use client";

import React, { useState } from "react";
import { useTitrationStore } from "../store/useTitrationStore";
import { TitrationWorkflowManager } from "../services/TitrationWorkflowManager";
import {
  Calculator,
  X,
  CheckCircle2,
  HelpCircle,
  FlaskConical,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface CalculationWorkbenchModalProps {
  onClose: () => void;
}

export function CalculationWorkbenchModal({ onClose }: CalculationWorkbenchModalProps) {
  const submitCalculation = useTitrationStore((s) => s.submitCalculation);
  const trials = useTitrationStore((s) => s.trials);
  const manager = TitrationWorkflowManager.getInstance();

  // Compute mean titer from recorded trials
  const meanTiter =
    trials.length > 0
      ? trials.reduce((acc, t) => acc + t.titerVolume, 0) / trials.length
      : 25.0;

  const [titrantMolarity, setTitrantMolarity] = useState<number>(manager.standardTitrantConcentrationM);
  const [analyteVolume, setAnalyteVolume] = useState<number>(manager.aliquotVolumeML);
  const [titerVolume, setTiterVolume] = useState<number>(parseFloat(meanTiter.toFixed(2)));

  // Auto-calculated reference: (C1 * V1) / V2
  const theoreticalCalculatedMolarity = (titrantMolarity * titerVolume) / analyteVolume;

  const [studentMolarityInput, setStudentMolarityInput] = useState<string>(
    theoreticalCalculatedMolarity.toFixed(4)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const studentVal = parseFloat(studentMolarityInput);
    if (isNaN(studentVal) || studentVal <= 0) {
      alert("Please enter a positive numerical molarity.");
      return;
    }

    submitCalculation({
      titrantMolarity,
      analyteVolume,
      meanTiterVolume: titerVolume,
      calculatedAnalyteMolarity: studentVal,
    });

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
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-semibold text-sky-400">
                Stoichiometric Concentration Workbench
              </span>
              <h2 className="text-xl font-bold text-white mt-1">
                Standardization Molarity Calculation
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

        {/* Balanced Chemical Equation Banner */}
        <div className="mt-4 rounded-xl border border-sky-500/30 bg-slate-950/80 p-3 text-center">
          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
            Neutralization Reaction Equation (1:1 Stoichiometric Ratio)
          </span>
          <p className="mt-1 font-mono text-base font-bold text-sky-300">
            HCl (aq) + NaOH (aq) ──&gt; NaCl (aq) + H₂O (l)
          </p>
        </div>

        {/* Formula Derivation Card */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-4 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-white">
            <HelpCircle className="h-4 w-4 text-sky-400" />
            <span>Volumetric Neutralization Formula</span>
          </div>
          <p className="font-mono text-emerald-400 font-semibold text-sm">
            M₁ · V₁ = M₂ · V₂ &nbsp;⟹&nbsp; M(NaOH) = [M(HCl) · V(HCl)] / V(NaOH)
          </p>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Where M₁ is titrant concentration, V₁ is mean volume of HCl consumed at equivalence,
            and V₂ is the pipette volume of NaOH aliquot.
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {/* Standard Titrant Concentration (M) */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <label className="text-[10px] text-slate-400 block font-mono">
                C₁ (HCl Titrant)
              </label>
              <div className="mt-1 font-mono font-bold text-sm text-sky-400">
                {titrantMolarity.toFixed(3)} M
              </div>
              <span className="text-[10px] text-slate-500">Standardized</span>
            </div>

            {/* Analyte Aliquot Volume (mL) */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <label className="text-[10px] text-slate-400 block font-mono">
                V₂ (NaOH Aliquot)
              </label>
              <div className="mt-1 font-mono font-bold text-sm text-sky-400">
                {analyteVolume.toFixed(2)} mL
              </div>
              <span className="text-[10px] text-slate-500">Volumetric Pipette</span>
            </div>

            {/* Mean Titer Consumed (mL) */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <label className="text-[10px] text-slate-400 block font-mono">
                V₁ (Mean Titer)
              </label>
              <div className="mt-1 font-mono font-bold text-sm text-emerald-400">
                {titerVolume.toFixed(2)} mL
              </div>
              <span className="text-[10px] text-slate-500">From Burette Trials</span>
            </div>
          </div>

          {/* Student Calculated Molarity Input */}
          <div className="rounded-xl border border-sky-500/40 bg-sky-950/20 p-4">
            <label className="block text-xs font-semibold text-white mb-1.5">
              Your Calculated NaOH Molarity (mol / L):
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.0001"
                min="0.001"
                max="5.0"
                value={studentMolarityInput}
                onChange={(e) => setStudentMolarityInput(e.target.value)}
                className="w-full rounded-xl border border-sky-500/50 bg-slate-950 px-4 py-2.5 font-mono text-lg font-bold text-emerald-400 focus:outline-none focus:border-sky-400 shadow-inner"
                placeholder="0.1000"
                required
              />
              <span className="absolute right-4 top-3 font-mono text-xs font-bold text-slate-400">
                M (mol/L)
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
              Formula: ({titrantMolarity.toFixed(3)} M × {titerVolume.toFixed(2)} mL) ÷ {analyteVolume.toFixed(2)} mL
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-between border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow-lg flex items-center gap-2 cursor-pointer"
            >
              <span>Submit & Evaluate Report</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

