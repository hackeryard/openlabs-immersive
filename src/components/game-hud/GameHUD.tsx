"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRuntimeStore, GraphicsQuality } from "@/features/runtime/store/useRuntimeStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { useSimulationStore } from "@/features/simulation/store/useSimulationStore";
import { SafetyStationModal } from "@/features/inventory/components/SafetyStationModal";
import { InventoryDrawer } from "@/features/inventory/components/InventoryDrawer";
import { useTitrationStore } from "@/features/titration/store/useTitrationStore";
import { TitrationGuideHUD } from "@/features/titration/components/TitrationGuideHUD";
import { BuretteMeniscusReaderModal } from "@/features/titration/components/BuretteMeniscusReaderModal";
import { CalculationWorkbenchModal } from "@/features/titration/components/CalculationWorkbenchModal";
import { ExperimentReportModal } from "@/features/titration/components/ExperimentReportModal";
import {
  CheckCircle2,
  X,
  Sliders,
  ShieldAlert,
  PackageCheck,
  Lock,
  Unlock,
  Hand,
  FlaskConical,
  AlertTriangle,
  Info,
  ShieldCheck,
  Glasses,
  HandMetal,
  Shirt,
  RotateCw,
  Package,
  Droplet,
  Play,
  Pause,
  Award,
  Eye,
  Calculator,
  BookOpen,
  ArrowLeft,
} from "lucide-react";

interface GameHUDProps {
  onLockPointer: () => void;
}

