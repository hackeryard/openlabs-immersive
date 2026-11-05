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
  isDraggingLook: boolean;
  graphicsQuality: GraphicsQuality;
  isContextLost: boolean;
  targetedObject: TargetedObjectInfo | null;
  activeInspection: TargetedObjectInfo | null;
  fps: number;
  
  // Actions
  setIsDraggingLook: (dragging: boolean) => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setContextLost: (lost: boolean) => void;
  setTargetedObject: (target: TargetedObjectInfo | null) => void;
  openInspection: (target: TargetedObjectInfo) => void;
  closeInspection: () => void;
  setFps: (fps: number) => void;
}

export const useRuntimeStore = create<RuntimeState>((set) => ({
  isDraggingLook: false,
  graphicsQuality: "medium",
  isContextLost: false,
  targetedObject: null,
  activeInspection: null,
  fps: 60,

  setIsDraggingLook: (dragging) => set({ isDraggingLook: dragging }),
  setGraphicsQuality: (quality) => set({ graphicsQuality: quality }),
  setContextLost: (lost) => set({ isContextLost: lost }),
  setTargetedObject: (target) => set({ targetedObject: target }),
  openInspection: (target) => set({ activeInspection: target, isDraggingLook: false }),
  closeInspection: () => set({ activeInspection: null }),
  setFps: (fps) => set({ fps }),
}));
