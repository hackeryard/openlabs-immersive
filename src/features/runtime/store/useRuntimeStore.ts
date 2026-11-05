import { create } from "zustand";

export type GraphicsQuality = "low" | "medium" | "high";

export interface TargetedObjectInfo {
  id: string;
  name: string;
  category?: string;
  actionPrompt?: string;
  distance: number;
}

interface RuntimeState {
  isPointerLocked: boolean;
  isPaused: boolean;
  graphicsQuality: GraphicsQuality;
  isContextLost: boolean;
  targetedObject: TargetedObjectInfo | null;
  fps: number;
  
  // Actions
  setPointerLocked: (locked: boolean) => void;
  setPaused: (paused: boolean) => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setContextLost: (lost: boolean) => void;
  setTargetedObject: (target: TargetedObjectInfo | null) => void;
  setFps: (fps: number) => void;
}

export const useRuntimeStore = create<RuntimeState>((set) => ({
  isPointerLocked: false,
  isPaused: true,
  graphicsQuality: "medium",
  isContextLost: false,
  targetedObject: null,
  fps: 60,

  setPointerLocked: (locked) => set({ isPointerLocked: locked, isPaused: !locked }),
  setPaused: (paused) => set({ isPaused: paused }),
  setGraphicsQuality: (quality) => set({ graphicsQuality: quality }),
  setContextLost: (lost) => set({ isContextLost: lost }),
  setTargetedObject: (target) => set({ targetedObject: target }),
  setFps: (fps) => set({ fps }),
}));

