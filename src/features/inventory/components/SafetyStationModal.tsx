"use client";

import React from "react";
import { useInventoryStore } from "../store/useInventoryStore";
import { SafetyManager } from "../services/SafetyManager";
import {
  ShieldCheck,
  ShieldAlert,
  Glasses,
  HandMetal,
  Shirt,
  X,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";

interface SafetyStationModalProps {
  onClose: () => void;
}

export function SafetyStationModal({ onClose }: SafetyStationModalProps) {
  const isLabCoatEquipped = useInventoryStore((s) => s.isLabCoatEquipped);
  const isGogglesEquipped = useInventoryStore((s) => s.isGogglesEquipped);
  const isGlovesEquipped = useInventoryStore((s) => s.isGlovesEquipped);
  const togglePPE = useInventoryStore((s) => s.togglePPE);
  const equipAllPPE = useInventoryStore((s) => s.equipAllPPE);
  const unequipAllPPE = useInventoryStore((s) => s.unequipAllPPE);

  const allEquipped = isLabCoatEquipped && isGogglesEquipped && isGlovesEquipped;

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-150"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative w-full max-w-xl rounded-2xl border border-emerald-500/40 bg-slate-900/95 p-6 shadow-2xl text-slate-200">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                Safety Station & PPE Post
              </span>
              <h2 className="text-xl font-bold text-white mt-1">Personal Protective Equipment</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status banner */}
        <div className="mt-4">
          {allEquipped ? (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-emerald-400" />
              <div>
                <p className="font-semibold text-white">Fully Protected</p>
                <p className="text-emerald-400/90">
                  All mandatory PPE is equipped. You are cleared to handle concentrated acid (0.100 M HCl) and caustic alkali (0.10 M NaOH).
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
              <AlertTriangle className="h-5 w-5 flex-shrink-0 text-amber-400" />
              <div>
                <p className="font-semibold text-white">PPE Incomplete</p>
                <p className="text-amber-300/90">
                  Handling corrosive or caustic reagents without proper safety goggles and nitrile barrier gloves is strictly prohibited.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* PPE Checklist Cards */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          {/* 1. Lab Coat */}
          <div
            onClick={() => togglePPE("lab_coat")}
            className={`cursor-pointer rounded-xl border p-3 text-center transition flex flex-col items-center justify-between ${
              isLabCoatEquipped
                ? "border-emerald-500/60 bg-emerald-950/20 text-white"
                : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700"
            }`}
          >
            <Shirt className={`h-7 w-7 mb-2 ${isLabCoatEquipped ? "text-emerald-400" : "text-slate-500"}`} />
            <h4 className="text-xs font-semibold">Laboratory Coat</h4>
            <p className="text-[10px] text-slate-400 mt-1">100% Cotton flame retardant</p>
            <button
              className={`mt-3 w-full rounded-lg py-1 text-[11px] font-semibold transition ${
                isLabCoatEquipped
                  ? "bg-emerald-500 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {isLabCoatEquipped ? "Equipped" : "Equip"}
            </button>
          </div>

          {/* 2. Safety Goggles */}
          <div
            onClick={() => togglePPE("safety_goggles")}
            className={`cursor-pointer rounded-xl border p-3 text-center transition flex flex-col items-center justify-between ${
              isGogglesEquipped
                ? "border-emerald-500/60 bg-emerald-950/20 text-white"
                : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700"
            }`}
          >
            <Glasses className={`h-7 w-7 mb-2 ${isGogglesEquipped ? "text-emerald-400" : "text-slate-500"}`} />
            <h4 className="text-xs font-semibold">Splash Goggles</h4>
            <p className="text-[10px] text-slate-400 mt-1">ANSI Z87.1 certified eye shield</p>
            <button
              className={`mt-3 w-full rounded-lg py-1 text-[11px] font-semibold transition ${
                isGogglesEquipped
                  ? "bg-emerald-500 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {isGogglesEquipped ? "Equipped" : "Equip"}
            </button>
          </div>

          {/* 3. Nitrile Gloves */}
          <div
            onClick={() => togglePPE("nitrile_gloves")}
            className={`cursor-pointer rounded-xl border p-3 text-center transition flex flex-col items-center justify-between ${
              isGlovesEquipped
                ? "border-emerald-500/60 bg-emerald-950/20 text-white"
                : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700"
            }`}
          >
            <HandMetal className={`h-7 w-7 mb-2 ${isGlovesEquipped ? "text-emerald-400" : "text-slate-500"}`} />
            <h4 className="text-xs font-semibold">Nitrile Gloves</h4>
            <p className="text-[10px] text-slate-400 mt-1">5-mil chemical barrier</p>
            <button
              className={`mt-3 w-full rounded-lg py-1 text-[11px] font-semibold transition ${
                isGlovesEquipped
                  ? "bg-emerald-500 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {isGlovesEquipped ? "Equipped" : "Equip"}
            </button>
          </div>
        </div>

        {/* Laboratory Protocol Notes */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-3 text-xs text-slate-400 space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-slate-300">
            <HelpCircle className="h-3.5 w-3.5 text-sky-400" />
            <span>Standard Operating Procedure (SOP)</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[11px]">
            <li>Always wear splash goggles when preparing or titrating strong acids or alkalis.</li>
            <li>In case of eye splash, immediately trigger the dual-stream eyewash basin for 15 minutes.</li>
            <li>Neutralize acid spills with sodium bicarbonate powder located in the spill kit.</li>
            <li>Never pour concentrated acids or indicators down the ordinary sink; use the waste carboy.</li>
          </ul>
        </div>

        {/* Footer Actions */}
        <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
          <button
            onClick={allEquipped ? unequipAllPPE : equipAllPPE}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition shadow ${
              allEquipped
                ? "border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
            }`}
          >
            {allEquipped ? "Unequip All PPE" : "Equip All PPE Gear"}
          </button>

          <button
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
          >
            Close [Esc]
          </button>
        </div>
      </div>
    </div>
  );
}

