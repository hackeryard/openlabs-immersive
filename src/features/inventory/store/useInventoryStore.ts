import { create } from "zustand";
import { PPEType, EquipmentItem } from "../types";
import { EquipmentManager } from "../services/EquipmentManager";
import { SafetyManager } from "../services/SafetyManager";
import { InteractionRegistry } from "@/features/interaction/services/InteractionRegistry";

interface InventoryState {
  // PPE States
  isLabCoatEquipped: boolean;
  isGogglesEquipped: boolean;
  isGlovesEquipped: boolean;

  // UI Drawer / Modal States
  isInventoryOpen: boolean;
  isSafetyModalOpen: boolean;

  // Held Item Orientation
  heldRotation: number; // in radians

  // Equipment Mount States (mapped by equipmentId -> { parentId, slotId })
  mountedApparatus: Record<string, { parentId: string; slotId: string }>;

  // Actions
  togglePPE: (type: PPEType) => void;
  equipAllPPE: () => void;
  unequipAllPPE: () => void;
  toggleInventory: () => void;
  setInventoryOpen: (open: boolean) => void;
  openSafetyModal: () => void;
  closeSafetyModal: () => void;
  rotateHeldItem: (delta: number) => void;
  resetRotation: () => void;

  mountEquipment: (equipmentId: string, parentId: string, slotId?: string) => { success: boolean; message: string };
  unmountEquipment: (equipmentId: string) => { success: boolean; message: string };
  returnToStorage: (itemId: string) => { success: boolean; message: string };
}

export const useInventoryStore = create<InventoryState>((set, get) => {
  const equipmentManager = EquipmentManager.getInstance();
  const safetyManager = SafetyManager.getInstance();
  const interactionRegistry = InteractionRegistry.getInstance();

  return {
    isLabCoatEquipped: false,
    isGogglesEquipped: false,
    isGlovesEquipped: false,
    isInventoryOpen: false,
    isSafetyModalOpen: false,
    heldRotation: 0,
    mountedApparatus: {},

    togglePPE: (type) => {
      const isNowEquipped = safetyManager.togglePPE(type);
      if (type === "lab_coat") set({ isLabCoatEquipped: isNowEquipped });
      if (type === "safety_goggles") set({ isGogglesEquipped: isNowEquipped });
      if (type === "nitrile_gloves") set({ isGlovesEquipped: isNowEquipped });
    },

    equipAllPPE: () => {
      safetyManager.setEquipped("lab_coat", true);
      safetyManager.setEquipped("safety_goggles", true);
      safetyManager.setEquipped("nitrile_gloves", true);
      set({
        isLabCoatEquipped: true,
        isGogglesEquipped: true,
        isGlovesEquipped: true,
      });
    },

    unequipAllPPE: () => {
      safetyManager.setEquipped("lab_coat", false);
      safetyManager.setEquipped("safety_goggles", false);
      safetyManager.setEquipped("nitrile_gloves", false);
      set({
        isLabCoatEquipped: false,
        isGogglesEquipped: false,
        isGlovesEquipped: false,
      });
    },

    toggleInventory: () => set((s) => ({ isInventoryOpen: !s.isInventoryOpen })),
    setInventoryOpen: (open) => set({ isInventoryOpen: open }),
    openSafetyModal: () => set({ isSafetyModalOpen: true }),
    closeSafetyModal: () => set({ isSafetyModalOpen: false }),

    rotateHeldItem: (delta) => set((s) => ({ heldRotation: (s.heldRotation + delta) % (Math.PI * 2) })),
    resetRotation: () => set({ heldRotation: 0 }),

    mountEquipment: (equipmentId, parentId, slotId) => {
      const result = equipmentManager.mount(equipmentId, parentId, slotId);
      if (result.success && result.position) {
        // Sync with interaction registry so raycaster and visual renderer update position
        interactionRegistry.updatePosition(equipmentId, result.position);
        interactionRegistry.setHeld(equipmentId, false);

        const regObj = interactionRegistry.get(equipmentId);
        if (regObj && regObj.metadata) {
          regObj.metadata.isMounted = true;
          regObj.metadata.mountedParentId = parentId;
        }

        const mountedItem = equipmentManager.get(equipmentId);
        set((s) => ({
          mountedApparatus: {
            ...s.mountedApparatus,
            [equipmentId]: {
              parentId,
              slotId: mountedItem?.mountedSlotId || slotId || "clamp",
            },
          },
        }));
      }
      return result;
    },

    unmountEquipment: (equipmentId) => {
      const result = equipmentManager.unmount(equipmentId);
      if (result.success) {
        const item = equipmentManager.get(equipmentId);
        const pos = result.unmountPosition || (item ? item.currentPosition : undefined);
        if (pos) {
          interactionRegistry.updatePosition(equipmentId, pos);
        }
        interactionRegistry.setHeld(equipmentId, false);

        const regObj = interactionRegistry.get(equipmentId);
        if (regObj && regObj.metadata) {
          regObj.metadata.isMounted = false;
          regObj.metadata.mountedParentId = undefined;
        }

        set((s) => {
          const next = { ...s.mountedApparatus };
          delete next[equipmentId];
          return { mountedApparatus: next };
        });
      }
      return result;
    },

    returnToStorage: (itemId) => {
      // 1. Try equipment manager
      const eqResult = equipmentManager.returnToStorage(itemId);
      if (eqResult.success) {
        interactionRegistry.updatePosition(itemId, eqResult.defaultPos);
        interactionRegistry.setHeld(itemId, false);
        set((s) => {
          const next = { ...s.mountedApparatus };
          delete next[itemId];
          return { mountedApparatus: next };
        });
        return eqResult;
      }

      // 2. Try chemical item in interaction registry
      const obj = interactionRegistry.get(itemId);
      if (obj) {
        // If default position exists in metadata or initial registry
        const defaultPos: [number, number, number] = obj.metadata?.defaultPosition || [-2.6, 1.14, -4.3];
        interactionRegistry.updatePosition(itemId, defaultPos);
        interactionRegistry.setHeld(itemId, false);
        return { success: true, message: `Returned ${obj.name} to storage.` };
      }

      return { success: false, message: `Item '${itemId}' not recognized.` };
    },
  };
});

