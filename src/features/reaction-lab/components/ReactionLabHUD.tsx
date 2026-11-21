"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FlaskConical,
  Flame,
  RotateCw,
  Trash2,
  BookOpen,
  Sparkles,
  Thermometer,
  Scale,
  Gauge,
  LogOut,
  X,
  Search,
  Plus,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Layers,
} from "lucide-react";
import { useReactionLabStore } from "../store/useReactionLabStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import {
  PERIODIC_ELEMENTS,
  COMPOUND_REAGENTS,
  ELEMENT_BY_SYMBOL,
  REAGENT_BY_ID,
  EXPERIMENT_PRESETS,
} from "../data/chemistryDatabase";

interface ReactionLabHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function ReactionLabHUD({ onLockPointer, isPointerLocked }: ReactionLabHUDProps) {
  const router = useRouter();

  const vessel = useReactionLabStore((s) => s.vessel);
  const burner = useReactionLabStore((s) => s.burner);
  const stirrer = useReactionLabStore((s) => s.stirrer);
  const notebook = useReactionLabStore((s) => s.notebook);

  const isDispensaryOpen = useReactionLabStore((s) => s.isDispensaryOpen);
  const isNotebookOpen = useReactionLabStore((s) => s.isNotebookOpen);
  const isPresetModalOpen = useReactionLabStore((s) => s.isPresetModalOpen);

  const dispensaryTab = useReactionLabStore((s) => s.dispensaryTab);
  const selectedElementSymbol = useReactionLabStore((s) => s.selectedElementSymbol);
  const selectedReagentId = useReactionLabStore((s) => s.selectedReagentId);
  const dispenseAmount = useReactionLabStore((s) => s.dispenseAmount);
  const dispenseUnit = useReactionLabStore((s) => s.dispenseUnit);
  const dispenseConcentration = useReactionLabStore((s) => s.dispenseConcentration);

  const openDispensary = useReactionLabStore((s) => s.openDispensary);
  const closeDispensary = useReactionLabStore((s) => s.closeDispensary);
  const openNotebook = useReactionLabStore((s) => s.openNotebook);
  const closeNotebook = useReactionLabStore((s) => s.closeNotebook);
  const openPresetModal = useReactionLabStore((s) => s.openPresetModal);
  const closePresetModal = useReactionLabStore((s) => s.closePresetModal);

  const setDispensaryTab = useReactionLabStore((s) => s.setDispensaryTab);
  const selectElement = useReactionLabStore((s) => s.selectElement);
  const selectReagent = useReactionLabStore((s) => s.selectReagent);
  const setDispenseAmount = useReactionLabStore((s) => s.setDispenseAmount);
  const setDispenseUnit = useReactionLabStore((s) => s.setDispenseUnit);
  const setDispenseConcentration = useReactionLabStore((s) => s.setDispenseConcentration);

  const dispenseSelected = useReactionLabStore((s) => s.dispenseSelected);
  const pourWater = useReactionLabStore((s) => s.pourWater);
  const emptyVessel = useReactionLabStore((s) => s.emptyVessel);
  const toggleBurnerGas = useReactionLabStore((s) => s.toggleBurnerGas);
  const strikeIgnition = useReactionLabStore((s) => s.strikeIgnition);
  const setFlameType = useReactionLabStore((s) => s.setFlameType);
  const toggleStirrer = useReactionLabStore((s) => s.toggleStirrer);
  const setStirrerRpm = useReactionLabStore((s) => s.setStirrerRpm);
  const loadPreset = useReactionLabStore((s) => s.loadPreset);
  const materializeElementJar = useReactionLabStore((s) => s.materializeElementJar);

  const targetedObject = useInteractionStore((s) => s.targetedObject);
  const notification = useInteractionStore((s) => s.notification);
  const heldItem = useInteractionStore((s) => s.heldItem);

  const [elementCategoryFilter, setElementCategoryFilter] = useState<string>("all");
  const [reagentCategoryFilter, setReagentCategoryFilter] = useState<string>("all");
  const [reagentSearchQuery, setReagentSearchQuery] = useState("");

