import { create } from "zustand";

export type GraphicsQuality = "low" | "medium" | "high";

export interface TargetedObjectInfo {
  id: string;
  name: string;
  category?: string;
  actionPrompt?: string;
  description?: string;
  items?: string[];
  distance: number;
}

interface RuntimeState {
  isPointerLocked: boolean;
  isPaused: boolean;
  graphicsQuality: GraphicsQuality;
  isContextLost: boolean;
  targetedObject: TargetedObjectInfo | null;
  activeInspection: TargetedObjectInfo | null;
  fps: number;
  
  // Actions
  setPointerLocked: (locked: boolean) => void;
  setPaused: (paused: boolean) => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setContextLost: (lost: boolean) => void;
  setTargetedObject: (target: TargetedObjectInfo | null) => void;
  openInspection: (target: TargetedObjectInfo) => void;
  closeInspection: () => void;
  unlockCursor: () => void;
  setFps: (fps: number) => void;
}

export const useRuntimeStore = create<RuntimeState>((set, get) => ({
  isPointerLocked: false,
  isPaused: true,
  graphicsQuality: "medium",
  isContextLost: false,
  targetedObject: null,
  activeInspection: null,
  fps: 60,

  setPointerLocked: (locked) => set({ isPointerLocked: locked, isPaused: !locked }),
  setPaused: (paused) => set({ isPaused: paused }),
  setGraphicsQuality: (quality) => set({ graphicsQuality: quality }),
  setContextLost: (lost) => set({ isContextLost: lost }),
  setTargetedObject: (target) => set({ targetedObject: target }),
  
  openInspection: (target) => {
    if (typeof document !== "undefined" && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({ activeInspection: target, isPointerLocked: false, isPaused: true });
  },

  closeInspection: () => set({ activeInspection: null }),

  unlockCursor: () => {
    if (typeof document !== "undefined" && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({ isPointerLocked: false, isPaused: true });
  },

  setFps: (fps) => set({ fps }),
}));
