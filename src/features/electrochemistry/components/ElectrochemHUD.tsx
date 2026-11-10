"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Award,
  Zap,
  Sliders,
  ShieldAlert,
  CheckCircle2,
  Unlock,
  Power,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useElectrochemStore } from "../store/useElectrochemStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { ElectrochemGuideHUD } from "./ElectrochemGuideHUD";
import { NernstInspectorModal } from "./NernstInspectorModal";
import { ElectrochemReportModal } from "./ElectrochemReportModal";

interface ElectrochemHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function ElectrochemHUD({ onLockPointer, isPointerLocked }: ElectrochemHUDProps) {
  const isCircuitSwitchClosed = useElectrochemStore((s) => s.isCircuitSwitchClosed);
  const toggleCircuitSwitch = useElectrochemStore((s) => s.toggleCircuitSwitch);
  const saltBridge = useElectrochemStore((s) => s.saltBridge);
  const toggleSaltBridge = useElectrochemStore((s) => s.toggleSaltBridge);
  const liveVoltage = useElectrochemStore((s) => s.liveVoltage);
  const openNernstModal = useElectrochemStore((s) => s.openNernstModal);
  const openReportModal = useElectrochemStore((s) => s.openReportModal);
  const toggleGuide = useElectrochemStore((s) => s.toggleGuide);
  const leftCell = useElectrochemStore((s) => s.leftCell);
  const rightCell = useElectrochemStore((s) => s.rightCell);

  const targetedObject = useInteractionStore((s) => s.targetedObject);
  const notification = useInteractionStore((s) => s.notification);
  const isLabCoatEquipped = useInventoryStore((s) => s.isLabCoatEquipped);
  const isGogglesEquipped = useInventoryStore((s) => s.isGogglesEquipped);
  const isGlovesEquipped = useInventoryStore((s) => s.isGlovesEquipped);

  const hasFullPPE = isLabCoatEquipped && isGogglesEquipped && isGlovesEquipped;

