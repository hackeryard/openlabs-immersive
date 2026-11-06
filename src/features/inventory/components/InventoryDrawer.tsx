"use client";

import React from "react";
import { useInventoryStore } from "../store/useInventoryStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { EquipmentManager } from "../services/EquipmentManager";
import { DEFAULT_CHEMICALS } from "../data/defaultChemicals";
import {
  X,
  Package,
  FlaskConical,
  RotateCcw,
  ShieldCheck,
  Check,
  Glasses,
  HandMetal,
  Shirt,
  RotateCw,
  Hand,
} from "lucide-react";

interface InventoryDrawerProps {
  onClose: () => void;
}

export function InventoryDrawer({ onClose }: InventoryDrawerProps) {
  const isLabCoatEquipped = useInventoryStore((s) => s.isLabCoatEquipped);
  const isGogglesEquipped = useInventoryStore((s) => s.isGogglesEquipped);
  const isGlovesEquipped = useInventoryStore((s) => s.isGlovesEquipped);
  const togglePPE = useInventoryStore((s) => s.togglePPE);
  const mountedApparatus = useInventoryStore((s) => s.mountedApparatus);
  const returnToStorage = useInventoryStore((s) => s.returnToStorage);
  const rotateHeldItem = useInventoryStore((s) => s.rotateHeldItem);
  const heldItem = useInteractionStore((s) => s.heldItem);
  const pickup = useInteractionStore((s) => s.pickup);
  const setNotification = useInteractionStore((s) => s.setNotification);

  const equipmentList = EquipmentManager.getInstance().getAll();

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-end bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative h-full w-full max-w-lg border-l border-slate-800 bg-slate-900/95 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto text-slate-200">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <Package className="h-6 w-6 text-sky-400" />
              <div>
                <h3 className="text-lg font-bold text-white">Laboratory Inventory</h3>
                <p className="text-xs text-slate-400">Apparatus, Chemical Reagents & PPE</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* PPE Gear Status Banner */}
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Personal Protective Equipment</span>
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                onClick={() => togglePPE("lab_coat")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium border transition ${
                  isLabCoatEquipped
                    ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-300"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700"
                }`}
              >
                <Shirt className="h-3.5 w-3.5" />
                <span>Coat</span>
                {isLabCoatEquipped && <Check className="h-3 w-3 text-emerald-400" />}
              </button>

              <button
                onClick={() => togglePPE("safety_goggles")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium border transition ${
                  isGogglesEquipped
                    ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-300"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700"
                }`}
              >
                <Glasses className="h-3.5 w-3.5" />
                <span>Goggles</span>
                {isGogglesEquipped && <Check className="h-3 w-3 text-emerald-400" />}
              </button>

              <button
                onClick={() => togglePPE("nitrile_gloves")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium border transition ${
                  isGlovesEquipped
                    ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-300"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700"
                }`}
              >
                <HandMetal className="h-3.5 w-3.5" />
                <span>Gloves</span>
                {isGlovesEquipped && <Check className="h-3 w-3 text-emerald-400" />}
              </button>
            </div>
          </div>

          {/* Held Item Slot with Rotation Controls */}
          {heldItem && (
            <div className="mt-4 rounded-xl border border-sky-500/40 bg-sky-950/20 p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                    Currently in Hand
                  </span>
                  <p className="text-sm font-bold text-white mt-0.5">{heldItem.name}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => rotateHeldItem(Math.PI / 4)}
                    className="flex items-center gap-1 rounded-lg border border-sky-500/40 bg-slate-900 px-2.5 py-1 text-xs font-medium text-sky-300 hover:bg-slate-800 transition"
                  >
                    <RotateCw className="h-3 w-3" />
                    <span>Rotate</span>
                  </button>
                  <button
                    onClick={() => {
                      const res = returnToStorage(heldItem.id);
                      setNotification(res.message);
                    }}
                    className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 transition"
                  >
                    <RotateCcw className="h-3 w-3 text-amber-400" />
                    <span>Return</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Section: Laboratory Equipment */}
          <div className="mt-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center justify-between">
              <span>Calibrated Equipment</span>
              <span className="text-[11px] font-normal text-slate-400">{equipmentList.length} items</span>
            </h4>
            <div className="space-y-2">
              {equipmentList.map((eq) => {
                const isItemHeld = heldItem?.id === eq.id;
                const isMounted = Boolean(mountedApparatus[eq.id]);

                return (
                  <div
                    key={eq.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <FlaskConical className="h-4 w-4 text-sky-400 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-white">{eq.name}</p>
                        <p className="text-[11px] text-slate-400">
                          {eq.capacity ? `${eq.capacity} • ` : ""}
                          {eq.material}
                          {isMounted && (
                            <span className="ml-1.5 text-emerald-400 font-semibold">
                              [Mounted on Stand]
                            </span>
                          )}
                          {isItemHeld && (
                            <span className="ml-1.5 text-sky-400 font-semibold">[In Hand]</span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {eq.id === "burette-50" && !isMounted && (
                        <button
                          onClick={() => {
                            useInventoryStore.getState().mountEquipment("burette-50", "stand-burette", "clamp");
                            setNotification("Mounted 50 mL Burette onto Retort Clamp.");
                          }}
                          className="rounded-lg bg-emerald-500/20 px-2 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/30 transition border border-emerald-500/30"
                        >
                          Mount
                        </button>
                      )}

                      {eq.id === "flask-conical-250" && !isMounted && (
                        <button
                          onClick={() => {
                            useInventoryStore.getState().mountEquipment("flask-conical-250", "stand-burette", "base");
                            setNotification("Positioned Conical Flask onto Contrast Stand Base.");
                          }}
                          className="rounded-lg bg-emerald-500/20 px-2 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/30 transition border border-emerald-500/30"
                        >
                          Mount
                        </button>
                      )}

                      {eq.isPickable && !isItemHeld && (
                        <button
                          onClick={() => {
                            pickup(eq.id);
                            setNotification(`Equipped ${eq.name} in hand.`);
                          }}
                          className="flex items-center gap-1 rounded-lg bg-sky-500/20 px-2.5 py-1 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/30 transition border border-sky-500/30"
                          title="Pick up and hold in hand"
                        >
                          <Hand className="h-3 w-3" />
                          <span>Equip</span>
                        </button>
                      )}

                      {eq.isPickable && (
                        <button
                          onClick={() => {
                            const res = returnToStorage(eq.id);
                            setNotification(res.message);
                          }}
                          title="Return to default storage position"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-amber-300 transition"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section: Chemical Reagents */}
          <div className="mt-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Chemical Solutions & Indicators
            </h4>
            <div className="space-y-2">
              {DEFAULT_CHEMICALS.map((chem) => {
                const isChemHeld = heldItem?.id === chem.id;

                return (
                  <div
                    key={chem.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-white">{chem.name}</p>
                        <span className="font-mono text-[10px] text-sky-400">
                          {chem.chemicalFormula}
                        </span>
                        {isChemHeld && (
                          <span className="rounded bg-sky-500/20 px-1.5 py-0.2 text-[10px] font-semibold text-sky-300 border border-sky-500/30">
                            In Hand
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {chem.concentration ? `${chem.concentration} • ` : ""}
                        {chem.currentVolume} mL / {chem.maxCapacity} mL • {chem.ghs.pictogram}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!isChemHeld && (
                        <button
                          onClick={() => {
                            pickup(chem.id);
                            setNotification(`Equipped ${chem.name} in hand.`);
                          }}
                          className="flex items-center gap-1 rounded-lg bg-sky-500/20 px-2.5 py-1 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/30 transition border border-sky-500/30"
                          title="Pick up chemical bottle"
                        >
                          <Hand className="h-3 w-3" />
                          <span>Equip</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          const res = returnToStorage(chem.id);
                          setNotification(res.message);
                        }}
                        title="Return to chemical shelf"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-amber-300 transition"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-6 border-t border-slate-800 pt-4 flex items-center justify-between text-xs text-slate-400">
          <span>Press <strong className="text-white">I</strong> or click anywhere outside to close</span>
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
          >
            Close Drawer
          </button>
        </div>
      </div>
    </div>
  );
}

