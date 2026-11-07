import { EquipmentItem, MountValidationResult } from "../types";
import { DEFAULT_EQUIPMENT } from "../data/defaultEquipment";

export class EquipmentManager {
  private static instance: EquipmentManager;
  private equipmentMap: Map<string, EquipmentItem> = new Map();

  private constructor() {
    this.reset();
  }

  public static getInstance(): EquipmentManager {
    if (!EquipmentManager.instance) {
      EquipmentManager.instance = new EquipmentManager();
    }
    return EquipmentManager.instance;
  }

  public reset(): void {
    this.equipmentMap.clear();
    for (const item of DEFAULT_EQUIPMENT) {
      // Deep clone mount slots to avoid mutating constants
      const clone: EquipmentItem = {
        ...item,
        currentPosition: [...item.currentPosition],
        defaultPosition: [...item.defaultPosition],
        mountSlots: item.mountSlots?.map((slot) => ({ ...slot })),
      };
      this.equipmentMap.set(clone.id, clone);
    }
  }

  public get(id: string): EquipmentItem | undefined {
    return this.equipmentMap.get(id);
  }

  public getAll(): EquipmentItem[] {
    return Array.from(this.equipmentMap.values());
  }

  /**
   * Validates whether an equipment item can be mounted onto a target support apparatus.
   */
  public canMount(
    equipmentId: string,
    targetSupportId: string,
    preferredSlotId?: string
  ): MountValidationResult {
    const item = this.equipmentMap.get(equipmentId);
    if (!item) {
      return { allowed: false, reason: `Equipment '${equipmentId}' not found.` };
    }

    const support = this.equipmentMap.get(targetSupportId);
    if (!support || !support.mountSlots || support.mountSlots.length === 0) {
      return { allowed: false, reason: `Target '${targetSupportId}' does not have mounting slots.` };
    }

    // Find compatible available slot
    const targetSlot = support.mountSlots.find((slot) => {
      const typeMatches = slot.acceptedTypes.includes(item.modelType);
      const slotMatches = preferredSlotId ? slot.slotId === preferredSlotId : true;
      const isVacant = slot.mountedItemId === null;
      return typeMatches && slotMatches && isVacant;
    });

    if (!targetSlot) {
      // Check if slot is already occupied
      const occupiedSlot = support.mountSlots.find(
        (slot) => slot.acceptedTypes.includes(item.modelType) && slot.mountedItemId !== null
      );
      if (occupiedSlot) {
        return {
          allowed: false,
          reason: `Slot '${occupiedSlot.name}' on ${support.name} is already occupied.`,
        };
      }

      return {
        allowed: false,
        reason: `${item.name} is not compatible with ${support.name}.`,
      };
    }

    return { allowed: true, targetSlot };
  }

  /**
   * Mounts an equipment item onto a support apparatus (e.g., clamp a burette onto the stand).
   */
  public mount(
    equipmentId: string,
    targetSupportId: string,
    slotId?: string
  ): { success: boolean; message: string; position?: [number, number, number] } {
    const validation = this.canMount(equipmentId, targetSupportId, slotId);
    if (!validation.allowed || !validation.targetSlot) {
      return { success: false, message: validation.reason || "Mounting not permitted." };
    }

    const item = this.equipmentMap.get(equipmentId)!;
    const support = this.equipmentMap.get(targetSupportId)!;
    const slot = validation.targetSlot;

    // Calculate mounted world coordinates based on parent support position + slot offset
    const mountedPos: [number, number, number] = [
      support.currentPosition[0] + slot.relativePosition[0],
      support.currentPosition[1] + slot.relativePosition[1],
      support.currentPosition[2] + slot.relativePosition[2],
    ];

    slot.mountedItemId = item.id;
    item.isMounted = true;
    item.mountedParentId = support.id;
    item.mountedSlotId = slot.slotId;
    item.currentPosition = mountedPos;

    return {
      success: true,
      message: `Mounted ${item.name} into ${slot.name} on ${support.name}.`,
      position: mountedPos,
    };
  }

  /**
   * Unmounts an equipment item from its parent support apparatus.
   */
  public unmount(equipmentId: string): { success: boolean; message: string; unmountPosition?: [number, number, number] } {
    const item = this.equipmentMap.get(equipmentId);
    if (!item || !item.isMounted || !item.mountedParentId || !item.mountedSlotId) {
      return { success: false, message: `Item '${equipmentId}' is not currently mounted.` };
    }

    const support = this.equipmentMap.get(item.mountedParentId);
    if (support && support.mountSlots) {
      const slot = support.mountSlots.find((s) => s.slotId === item.mountedSlotId);
      if (slot) {
        slot.mountedItemId = null;
      }
    }

    item.isMounted = false;
    item.mountedParentId = undefined;
    item.mountedSlotId = undefined;

    // Place safely on the bench surface right beside the support stand
    const unmountPos: [number, number, number] = support
      ? [
          support.currentPosition[0] + (item.modelType === "burette" ? 0.35 : -0.35),
          0.96,
          support.currentPosition[2],
        ]
      : [...item.defaultPosition];

    item.currentPosition = unmountPos;

    return {
      success: true,
      message: `Unmounted ${item.name}.`,
      unmountPosition: unmountPos,
    };
  }

  /**
   * Returns an equipment item to its designated storage location.
   */
  public returnToStorage(id: string): { success: boolean; message: string; defaultPos: [number, number, number] } {
    const item = this.equipmentMap.get(id);
    if (!item) {
      return { success: false, message: `Equipment item '${id}' not found.`, defaultPos: [0, 0, 0] };
    }

    // Unmount if currently mounted
    if (item.isMounted) {
      this.unmount(id);
    }

    item.currentPosition = [...item.defaultPosition];

    return {
      success: true,
      message: `Returned ${item.name} to storage.`,
      defaultPos: [...item.defaultPosition],
    };
  }
}

