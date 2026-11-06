import { create } from "zustand";
import {
  InteractableObject,
  HeldItem,
  TargetedPlacementSurface,
  InteractionContext,
} from "../types";
import { InteractionManager } from "../services/InteractionManager";
import { InteractionRegistry } from "../services/InteractionRegistry";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { EquipmentManager } from "@/features/inventory/services/EquipmentManager";

interface InteractionState {
  heldItem: HeldItem | null;
  targetedObject: (InteractableObject & { distance: number }) | null;
  targetedSurface: TargetedPlacementSurface | null;
  inspectedObject: InteractableObject | null;
  notification: string | null;

  // Actions
  setHeldItem: (item: HeldItem | null) => void;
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

    setHeldItem: (item) => set({ heldItem: item }),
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
        useInventoryStore.getState().resetRotation();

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
        setTimeout(() => set({ notification: null }), 3500);
        return false;
      }
    },

    placeHeldItem: () => {
      const state = get();
      if (!state.heldItem) return false;

      // Special mounting check if targeting apparatus stand directly
      if (state.targetedObject?.id === "stand-burette" || state.targetedObject?.metadata?.modelType === "burette-stand") {
        const eqManager = EquipmentManager.getInstance();
        const slot = state.heldItem.modelType === "burette" || state.heldItem.id === "burette-50" ? "clamp" : "base";
        const mountRes = eqManager.mount(state.heldItem.id, "stand-burette", slot);
        if (mountRes.success) {
          const itemName = state.heldItem.name;
          set({
            heldItem: null,
            targetedSurface: null,
            notification: mountRes.message || `Mounted: ${itemName}`,
          });
          setTimeout(() => {
            if (get().notification?.startsWith("Mounted")) {
              set({ notification: null });
            }
          }, 3000);
          return true;
        }
      }

      if (!state.targetedSurface) return false;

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
          notification: result.message || `Placed: ${itemName}`,
        });

        setTimeout(() => {
          if (get().notification?.startsWith("Placed") || get().notification?.startsWith("Mounted")) {
            set({ notification: null });
          }
        }, 3000);

        return true;
      } else {
        set({ notification: result.error || "Cannot place item here" });
        setTimeout(() => set({ notification: null }), 3000);
        return false;
      }
    },

    inspect: (object) => {
      if (typeof document !== "undefined" && document.pointerLockElement) {
        document.exitPointerLock();
      }
      set({ inspectedObject: object });
    },

    closeInspection: () => {
      set({ inspectedObject: null });
    },

    setNotification: (msg) => {
      set({ notification: msg });
      if (msg) {
        setTimeout(() => {
          if (get().notification === msg) {
            set({ notification: null });
          }
        }, 3000);
      }
    },
  };
});
