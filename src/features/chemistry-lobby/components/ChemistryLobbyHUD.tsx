"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  FlaskConical,
  DoorOpen,
  ArrowLeft,
  X,
  Clock,
  Keyboard,
  Flame,
  Zap,
} from "lucide-react";
import { useLobbyStore } from "@/features/lobby/store/useLobbyStore";

interface ChemistryLobbyHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function ChemistryLobbyHUD({ onLockPointer, isPointerLocked }: ChemistryLobbyHUDProps) {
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
            <FlaskConical className="h-4 w-4 text-sky-400" />
            <span className="text-sm font-bold text-white">
              Chemistry Department Lobby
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
            href="/chemistry/electrochemistry"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-500"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Enter Electrochemistry Lab</span>
          </Link>

          <Link
            href="/chemistry/flame-test"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-400"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Enter Flame Test Lab</span>
          </Link>

          <Link
            href="/chemistry/titration"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-md shadow-sky-500/20 transition hover:bg-sky-400"
          >
            <DoorOpen className="h-3.5 w-3.5" />
            <span>Enter Titration Lab</span>
          </Link>
        </div>
      </header>

      {/* Reticle */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div
          className={`h-2.5 w-2.5 rounded-full transition-all duration-200 ${
            targetedDoor
              ? "scale-150 bg-sky-400 ring-4 ring-sky-500/40"
              : "bg-white/80 ring-2 ring-black/40"
          }`}
        />

        {targetedDoor && !comingSoonItem && (
          <div className="mt-6 flex flex-col items-center animate-in fade-in zoom-in-95 duration-150">
            <div className="rounded-xl border border-sky-500/50 bg-slate-950/90 px-4 py-2.5 text-center shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-center gap-2">
                <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-400 border border-sky-500/30">
                  {targetedDoor.code}
                </span>
                <span className="text-sm font-bold text-white">{targetedDoor.name}</span>
              </div>
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-3 py-1 text-xs font-semibold text-slate-950 shadow">
                <span className="rounded bg-slate-950/20 px-1 font-mono text-[10px] text-white">E</span>
                <span>{targetedDoor.actionPrompt}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pointer Lock Hint */}
      {!isPointerLocked && !comingSoonItem && !isControlsOpen && (
        <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2">
          <div
            className="pointer-events-auto cursor-pointer rounded-full border-2 border-slate-700 bg-slate-950/95 px-6 py-2.5 text-center shadow-2xl backdrop-blur-md transition hover:border-sky-400 hover:bg-slate-900"
            onClick={onLockPointer}
          >
            <p className="text-xs font-semibold text-slate-100">
              Click anywhere on screen to <span className="font-bold text-sky-400">Walk around Chemistry Hallway</span>
            </p>
            <p className="mt-1 text-xs text-slate-300 font-medium">
              [WASD] Walk • [Mouse] Look • [E] Enter Experiment Door • <strong className="text-amber-400 font-bold">Hold Alt to Free Cursor</strong>
            </p>
          </div>
        </div>
      )}

      {isPointerLocked && !comingSoonItem && !isControlsOpen && (
        <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border-2 border-slate-700 bg-slate-950/95 px-6 py-2 text-xs text-slate-200 backdrop-blur shadow-2xl">
            <span><strong className="text-sky-300 font-bold">WASD</strong> Walk</span>
            <span>•</span>
            <span><strong className="text-sky-300 font-bold">Mouse</strong> Look</span>
            <span>•</span>
            <span><strong className="text-emerald-400 font-bold">E</strong> Enter Door</span>
            <span>•</span>
            <span className="text-amber-300 font-semibold"><strong className="text-amber-400 font-bold">Hold Alt</strong> to Free Cursor</span>
          </div>
        </div>
      )}

      {/* Clean "Coming Soon" Modal */}
      {comingSoonItem && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900/95 p-6 text-center shadow-2xl">
            <button
              onClick={closeComingSoon}
              className="absolute top-4 right-4 rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Clock className="h-7 w-7" />
            </div>

            <h3 className="mt-4 text-lg font-bold text-white">{comingSoonItem.title}</h3>
            
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-400">
              <span>Coming Soon</span>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              This experiment is currently under development.
            </p>

            <button
              onClick={closeComingSoon}
              className="mt-6 w-full rounded-xl bg-slate-800 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 hover:text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Controls Modal */}
      {isControlsOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Keyboard className="h-5 w-5 text-sky-400" />
                <h3 className="text-base font-bold text-white">Navigation Controls</h3>
              </div>
              <button
                onClick={() => setIsControlsOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Walk Forward / Backward / Strafe</span>
                <span className="font-mono font-bold text-sky-400">[W] [A] [S] [D]</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Look Around</span>
                <span className="font-mono font-bold text-sky-400">Mouse</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Sprint</span>
                <span className="font-mono font-bold text-sky-400">[Shift]</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Enter Door</span>
                <span className="font-mono font-bold text-sky-400">[E]</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Free Mouse Cursor</span>
                <span className="font-mono font-bold text-amber-400">[Hold Alt]</span>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800 text-right">
              <button
                onClick={() => setIsControlsOpen(false)}
                className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transition Wipe */}
      {isTransitioning && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 animate-in fade-in duration-200">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/40 animate-pulse">
            <FlaskConical className="h-8 w-8 animate-spin" />
          </div>
          <h2 className="mt-6 text-xl font-bold tracking-tight text-white">
            {transitionMessage || "Entering Workstation..."}
          </h2>
          <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-full bg-sky-400 animate-[shimmer_1s_infinite]" />
          </div>
          <button
            onClick={() => {
              const dest = transitionDestination || "/chemistry/titration";
              cancelTransition();
              router.push(dest);
            }}
            className="mt-6 rounded-lg border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
          >
            Click if not redirected automatically &rarr;
          </button>
        </div>
      )}
    </div>
  );
}

