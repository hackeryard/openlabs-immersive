"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Compass,
  DoorOpen,
  ArrowLeft,
  X,
  Clock,
  Keyboard,
  Target,
  Sparkles,
} from "lucide-react";
import { useLobbyStore } from "@/features/lobby/store/useLobbyStore";

interface PhysicsLobbyHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function PhysicsLobbyHUD({ onLockPointer, isPointerLocked }: PhysicsLobbyHUDProps) {
  const router = useRouter();
  const pathname = usePathname();

  const targetedDoor = useLobbyStore((s) => s.targetedDoor);
  const comingSoonItem = useLobbyStore((s) => s.comingSoonItem);
  const closeComingSoon = useLobbyStore((s) => s.closeComingSoon);
  const isTransitioning = useLobbyStore((s) => s.isTransitioning);
  const transitionMessage = useLobbyStore((s) => s.transitionMessage);
  const transitionDestination = useLobbyStore((s) => s.transitionDestination);
  const cancelTransition = useLobbyStore((s) => s.cancelTransition);
  const isControlsOpen = useLobbyStore((s) => s.isControlsOpen);
  const toggleControls = useLobbyStore((s) => s.toggleControls);
  const setIsControlsOpen = useLobbyStore((s) => s.setIsControlsOpen);

  // Clear transition on mount and whenever pathname changes
  useEffect(() => {
    cancelTransition();
  }, [pathname, cancelTransition]);

  // Transition handler
  useEffect(() => {
    if (isTransitioning && transitionDestination) {
      if (document.pointerLockElement) {
        try {
          document.exitPointerLock();
        } catch {}
      }

      const timer = setTimeout(() => {
        const dest = transitionDestination;
        cancelTransition();
        router.push(dest);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [isTransitioning, transitionDestination, router, cancelTransition]);

  return (
    <div className="pointer-events-none absolute inset-0 select-none overflow-hidden z-20 font-sans">
      {/* Top Header */}
      <header className="pointer-events-auto flex items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-6 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Main Building Lobby</span>
          </Link>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-amber-400" />
            <span className="text-sm font-bold text-white">
              Physics Department Corridor
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleControls}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
          >
            <Keyboard className="h-3.5 w-3.5 text-slate-400" />
            <span>Controls</span>
          </button>

          <Link
            href="/physics/electromagnetism"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-500"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Enter Electromagnetism Lab</span>
          </Link>

          <Link
            href="/physics/optics"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-red-600/20 transition hover:bg-red-500"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Enter Laser Optics Lab</span>
          </Link>

          <Link
            href="/physics/projectile-motion"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-400"
          >
            <Target className="h-3.5 w-3.5" />
            <span>Enter Projectile Motion Lab</span>
          </Link>
        </div>
      </header>

      {/* Reticle */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div
          className={`h-2.5 w-2.5 rounded-full border border-white/60 transition-all duration-150 ${
            targetedDoor
              ? "scale-150 border-amber-400 bg-amber-400/40 shadow-lg shadow-amber-400/50"
              : "bg-white/20"
          }`}
        />

        {/* Targeted Door / Portal Action Banner */}
        {targetedDoor && (
          <div className="mt-4 flex flex-col items-center gap-1.5 rounded-xl border border-amber-500/40 bg-slate-950/90 px-4 py-2.5 shadow-xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2">
              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">
                {targetedDoor.code || "DOOR"}
              </span>
              <span className="text-xs font-bold text-white">
                {targetedDoor.name}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-300">
              <kbd className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                E
              </kbd>
              <span>
                {targetedDoor.isAvailable ? "Enter Lab Station" : "Station Status"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Pointer Lock Hint */}
      {!isPointerLocked && (
        <div className="pointer-events-auto absolute bottom-8 left-1/2 -translate-x-1/2">
          <button
            onClick={onLockPointer}
            className="group flex items-center gap-2.5 rounded-full border border-amber-500/40 bg-slate-950/90 px-6 py-3 text-sm font-semibold text-white shadow-2xl backdrop-blur-md transition hover:border-amber-400 hover:bg-slate-900"
          >
            <Sparkles className="h-4 w-4 text-amber-400 transition group-hover:scale-110" />
            <span>Click to Roam Physics Corridor</span>
          </button>
        </div>
      )}

      {/* Coming Soon Modal */}
      {comingSoonItem && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <button
              onClick={closeComingSoon}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
              <Clock className="h-6 w-6" />
            </div>

            <h3 className="text-lg font-bold text-white">
              {comingSoonItem.title}
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              {comingSoonItem.subtitle ||
                "This physics workstation is currently in development. Explore Lab 201: Projectile Motion & Kinematics Ballistics Lab now!"}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeComingSoon}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Controls Modal */}
      {isControlsOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <button
              onClick={() => setIsControlsOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-400">
                <Keyboard className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Physics Corridor Controls</h3>
                <p className="text-xs text-slate-400">Navigation & workstation interactions</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <span className="text-sm text-slate-300">Move Forward / Backward / Strafe</span>
                <div className="flex gap-1">
                  {["W", "A", "S", "D"].map((k) => (
                    <kbd key={k} className="rounded border border-slate-700 bg-slate-800 px-2 py-1 font-mono text-xs text-slate-200">
                      {k}
                    </kbd>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <span className="text-sm text-slate-300">Sprint</span>
                <kbd className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-200">
                  Shift
                </kbd>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <span className="text-sm text-slate-300">Look Around / Steer</span>
                <span className="font-mono text-xs text-slate-400">Mouse Movement</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <span className="text-sm text-slate-300">Interact with Door / Enter Lab</span>
                <kbd className="rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-amber-300">
                  E
                </kbd>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <span className="text-sm text-slate-300">Free Cursor</span>
                <kbd className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-200">
                  Alt / Esc
                </kbd>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setIsControlsOpen(false)}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transition Screen */}
      {isTransitioning && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950">
          <div className="relative flex flex-col items-center">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-amber-500/20 border-t-amber-400" />
            <p className="mt-6 text-base font-semibold text-white tracking-wide">
              {transitionMessage || "Transitioning..."}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              OpenLabs Physics Wing
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
