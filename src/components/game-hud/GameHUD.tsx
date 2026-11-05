"use client";

import React, { useEffect } from "react";
import { useRuntimeStore, GraphicsQuality } from "@/features/runtime/store/useRuntimeStore";
import {
  CheckCircle2,
  X,
  Sliders,
  ShieldAlert,
  PackageCheck,
  MousePointer2,
  Lock,
  Unlock
} from "lucide-react";

interface GameHUDProps {
  onLockPointer: () => void;
}

export function GameHUD({ onLockPointer }: GameHUDProps) {
  const isPointerLocked = useRuntimeStore((s) => s.isPointerLocked);
  const isHoldingFreeKey = useRuntimeStore((s) => s.isHoldingFreeKey);
  const targetedObject = useRuntimeStore((s) => s.targetedObject);
  const activeInspection = useRuntimeStore((s) => s.activeInspection);
  const closeInspection = useRuntimeStore((s) => s.closeInspection);
  const openInspection = useRuntimeStore((s) => s.openInspection);
  const graphicsQuality = useRuntimeStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useRuntimeStore((s) => s.setGraphicsQuality);
  const isContextLost = useRuntimeStore((s) => s.isContextLost);
  const fps = useRuntimeStore((s) => s.fps);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between overflow-hidden">
      {/* =========================================================================
          TOP HUD BAR
          ========================================================================= */}
      <div className="flex items-center justify-between p-4 z-30">
        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-1.5 backdrop-blur text-xs font-mono text-slate-300 shadow-md">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>FPS: {fps}</span>
          <span className="text-slate-600">|</span>
          <span className="uppercase text-sky-400 font-semibold">{graphicsQuality}</span>
        </div>

        {/* Status indicator & Graphics Quality Switcher */}
        <div
          className="pointer-events-auto flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Cursor status badge */}
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-xs backdrop-blur shadow-md">
            {isPointerLocked ? (
              <span className="flex items-center gap-1 text-slate-300">
                <Lock className="h-3 w-3 text-sky-400" />
                <span>FPS Look (Hold <strong>Esc</strong> to free cursor)</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-amber-300 font-medium">
                <Unlock className="h-3 w-3 text-amber-400" />
                <span>Cursor Free</span>
              </span>
            )}
          </div>

          {/* Graphics Quality Toggle */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/80 p-1 backdrop-blur text-xs shadow-md">
            <span className="px-2 text-slate-400 flex items-center gap-1">
              <Sliders className="h-3 w-3 text-slate-400" />
              <span>Quality:</span>
            </span>
            {(["low", "medium", "high"] as GraphicsQuality[]).map((q) => (
              <button
                key={q}
                onClick={(e) => {
                  e.stopPropagation();
                  setGraphicsQuality(q);
                }}
                className={`rounded-lg px-2.5 py-1 uppercase font-medium transition ${
                  graphicsQuality === q
                    ? "bg-sky-500 font-semibold text-slate-950 shadow"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* =========================================================================
          CENTER RETICLE & INTERACTION PROMPT
          ========================================================================= */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <div
          className={`relative transition-all duration-200 ${
            targetedObject
              ? "h-5 w-5 rounded-full border-2 border-emerald-400 bg-emerald-400/25 scale-125 shadow-lg shadow-emerald-500/30"
              : "h-2 w-2 rounded-full bg-white/70 shadow-sm"
          }`}
        >
          {targetedObject && (
            <div className="absolute -inset-1 animate-ping rounded-full border border-emerald-400/60" />
          )}
        </div>

        {/* Prompt Card Floating Directly Under Crosshair */}
        {targetedObject && !activeInspection && (
          <div className="absolute top-[56%] flex flex-col items-center animate-in fade-in zoom-in-95 duration-150 pointer-events-auto">
            <button
              onClick={(e) => {
                e.stopPropagation();
                openInspection(targetedObject);
              }}
              className="flex items-center gap-3 rounded-2xl border border-emerald-500/50 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur-md hover:bg-slate-900 transition hover:border-emerald-400 text-left cursor-pointer"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500 font-bold text-xs text-slate-950 shadow">
                E
              </span>
              <div>
                <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <span>{targetedObject.actionPrompt || "Inspect Station"}</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  <span className="text-emerald-400 font-medium">{targetedObject.name}</span> • {targetedObject.distance}m
                </p>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* =========================================================================
          STATION INSPECTION MODAL (Opens on 'E' or Click)
          ========================================================================= */}
      {activeInspection && (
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
                  <span>{activeInspection.category || "Station"}</span>
                </div>
                <h3 className="mt-2 text-xl font-bold text-white">
                  {activeInspection.name}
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
                {activeInspection.description ||
                  "Standard scientific equipment prepared for volumetric analytical experiments."}
              </p>

              {activeInspection.items && activeInspection.items.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Station Contents & Apparatus
                  </h4>
                  <ul className="mt-2 space-y-2">
                    {activeInspection.items.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5 text-xs text-slate-200"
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
            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeInspection();
                  onLockPointer();
                }}
                className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
              >
                Close Station
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeInspection();
                  onLockPointer();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition shadow"
              >
                <span>Return to Laboratory</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          BOTTOM CONTROLS PILL
          ========================================================================= */}
      <div className="flex justify-center p-4 z-20">
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border border-slate-800/80 bg-slate-950/85 px-5 py-2 text-xs text-slate-400 backdrop-blur shadow-lg">
          <span><strong className="text-white">Mouse</strong> Look</span>
          <span>•</span>
          <span><strong className="text-white">WASD</strong> Move</span>
          <span>•</span>
          <span><strong className="text-white">Shift</strong> Sprint</span>
          <span>•</span>
          <span><strong className="text-white">E</strong> Inspect Station</span>
          <span>•</span>
          <span className="text-amber-300"><strong className="text-white">Hold Esc</strong> Free Cursor</span>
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
