"use client";

import React, { useEffect } from "react";
import { useRuntimeStore, GraphicsQuality } from "@/features/runtime/store/useRuntimeStore";
import {
  MousePointer,
  Play,
  CheckCircle2,
  X,
  Sliders,
  ShieldAlert,
  Unlock,
  PackageCheck
} from "lucide-react";

interface GameHUDProps {
  onLockPointer: () => void;
}

export function GameHUD({ onLockPointer }: GameHUDProps) {
  const isPointerLocked = useRuntimeStore((s) => s.isPointerLocked);
  const isPaused = useRuntimeStore((s) => s.isPaused);
  const targetedObject = useRuntimeStore((s) => s.targetedObject);
  const activeInspection = useRuntimeStore((s) => s.activeInspection);
  const closeInspection = useRuntimeStore((s) => s.closeInspection);
  const unlockCursor = useRuntimeStore((s) => s.unlockCursor);
  const graphicsQuality = useRuntimeStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useRuntimeStore((s) => s.setGraphicsQuality);
  const isContextLost = useRuntimeStore((s) => s.isContextLost);
  const fps = useRuntimeStore((s) => s.fps);

  // Esc key and pointerlockchange listener
  useEffect(() => {
    const handlePointerLockChange = () => {
      const isLocked = document.pointerLockElement !== null;
      useRuntimeStore.getState().setPointerLocked(isLocked);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (useRuntimeStore.getState().activeInspection) {
          useRuntimeStore.getState().closeInspection();
        } else {
          useRuntimeStore.getState().unlockCursor();
        }
      }
    };

    document.addEventListener("pointerlockchange", handlePointerLockChange);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between overflow-hidden">
      {/* =========================================================================
          TOP HUD BAR (Always interactive for Quality & Cursor controls)
          ========================================================================= */}
      <div className="flex items-center justify-between p-4 z-40">
        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-1.5 backdrop-blur text-xs font-mono text-slate-300 shadow-md">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>FPS: {fps}</span>
          <span className="text-slate-600">|</span>
          <span className="uppercase text-sky-400 font-semibold">{graphicsQuality}</span>
        </div>

        {/* Action Controls & Graphics Quality Switcher */}
        <div
          className="pointer-events-auto flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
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

          {/* Explicit Free Cursor / Pause Button */}
          {isPointerLocked ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                unlockCursor();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 backdrop-blur transition hover:bg-amber-500/20"
              title="Release cursor to interact with browser and settings [Esc]"
            >
              <Unlock className="h-3.5 w-3.5" />
              <span>Free Cursor [Esc]</span>
            </button>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onLockPointer();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow transition hover:bg-sky-400"
            >
              <Play className="h-3.5 w-3.5 fill-slate-950" />
              <span>Resume [Click]</span>
            </button>
          )}
        </div>
      </div>

      {/* =========================================================================
          CENTER RETICLE & INTERACTION PROMPT
          ========================================================================= */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        {/* Center Crosshair Dot / Ring */}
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
          <div className="absolute top-[56%] flex flex-col items-center animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/50 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur-md">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500 font-bold text-xs text-slate-950 shadow">
                E
              </span>
              <div className="text-left">
                <p className="text-xs font-semibold text-white">
                  {targetedObject.actionPrompt || "Inspect Station"}
                </p>
                <p className="text-[11px] text-slate-400">
                  <span className="text-emerald-400 font-medium">{targetedObject.name}</span> • {targetedObject.distance}m
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          STATION INSPECTION MODAL (Opens on 'E')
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
                }}
                className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
              >
                Close [Esc]
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeInspection();
                  onLockPointer();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition shadow"
              >
                <Play className="h-3.5 w-3.5 fill-slate-950" />
                <span>Return to Laboratory</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          PAUSE BANNER (Floating Card when Cursor is Free)
          ========================================================================= */}
      {!isPointerLocked && !activeInspection && !isContextLost && (
        <div
          className="pointer-events-auto absolute inset-x-0 bottom-16 flex justify-center p-4 z-30"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-sky-500/30 bg-slate-900/90 px-6 py-4 shadow-2xl backdrop-blur-md text-center sm:text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex-shrink-0">
              <MousePointer className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                Laboratory Paused — Cursor Free
              </p>
              <p className="text-xs text-slate-400">
                You can change graphics quality, navigate external links, or resume exploring.
              </p>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onLockPointer();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-lg shadow-sky-500/25 transition hover:bg-sky-400 flex-shrink-0"
            >
              <Play className="h-3.5 w-3.5 fill-slate-950" />
              <span>Resume Simulation</span>
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          BOTTOM CONTROLS PILL
          ========================================================================= */}
      <div className="flex justify-center p-4 z-20">
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border border-slate-800/80 bg-slate-950/80 px-5 py-2 text-xs text-slate-400 backdrop-blur shadow-lg">
          <span><strong className="text-white">WASD</strong> Move</span>
          <span>•</span>
          <span><strong className="text-white">Mouse</strong> Look</span>
          <span>•</span>
          <span><strong className="text-white">Shift</strong> Sprint</span>
          <span>•</span>
          <span><strong className="text-white">E</strong> Inspect Station</span>
          <span>•</span>
          <span><strong className="text-white">Esc</strong> Free Cursor</span>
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
