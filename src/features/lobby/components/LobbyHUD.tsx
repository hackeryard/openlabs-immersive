"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Compass,
  MapPin,
  Sparkles,
  FlaskConical,
  Atom,
  Dna,
  ShieldCheck,
  DoorOpen,
  Info,
  X,
  Keyboard,
  ArrowRight,
  Send,
  CheckCircle2,
  Clock,
  Lock,
} from "lucide-react";
import { useLobbyStore } from "../store/useLobbyStore";
import { DEPARTMENT_WINGS, FAST_TRAVEL_POINTS, LOBBY_DOORS } from "../data/buildingDirectory";
import { DepartmentId, LobbyDoor } from "../types";

interface LobbyHUDProps {
  onLockPointer: () => void;
  isPointerLocked: boolean;
}

export function LobbyHUD({ onLockPointer, isPointerLocked }: LobbyHUDProps) {
  const router = useRouter();

  const targetedDoor = useLobbyStore((s) => s.targetedDoor);
  const inspectedDoor = useLobbyStore((s) => s.inspectedDoor);
  const setInspectedDoor = useLobbyStore((s) => s.setInspectedDoor);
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
  const playerPos = useLobbyStore((s) => s.playerPos);

  const [activeTab, setActiveTab] = useState<"all" | DepartmentId>("all");

  // Determine current building zone based on player position
  const currentZone = useMemo(() => {
    const [x, , z] = playerPos;
    if (z < -8) return { name: "Chemistry Department Wing", color: "text-sky-400" };
    if (x > 8) return { name: "Physics Department Wing", color: "text-amber-400" };
    if (x < -8) return { name: "Biology & Life Sciences Wing", color: "text-emerald-400" };
    if (z > 8) return { name: "Safety Induction & Entrance", color: "text-indigo-400" };
    return { name: "Central Atrium & Information Desk", color: "text-slate-200" };
  }, [playerPos]);

  // Handle route transition with smooth timer
  useEffect(() => {
    if (isTransitioning && transitionDestination) {
      const timer = setTimeout(() => {
        router.push(transitionDestination);
      }, 950);
      return () => clearTimeout(timer);
    }
  }, [isTransitioning, transitionDestination, router]);

  // Filtered doors for directory tab
  const filteredDoors = useMemo(() => {
    if (activeTab === "all") return LOBBY_DOORS;
    return LOBBY_DOORS.filter((d) => d.department === activeTab);
  }, [activeTab]);

  return (
    <div className="pointer-events-none absolute inset-0 select-none overflow-hidden z-20 font-sans">
      {/* ========================================================
          1. TOP NAVIGATION / STATUS BAR
         ======================================================== */}
      <header className="pointer-events-auto flex items-center justify-between border-b border-slate-800/80 bg-slate-950/75 px-6 py-3 backdrop-blur-md">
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
                  Lobby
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
            href="/chemistry/titration"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-md shadow-sky-500/20 transition hover:bg-sky-400"
          >
            <DoorOpen className="h-3.5 w-3.5" />
            <span>Quick Enter Lab 101</span>
          </Link>
        </div>
      </header>

      {/* ========================================================
          2. CROSSHAIR RETICLE & TARGET INTERACTION BADGE
         ======================================================== */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        {/* Center Reticle */}
        <div
          className={`h-2.5 w-2.5 rounded-full transition-all duration-200 ${
            targetedDoor
              ? "scale-150 bg-sky-400 ring-4 ring-sky-500/40"
              : "bg-white/60 ring-2 ring-black/40"
          }`}
        />

        {/* Interactive Door/Station Target Tooltip */}
        {targetedDoor && !inspectedDoor && !isDirectoryOpen && (
          <div className="mt-6 flex flex-col items-center animate-in fade-in zoom-in-95 duration-150">
            <div className="rounded-xl border border-sky-500/50 bg-slate-950/90 px-4 py-2.5 text-center shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-center gap-2">
                <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-400 border border-sky-500/30">
                  {targetedDoor.code}
                </span>
                <span className="text-sm font-bold text-white">{targetedDoor.name}</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">{targetedDoor.description}</p>
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-3 py-1 text-xs font-semibold text-slate-950 shadow">
                <span className="rounded bg-slate-950/20 px-1 font-mono text-[10px] text-white">E</span>
                <span>{targetedDoor.actionPrompt}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================
          3. POINTER LOCK PROMPT (When un-engaged)
         ======================================================== */}
      {!isPointerLocked && !isDirectoryOpen && !inspectedDoor && !isControlsOpen && (
        <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="pointer-events-auto cursor-pointer rounded-full border border-sky-500/40 bg-slate-900/90 px-5 py-2.5 text-center shadow-2xl backdrop-blur-md transition hover:border-sky-400 hover:bg-slate-900"
            onClick={onLockPointer}
          >
            <p className="text-xs font-medium text-slate-200">
              Click anywhere on screen to <span className="font-semibold text-sky-400">Walk & Explore OpenLabs in 3D</span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              [WASD] Walk • [Mouse] Look • [E] Enter Doors • [Tab] Building Directory
            </p>
          </div>
        </div>
      )}

      {/* ========================================================
          4. CAMPUS DIRECTORY & FAST TRAVEL MODAL ([Tab])
         ======================================================== */}
      {isDirectoryOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/95 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
                  <Compass className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">OpenLabs Building Directory</h2>
                  <p className="text-xs text-slate-400">
                    Floor Map, Laboratory Wings, Status Schedules & Fast-Travel Teleportation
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

            {/* Department Navigation Tabs */}
            <div className="flex border-b border-slate-800 bg-slate-950/40 px-6">
              {[
                { id: "all", label: "All Facilities", icon: Sparkles },
                { id: "chemistry", label: "Chemistry Wing", icon: FlaskConical },
                { id: "physics", label: "Physics Wing", icon: Atom },
                { id: "biology", label: "Biology Wing", icon: Dna },
                { id: "safety", label: "Safety & Induction", icon: ShieldCheck },
              ].map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                      isSelected
                        ? "border-sky-400 text-sky-400"
                        : "border-transparent text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Fast Travel Quick Bar */}
            <div className="border-b border-slate-800/80 bg-slate-950/60 px-6 py-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">
                  Instant Fast-Travel Points:
                </span>
                <span className="text-[11px] text-slate-500">
                  Click any point to teleport immediately
                </span>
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

            {/* Main Content Area: Door Directory Grid */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredDoors.map((door) => {
                  const isActive = door.status === "active";
                  return (
                    <div
                      key={door.id}
                      className={`relative flex flex-col justify-between rounded-xl border p-4 transition ${
                        isActive
                          ? "border-sky-500/40 bg-gradient-to-b from-sky-950/30 to-slate-900/50 shadow-lg shadow-sky-950/20"
                          : "border-slate-800 bg-slate-900/40 opacity-85"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span
                            className="rounded px-2 py-0.5 text-xs font-bold"
                            style={{
                              backgroundColor: `${door.accentColor}20`,
                              color: door.accentColor,
                              border: `1px solid ${door.accentColor}40`,
                            }}
                          >
                            {door.code}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                              isActive ? "text-emerald-400" : "text-amber-400"
                            }`}
                          >
                            {isActive ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            <span>{door.statusLabel}</span>
                          </span>
                        </div>

                        <h3 className="mt-3 text-sm font-bold text-white">{door.name}</h3>
                        <p className="mt-1 text-xs text-slate-300 line-clamp-2">{door.description}</p>

                        <div className="mt-3 flex flex-wrap gap-1">
                          {door.equipment.slice(0, 3).map((item, idx) => (
                            <span
                              key={idx}
                              className="rounded bg-slate-800/80 px-2 py-0.5 text-[10px] text-slate-300"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="mt-4 flex items-center gap-2 border-t border-slate-800/60 pt-3">
                        {isActive && door.destinationUrl ? (
                          <button
                            onClick={() =>
                              startTransition(
                                `Entering ${door.name}...`,
                                door.destinationUrl!
                              )
                            }
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-slate-950 shadow transition hover:bg-sky-400"
                          >
                            <DoorOpen className="h-3.5 w-3.5" />
                            <span>Enter Workstation</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => setInspectedDoor(door)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                          >
                            <Info className="h-3.5 w-3.5" />
                            <span>Inspect Details</span>
                          </button>
                        )}

                        <button
                          onClick={() => {
                            // Find matching fast travel point or door position
                            useLobbyStore.getState().teleportToCoords(
                              [door.position[0], 1.0, door.position[2] + 2.5],
                              Math.PI
                            );
                          }}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800/60 p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white"
                          title="Walk to this door"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/60 px-6 py-3 text-xs text-slate-400">
              <span>Press [Tab] or [Esc] to exit Directory & resume walking</span>
              <button
                onClick={() => setIsDirectoryOpen(false)}
                className="font-medium text-sky-400 hover:text-sky-300"
              >
                Return to Lobby &rarr;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          5. LAB DOOR / STATION INSPECTION MODAL
         ======================================================== */}
      {inspectedDoor && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span
                className="rounded px-2.5 py-1 text-xs font-bold"
                style={{
                  backgroundColor: `${inspectedDoor.accentColor}20`,
                  color: inspectedDoor.accentColor,
                  border: `1px solid ${inspectedDoor.accentColor}40`,
                }}
              >
                {inspectedDoor.code} • {inspectedDoor.departmentName}
              </span>

              <button
                onClick={() => setInspectedDoor(null)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h2 className="mt-3 text-xl font-bold text-white">{inspectedDoor.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {inspectedDoor.description}
            </p>

            {/* Equipment list */}
            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Standard Apparatus & Instrumentation:
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                {inspectedDoor.equipment.map((eq, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                    <span>{eq}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Prerequisites */}
            {inspectedDoor.prerequisites && (
              <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/50 p-3">
                <span className="text-[11px] font-semibold text-slate-400">
                  Required Safety Clearance:
                </span>
                <p className="mt-0.5 text-xs text-slate-300">
                  {inspectedDoor.prerequisites.join(", ")}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
              <button
                onClick={() => setInspectedDoor(null)}
                className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-slate-700"
              >
                Close Briefing
              </button>

              {inspectedDoor.destinationUrl && inspectedDoor.status === "active" && (
                <button
                  onClick={() =>
                    startTransition(
                      `Entering ${inspectedDoor.name}...`,
                      inspectedDoor.destinationUrl!
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow transition hover:bg-sky-400"
                >
                  <DoorOpen className="h-4 w-4" />
                  <span>Enter Workstation</span>
                </button>
              )}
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
                <span>Look Around / Mouse Aim</span>
                <span className="font-mono font-bold text-sky-400">Mouse (Click to lock)</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Sprint (Faster Walk)</span>
                <span className="font-mono font-bold text-sky-400">[Left Shift]</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Enter Door / Inspect Station</span>
                <span className="font-mono font-bold text-sky-400">[E]</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Building Directory & Fast Travel</span>
                <span className="font-mono font-bold text-sky-400">[Tab] or [M]</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950/60 p-2.5">
                <span>Release Mouse Cursor</span>
                <span className="font-mono font-bold text-sky-400">[Escape]</span>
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
          7. PORTAL TRANSITION WIPE OVERLAY
         ======================================================== */}
      {isTransitioning && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 animate-in fade-in duration-300">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/40 animate-pulse">
            <FlaskConical className="h-8 w-8 animate-spin" />
          </div>
          <h2 className="mt-6 text-xl font-bold tracking-tight text-white">
            {transitionMessage || "Entering Laboratory..."}
          </h2>
          <p className="mt-2 text-xs text-slate-400">
            Calibrating physical apparatus, volumetric glassware & chemical simulation engine...
          </p>
          <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-full bg-sky-400 animate-[shimmer_1s_infinite]" />
          </div>
        </div>
      )}
    </div>
  );
}