  return (
    <div className="pointer-events-none absolute inset-0 select-none overflow-hidden z-20 font-sans">
      {/* =========================================================================
          1. TOP NAVIGATION & EXPERIMENT CONTROLS
          ========================================================================= */}
      <header className="pointer-events-auto flex items-center justify-between border-b border-slate-800/80 bg-slate-950/85 px-6 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link
            href="/chemistry"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-emerald-400" />
            <span>Chemistry Corridor</span>
          </Link>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-emerald-400" />
            <span className="text-sm font-bold text-white">
              Lab 103: Electrochemistry & Galvanic Cells
            </span>
          </div>
        </div>

        {/* Live Voltage Pill */}
        <div className="hidden lg:flex items-center gap-3 rounded-full bg-slate-900/90 border border-slate-700 px-4 py-1.5 shadow-inner">
          <span className="text-[11px] text-slate-400 font-medium">Terminal EMF:</span>
          <span
            className={`font-mono text-sm font-bold ${
              liveVoltage > 0
                ? "text-emerald-400"
                : liveVoltage < 0
                ? "text-rose-400"
                : "text-slate-500"
            }`}
          >
            {liveVoltage > 0 ? "+" : ""}{liveVoltage.toFixed(3)} V
          </span>
          <span className="text-[10px] font-mono text-slate-400 border-l border-slate-800 pl-2">
            {leftCell.electrode?.symbol || "Zn"} | {rightCell.electrode?.symbol || "Cu"}
          </span>
        </div>

        {/* Right Tools & Buttons */}
        <div className="flex items-center gap-2">
          {/* Knife Switch Toggle */}
          <button
            type="button"
            onClick={toggleCircuitSwitch}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition backdrop-blur-md cursor-pointer ${
              isCircuitSwitchClosed
                ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-300"
                : "bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white"
            }`}
            title="Toggle Knife Switch [T]"
          >
            {isCircuitSwitchClosed ? (
              <ToggleRight className="h-4 w-4 text-emerald-400" />
            ) : (
              <ToggleLeft className="h-4 w-4" />
            )}
            <span>Switch [T]</span>
          </button>

          {/* Nernst Inspector */}
          <button
            type="button"
            onClick={openNernstModal}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition shadow backdrop-blur-md cursor-pointer"
            title="Open Nernst Concentration Inspector [N]"
          >
            <Sliders className="h-4 w-4" />
            <span>Nernst [N]</span>
          </button>

          {/* Protocol Guide */}
          <button
            type="button"
            onClick={toggleGuide}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-amber-300 transition shadow backdrop-blur-md cursor-pointer"
            title="Toggle Lab Protocol Guide [G]"
          >
            <BookOpen className="h-4 w-4" />
            <span>Guide [G]</span>
          </button>

          {/* Report Button */}
          <button
            type="button"
            onClick={openReportModal}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 text-xs font-bold transition shadow-md shadow-emerald-600/30 cursor-pointer"
            title="Open Report Certification [R]"
          >
            <Award className="h-4 w-4" />
            <span>Report [R]</span>
          </button>

          {/* PPE Badge */}
          <div
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold border backdrop-blur-md ${
              hasFullPPE
                ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
                : "bg-amber-950/60 border-amber-500/40 text-amber-300"
            }`}
          >
            {hasFullPPE ? <CheckCircle2 className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{hasFullPPE ? "PPE OK" : "NO PPE"}</span>
          </div>
        </div>
      </header>

      {/* =========================================================================
          2. CENTER RETICLE & CONTEXTUAL CROSSHAIR PROMPT
          ========================================================================= */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Reticle Dot */}
        <div
          className={`h-2.5 w-2.5 rounded-full border transition-all duration-150 ${
            targetedObject
              ? "scale-150 border-emerald-400 bg-emerald-400/40 shadow-[0_0_12px_rgba(16,185,129,0.8)]"
              : "border-white/50 bg-transparent"
          }`}
        />

        {/* Dynamic Context Card when pointing at objects */}
        {targetedObject && (
          <div className="mt-6 rounded-xl bg-slate-950/95 border border-slate-700 px-4 py-2.5 shadow-2xl backdrop-blur-md text-center max-w-sm animate-in fade-in zoom-in-95 duration-150">
            <h4 className="text-xs font-bold text-white tracking-wide">
              {targetedObject.name}
            </h4>

            <div className="flex items-center justify-center gap-2 mt-1.5 text-[11px] font-mono">
              {targetedObject.id === "door-exit" ? (
                <span className="rounded bg-emerald-600/90 border border-emerald-400 px-2 py-0.5 text-white font-bold">
                  [E] Exit to Chemistry Hallway
                </span>
              ) : targetedObject.id === "tool-knife-switch" ? (
                <span className="rounded bg-slate-800 border border-slate-700 px-2 py-0.5 text-amber-300 font-bold">
                  [Space / E / T] Toggle Knife Switch
                </span>
              ) : targetedObject.id.includes("salt-bridge") ? (
                <span className="rounded bg-slate-800 border border-slate-700 px-2 py-0.5 text-sky-300 font-bold">
                  [Space / E] Mount / Remove Salt Bridge
                </span>
              ) : targetedObject.id.includes("beaker") ? (
                <span className="rounded bg-slate-800 border border-slate-700 px-2 py-0.5 text-emerald-300 font-bold">
                  [Space / E] Inspect Molarity & Nernst Shift
                </span>
              ) : targetedObject.id.startsWith("rack-electrode-") ? (
                <span className="rounded bg-slate-800 border border-slate-700 px-2 py-0.5 text-amber-300 font-bold">
                  [Space / E] Equip Electrode to Cell
                </span>
              ) : (
                <span className="rounded bg-slate-800 border border-slate-700 px-2 py-0.5 text-slate-300 font-bold">
                  [E] Interact
                </span>
              )}
            </div>
          </div>
        )}

        {/* Click to Lock Pointer overlay if cursor is free */}
        {!isPointerLocked && (
          <div
            onClick={onLockPointer}
            className="pointer-events-auto absolute bottom-24 rounded-2xl bg-slate-900/95 border-2 border-emerald-500/60 px-6 py-3.5 shadow-2xl text-center cursor-pointer hover:bg-slate-800 transition"
          >
            <div className="flex items-center justify-center gap-2 text-emerald-300 text-sm font-bold">
              <Unlock className="h-4 w-4" />
              Click Viewport to Control First-Person Camera
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Use [W, A, S, D] to walk • Mouse to look • Hold [Alt] to free cursor
            </p>
          </div>
        )}
      </div>

      {/* =========================================================================
          3. NOTIFICATION TOAST
          ========================================================================= */}
      {notification && (
        <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 z-30">
          <div className="rounded-2xl border border-emerald-400/40 bg-slate-950/95 px-5 py-2.5 text-xs font-semibold text-emerald-200 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-150">
            {notification}
          </div>
        </div>
      )}

      {/* =========================================================================
          4. MODALS & SUB-COMPONENTS
          ========================================================================= */}
      <ElectrochemGuideHUD />
      <NernstInspectorModal />
      <ElectrochemReportModal />
    </div>
  );
}
