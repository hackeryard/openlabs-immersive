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
  isHoldingFreeKey: boolean;
  graphicsQuality: GraphicsQuality;
  isContextLost: boolean;
  targetedObject: TargetedObjectInfo | null;
  activeInspection: TargetedObjectInfo | null;
  fps: number;

  // Actions
  setPointerLocked: (locked: boolean) => void;
  setIsHoldingFreeKey: (holding: boolean) => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setContextLost: (lost: boolean) => void;
  setTargetedObject: (target: TargetedObjectInfo | null) => void;
  openInspection: (target: TargetedObjectInfo) => void;
  closeInspection: () => void;
  setFps: (fps: number) => void;
}

export const useRuntimeStore = create<RuntimeState>((set) => ({
  isPointerLocked: false,
  isHoldingFreeKey: false,
  graphicsQuality: "medium",
  isContextLost: false,
  targetedObject: null,
  activeInspection: null,
  fps: 60,

  setPointerLocked: (locked) => set({ isPointerLocked: locked }),
  setIsHoldingFreeKey: (holding) => set({ isHoldingFreeKey: holding }),
  setGraphicsQuality: (quality) => set({ graphicsQuality: quality }),
  setContextLost: (lost) => set({ isContextLost: lost }),
  setTargetedObject: (target) => set({ targetedObject: target }),
  openInspection: (target) => {
    if (typeof document !== "undefined" && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({ activeInspection: target, isPointerLocked: false });
  },
  closeInspection: () => set({ activeInspection: null }),
  setFps: (fps) => set({ fps }),
}));