  const selectedElement = selectedElementSymbol ? ELEMENT_BY_SYMBOL.get(selectedElementSymbol) : null;
  const selectedReagent = selectedReagentId ? REAGENT_BY_ID.get(selectedReagentId) : null;

  // Filtered lists
  const filteredElements = PERIODIC_ELEMENTS.filter(
    (el) => elementCategoryFilter === "all" || el.category === elementCategoryFilter
  );

  const filteredReagents = COMPOUND_REAGENTS.filter((r) => {
    const matchesCategory = reagentCategoryFilter === "all" || r.category === reagentCategoryFilter;
    const matchesSearch =
      r.name.toLowerCase().includes(reagentSearchQuery.toLowerCase()) ||
      r.formula.toLowerCase().includes(reagentSearchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 select-none font-sans">
      {/* =========================================================================
          1. TOP STATUS & REAL-TIME INSTRUMENTATION TELEMETRY
          ========================================================================= */}
      <div className="flex flex-col gap-2.5">
        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/85 p-3 shadow-2xl backdrop-blur-md">
          {/* Lab Title & Department badge */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-500/30 bg-purple-500/15 text-purple-400">
              <FlaskConical className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-purple-400">
                  Lab 104 • Chemistry Department
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                  Universal Sandbox
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                Universal Reaction &amp; Synthesis Laboratory
              </h1>
            </div>
          </div>

          {/* Real-time Analytical Telemetry Meters */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
            {/* Liquid Volume */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 shadow-inner">
              <Droplets className="h-4 w-4 text-sky-400" />
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Vessel Volume</div>
                <div className="font-mono text-xs font-black text-white">
                  {vessel.totalVolumeMl} <span className="text-[10px] text-slate-400">/ 500 mL</span>
                </div>
              </div>
            </div>

            {/* Total Mass on Scale */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 shadow-inner">
              <Scale className="h-4 w-4 text-emerald-400" />
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Digital Balance</div>
                <div className="font-mono text-xs font-black text-emerald-400">
                  {vessel.totalMassGrams.toFixed(2)} <span className="text-[10px] text-slate-400">g</span>
                </div>
              </div>
            </div>

            {/* Immersion Temperature */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 shadow-inner">
              <Thermometer
                className={`h-4 w-4 ${
                  vessel.temperatureC > 100
                    ? "text-red-500 animate-pulse"
                    : vessel.temperatureC > 50
                    ? "text-amber-500"
                    : "text-sky-400"
                }`}
              />
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Thermometer</div>
                <div
                  className={`font-mono text-xs font-black ${
                    vessel.temperatureC > 100
                      ? "text-red-400"
                      : vessel.temperatureC > 50
                      ? "text-amber-400"
                      : "text-white"
                  }`}
                >
                  {vessel.temperatureC.toFixed(1)} <span className="text-[10px] text-slate-400">°C</span>
                </div>
              </div>
            </div>

            {/* pH Meter */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 shadow-inner">
              <Gauge className="h-4 w-4 text-purple-400" />
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Digital pH Probe</div>
                <div
                  className={`font-mono text-xs font-black ${
                    vessel.pH < 4
                      ? "text-red-400"
                      : vessel.pH > 10
                      ? "text-indigo-400"
                      : "text-emerald-400"
                  }`}
                >
                  {vessel.pH.toFixed(2)}{" "}
                  <span className="text-[9px] text-slate-400">
                    ({vessel.pH < 7 ? "Acidic" : vessel.pH > 7 ? "Basic" : "Neutral"})
                  </span>
                </div>
              </div>
            </div>

            {/* Bunsen Flame Indicator */}
            <button
              onClick={() => {
                if (!burner.isGasOn) {
                  toggleBurnerGas();
                  strikeIgnition();
                } else if (!burner.isLit) {
                  strikeIgnition();
                } else {
                  toggleBurnerGas();
                }
              }}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-bold transition ${
                burner.isLit
                  ? "border-amber-500/50 bg-amber-500/20 text-amber-300"
                  : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
              }`}
              title="Click to toggle Bunsen Burner heating"
            >
              <Flame className={`h-4 w-4 ${burner.isLit ? "text-amber-400 animate-pulse" : "text-slate-500"}`} />
              <span>Burner: {burner.isLit ? burner.flameType.toUpperCase() : "OFF"}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Reaction Output Banner when Reaction Occurs */}
        {vessel.activeReaction && (
          <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-purple-500/50 bg-purple-950/80 px-4 py-2.5 shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500 text-white font-black text-xs shrink-0">
                RXN
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-purple-300 uppercase tracking-wider">
                    {vessel.activeReaction.name}
                  </span>
                  <span className="rounded-full bg-purple-500/30 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                    {vessel.activeReaction.reactionType.replace("_", " ").toUpperCase()}
                  </span>
                  {vessel.activeReaction.deltaH_kJ !== 0 && (
                    <span className="text-[10px] font-mono text-amber-300">
                      ΔH = {vessel.activeReaction.deltaH_kJ.toFixed(1)} kJ/mol (
                      {vessel.activeReaction.deltaH_kJ < 0 ? "Exothermic" : "Endothermic"})
                    </span>
                  )}
                </div>
                <div className="font-mono text-xs font-bold text-white tracking-wide">
                  {vessel.activeReaction.equation}
                </div>
              </div>
            </div>

            {/* Precipitate or Gas Tags */}
            <div className="flex items-center gap-2 text-xs">
              {vessel.precipitate && (
                <span className="rounded-lg bg-amber-500/20 px-2.5 py-1 font-bold text-amber-300 border border-amber-500/30">
                  ↓ Precipitate: {vessel.precipitate.name} ({vessel.precipitate.massGrams} g)
                </span>
              )}
              {vessel.activeReaction.gasEvolved && (
                <span className="rounded-lg bg-sky-500/20 px-2.5 py-1 font-bold text-sky-300 border border-sky-500/30">
                  ↑ Gas: {vessel.activeReaction.gasEvolved.name}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          2. CENTER RETICLE & TARGET INTERACTION PROMPTS
          ========================================================================= */}
      <div className="flex flex-col items-center justify-center gap-3 text-center">
        {/* Crosshair Dot */}
        {!isPointerLocked ? (
          <div
            onClick={onLockPointer}
            className="pointer-events-auto flex cursor-pointer items-center gap-2 rounded-2xl border border-sky-500/40 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur-md transition hover:border-sky-400 hover:scale-105"
          >
            <div className="h-2.5 w-2.5 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-xs font-bold text-white">Click anywhere to look around (Mouse Look)</span>
          </div>
        ) : (
          <div className="h-2 w-2 rounded-full border border-white/60 bg-white/20" />
        )}

        {/* Spatial Target Prompt */}
        {targetedObject && (
          <div className="pointer-events-auto rounded-2xl border border-purple-500/50 bg-slate-950/90 px-4 py-2 shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-purple-600 px-2 py-0.5 font-mono text-xs font-black text-white shadow-sm">
                {targetedObject.actions?.[0]?.key || "E"}
              </span>
              <span className="text-xs font-bold text-white">{targetedObject.actions?.[0]?.label || targetedObject.name}</span>
            </div>
          </div>
        )}

        {/* Held Item Status Indicator */}
        {heldItem && (
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-sky-500/50 bg-slate-950/90 px-4 py-2 shadow-2xl backdrop-blur-md animate-in fade-in">
            <div className="h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-xs font-bold text-sky-300">Holding:</span>
            <span className="font-mono text-xs font-black text-white">
              {heldItem.name} {heldItem.amount ? `(${heldItem.amount} ${heldItem.unit || ""})` : ""}
            </span>
            <div className="flex items-center gap-1.5 ml-2">
              <span className="rounded bg-sky-950/80 border border-sky-500/40 px-2 py-0.5 text-[10px] font-mono font-bold text-sky-200">
                [Left Click / P] Pour
              </span>
              <span className="rounded bg-slate-800 border border-slate-700 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                [G / Q] Place
              </span>
            </div>
          </div>
        )}

        {/* Transient Notification Toast */}
        {notification && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/90 px-3.5 py-1.5 text-xs font-bold text-emerald-300 shadow-xl backdrop-blur-md animate-in fade-in">
            {notification}
          </div>
        )}
      </div>

      {/* =========================================================================
          3. BOTTOM QUICK ACTION DOCK
          ========================================================================= */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-950/85 p-2.5 shadow-2xl backdrop-blur-md sm:gap-3">
        {/* Open Chemical Dispensary (118 Elements & Reagents) */}
        <button
          onClick={() => openDispensary("periodic")}
          className="flex items-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-500 px-4 py-2 font-bold text-white shadow-lg shadow-purple-600/30 transition hover:scale-105"
        >
          <Plus className="h-4 w-4" />
          <span>Add Chemicals (118 Elements)</span>
        </button>

        {/* Quick Pour Distilled Water */}
        <button
          onClick={() => pourWater(50)}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-2 font-bold text-slate-200 transition"
          title="Add 50 mL deionized water"
        >
          <Droplets className="h-4 w-4 text-sky-400" />
          <span>+50 mL H₂O</span>
        </button>

        {/* Bunsen Burner Control */}
        <button
          onClick={() => {
            if (!burner.isGasOn) {
              toggleBurnerGas();
              strikeIgnition();
            } else if (burner.flameType === "safety") {
              setFlameType("heating");
            } else if (burner.flameType === "heating") {
              setFlameType("roaring");
            } else {
              toggleBurnerGas();
            }
          }}
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 font-bold transition ${
            burner.isLit
              ? "border-amber-500/50 bg-amber-500/20 text-amber-300"
              : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
          }`}
        >
          <Flame className={`h-4 w-4 ${burner.isLit ? "text-amber-400" : "text-slate-400"}`} />
          <span>{burner.isLit ? `Flame: ${burner.flameType}` : "Ignite Burner"}</span>
        </button>

        {/* Magnetic Stirrer */}
        <button
          onClick={toggleStirrer}
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 font-bold transition ${
            stirrer.isOn
              ? "border-sky-500/50 bg-sky-500/20 text-sky-300"
              : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
          }`}
        >
          <RotateCw className={`h-4 w-4 ${stirrer.isOn ? "animate-spin text-sky-400" : "text-slate-400"}`} />
          <span>Stirrer: {stirrer.isOn ? `${stirrer.rpm} RPM` : "OFF"}</span>
        </button>

        {/* Empty & Wash Beaker at Sink */}
        <button
          onClick={emptyVessel}
          className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/30 hover:bg-rose-950/60 px-3 py-2 font-bold text-rose-300 transition"
          title="Empty and clean beaker"
        >
          <Trash2 className="h-4 w-4" />
          <span>Wash Beaker</span>
        </button>

        {/* Guided Demos / Presets */}
        <button
          onClick={openPresetModal}
          className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/30 hover:bg-amber-950/60 px-3 py-2 font-bold text-amber-300 transition"
        >
          <Sparkles className="h-4 w-4" />
          <span>Demo Presets</span>
        </button>

        {/* Lab Notebook */}
        <button
          onClick={openNotebook}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-2 font-bold text-slate-200 transition"
        >
          <BookOpen className="h-4 w-4 text-purple-400" />
          <span>Lab Notebook ({notebook.length})</span>
        </button>

        {/* Exit to Hallway */}
        <button
          onClick={() => router.push("/chemistry")}
          className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 px-3 py-2 font-bold text-slate-400 hover:text-white transition"
        >
          <LogOut className="h-4 w-4" />
          <span>Exit Lab</span>
        </button>
      </div>

      {/* =========================================================================
          4. INTERACTIVE CHEMICAL DISPENSARY & 118-ELEMENT PERIODIC MODAL
          ========================================================================= */}
      {isDispensaryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-md pointer-events-auto animate-in fade-in">
          <div className="flex h-full max-h-[92vh] w-full max-w-6xl flex-col rounded-3xl border border-slate-800 bg-slate-950 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-white">
                  <FlaskConical className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-white">
                    Chemical Dispensary &amp; Universal Periodic Elements
                  </h2>
                  <p className="text-xs text-slate-400">
                    Freely select any elements or chemical reagents, control precise amounts, and add to the reaction vessel.
                  </p>
                </div>
              </div>

              <button
                onClick={closeDispensary}
                className="rounded-xl border border-slate-800 p-2 text-slate-400 hover:bg-slate-900 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/50 px-5 pt-3">
              <button
                onClick={() => setDispensaryTab("periodic")}
                className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition ${
                  dispensaryTab === "periodic"
                    ? "border-purple-500 text-purple-300"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                <Layers className="h-4 w-4" />
                <span>118 Periodic Elements</span>
              </button>
              <button
                onClick={() => setDispensaryTab("reagents")}
                className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition ${
                  dispensaryTab === "reagents"
                    ? "border-purple-500 text-purple-300"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                <FlaskConical className="h-4 w-4" />
                <span>Acids, Bases &amp; Reagents</span>
              </button>
              <button
                onClick={() => setDispensaryTab("presets")}
                className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition ${
                  dispensaryTab === "presets"
                    ? "border-purple-500 text-purple-300"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>Reaction Demonstrations</span>
              </button>
            </div>

            {/* Main Modal Body */}
            <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
              {/* TAB 1: 118-ELEMENT PERIODIC TABLE */}
              {dispensaryTab === "periodic" && (
                <div className="flex flex-1 flex-col overflow-hidden p-4">
                  {/* Category Filter Bar */}
                  <div className="flex flex-wrap items-center gap-1.5 pb-3">
                    {[
                      { id: "all", label: "All Elements" },
                      { id: "alkali-metal", label: "Alkali Metals" },
                      { id: "alkaline-earth", label: "Alkaline Earth" },
                      { id: "transition-metal", label: "Transition Metals" },
                      { id: "reactive-nonmetal", label: "Nonmetals" },
                      { id: "halogen", label: "Halogens" },
                      { id: "noble-gas", label: "Noble Gases" },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setElementCategoryFilter(cat.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                          elementCategoryFilter === cat.id
                            ? "bg-purple-600 text-white"
                            : "bg-slate-900 text-slate-400 hover:text-white"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Periodic Elements Grid */}
                  <div className="grid flex-1 grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 overflow-y-auto pr-2">
                    {filteredElements.map((el) => {
                      const isSelected = selectedElementSymbol === el.symbol;
                      return (
                        <button
                          key={el.symbol}
                          onClick={() => selectElement(el.symbol)}
                          className={`flex flex-col items-center justify-between rounded-xl border p-2 text-center transition ${
                            isSelected
                              ? "border-purple-400 bg-purple-600/30 text-white scale-105 shadow-md shadow-purple-600/40"
                              : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:bg-slate-800"
                          }`}
                        >
                          <span className="text-[9px] text-slate-400 font-mono self-start">{el.atomicNumber}</span>
                          <span className="text-base font-black text-white">{el.symbol}</span>
                          <span className="text-[10px] font-medium text-slate-300 truncate w-full">{el.name}</span>
                          <span className="text-[9px] font-mono text-purple-300 mt-0.5">{el.atomicMass.toFixed(1)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: ACIDS, BASES & REAGENTS CATALOG */}
              {dispensaryTab === "reagents" && (
                <div className="flex flex-1 flex-col overflow-hidden p-4">
                  {/* Search & Filter Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Search by formula or name (e.g. HCl, Copper, Lead)..."
                        value={reagentSearchQuery}
                        onChange={(e) => setReagentSearchQuery(e.target.value)}
                        className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {["all", "acid", "base", "salt", "metal", "solvent"].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setReagentCategoryFilter(cat)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize transition ${
                            reagentCategoryFilter === cat
                              ? "bg-purple-600 text-white"
                              : "bg-slate-900 text-slate-400 hover:text-white"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reagents Grid */}
                  <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 overflow-y-auto pr-2">
                    {filteredReagents.map((r) => {
                      const isSelected = selectedReagentId === r.id;
                      return (
                        <div
                          key={r.id}
                          onClick={() => selectReagent(r.id)}
                          className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3.5 transition ${
                            isSelected
                              ? "border-purple-400 bg-purple-600/25 shadow-md shadow-purple-600/30"
                              : "border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-800"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-base font-extrabold text-white">{r.formula}</span>
                              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300 capitalize">
                                {r.category}
                              </span>
                            </div>
                            <h4 className="text-xs font-bold text-slate-200 mt-1">{r.name}</h4>
                            <p className="text-[11px] text-slate-400 mt-1 leading-snug line-clamp-2">
                              {r.description}
                            </p>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[10px] text-slate-400 font-mono">
                            <span>M: {r.molarMass.toFixed(1)} g/mol</span>
                            <span className="capitalize">{r.standardState}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: DEMO PRESETS */}
              {dispensaryTab === "presets" && (
                <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto p-4">
                  {EXPERIMENT_PRESETS.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 hover:border-purple-500/50 transition"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded-md bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                            {p.category}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{p.difficulty}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-1.5">{p.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">{p.description}</p>
                        <div className="font-mono text-xs font-bold text-purple-300 bg-black/40 rounded-lg p-2 mt-2">
                          {p.expectedEquation}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          loadPreset(p.id);
                          closeDispensary();
                        }}
                        className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 py-2 text-xs font-bold text-white shadow-md transition"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>Perform This Reaction</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* RIGHT SIDEBAR: SELECTED SUBSTANCE SPECS & QUANTITY CONTROL */}
              {dispensaryTab !== "presets" && (
                <div className="flex w-full lg:w-80 flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-800 bg-slate-900/80 p-5">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-purple-400">
                      Dispensing Parameters
                    </h3>

                    {/* Selected Item Summary Card */}
                    {dispensaryTab === "periodic" && selectedElement && (
                      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-2xl font-black text-white">{selectedElement.symbol}</span>
                          <span className="rounded-md bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                            #{selectedElement.atomicNumber}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-white">{selectedElement.name}</div>
                        <div className="text-xs text-slate-400">{selectedElement.description}</div>
                        <div className="grid grid-cols-2 gap-1.5 pt-2 text-[10px] text-slate-400 font-mono">
                          <div>Mass: {selectedElement.atomicMass.toFixed(2)}</div>
                          <div>EN: {selectedElement.electronegativity}</div>
                          <div>Valence: {selectedElement.valenceElectrons}</div>
                          <div>State: {selectedElement.standardState}</div>
                        </div>
                      </div>
                    )}

                    {dispensaryTab === "reagents" && selectedReagent && (
                      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xl font-black text-white">{selectedReagent.formula}</span>
                          <span className="rounded-md bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300 capitalize">
                            {selectedReagent.category}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-white">{selectedReagent.name}</div>
                        <div className="text-xs text-slate-400">{selectedReagent.description}</div>
                        <div className="pt-2 text-[10px] text-amber-400 font-bold">
                          Hazards: {selectedReagent.hazards.join(", ")}
                        </div>
                      </div>
                    )}

                    {/* Quantity Control Form */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-300">Dispense Amount</label>
                        {/* Unit Toggle */}
                        <div className="flex rounded-lg border border-slate-800 bg-slate-950 p-0.5">
                          {(["g", "mL", "mol"] as const).map((unit) => (
                            <button
                              key={unit}
                              onClick={() => setDispenseUnit(unit)}
                              className={`px-2 py-0.5 text-xs font-bold rounded ${
                                dispenseUnit === unit ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
                              }`}
                            >
                              {unit}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Numeric Input & Slider */}
                      <div className="space-y-1.5">
                        <input
                          type="number"
                          min="0.1"
                          max="250"
                          step="0.5"
                          value={dispenseAmount}
                          onChange={(e) => setDispenseAmount(parseFloat(e.target.value) || 1)}
                          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-sm font-bold text-white focus:border-purple-500 focus:outline-none"
                        />
                        <input
                          type="range"
                          min="0.1"
                          max="100"
                          step="0.5"
                          value={dispenseAmount}
                          onChange={(e) => setDispenseAmount(parseFloat(e.target.value) || 1)}
                          className="w-full accent-purple-500 cursor-pointer"
                        />
                      </div>

                      {/* Solution Molar Concentration if aqueous */}
                      {dispenseUnit === "mL" && (
                        <div className="space-y-1 pt-2">
                          <div className="flex justify-between text-xs font-bold text-slate-300">
                            <span>Molarity Concentration</span>
                            <span className="font-mono text-purple-400">{dispenseConcentration} M</span>
                          </div>
                          <input
                            type="range"
                            min="0.1"
                            max="6.0"
                            step="0.1"
                            value={dispenseConcentration}
                            onChange={(e) => setDispenseConcentration(parseFloat(e.target.value) || 1)}
                            className="w-full accent-purple-500 cursor-pointer"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons: Synthesize Physical Jar or Dispense Direct */}
                  <div className="mt-6 flex flex-col gap-2">
                    {dispensaryTab === "periodic" && selectedElement && (
                      <button
                        onClick={() => {
                          materializeElementJar(selectedElement.symbol);
                          closeDispensary();
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 py-2.5 font-bold text-white shadow-lg shadow-emerald-600/30 transition hover:scale-102"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>Synthesize Physical Jar on Bench</span>
                      </button>
                    )}

                    <button
                      onClick={dispenseSelected}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-500 py-2.5 font-extrabold text-white shadow-lg shadow-purple-600/30 transition hover:scale-102"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Dispense Directly into Beaker</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          5. LAB NOTEBOOK MODAL
          ========================================================================= */}
      {isNotebookOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md pointer-events-auto animate-in fade-in">
          <div className="flex h-full max-h-[85vh] w-full max-w-3xl flex-col rounded-3xl border border-slate-800 bg-slate-950 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 p-4 sm:p-5">
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-5 w-5 text-purple-400" />
                <h3 className="text-base font-bold text-white">Student Lab Notebook &amp; Reaction Log</h3>
              </div>
              <button
                onClick={closeNotebook}
                className="rounded-xl border border-slate-800 p-2 text-slate-400 hover:bg-slate-900 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {notebook.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center text-slate-500">
                  <FlaskConical className="h-10 w-10 text-slate-700 mb-2" />
                  <p className="text-sm font-bold">No reactions logged yet.</p>
                  <p className="text-xs">Add reagents from the dispensary to conduct experiments.</p>
                </div>
              ) : (
                notebook.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm">{entry.title}</span>
                      <span className="text-[10px] font-mono text-slate-400">{entry.timestamp}</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-purple-300 bg-black/40 rounded-lg p-2.5">
                      {entry.equation}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{entry.observations}</p>
                    <div className="flex flex-wrap gap-3 pt-2 text-[10px] text-slate-400 font-mono border-t border-slate-800">
                      <span>Peak Temp: {entry.temperaturePeak} °C</span>
                      <span>Final pH: {entry.finalPH}</span>
                      {entry.precipitateObserved && <span>Precipitate: {entry.precipitateObserved}</span>}
                      {entry.gasObserved && <span>Gas: {entry.gasObserved}</span>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          6. DEMO PRESETS MODAL
          ========================================================================= */}
      {isPresetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md pointer-events-auto animate-in fade-in">
          <div className="flex h-full max-h-[85vh] w-full max-w-4xl flex-col rounded-3xl border border-slate-800 bg-slate-950 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 p-4 sm:p-5">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-5 w-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Classic Chemical Demonstrations &amp; Demos</h3>
              </div>
              <button
                onClick={closePresetModal}
                className="rounded-xl border border-slate-800 p-2 text-slate-400 hover:bg-slate-900 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto p-5">
              {EXPERIMENT_PRESETS.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 hover:border-purple-500/50 transition"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                        {p.category}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{p.difficulty}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1.5">{p.title}</h4>
                    <p className="text-xs text-slate-400 mt-1">{p.description}</p>
                    <div className="font-mono text-xs font-bold text-purple-300 bg-black/40 rounded-lg p-2 mt-2">
                      {p.expectedEquation}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      loadPreset(p.id);
                      closePresetModal();
                    }}
                    className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 py-2 text-xs font-bold text-white shadow-md transition"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Perform This Reaction</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

