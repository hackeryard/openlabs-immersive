import { describe, it, expect, beforeEach } from "vitest";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { SafetyManager } from "@/features/inventory/services/SafetyManager";
import { EquipmentManager } from "@/features/inventory/services/EquipmentManager";
import { InteractionRegistry } from "@/features/interaction/services/InteractionRegistry";

describe("Phase 4 - Inventory Store & Interaction Integration", () => {
  beforeEach(() => {
    SafetyManager.getInstance().reset();
    EquipmentManager.getInstance().reset();
    InteractionRegistry.getInstance().reset();
    useInventoryStore.getState().unequipAllPPE();
    useInventoryStore.getState().resetRotation();
    useInteractionStore.setState({
      heldItem: null,
      targetedObject: null,
      targetedSurface: null,
      inspectedObject: null,
      notification: null,
    });
  });

  it("should equip and unequip all PPE via store actions", () => {
    const store = useInventoryStore.getState();
    expect(store.isLabCoatEquipped).toBe(false);

    store.equipAllPPE();
    expect(useInventoryStore.getState().isLabCoatEquipped).toBe(true);
    expect(useInventoryStore.getState().isGogglesEquipped).toBe(true);
    expect(useInventoryStore.getState().isGlovesEquipped).toBe(true);

    store.unequipAllPPE();
    expect(useInventoryStore.getState().isLabCoatEquipped).toBe(false);
  });

  it("should rotate held item by delta angle", () => {
    const store = useInventoryStore.getState();
    expect(store.heldRotation).toBe(0);

    store.rotateHeldItem(Math.PI / 4);
    expect(useInventoryStore.getState().heldRotation).toBeCloseTo(Math.PI / 4);

    store.resetRotation();
    expect(useInventoryStore.getState().heldRotation).toBe(0);
  });

  it("should block pickup of hazardous acid if student has not equipped PPE", () => {
    const interaction = useInteractionStore.getState();
    const pickupSuccess = interaction.pickup("bottle-hcl");
    expect(pickupSuccess).toBe(false);
    expect(useInteractionStore.getState().heldItem).toBeNull();
    expect(useInteractionStore.getState().notification).toContain("Safety Protocol Violation");
  });

  it("should permit pickup of acid once student equips PPE", () => {
    useInventoryStore.getState().equipAllPPE();

    const interaction = useInteractionStore.getState();
    const pickupSuccess = interaction.pickup("bottle-hcl");
    expect(pickupSuccess).toBe(true);
    expect(useInteractionStore.getState().heldItem?.id).toBe("bottle-hcl");
  });

  it("should permit pickup of clean glassware (burette, flask) without PPE requirement", () => {
    const interaction = useInteractionStore.getState();
    const pickupSuccess = interaction.pickup("burette-50");
    expect(pickupSuccess).toBe(true);
    expect(useInteractionStore.getState().heldItem?.id).toBe("burette-50");
  });

  it("should mount held burette onto burette stand when placing onto stand", () => {
    // 1. Pick up burette
    useInteractionStore.getState().pickup("burette-50");
    expect(useInteractionStore.getState().heldItem?.id).toBe("burette-50");

    // 2. Target burette stand surface
    const stand = InteractionRegistry.getInstance().get("stand-burette")!;
    useInteractionStore.setState({
      targetedSurface: {
        surfaceId: "stand-burette",
        surfaceName: "Burette Retort Stand & Clamp",
        position: [0, 0.95, -0.6],
        normal: [0, 1, 0],
      },
    });

    // 3. Place (mount)
    const placeSuccess = useInteractionStore.getState().placeHeldItem();
    expect(placeSuccess).toBe(true);
    expect(useInteractionStore.getState().heldItem).toBeNull();

    // 4. Verify burette is now mounted on stand in equipment manager
    const mountedBurette = EquipmentManager.getInstance().get("burette-50")!;
    expect(mountedBurette.isMounted).toBe(true);
    expect(mountedBurette.mountedParentId).toBe("stand-burette");
  });
});