export function GameHUD({ onLockPointer }: GameHUDProps) {
  const isPointerLocked = useRuntimeStore((s) => s.isPointerLocked);
  const graphicsQuality = useRuntimeStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useRuntimeStore((s) => s.setGraphicsQuality);
  const isContextLost = useRuntimeStore((s) => s.isContextLost);
  const fps = useRuntimeStore((s) => s.fps);

  const targetedObject = useInteractionStore((s) => s.targetedObject);
  const targetedSurface = useInteractionStore((s) => s.targetedSurface);
  const heldItem = useInteractionStore((s) => s.heldItem);
  const inspectedObject = useInteractionStore((s) => s.inspectedObject);
  const closeInspection = useInteractionStore((s) => s.closeInspection);
  const notification = useInteractionStore((s) => s.notification);
  const pickup = useInteractionStore((s) => s.pickup);
  const placeHeldItem = useInteractionStore((s) => s.placeHeldItem);
  const unmountTargeted = useInteractionStore((s) => s.unmountTargeted);
  const deliverReagent = useInteractionStore((s) => s.deliverReagent);
  const dispenseDrop = useInteractionStore((s) => s.dispenseDrop);
  const inspect = useInteractionStore((s) => s.inspect);

  const isLabCoatEquipped = useInventoryStore((s) => s.isLabCoatEquipped);
  const isGogglesEquipped = useInventoryStore((s) => s.isGogglesEquipped);
  const isGlovesEquipped = useInventoryStore((s) => s.isGlovesEquipped);
  const isInventoryOpen = useInventoryStore((s) => s.isInventoryOpen);
  const isSafetyModalOpen = useInventoryStore((s) => s.isSafetyModalOpen);
  const mountedApparatus = useInventoryStore((s) => s.mountedApparatus);
  const toggleInventory = useInventoryStore((s) => s.toggleInventory);
  const openSafetyModal = useInventoryStore((s) => s.openSafetyModal);
  const closeSafetyModal = useInventoryStore((s) => s.closeSafetyModal);
  const rotateHeldItem = useInventoryStore((s) => s.rotateHeldItem);

  const vesselMixtures = useSimulationStore((s) => s.vesselMixtures);
  const isStopcockOpen = useSimulationStore((s) => s.isStopcockOpen);
  const toggleStopcock = useSimulationStore((s) => s.toggleStopcock);
  const dispenseBurette = useSimulationStore((s) => s.dispenseBurette);
  const addIndicatorToFlask = useSimulationStore((s) => s.addIndicatorToFlask);
  const pipetteAnalyteToFlask = useSimulationStore((s) => s.pipetteAnalyteToFlask);
  const fillBuretteWithTitrant = useSimulationStore((s) => s.fillBuretteWithTitrant);
  const experimentState = useSimulationStore((s) => s.experimentState);

  // Titration Phase 6 Store Hooks
  const isGuideOpen = useTitrationStore((s) => s.isGuideOpen);
  const toggleGuide = useTitrationStore((s) => s.toggleGuide);
  const isMeniscusModalOpen = useTitrationStore((s) => s.isMeniscusModalOpen);
  const openMeniscusReader = useTitrationStore((s) => s.openMeniscusReader);
  const closeMeniscusReader = useTitrationStore((s) => s.closeMeniscusReader);
  const isCalculationModalOpen = useTitrationStore((s) => s.isCalculationModalOpen);
  const openCalculationModal = useTitrationStore((s) => s.openCalculationModal);
  const closeCalculationModal = useTitrationStore((s) => s.closeCalculationModal);
  const isReportModalOpen = useTitrationStore((s) => s.isReportModalOpen);
  const openReportModal = useTitrationStore((s) => s.openReportModal);
  const closeReportModal = useTitrationStore((s) => s.closeReportModal);
  const titrationCurrentStep = useTitrationStore((s) => s.currentStep);
  const finalReport = useTitrationStore((s) => s.finalReport);

  // Esc key and shortcut listener for modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      const isInputFocused = activeTag === "input" || activeTag === "textarea";

      if (e.key === "Escape") {
        if (useInteractionStore.getState().inspectedObject) {
          useInteractionStore.getState().closeInspection();
        }
        if (useInventoryStore.getState().isSafetyModalOpen) {
          useInventoryStore.getState().closeSafetyModal();
        }
        if (useInventoryStore.getState().isInventoryOpen) {
          useInventoryStore.getState().setInventoryOpen(false);
        }
        if (useTitrationStore.getState().isMeniscusModalOpen) {
          useTitrationStore.getState().closeMeniscusReader();
        }
        if (useTitrationStore.getState().isCalculationModalOpen) {
          useTitrationStore.getState().closeCalculationModal();
        }
        if (useTitrationStore.getState().isReportModalOpen) {
          useTitrationStore.getState().closeReportModal();
        }
      }

      if (!isInputFocused) {
        if (e.key === "g" || e.key === "G") {
          useTitrationStore.getState().toggleGuide();
        } else if (e.key === "m" || e.key === "M") {
          const type =
            useTitrationStore.getState().currentStep.step === "final_reading"
              ? "final"
              : "initial";
          useTitrationStore.getState().openMeniscusReader(type);
        } else if (e.key === "c" || e.key === "C") {
          useTitrationStore.getState().openCalculationModal();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const anyModalOpen =
    Boolean(inspectedObject) ||
    isSafetyModalOpen ||
    isInventoryOpen ||
    isMeniscusModalOpen ||
    isCalculationModalOpen ||
    isReportModalOpen;

  // Determine contextual action message
  const isHoldingBurette = heldItem?.id === "burette-50" || heldItem?.modelType === "burette";
  const isHoldingFlask = heldItem?.id === "flask-conical-250" || heldItem?.modelType === "flask";
  const isTargetingStand = targetedObject?.id === "stand-burette" || targetedSurface?.surfaceId === "stand-burette";

  let mountActionLabel = "Place Held Item";
  if (isTargetingStand) {
    if (isHoldingBurette) {
      mountActionLabel = "Mount Burette to Clamp";
    } else if (isHoldingFlask) {
      mountActionLabel = "Position Flask Under Burette";
    }
  }

  const hasMountedItemOnStand = Boolean(
    mountedApparatus["burette-50"] ||
    mountedApparatus["flask-conical-250"] ||
    Object.keys(mountedApparatus).length > 0
  );

  const isTargetingMountedItem =
    (targetedObject?.id === "burette-50" && Boolean(mountedApparatus["burette-50"])) ||
    (targetedObject?.id === "flask-conical-250" && Boolean(mountedApparatus["flask-conical-250"])) ||
    (targetedObject?.id === "stand-burette" && hasMountedItemOnStand);

  const isReagentInHand =
    heldItem?.id === "bottle-phenolphthalein" ||
    heldItem?.id === "pipette-25" ||
    heldItem?.id === "bottle-naoh" ||
    heldItem?.id === "bottle-hcl";

  const isTargetingReagentVessel =
    targetedObject?.id === "flask-conical-250" ||
    targetedObject?.id === "burette-50" ||
    isTargetingStand;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between overflow-hidden">
      {/* =========================================================================
          TOP HUD BAR
          ========================================================================= */}
      {/* =========================================================================
          TOP HUD BAR (DISTRACTION-FREE & CLEAN)
          Only Hub escape link & Lab Protocol Guide toggle
          ========================================================================= */}
      <div className="flex items-center justify-between p-4 z-30 pointer-events-none">
        {/* Left: Unobtrusive Return Button */}
        <Link
          href="/chemistry"
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-slate-700/60 bg-slate-950/80 px-4 py-2 text-xs font-medium text-slate-300 backdrop-blur hover:bg-slate-900 hover:text-white transition shadow-lg"
          title="Return to Chemistry Hub"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-sky-400" />
          <span>Chemistry Hub</span>
        </Link>

        {/* Right: Lab Protocol Guide Toggle Button [G] */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleGuide();
            if (!isGuideOpen && typeof document !== "undefined" && document.pointerLockElement) {
              try {
                document.exitPointerLock();
              } catch {}
            }
          }}
          className={`pointer-events-auto flex items-center gap-2 rounded-full border-2 px-5 py-2 text-xs font-bold backdrop-blur shadow-2xl transition cursor-pointer ${
            isGuideOpen
              ? "border-sky-400 bg-sky-950/95 text-sky-200 ring-2 ring-sky-500/40"
              : "border-slate-700 bg-slate-950/90 text-slate-200 hover:border-sky-400 hover:text-white"
          }`}
          title="Toggle Titration Protocol Guide [G]"
        >
          <BookOpen className="h-4 w-4 text-sky-400" />
          <span>Lab Protocol Guide</span>
          <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-mono font-bold text-sky-300 border border-sky-500/30">
            [G]
          </span>
        </button>
      </div>

      {/* =========================================================================
          NOTIFICATION TOAST (Pops on Pickup / Place / Action / Safety Violations)
          ========================================================================= */}
      {notification && (
        <div className="pointer-events-none absolute top-16 inset-x-0 flex justify-center z-40 animate-in fade-in slide-in-from-top-3 duration-200">
          <div
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-2 text-xs font-semibold shadow-2xl backdrop-blur-md max-w-xl ${
              notification.includes("Violation") || notification.includes("Prohibited") || notification.includes("Cannot")
                ? "border-rose-500/50 bg-rose-950/90 text-rose-200"
                : notification.includes("Mounted") || notification.includes("Equipped")
                ? "border-emerald-500/50 bg-slate-950/90 text-emerald-300"
                : "border-sky-500/40 bg-slate-950/90 text-sky-300"
            }`}
          >
            {notification.includes("Violation") ? (
              <AlertTriangle className="h-4 w-4 text-rose-400 flex-shrink-0" />
            ) : (
              <Info className="h-4 w-4 text-sky-400 flex-shrink-0" />
            )}
            <span>{notification}</span>
          </div>
        </div>
      )}

      {/* =========================================================================
          CENTER RETICLE & CONTEXTUAL INTERACTION PROMPT
          ========================================================================= */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <div
          className={`relative transition-all duration-200 ${
            targetedObject || (heldItem && (targetedSurface || isTargetingStand))
              ? "h-5 w-5 rounded-full border-2 border-emerald-400 bg-emerald-400/25 scale-125 shadow-lg shadow-emerald-500/30"
              : "h-2 w-2 rounded-full bg-white/70 shadow-sm"
          }`}
        >
          {(targetedObject || (heldItem && (targetedSurface || isTargetingStand))) && (
            <div className="absolute -inset-1 animate-ping rounded-full border border-emerald-400/60" />
          )}
        </div>

        {/* Dynamic Action Prompt Card */}
        {!anyModalOpen && (
          <div className="absolute top-[56%] flex flex-col items-center gap-2 animate-in fade-in zoom-in-95 duration-150 pointer-events-auto">
            {/* Condition 1: Holding an item -> Mount to Stand / Place on Surface [Q] & Deliver Reagent [Space] */}
            {heldItem && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {/* Mount or Place [Q] */}
                {(targetedSurface || isTargetingStand) && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      placeHeldItem();
                    }}
                    className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/50 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-emerald-400 text-left cursor-pointer"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500 font-bold text-xs text-slate-950 shadow">
                      Q
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {mountActionLabel}: <span className="text-emerald-400">{heldItem.name}</span>
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Target: {targetedSurface?.surfaceName || targetedObject?.name || "Apparatus Stand"}
                      </p>
                    </div>
                  </button>
                )}

                {/* Chemical Reagent Delivery Action [Space] */}
                {isReagentInHand && isTargetingReagentVessel && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deliverReagent();
                    }}
                    className="flex items-center gap-2.5 rounded-2xl border border-indigo-500/60 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-indigo-400 text-left cursor-pointer"
                  >
                    <span className="flex h-6 px-2 items-center justify-center rounded-lg bg-indigo-500 font-bold text-xs text-white shadow">
                      Space
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {heldItem.id === "bottle-phenolphthalein"
                          ? "Add 3 Drops Indicator"
                          : heldItem.id === "bottle-hcl"
                          ? "Fill Burette to 0.00 mL"
                          : "Transfer 25.0 mL NaOH"}
                      </p>
                      <p className="text-[11px] text-indigo-300">
                        {heldItem.id === "bottle-phenolphthalein"
                          ? "Phenolphthalein pH Indicator into Flask"
                          : heldItem.id === "bottle-hcl"
                          ? "Standardized 0.100 M Titrant"
                          : "Aliquot analyte into Conical Flask"}
                      </p>
                    </div>
                  </button>
                )}

                {/* Rotate Item [R] */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    rotateHeldItem(Math.PI / 4);
                  }}
                  className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-3 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-slate-500 text-left cursor-pointer"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-700 font-bold text-xs text-slate-200 shadow">
                    R
                  </span>
                  <span className="text-xs text-slate-300">Rotate</span>
                </button>
              </div>
            )}

            {/* Condition 2: Empty-handed -> Pick up [E], Unmount [U], Dispense Drop [E], Stopcock [T], Meniscus [M], Inspect [F] */}
            {!heldItem && targetedObject && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {/* Pick up button [E] (Only if unmounted & pickable) */}
                {targetedObject.isPickable && !mountedApparatus[targetedObject.id] && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      pickup(targetedObject.id);
                    }}
                    className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/50 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-emerald-400 cursor-pointer"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500 font-bold text-xs text-slate-950 shadow">
                      E
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">Pick up</p>
                      <p className="text-[11px] text-slate-400">
                        <span className="text-emerald-400 font-medium">{targetedObject.name}</span> • {targetedObject.distance}m
                      </p>
                    </div>
                  </button>
                )}

                {/* Unmount Apparatus [U] (When targeting mounted apparatus or stand with mounted apparatus) */}
                {isTargetingMountedItem && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      unmountTargeted();
                    }}
                    className="flex items-center gap-2.5 rounded-2xl border border-amber-500/60 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-amber-400 text-left cursor-pointer"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500 font-bold text-xs text-slate-950 shadow">
                      U
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">Unmount Apparatus</p>
                      <p className="text-[11px] text-amber-300">Set down onto workbench table</p>
                    </div>
                  </button>
                )}

                {/* Exit Doorway Shortcut [E] */}
                {targetedObject.id === "door-exit" && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      window.location.href = "/chemistry";
                    }}
                    className="flex items-center gap-2.5 rounded-2xl border border-sky-500/60 bg-slate-950/95 px-4 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-sky-400 text-left cursor-pointer"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-500 font-bold text-xs text-slate-950 shadow">
                      E
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">Exit to Chemistry Hallway</p>
                      <p className="text-[11px] text-sky-300">Return to Department Corridor</p>
                    </div>
                  </button>
                )}

                {/* Safety Station Access Shortcut [E] */}
                {targetedObject.id === "station-safety" && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openSafetyModal();
                    }}
                    className="flex items-center gap-2 rounded-2xl border border-emerald-500/50 bg-slate-950/90 px-3.5 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-emerald-400 text-left cursor-pointer"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500 font-bold text-xs text-slate-950 shadow">
                      E
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">Access PPE & Safety</p>
                      <p className="text-[11px] text-slate-400">Equip Lab Coat, Goggles & Gloves</p>
                    </div>
                  </button>
                )}

                {/* Burette Dropwise Dispense & Stopcock Shortcut */}
                {(targetedObject.id === "burette-50" || targetedObject.id === "stand-burette") && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        dispenseDrop();
                      }}
                      className="flex items-center gap-2 rounded-2xl border border-emerald-500/50 bg-slate-950/90 px-3.5 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-emerald-400 text-left cursor-pointer"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500 font-bold text-xs text-slate-950 shadow">
                        E
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">Dispense Single Drop</p>
                        <p className="text-[11px] text-emerald-300">0.05 mL titrant</p>
                      </div>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleStopcock();
                      }}
                      className="flex items-center gap-2 rounded-2xl border border-sky-500/50 bg-slate-950/90 px-3.5 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-sky-400 text-left cursor-pointer"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-500 font-bold text-xs text-slate-950 shadow">
                        T
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">Stopcock Valve</p>
                        <p className="text-[11px] text-sky-300">{isStopcockOpen ? "OPEN (Flowing)" : "CLOSED"}</p>
                      </div>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openMeniscusReader(
                          titrationCurrentStep.step === "final_reading" ? "final" : "initial"
                        );
                      }}
                      className="flex items-center gap-2 rounded-2xl border border-purple-500/50 bg-slate-950/90 px-3.5 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-purple-400 text-left cursor-pointer"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-500 font-bold text-xs text-white shadow">
                        M
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">Meniscus Reader</p>
                        <p className="text-[11px] text-purple-300">Class A View</p>
                      </div>
                    </button>
                  </>
                )}

                {/* Inspect button [F] */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (targetedObject.id === "station-safety") {
                      openSafetyModal();
                    } else {
                      inspect(targetedObject);
                    }
                  }}
                  className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-slate-500 text-left cursor-pointer"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-700 font-bold text-xs text-slate-200 shadow">
                    F
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">Inspect</p>
                    {!targetedObject.isPickable && (
                      <p className="text-[11px] text-slate-400">
                        <span className="text-sky-400 font-medium">{targetedObject.name}</span>
                      </p>
                    )}
                  </div>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* =========================================================================
          ACTIVE HELD ITEM HUD SLOT (Bottom-Right) with Quick Rotate
          ========================================================================= */}
      {heldItem && (
        <div className="pointer-events-auto absolute bottom-20 right-6 z-30 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-center gap-3 rounded-2xl border border-sky-500/40 bg-slate-950/90 p-3 shadow-2xl backdrop-blur-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <Hand className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                Carrying in Hand
              </p>
              <p className="text-xs font-bold text-white max-w-[160px] truncate">
                {heldItem.name}
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                rotateHeldItem(Math.PI / 4);
              }}
              title="Rotate Item [R]"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-sky-300 transition"
            >
              <RotateCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          DETAILED OBJECT INSPECTION MODAL (Opens on 'F' or Inspect Click)
          ========================================================================= */}
      {inspectedObject && (
        <div
          className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-150"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative w-full max-w-lg rounded-2xl border border-sky-500/40 bg-slate-900/95 p-6 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-semibold text-sky-400">
                  <PackageCheck className="h-3.5 w-3.5" />
                  <span>{inspectedObject.category}</span>
                </div>
                <h3 className="mt-2 text-xl font-bold text-white">
                  {inspectedObject.name}
                </h3>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeInspection();
                  onLockPointer();
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="mt-4 space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">
                {inspectedObject.description}
              </p>

              {/* Dynamic Solution Mixture State (if registered in simulation engine) */}
              {vesselMixtures[inspectedObject.id] && (
                <div className="rounded-xl border border-sky-500/30 bg-slate-950/80 p-3 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sky-400 flex items-center gap-1.5">
                      <FlaskConical className="h-4 w-4" />
                      <span>Live Solution Contents</span>
                    </span>
                    <span className="font-mono text-emerald-400 font-bold">
                      {vesselMixtures[inspectedObject.id].volume.toFixed(2)} mL
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                    <div className="rounded-lg bg-slate-900 p-2">
                      <span className="text-[10px] text-slate-400 block">pH Value</span>
                      <span className="font-mono font-bold text-white">
                        {vesselMixtures[inspectedObject.id].pH.toFixed(2)}
                      </span>
                    </div>

                    <div className="rounded-lg bg-slate-900 p-2">
                      <span className="text-[10px] text-slate-400 block">Indicator</span>
                      <span className="capitalize text-slate-200">
                        {vesselMixtures[inspectedObject.id].indicator?.type || "None"}
                      </span>
                    </div>

                    <div className="rounded-lg bg-slate-900 p-2 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Color</span>
                        <span className="text-[10px] text-slate-300 font-mono">
                          {vesselMixtures[inspectedObject.id].color}
                        </span>
                      </div>
                      <div
                        className="h-4 w-4 rounded-full border border-white/20 shadow-sm"
                        style={{ backgroundColor: vesselMixtures[inspectedObject.id].color }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Chemical / Equipment Metadata Specification Grid */}
              {inspectedObject.metadata && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {inspectedObject.metadata.formula && (
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                      <span className="text-[10px] text-slate-400 block font-mono">Formula</span>
                      <span className="text-sm font-semibold text-sky-400 font-mono">
                        {inspectedObject.metadata.formula}
                      </span>
                    </div>
                  )}

                  {inspectedObject.metadata.concentration && (
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                      <span className="text-[10px] text-slate-400 block font-mono">Concentration</span>
                      <span className="text-sm font-semibold text-emerald-400 font-mono">
                        {inspectedObject.metadata.concentration}
                      </span>
                    </div>
                  )}

                  {inspectedObject.metadata.volume && (
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                      <span className="text-[10px] text-slate-400 block font-mono">Volume</span>
                      <span className="text-sm font-semibold text-slate-200 font-mono">
                        {inspectedObject.metadata.volume}
                      </span>
                    </div>
                  )}

                  {inspectedObject.metadata.capacity && (
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                      <span className="text-[10px] text-slate-400 block font-mono">Capacity</span>
                      <span className="text-sm font-semibold text-slate-200 font-mono">
                        {inspectedObject.metadata.capacity}
                      </span>
                    </div>
                  )}

                  {inspectedObject.metadata.tolerance && (
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                      <span className="text-[10px] text-slate-400 block font-mono">Tolerance</span>
                      <span className="text-sm font-semibold text-emerald-400 font-mono">
                        {inspectedObject.metadata.tolerance}
                      </span>
                    </div>
                  )}

                  {inspectedObject.metadata.material && (
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                      <span className="text-[10px] text-slate-400 block font-mono">Material</span>
                      <span className="text-sm font-semibold text-slate-200">
                        {inspectedObject.metadata.material}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Hazard Banner */}
              {inspectedObject.metadata?.hazard && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0 text-amber-400" />
                  <span><strong>Safety Notice:</strong> {inspectedObject.metadata.hazard}</span>
                </div>
              )}

              {/* Station Apparatus List */}
              {inspectedObject.items && inspectedObject.items.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Station Contents & Apparatus
                  </h4>
                  <ul className="mt-2 space-y-1.5">
                    {inspectedObject.items.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 p-2 text-xs text-slate-200"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
              {inspectedObject.isPickable && !heldItem ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    pickup(inspectedObject.id);
                    closeInspection();
                    onLockPointer();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition shadow"
                >
                  <Hand className="h-3.5 w-3.5" />
                  <span>Pick up Item</span>
                </button>
              ) : <div />}

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeInspection();
                    onLockPointer();
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
                >
                  Close [Esc]
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Titration Phase 6: Step-by-Step Guidance Card */}
      <TitrationGuideHUD />

      {/* Titration Phase 6: Burette Parallax Meniscus Reader Modal */}
      {isMeniscusModalOpen && (
        <BuretteMeniscusReaderModal
          onClose={() => {
            closeMeniscusReader();
            onLockPointer();
          }}
        />
      )}

      {/* Titration Phase 6: Stoichiometric Concentration Calculation Workbench */}
      {isCalculationModalOpen && (
        <CalculationWorkbenchModal
          onClose={() => {
            closeCalculationModal();
            onLockPointer();
          }}
        />
      )}

      {/* Titration Phase 6: Official Laboratory Certification & Titration Report */}
      {isReportModalOpen && (
        <ExperimentReportModal
          onClose={() => {
            closeReportModal();
            onLockPointer();
          }}
        />
      )}

      {/* Safety Station & PPE Modal */}
      {isSafetyModalOpen && (
        <SafetyStationModal
          onClose={() => {
            closeSafetyModal();
            onLockPointer();
          }}
        />
      )}

      {/* Inventory & Equipment Drawer */}
      {isInventoryOpen && (
        <InventoryDrawer
          onClose={() => {
            toggleInventory();
            onLockPointer();
          }}
        />
      )}

      {/* =========================================================================
          BOTTOM CONTROLS PILL (HIGH-CONTRAST DARK BACKDROP)
          ========================================================================= */}
      <div className="flex justify-center p-4 z-20">
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border-2 border-slate-700 bg-slate-950/95 px-6 py-2.5 text-xs text-slate-200 backdrop-blur shadow-2xl">
          <span><strong className="text-sky-300 font-bold">Mouse</strong> Look</span>
          <span>•</span>
          <span><strong className="text-sky-300 font-bold">WASD</strong> Move</span>
          <span>•</span>
          <span><strong className="text-emerald-400 font-bold">E</strong> Pick Up / Dispense</span>
          <span>•</span>
          <span><strong className="text-emerald-400 font-bold">Q</strong> Mount / Place</span>
          <span>•</span>
          <span><strong className="text-amber-400 font-bold">U</strong> Unmount</span>
          <span>•</span>
          <span><strong className="text-indigo-400 font-bold">Space</strong> Deliver Reagent</span>
          <span>•</span>
          <span><strong className="text-sky-400 font-bold">T</strong> Stopcock</span>
          <span>•</span>
          <span><strong className="text-purple-400 font-bold">M</strong> Meniscus</span>
          <span>•</span>
          <span><strong className="text-sky-400 font-bold">F</strong> Inspect</span>
          <span>•</span>
          <span><strong className="text-slate-300 font-bold">G</strong> Guide</span>
          <span>•</span>
          <span className="text-amber-300 font-semibold"><strong className="text-amber-400 font-bold">Hold Alt</strong> to Free Cursor</span>
        </div>
      </div>

      {/* WebGL Context Loss Recovery Screen */}
      {isContextLost && (
        <div className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md">
          <div className="max-w-md rounded-2xl border border-rose-500/30 bg-slate-900 p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-white">WebGL Context Lost</h3>
            <p className="mt-2 text-sm text-slate-400">
              The graphics processor interrupted the 3D canvas session.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 w-full rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white transition hover:bg-rose-500"
            >
              Reload Laboratory
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
