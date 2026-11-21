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
import { useSimulationStore } from "@/features/simulation/store/useSimulationStore";
import { useTitrationStore } from "@/features/titration/store/useTitrationStore";
import { EquipmentEngine } from "@/features/simulation/engines/EquipmentEngine";

interface InteractionState {
  heldItem: HeldItem | null;
  targetedObject: (InteractableObject & { distance: number }) | null;
  targetedSurface: TargetedPlacementSurface | null;
  inspectedObject: InteractableObject | null;
  notification: string | null;
  isPouring: boolean;

  // Actions
  setHeldItem: (item: HeldItem | null) => void;
  setTargetedObject: (target: (InteractableObject & { distance: number }) | null) => void;
  setTargetedSurface: (surface: TargetedPlacementSurface | null) => void;
  setIsPouring: (isPouring: boolean) => void;
  pickup: (objectId: string) => boolean;
  placeHeldItem: (targetPos?: [number, number, number]) => boolean;
  dropHeldItem: () => boolean;
  unmountTargeted: () => boolean;
  deliverReagent: () => boolean;
  dispenseDrop: () => boolean;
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
    isPouring: false,

    setHeldItem: (item) => set({ heldItem: item }),
    setTargetedObject: (target) => set({ targetedObject: target }),
    setTargetedSurface: (surface) => set({ targetedSurface: surface }),
    setIsPouring: (isPouring) => set({ isPouring }),

