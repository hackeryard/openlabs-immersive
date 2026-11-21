"use client";

import React, { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Compass,
  MapPin,
  FlaskConical,
  Atom,
  Dna,
  DoorOpen,
  X,
  Keyboard,
  Send,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";
import { useLobbyStore } from "../store/useLobbyStore";
import { FAST_TRAVEL_POINTS, MAIN_LOBBY_GATES } from "../data/buildingDirectory";

interface LobbyHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function LobbyHUD({ onLockPointer, isPointerLocked }: LobbyHUDProps) {
  const router = useRouter();
  const pathname = usePathname();

  const targetedDoor = useLobbyStore((s) => s.targetedDoor);
  const comingSoonItem = useLobbyStore((s) => s.comingSoonItem);
  const closeComingSoon = useLobbyStore((s) => s.closeComingSoon);
  const isDirectoryOpen = useLobbyStore((s) => s.isDirectoryOpen);
  const setIsDirectoryOpen = useLobbyStore((s) => s.setIsDirectoryOpen);
  const toggleDirectory = useLobbyStore((s) => s.toggleDirectory);
  const isControlsOpen = useLobbyStore((s) => s.isControlsOpen);
  const toggleControls = useLobbyStore((s) => s.toggleControls);
  const setIsControlsOpen = useLobbyStore((s) => s.setIsControlsOpen);
  const fastTravelTo = useLobbyStore((s) => s.fastTravelTo);
  const isTransitioning = useLobbyStore((s) => s.isTransitioning);
  const transitionMessage = useLobbyStore((s) => s.transitionMessage);
  const transitionDestination = useLobbyStore((s) => s.transitionDestination);
  const startTransition = useLobbyStore((s) => s.startTransition);
  const cancelTransition = useLobbyStore((s) => s.cancelTransition);
  const playerPos = useLobbyStore((s) => s.playerPos);
  const isCutsceneActive = useLobbyStore((s) => s.isCutsceneActive);
  const startCutscene = useLobbyStore((s) => s.startCutscene);

  // Clear transition whenever pathname changes or on initial mount
  useEffect(() => {
    cancelTransition();
  }, [pathname, cancelTransition]);

  // Current zone calculation
  const currentZone = useMemo(() => {
    const [x, , z] = playerPos;
    if (z < -6) return { name: "Chemistry Department Portal", color: "text-sky-400" };
    if (x > 6) return { name: "Physics Department Portal", color: "text-amber-400" };
    if (x < -6) return { name: "Biology Department Portal", color: "text-emerald-400" };
    if (z > 6) return { name: "Campus Entrance & Turnstiles", color: "text-slate-300" };
    return { name: "Central Atrium & Information Desk", color: "text-white" };
  }, [playerPos]);

  // Route transition handler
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

  if (isCutsceneActive) return null;

  return (
    <div className="pointer-events-none absolute inset-0 select-none overflow-hidden z-20 font-sans">
      {/* ========================================================
          1. TOP NAVIGATION / STATUS BAR
         ======================================================== */}
      <header className="pointer-events-auto flex items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-6 py-3 backdrop-blur-md">
        {/* Brand & Current Location */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <FlaskConical className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-white">
                  OpenLabs Virtual Building
                </span>
                <span className="rounded bg-sky-500/20 px-1.5 py-0.2 text-[10px] font-semibold uppercase tracking-wider text-sky-300 border border-sky-500/30">
                  Main Atrium
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <MapPin className="h-3 w-3 text-sky-400" />
                <span className={currentZone.color}>{currentZone.name}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick HUD Actions */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={startCutscene}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-950/60 px-3 py-1.5 text-xs font-semibold text-sky-300 backdrop-blur transition hover:border-sky-400 hover:bg-sky-900/80"
            title="Watch cinematic campus flythrough tour"
          >
            <Sparkles className="h-3.5 w-3.5 text-sky-400" />
            <span>Tour</span>
          </button>

          <button
            onClick={toggleDirectory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
          >
            <Compass className="h-3.5 w-3.5 text-sky-400" />
            <span>Campus Directory</span>
            <span className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 border border-slate-700">
              Tab
            </span>
          </button>

          <button
            onClick={toggleControls}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-slate-500 hover:bg-slate-800"
          >
            <Keyboard className="h-3.5 w-3.5 text-slate-400" />
            <span>Controls</span>
          </button>

          <Link
            href="/chemistry"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-md shadow-sky-500/20 transition hover:bg-sky-400"
          >
            <DoorOpen className="h-3.5 w-3.5" />
            <span>Chemistry Lobby</span>
          </Link>
        </div>
      </header>

      {/* ========================================================
          2. CROSSHAIR RETICLE & TARGET PROMPT BADGE
         ======================================================== */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        {/* Center Reticle */}
        <div
          className={`h-2.5 w-2.5 rounded-full transition-all duration-200 ${
            targetedDoor
              ? "scale-150 bg-sky-400 ring-4 ring-sky-500/40"
              : "bg-white/80 ring-2 ring-black/40"
          }`}
        />

        {/* Reticle Tooltip */}
        {targetedDoor && !comingSoonItem && !isDirectoryOpen && (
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

      {/* ========================================================
          3. POINTER LOCK PROMPT & CONTROLS PILL
         ======================================================== */}
      {!isPointerLocked && !isDirectoryOpen && !comingSoonItem && !isControlsOpen && (
        <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2">
          <div
            className="pointer-events-auto cursor-pointer rounded-full border-2 border-slate-700 bg-slate-950/95 px-6 py-2.5 text-center shadow-2xl backdrop-blur-md transition hover:border-sky-400 hover:bg-slate-900"
            onClick={onLockPointer}
          >
            <p className="text-xs font-semibold text-slate-100">
              Click anywhere on screen to <span className="font-bold text-sky-400">Walk & Explore OpenLabs in 3D</span>
            </p>
            <p className="mt-1 text-xs text-slate-300 font-medium">
              [WASD] Walk • [Mouse] Look • [E] Enter Gate • [Tab] Campus Directory • <strong className="text-amber-400 font-bold">Hold Alt to Free Cursor</strong>
            </p>
          </div>
        </div>
      )}

      {isPointerLocked && !isDirectoryOpen && !comingSoonItem && !isControlsOpen && (
        <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border-2 border-slate-700 bg-slate-950/95 px-6 py-2 text-xs text-slate-200 backdrop-blur shadow-2xl">
            <span><strong className="text-sky-300 font-bold">WASD</strong> Walk</span>
            <span>•</span>
            <span><strong className="text-sky-300 font-bold">Mouse</strong> Look</span>
            <span>•</span>
            <span><strong className="text-emerald-400 font-bold">E</strong> Enter Gate</span>
            <span>•</span>
            <span><strong className="text-sky-400 font-bold">Tab</strong> Directory</span>
            <span>•</span>
            <span className="text-amber-300 font-semibold"><strong className="text-amber-400 font-bold">Hold Alt</strong> to Free Cursor</span>
          </div>
        </div>
      )}

      {/* ========================================================
          4. CLEAN "COMING SOON" MODAL (NOTHING ELSE!)
         ======================================================== */}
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
              This department is currently under development.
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

      {/* ========================================================
          5. CAMPUS DIRECTORY & FAST TRAVEL MODAL ([Tab])
         ======================================================== */}
      {isDirectoryOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/95 shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
                  <Compass className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">OpenLabs Campus Directory</h2>
                  <p className="text-xs text-slate-400">
                    Grand Atrium Subject Gates & Fast-Travel
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsDirectoryOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Fast Travel Quick Bar */}
            <div className="border-b border-slate-800/80 bg-slate-950/60 px-6 py-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">
                  Fast-Travel Teleport:
                </span>
                <button
                  onClick={() => {
                    setIsDirectoryOpen(false);
                    startCutscene();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-950/40 px-2.5 py-1 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20"
                >
                  <Sparkles className="h-3 w-3 text-sky-400" />
                  <span>Replay Cinematic Tour</span>
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {FAST_TRAVEL_POINTS.map((pt) => (
                  <button
                    key={pt.id}
                    onClick={() => fastTravelTo(pt)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1 text-xs text-slate-300 transition hover:border-sky-500/50 hover:bg-sky-500/10 hover:text-white"
                  >
                    <Send className="h-3 w-3 text-sky-400" />
                    <span>{pt.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Department Gates Grid */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-3">
                {MAIN_LOBBY_GATES.map((gate) => {
                  const isAvailable = gate.isAvailable;
                  return (
                    <div
                      key={gate.id}
                      className={`relative flex flex-col justify-between rounded-xl border p-4 transition ${
                        isAvailable
                          ? "border-sky-500/40 bg-gradient-to-b from-sky-950/30 to-slate-900/50 shadow-lg shadow-sky-950/20"
                          : "border-slate-800 bg-slate-900/40 opacity-75"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span
                            className="rounded px-2 py-0.5 text-xs font-bold"
                            style={{
                              backgroundColor: `${gate.accentColor}20`,
                              color: gate.accentColor,
                              border: `1px solid ${gate.accentColor}40`,
                            }}
                          >
                            {gate.code}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                              isAvailable ? "text-emerald-400" : "text-amber-400"
                            }`}
                          >
                            {isAvailable ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            <span>{gate.statusLabel}</span>
                          </span>
                        </div>

                        <h3 className="mt-3 text-sm font-bold text-white">{gate.name}</h3>
                        <p className="mt-1 text-xs text-slate-300">{gate.subtitle}</p>
                      </div>

                      <div className="mt-4 border-t border-slate-800/60 pt-3">
                        {isAvailable && gate.destinationUrl ? (
                          <button
                            onClick={() =>
                              startTransition(
                                `Entering ${gate.name}...`,
                                gate.destinationUrl!
                              )
                            }
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-slate-950 shadow transition hover:bg-sky-400"
                          >
                            <DoorOpen className="h-3.5 w-3.5" />
                            <span>Enter Department</span>
                          </button>
                        ) : (
                          <div className="rounded-lg bg-slate-800/60 px-3 py-2 text-center text-xs font-medium text-slate-400">
                            Coming Soon
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/60 px-6 py-3 text-xs text-slate-400">
              <span>Press [Tab] or [Esc] to return to Lobby</span>
              <button
                onClick={() => setIsDirectoryOpen(false)}
                className="font-medium text-sky-400 hover:text-sky-300"
              >
                Close Directory &rarr;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          6. CONTROLS HELPER MODAL
         ======================================================== */}
      {isControlsOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Keyboard className="h-5 w-5 text-sky-400" />
                <h3 className="text-base font-bold text-white">First-Person Navigation Controls</h3>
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
                <span className="font-mono font-bold text-sky-400">[W] [A] [S] [D] / Arrows</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Look Around / Aim</span>
                <span className="font-mono font-bold text-sky-400">Mouse (Click to lock)</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Sprint (Faster Walk)</span>
                <span className="font-mono font-bold text-sky-400">[Left Shift]</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Enter Department / Door</span>
                <span className="font-mono font-bold text-sky-400">[E]</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Campus Directory & Fast Travel</span>
                <span className="font-mono font-bold text-sky-400">[Tab] or [M]</span>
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

      {/* ========================================================
          7. PORTAL TRANSITION OVERLAY
         ======================================================== */}
      {isTransitioning && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 animate-in fade-in duration-200">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/40 animate-pulse">
            <FlaskConical className="h-8 w-8 animate-spin" />
          </div>
          <h2 className="mt-6 text-xl font-bold tracking-tight text-white">
            {transitionMessage || "Entering Department..."}
          </h2>
          <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-full bg-sky-400 animate-[shimmer_1s_infinite]" />
          </div>
          <button
            onClick={() => {
              const dest = transitionDestination || "/chemistry";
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
