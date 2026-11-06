import { create } from "zustand";
import {
  InteractableObject,
  HeldItem,
  TargetedPlacementSurface,
  InteractionContext,
} from "../types";
import { InteractionManager } from "../services/InteractionManager";
import { InteractionRegistry } from "../services/InteractionRegistry";

interface InteractionState {
  heldItem: HeldItem | null;
  targetedObject: (InteractableObject & { distance: number }) | null;
  targetedSurface: TargetedPlacementSurface | null;
  inspectedObject: InteractableObject | null;
  notification: string | null;

  // Actions
  setTargetedObject: (target: (InteractableObject & { distance: number }) | null) => void;
  setTargetedSurface: (surface: TargetedPlacementSurface | null) => void;
  pickup: (objectId: string) => boolean;
  placeHeldItem: () => boolean;
  inspect: (object: InteractableObject) => void;
  closeInspection: () => void;
  setNotification: (msg: string | null) => void;
}

export const useInteractionStore = create<InteractionState>((set, get) => {
  const manager = InteractionManager.getInstance();
  const registry = InteractionRegistry.getInstance();

  return {
    heldItem: null,
    targetedObject: null,
    targetedSurface: null,
    inspectedObject: null,
    notification: null,

    setTargetedObject: (target) => set({ targetedObject: target }),
    setTargetedSurface: (surface) => set({ targetedSurface: surface }),

    pickup: (objectId) => {
      const state = get();
      const object = registry.get(objectId);
      if (!object) return false;

      const context: InteractionContext = {
        playerPosition: [0, 0, 0],
        cameraDirection: [0, 0, -1],
        heldItem: state.heldItem,
        targetedObject: state.targetedObject,
        targetedSurface: state.targetedSurface,
      };

      const result = manager.pickup(objectId, context);
      if (result.success) {
        const held = manager.createHeldItem(object);
        set({
          heldItem: held,
          targetedObject: null,
          notification: `Picked up: ${held.name}`,
        });

        // Clear notification after 3 seconds
        setTimeout(() => {
          if (get().notification?.startsWith("Picked up")) {
            set({ notification: null });
          }
        }, 3000);

        return true;
      } else {
        set({ notification: result.error || "Cannot pick up item" });
        setTimeout(() => set({ notification: null }), 2500);
        return false;
      }
    },

    placeHeldItem: () => {
      const state = get();
      if (!state.heldItem || !state.targetedSurface) return false;

      const context: InteractionContext = {
        playerPosition: [0, 0, 0],
        cameraDirection: [0, 0, -1],
        heldItem: state.heldItem,
        targetedObject: state.targetedObject,
        targetedSurface: state.targetedSurface,
      };

      const result = manager.place(state.heldItem, state.targetedSurface, context);
      if (result.success) {
        const itemName = state.heldItem.name;
        set({
          heldItem: null,
          targetedSurface: null,
          notification: `Placed: ${itemName}`,
        });

        setTimeout(() => {
          if (get().notification?.startsWith("Placed")) {
            set({ notification: null });
          }
        }, 3000);

        return true;
      } else {
        set({ notification: result.error || "Cannot place item here" });
        setTimeout(() => set({ notification: null }), 2500);
        return false;
      }
    },

    inspect: (object) => {
      if (typeof document !== "undefined" && document.pointerLockElement) {
        document.exitPointerLock();
      }
      set({ inspectedObject: object });
    },

    closeInspection: () => set({ inspectedObject: null }),

    setNotification: (msg) => set({ notification: msg }),
  };
});