    pickup: (objectId) => {
      const state = get();
      const object = registry.get(objectId);
      if (!object) return false;

      // Cannot pick up mounted equipment directly with E; must unmount with U first
      const mounted = useInventoryStore.getState().mountedApparatus;
      if (mounted[objectId]) {
        set({ notification: "Apparatus is mounted! Press [U] to unmount onto the workbench first." });
        setTimeout(() => set({ notification: null }), 3000);
        return false;
      }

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

      const target = state.targetedObject;
      const surface = state.targetedSurface;
      const isMountable =
        state.heldItem.modelType === "burette" ||
        state.heldItem.modelType === "flask" ||
        state.heldItem.id === "burette-50" ||
        state.heldItem.id === "flask-conical-250";

      const isTargetingStand =
        target?.id === "stand-burette" ||
        target?.id === "tile-contrast" ||
        target?.metadata?.modelType === "burette-stand" ||
        surface?.surfaceId === "stand-burette" ||
        (surface?.surfaceId === "station-titration" &&
          surface.position &&
          Math.hypot(surface.position[0], surface.position[2] - (-0.6)) < 0.65);

      // 1. Special mounting check if targeting apparatus stand directly with mountable equipment
      if (isTargetingStand && isMountable) {
        const slot =
          state.heldItem.modelType === "burette" || state.heldItem.id === "burette-50"
            ? "clamp"
            : "base";
        const mountRes = useInventoryStore
          .getState()
          .mountEquipment(state.heldItem.id, "stand-burette", slot);

        if (mountRes.success) {
          const itemName = state.heldItem.name;
          set({
            heldItem: null,
            targetedSurface: null,
            notification: mountRes.message || `Mounted: ${itemName}`,
          });

          const titrationState = useTitrationStore.getState();
          if (titrationState.currentStep.step === "apparatus_assembly") {
            titrationState.advanceStep();
          }

          setTimeout(() => {
            if (
              get().notification?.startsWith("Mounted") ||
              get().notification?.startsWith("Positioned")
            ) {
              set({ notification: null });
            }
          }, 3000);
          return true;
        } else {
          set({ notification: mountRes.message || "Cannot mount this item onto stand." });
          setTimeout(() => set({ notification: null }), 3000);
          return false;
        }
      }

      if (!state.targetedSurface) {
        set({ notification: "Aim at a table, shelf, or apparatus stand to place item [Q]." });
        setTimeout(() => set({ notification: null }), 3000);
        return false;
      }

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
          if (
            get().notification?.startsWith("Placed") ||
            get().notification?.startsWith("Mounted")
          ) {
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

    dropHeldItem: () => {
      const state = get();
      if (!state.heldItem) return false;
      const itemName = state.heldItem.name;
      set({
        heldItem: null,
        targetedSurface: null,
        notification: `Dropped: ${itemName}`,
      });
      setTimeout(() => {
        if (get().notification?.startsWith("Dropped")) {
          set({ notification: null });
        }
      }, 3000);
      return true;
    },

    unmountTargeted: () => {
      const state = get();
      const target = state.targetedObject;
      const invStore = useInventoryStore.getState();
      const mounted = invStore.mountedApparatus;

      let idToUnmount: string | null = null;

      if (target?.id === "burette-50" || (target?.id === "stand-burette" && mounted["burette-50"])) {
        idToUnmount = "burette-50";
      } else if (
        target?.id === "flask-conical-250" ||
        (target?.id === "stand-burette" && mounted["flask-conical-250"])
      ) {
        idToUnmount = "flask-conical-250";
      } else if (target && mounted[target.id]) {
        idToUnmount = target.id;
      } else if (target?.id === "stand-burette") {
        const keys = Object.keys(mounted);
        if (keys.length > 0) {
          idToUnmount = keys[0];
        }
      }

      if (!idToUnmount) {
        set({ notification: "Target a mounted apparatus or retort stand to unmount [U]." });
        setTimeout(() => set({ notification: null }), 3000);
        return false;
      }

      const res = invStore.unmountEquipment(idToUnmount);
      if (res.success) {
        const itemName = registry.get(idToUnmount)?.name || idToUnmount;
        set({
          notification: `Unmounted ${itemName} onto titration workbench.`,
        });
        setTimeout(() => {
          if (get().notification?.startsWith("Unmounted")) {
            set({ notification: null });
          }
        }, 3000);
        return true;
      } else {
        set({ notification: res.message || "Failed to unmount apparatus." });
        setTimeout(() => set({ notification: null }), 3000);
        return false;
      }
    },

    deliverReagent: () => {
      const state = get();
      const currentHeld = state.heldItem;
      const target = state.targetedObject;
      const surface = state.targetedSurface;
      const simState = useSimulationStore.getState();
      const titrationState = useTitrationStore.getState();

      if (!currentHeld) {
        set({ notification: "No chemical reagent in hand. Pick up a reagent with [E]." });
        setTimeout(() => set({ notification: null }), 3000);
        return false;
      }

      const isTargetingStand =
        target?.id === "stand-burette" ||
        target?.id === "tile-contrast" ||
        surface?.surfaceId === "stand-burette" ||
        (surface?.surfaceId === "station-titration" &&
          surface.position &&
          Math.hypot(surface.position[0], surface.position[2] - (-0.6)) < 0.65);
      const isTargetingFlask = target?.id === "flask-conical-250" || isTargetingStand;
      const isTargetingBurette = target?.id === "burette-50" || isTargetingStand;

      // 1. Phenolphthalein Indicator
      if (currentHeld.id === "bottle-phenolphthalein" && isTargetingFlask) {
        const ok = simState.addIndicatorToFlask("phenolphthalein");
        if (ok) {
          set({
            notification: "Added 3 drops Phenolphthalein indicator (solution turns pink).",
          });
          if (titrationState.currentStep.step === "add_indicator") {
            titrationState.advanceStep();
          }
          setTimeout(() => set({ notification: null }), 3500);
          return true;
        }
      }

      // 2. NaOH Analyte delivery
      if (
        (currentHeld.id === "pipette-25" || currentHeld.id === "bottle-naoh") &&
        isTargetingFlask
      ) {
        const ok = simState.pipetteAnalyteToFlask();
        if (ok) {
          set({ notification: "Transferred 25.00 mL NaOH analyte into Conical Flask." });
          if (titrationState.currentStep.step === "pipette_analyte") {
            titrationState.advanceStep();
          }
          setTimeout(() => set({ notification: null }), 3500);
          return true;
        }
      }

      // 3. HCl Titrant Burette filling
      if (currentHeld.id === "bottle-hcl" && isTargetingBurette) {
        const ok = simState.fillBuretteWithTitrant();
        if (ok) {
          set({
            notification: "Filled Burette to 0.00 mL mark with standardized 0.100 M HCl.",
          });
          if (titrationState.currentStep.step === "fill_burette") {
            titrationState.advanceStep();
          }
          setTimeout(() => set({ notification: null }), 3500);
          return true;
        }
      }

      set({ notification: "Reagent cannot be delivered to this target. Aim at the appropriate vessel." });
      setTimeout(() => set({ notification: null }), 3000);
      return false;
    },

    dispenseDrop: () => {
      const state = get();
      const simState = useSimulationStore.getState();
      const titrationState = useTitrationStore.getState();
      const buretteMix = simState.vesselMixtures["burette-50"];

      if (!buretteMix || buretteMix.volume <= 0.01) {
        set({
          notification:
            "Burette is empty! Aim at burette with 0.100 M HCl bottle and press [Space] to fill.",
        });
        setTimeout(() => set({ notification: null }), 3500);
        return false;
      }

      const ok = simState.dispenseBurette(0.05);
      if (ok) {
        const flaskMix = EquipmentEngine.getInstance().getMixture("flask-conical-250");
        if (flaskMix.pH <= 8.4 && flaskMix.pH >= 6.0) {
          set({
            notification: `✨ Equivalence reached! (pH: ${flaskMix.pH.toFixed(2)}). Permanent faint pink / colorless endpoint. Record final reading [M].`,
          });
          if (titrationState.currentStep.step === "titrate_endpoint") {
            titrationState.advanceStep();
          }
        } else if (flaskMix.pH < 6.0) {
          set({
            notification: `⚠️ Titration overshot (pH: ${flaskMix.pH.toFixed(2)}). Too much acid added.`,
          });
          if (titrationState.currentStep.step === "titrate_endpoint") {
            titrationState.advanceStep();
          }
        } else {
          set({
            notification: `Dispensed 1 drop (0.05 mL HCl). Flask pH: ${flaskMix.pH.toFixed(2)}`,
          });
        }
        setTimeout(() => set({ notification: null }), 3500);
        return true;
      }
      return false;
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
