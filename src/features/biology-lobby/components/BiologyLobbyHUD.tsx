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
  Dna,
} from "lucide-react";
import { useLobbyStore } from "@/features/lobby/store/useLobbyStore";

interface BiologyLobbyHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function BiologyLobbyHUD({ onLockPointer, isPointerLocked }: BiologyLobbyHUDProps) {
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
            <Dna className="h-4 w-4 text-emerald-400" />
            <span className="text-sm font-bold text-white">
              Biology & Life Sciences Corridor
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
        </div>
      </header>

      {/* Target Door Interaction Banner */}
      {targetedDoor && !comingSoonItem && (
        <div className="pointer-events-auto absolute bottom-8 left-1/2 -translate-x-1/2 transform">
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-slate-900/95 px-6 py-4 shadow-2xl backdrop-blur-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <DoorOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {targetedDoor.code || "STATION"}
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-slate-300">
                  {"subtitle" in targetedDoor ? (targetedDoor as { subtitle?: string }).subtitle : "Active Laboratory Station"}
                </span>
              </div>
              <p className="text-base font-semibold text-white">
                {targetedDoor.name}
              </p>
            </div>
            <button
              onClick={() => {
                if (targetedDoor.isAvailable && targetedDoor.destinationUrl) {
                  router.push(targetedDoor.destinationUrl);
                }
              }}
              className="ml-4 flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 shadow-lg shadow-emerald-500/25"
            >
              <span>Walk Through Door or Click to Enter</span>
            </button>
          </div>
        </div>
      )}

      {/* Crosshair */}
      {isPointerLocked && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative flex items-center justify-center">
            <div className="h-1.5 w-1.5 rounded-full bg-white/70 shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
            <div className="absolute h-6 w-6 rounded-full border border-white/20" />
          </div>
        </div>
      )}

      {/* Click-to-play overlay */}
      {!isPointerLocked && !comingSoonItem && !isControlsOpen && (
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm">
          <div className="max-w-md rounded-2xl border border-slate-700 bg-slate-900/95 p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-white">
              Enter Biology & Life Sciences Department
            </h2>
            <p className="mt-2 text-xs text-slate-300">
              Click anywhere to take control of your avatar. Walk through doors to enter laboratories or use your keyboard to explore the corridor.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">W</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">A</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">S</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">D</span>
              <span>to Walk</span>
              <span className="mx-1">•</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">Mouse</span>
              <span>to Look</span>
            </div>
            <button
              onClick={onLockPointer}
              className="mt-6 w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 shadow-lg shadow-emerald-500/25"
            >
              Take Control [Click to Begin]
            </button>
          </div>
        </div>
      )}

      {/* Coming Soon Modal */}
      {comingSoonItem && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md">
          <div className="relative max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <button
              onClick={closeComingSoon}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-400">
                  Coming Soon
                </span>
                <h3 className="text-base font-bold text-white">
                  {comingSoonItem.title}
                </h3>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              {comingSoonItem.subtitle || "This biological research workstation is currently under calibration and will be available in the upcoming release."}
            </p>
            <button
              onClick={closeComingSoon}
              className="mt-5 w-full rounded-xl bg-slate-800 py-2 text-xs font-bold text-white hover:bg-slate-700"
            >
              Understood
            </button>
          </div>
        </div>
      )}

      {/* Controls Reference Modal */}
      {isControlsOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md">
          <div className="relative max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <button
              onClick={() => setIsControlsOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-bold text-white">Movement Controls</h3>
            <div className="mt-4 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span>Move Forward / Backward</span>
                <div className="flex gap-1 font-mono text-slate-100">
                  <span className="rounded bg-slate-800 px-1.5 py-0.5">W</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5">S</span>
                </div>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span>Strafe Left / Right</span>
                <div className="flex gap-1 font-mono text-slate-100">
                  <span className="rounded bg-slate-800 px-1.5 py-0.5">A</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5">D</span>
                </div>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span>Look Around</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-100">
                  Mouse Look
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span>Interact / Enter Station</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-100">
                  Walk Through / E
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Unlock Mouse Pointer</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-100">
                  Esc
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsControlsOpen(false)}
              className="mt-5 w-full rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Screen Fade Transition Overlay */}
      {isTransitioning && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 transition-opacity duration-500">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          <p className="mt-4 font-mono text-sm font-bold tracking-wider text-emerald-400">
            {transitionMessage || "Transitioning..."}
          </p>
        </div>
      )}
    </div>
  );
}
