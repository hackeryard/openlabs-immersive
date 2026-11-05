"use client";

import React, { useEffect } from "react";
import { useRuntimeStore, GraphicsQuality } from "@/features/runtime/store/useRuntimeStore";
import { MousePointer, Play, AlertCircle, Eye, Settings, ShieldAlert } from "lucide-react";

interface GameHUDProps {
  onLockPointer: () => void;
}

export function GameHUD({ onLockPointer }: GameHUDProps) {
  const isPointerLocked = useRuntimeStore((s) => s.isPointerLocked);
  const isPaused = useRuntimeStore((s) => s.isPaused);
  const targetedObject = useRuntimeStore((s) => s.targetedObject);
  const graphicsQuality = useRuntimeStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useRuntimeStore((s) => s.setGraphicsQuality);
  const isContextLost = useRuntimeStore((s) => s.isContextLost);
  const fps = useRuntimeStore((s) => s.fps);

  // Esc key listener to update pause state when browser releases pointer lock
  useEffect(() => {
    const handlePointerLockChange = () => {
      const isLocked = document.pointerLockElement !== null;
      useRuntimeStore.getState().setPointerLocked(isLocked);
    };

    document.addEventListener("pointerlockchange", handlePointerLockChange);
    return () => {
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between overflow-hidden">
      {/* Top HUD bar */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 backdrop-blur text-xs font-mono text-slate-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>FPS: {fps}</span>
          <span className="text-slate-600">|</span>
          <span className="uppercase text-sky-400">{graphicsQuality} Quality</span>
        </div>

        {/* Quality switch */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-1 backdrop-blur text-xs">
          {(["low", "medium", "high"] as GraphicsQuality[]).map((q) => (
            <button
              key={q}
              onClick={() => setGraphicsQuality(q)}
              className={`rounded px-2.5 py-1 uppercase transition ${
                graphicsQuality === q
                  ? "bg-sky-500 font-semibold text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Center Screen: Dynamic Reticle / Crosshair */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className={`relative transition-all duration-150 ${
            targetedObject
              ? "h-4 w-4 rounded-full border-2 border-emerald-400 bg-emerald-400/20 scale-125"
              : "h-2 w-2 rounded-full bg-white/70 shadow-sm"
          }`}
        >
          {targetedObject && (
            <div className="absolute -inset-1.5 animate-ping rounded-full border border-emerald-400/50" />
          )}
        </div>

        {/* Interaction Prompt Box directly below reticle */}
        {targetedObject && (
          <div className="absolute top-[55%] flex flex-col items-center animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-slate-950/90 px-4 py-2 text-center shadow-xl backdrop-blur">
              <span className="flex h-5 w-5 items-center justify-center rounded bg-emerald-500 font-bold text-[11px] text-slate-950">
                E
              </span>
              <div className="text-left">
                <p className="text-xs font-semibold text-white">
                  {targetedObject.actionPrompt || "Interact"}
                </p>
                <p className="text-[10px] text-slate-400">
                  {targetedObject.name} • {targetedObject.distance}m
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls Pill */}
      <div className="flex justify-center p-4">
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border border-slate-800/80 bg-slate-950/70 px-5 py-2 text-xs text-slate-400 backdrop-blur">
          <span><strong className="text-white">WASD</strong> Move</span>
          <span>•</span>
          <span><strong className="text-white">Mouse</strong> Look</span>
          <span>•</span>
          <span><strong className="text-white">Shift</strong> Sprint</span>
          <span>•</span>
          <span><strong className="text-white">E</strong> Interact</span>
          <span>•</span>
          <span><strong className="text-white">Esc</strong> Release Cursor</span>
        </div>
      </div>

      {/* Pause / Resume Overlay (when pointer lock is released) */}
      {!isPointerLocked && !isContextLost && (
        <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm">
          <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900/95 p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
              <MousePointer className="h-7 w-7 animate-bounce" />
            </div>

            <h3 className="mt-5 text-xl font-bold text-white">Laboratory Paused</h3>
            <p className="mt-2 text-sm text-slate-400">
              Click anywhere inside the laboratory viewport to engage first-person controls.
            </p>

            <button
              onClick={onLockPointer}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-400"
            >
              <Play className="h-4 w-4 fill-slate-950" />
              <span>Resume Laboratory</span>
            </button>
          </div>
        </div>
      )}

      {/* WebGL Context Loss Recovery Screen */}
      {isContextLost && (
        <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-slate-950/90 backdrop-blur-md">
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

