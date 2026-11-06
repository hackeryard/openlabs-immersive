import { describe, it, expect, beforeEach } from "vitest";
import { InteractionRegistry } from "@/features/interaction/services/InteractionRegistry";
import { InteractionManager } from "@/features/interaction/services/InteractionManager";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { SafetyManager } from "@/features/inventory/services/SafetyManager";
import { InteractionContext, TargetedPlacementSurface } from "@/features/interaction/types";

describe("Generic Laboratory Interaction System", () => {
  let registry: InteractionRegistry;
  let manager: InteractionManager;

  beforeEach(() => {
    registry = InteractionRegistry.getInstance();
    registry.reset();
    manager = InteractionManager.getInstance();

    // Ensure PPE is equipped for generic interaction tests with chemicals
    const safety = SafetyManager.getInstance();
    safety.setEquipped("lab_coat", true);
    safety.setEquipped("safety_goggles", true);
    safety.setEquipped("nitrile_gloves", true);

    useInteractionStore.setState({
      heldItem: null,
      targetedObject: null,
      targetedSurface: null,
      inspectedObject: null,
      notification: null,
    });
  });

  describe("InteractionRegistry", () => {
    it("should initialize default chemical bottles, glassware, and workbenches", () => {
      const allObjects = registry.getAll();
      expect(allObjects.length).toBeGreaterThanOrEqual(10);

      const hcl = registry.get("bottle-hcl");
      expect(hcl).toBeDefined();
      expect(hcl?.name).toBe("Hydrochloric Acid (HCl)");
      expect(hcl?.isPickable).toBe(true);

      const workbench = registry.get("station-titration");
      expect(workbench).toBeDefined();
      expect(workbench?.isPlaceSurface).toBe(true);
      expect(workbench?.isPickable).toBe(false);
    });

    it("should update object position and held state", () => {
      registry.updatePosition("bottle-hcl", [1.0, 0.95, -0.5]);
      expect(registry.get("bottle-hcl")?.position).toEqual([1.0, 0.95, -0.5]);

      registry.setHeld("bottle-hcl", true);
      expect(registry.get("bottle-hcl")?.isHeld).toBe(true);
    });
  });

  describe("InteractionManager Action Validation", () => {
    it("should allow pickup when hands are empty and object is pickable", () => {
      const hcl = registry.get("bottle-hcl")!;
      const context: InteractionContext = {
        playerPosition: [0, 1, 0],
        cameraDirection: [0, 0, -1],
        heldItem: null,
        targetedObject: { ...hcl, distance: 1.5 },
        targetedSurface: null,
      };

      const result = manager.canExecuteAction("pickup", { ...hcl, distance: 1.5 }, context);
      expect(result.allowed).toBe(true);
    });

    it("should reject pickup if target exceeds maximum reach distance", () => {
      const hcl = registry.get("bottle-hcl")!;
      const context: InteractionContext = {
        playerPosition: [0, 1, 0],
        cameraDirection: [0, 0, -1],
        heldItem: null,
        targetedObject: { ...hcl, distance: 5.0 },
        targetedSurface: null,
      };

      const result = manager.canExecuteAction("pickup", { ...hcl, distance: 5.0 }, context);
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("Target is too far");
    });

    it("should reject pickup if the object is not pickable (e.g. workbench)", () => {
      const workbench = registry.get("station-titration")!;
      const context: InteractionContext = {
        playerPosition: [0, 1, 0],
        cameraDirection: [0, 0, -1],
        heldItem: null,
        targetedObject: { ...workbench, distance: 1.5 },
        targetedSurface: null,
      };

      const result = manager.canExecuteAction("pickup", { ...workbench, distance: 1.5 }, context);
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("cannot be picked up");
    });

    it("should reject pickup if student is already holding an item (hands full)", () => {
      const hcl = registry.get("bottle-hcl")!;
      const flask = registry.get("flask-conical-250")!;

      const heldItem = manager.createHeldItem(flask);

      const context: InteractionContext = {
        playerPosition: [0, 1, 0],
        cameraDirection: [0, 0, -1],
        heldItem,
        targetedObject: { ...hcl, distance: 1.5 },
        targetedSurface: null,
      };

      const result = manager.canExecuteAction("pickup", { ...hcl, distance: 1.5 }, context);
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("Hands full");
    });

    it("should allow placing held item on a horizontal workbench surface", () => {
      const hcl = registry.get("bottle-hcl")!;
      const workbench = registry.get("station-titration")!;
      const heldItem = manager.createHeldItem(hcl);

      const surface: TargetedPlacementSurface = {
        surfaceId: "station-titration",
        surfaceName: "Central Titration Workbench",
        position: [0, 0.95, -0.6],
        normal: [0, 1, 0], // Perfectly horizontal facing up
      };

      const context: InteractionContext = {
        playerPosition: [0, 1, 0],
        cameraDirection: [0, 0, -1],
        heldItem,
        targetedObject: { ...workbench, distance: 1.2 },
        targetedSurface: surface,
      };

      const result = manager.canExecuteAction("place", { ...workbench, distance: 1.2 }, context);
      expect(result.allowed).toBe(true);

      const placeResult = manager.place(heldItem, surface, context);
      expect(placeResult.success).toBe(true);
      expect(registry.get("bottle-hcl")?.isHeld).toBe(false);
      expect(registry.get("bottle-hcl")?.position[1]).toBeCloseTo(1.01);
    });

    it("should reject placing on a vertical wall or surface side", () => {
      const hcl = registry.get("bottle-hcl")!;
      const workbench = registry.get("station-titration")!;
      const heldItem = manager.createHeldItem(hcl);

      const verticalSurface: TargetedPlacementSurface = {
        surfaceId: "station-titration",
        surfaceName: "Central Titration Workbench",
        position: [0, 0.45, 0],
        normal: [0, 0, 1], // Vertical side facing Z
      };

      const context: InteractionContext = {
        playerPosition: [0, 1, 0],
        cameraDirection: [0, 0, -1],
        heldItem,
        targetedObject: { ...workbench, distance: 1.2 },
        targetedSurface: verticalSurface,
      };

      const result = manager.canExecuteAction("place", { ...workbench, distance: 1.2 }, context);
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("vertical walls");
    });
  });

  describe("useInteractionStore Integration", () => {
    it("should handle pickup and place lifecycle in store", () => {
      // 1. Initial State
      expect(useInteractionStore.getState().heldItem).toBeNull();

      // 2. Perform Pickup
      const picked = useInteractionStore.getState().pickup("bottle-hcl");
      expect(picked).toBe(true);
      expect(useInteractionStore.getState().heldItem?.id).toBe("bottle-hcl");
      expect(useInteractionStore.getState().notification).toContain("Picked up: Hydrochloric Acid");

      // 3. Set placement target surface
      useInteractionStore.getState().setTargetedSurface({
        surfaceId: "station-titration",
        surfaceName: "Central Titration Workbench",
        position: [0.2, 0.95, -0.5],
        normal: [0, 1, 0],
      });

      // 4. Perform Placement
      const placed = useInteractionStore.getState().placeHeldItem();
      expect(placed).toBe(true);
      expect(useInteractionStore.getState().heldItem).toBeNull();
      expect(useInteractionStore.getState().notification).toContain("Placed Hydrochloric Acid");
    });

    it("should manage object inspection modal state", () => {
      const flask = registry.get("flask-conical-250")!;

      useInteractionStore.getState().inspect(flask);
      expect(useInteractionStore.getState().inspectedObject).toEqual(flask);

      useInteractionStore.getState().closeInspection();
      expect(useInteractionStore.getState().inspectedObject).toBeNull();
    });
  });
});
