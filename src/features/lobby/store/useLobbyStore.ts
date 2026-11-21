import { create } from "zustand";
import { FastTravelPoint, LobbyDoor, DepartmentGate, ExperimentDoor } from "../types";

export type AnyTargetable = DepartmentGate | ExperimentDoor | LobbyDoor;

interface LobbyState {
  targetedDoor: AnyTargetable | null;
  comingSoonItem: { title: string; subtitle?: string } | null;
  isDirectoryOpen: boolean;
  isControlsOpen: boolean;
  playerPos: [number, number, number];
  playerHeading: number;
  teleportTarget: { position: [number, number, number]; yaw: number } | null;
  isTransitioning: boolean;
  transitionMessage: string;
  transitionDestination: string | null;

  // Cinematic Intro Cutscene State
  isCutsceneActive: boolean;
  cutsceneTime: number;
  hasSeenIntro: boolean;

  // Actions
  setTargetedDoor: (door: AnyTargetable | null) => void;
  openComingSoon: (title: string, subtitle?: string) => void;
  closeComingSoon: () => void;
  setIsDirectoryOpen: (open: boolean) => void;
  toggleDirectory: () => void;
  setIsControlsOpen: (open: boolean) => void;
  toggleControls: () => void;
  setPlayerPos: (pos: [number, number, number]) => void;
  setPlayerHeading: (heading: number) => void;
  fastTravelTo: (point: FastTravelPoint) => void;
  teleportToCoords: (position: [number, number, number], yaw?: number) => void;
  clearTeleport: () => void;
  startTransition: (message: string, destination: string) => void;
  cancelTransition: () => void;

  startCutscene: () => void;
  stopCutscene: () => void;
  setCutsceneTime: (t: number) => void;
  setHasSeenIntro: (seen: boolean) => void;

  // Backward compatibility alias for tests
  inspectedDoor: AnyTargetable | null;
  setInspectedDoor: (door: AnyTargetable | null) => void;
}

export const useLobbyStore = create<LobbyState>((set) => ({
  targetedDoor: null,
  comingSoonItem: null,
  inspectedDoor: null,
  isDirectoryOpen: false,
  isControlsOpen: false,
  playerPos: [0, 1.0, 3.2],
  playerHeading: Math.PI,
  teleportTarget: null,
  isTransitioning: false,
  transitionMessage: "",
  transitionDestination: null,

  isCutsceneActive: false,
  cutsceneTime: 0,
  hasSeenIntro: false,

  setTargetedDoor: (door) => set({ targetedDoor: door }),
  openComingSoon: (title, subtitle) =>
    set({
      comingSoonItem: { title, subtitle },
      isDirectoryOpen: false,
      inspectedDoor: null,
    }),
  closeComingSoon: () => set({ comingSoonItem: null }),
  setInspectedDoor: (door) => {
    if (door && (door.status === "coming_soon" || !("isAvailable" in door) || !door.isAvailable)) {
      set({
        comingSoonItem: {
          title: door.name,
          subtitle: "subtitle" in door ? (door.subtitle as string) : "Under development",
        },
        inspectedDoor: door,
        isDirectoryOpen: false,
      });
    } else {
      set({ inspectedDoor: door, isDirectoryOpen: false });
    }
  },

  setIsDirectoryOpen: (open) => set({ isDirectoryOpen: open }),
  toggleDirectory: () => set((s) => ({ isDirectoryOpen: !s.isDirectoryOpen })),
  setIsControlsOpen: (open) => set({ isControlsOpen: open }),
  toggleControls: () => set((s) => ({ isControlsOpen: !s.isControlsOpen })),
  setPlayerPos: (pos) => set({ playerPos: pos }),
  setPlayerHeading: (heading) => set({ playerHeading: heading }),

  fastTravelTo: (point) =>
    set({
      teleportTarget: { position: point.position, yaw: point.yaw },
      isDirectoryOpen: false,
      comingSoonItem: null,
      inspectedDoor: null,
    }),

  teleportToCoords: (position, yaw = Math.PI) =>
    set({
      teleportTarget: { position, yaw },
      isDirectoryOpen: false,
      comingSoonItem: null,
      inspectedDoor: null,
    }),

  clearTeleport: () => set({ teleportTarget: null }),

  startTransition: (message, destination) =>
    set({
      isTransitioning: true,
      transitionMessage: message,
      transitionDestination: destination,
      isDirectoryOpen: false,
      comingSoonItem: null,
      inspectedDoor: null,
    }),

  cancelTransition: () =>
    set({
      isTransitioning: false,
      transitionMessage: "",
      transitionDestination: null,
    }),

  startCutscene: () =>
    set({
      isCutsceneActive: true,
      cutsceneTime: 0,
      isDirectoryOpen: false,
      isControlsOpen: false,
      comingSoonItem: null,
      targetedDoor: null,
    }),

  stopCutscene: () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("openlabs_intro_watched", "true");
      } catch {}
    }
    set({
      isCutsceneActive: false,
      hasSeenIntro: true,
      cutsceneTime: 0,
    });
  },

  setCutsceneTime: (t: number) => set({ cutsceneTime: t }),

  setHasSeenIntro: (seen: boolean) => set({ hasSeenIntro: seen }),
}));
