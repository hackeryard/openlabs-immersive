import { describe, it, expect, beforeEach } from "vitest";
import { EquipmentManager } from "@/features/inventory/services/EquipmentManager";

describe("Phase 4 - Equipment & Apparatus Subsystem", () => {
  let manager: EquipmentManager;

  beforeEach(() => {
    manager = EquipmentManager.getInstance();
    manager.reset();
  });

  it("should initialize all 9 required laboratory apparatus models", () => {
    const all = manager.getAll();
    expect(all.length).toBeGreaterThanOrEqual(9);

    const ids = all.map((eq) => eq.id);
    expect(ids).toContain("stand-burette");
    expect(ids).toContain("burette-50");
    expect(ids).toContain("flask-conical-250");
    expect(ids).toContain("beaker-100");
    expect(ids).toContain("beaker-250");
    expect(ids).toContain("cylinder-50");
    expect(ids).toContain("pipette-25");
    expect(ids).toContain("rack-test-tubes");
    expect(ids).toContain("stir-rod-glass");
  });

  it("should validate mounting compatibility for Burette onto Burette Stand Clamp", () => {
    const validation = manager.canMount("burette-50", "stand-burette", "clamp");
    expect(validation.allowed).toBe(true);
    expect(validation.targetSlot?.slotId).toBe("clamp");
  });

  it("should validate mounting compatibility for Conical Flask onto Burette Stand Base", () => {
    const validation = manager.canMount("flask-conical-250", "stand-burette", "base");
    expect(validation.allowed).toBe(true);
    expect(validation.targetSlot?.slotId).toBe("base");
  });

  it("should reject incompatible equipment mounting (e.g., trying to clamp a beaker)", () => {
    const validation = manager.canMount("beaker-100", "stand-burette", "clamp");
    expect(validation.allowed).toBe(false);
    expect(validation.reason).toBeDefined();
  });

  it("should reject mounting when target has no slots", () => {
    const validation = manager.canMount("burette-50", "beaker-100");
    expect(validation.allowed).toBe(false);
    expect(validation.reason).toContain("does not have mounting slots");
  });

  it("should successfully mount Burette onto Stand and compute world coordinates", () => {
    const stand = manager.get("stand-burette")!;
    const mountRes = manager.mount("burette-50", "stand-burette", "clamp");
    expect(mountRes.success).toBe(true);

    const burette = manager.get("burette-50")!;
    expect(burette.isMounted).toBe(true);
    expect(burette.mountedParentId).toBe("stand-burette");
    expect(burette.mountedSlotId).toBe("clamp");

    // Position should be stand currentPosition + clamp relativePosition
    expect(burette.currentPosition[0]).toBeCloseTo(stand.currentPosition[0]);
    expect(burette.currentPosition[1]).toBeCloseTo(stand.currentPosition[1] + 0.45);
    expect(burette.currentPosition[2]).toBeCloseTo(stand.currentPosition[2] + 0.08);
  });

  it("should prevent mounting a second burette when the clamp is already occupied", () => {
    manager.mount("burette-50", "stand-burette", "clamp");

    // Attempt to mount again
    const secondValidation = manager.canMount("burette-50", "stand-burette", "clamp");
    expect(secondValidation.allowed).toBe(false);
    expect(secondValidation.reason).toContain("already occupied");
  });

  it("should unmount apparatus cleanly and clear slot occupancy", () => {
    manager.mount("burette-50", "stand-burette", "clamp");
    const unmountRes = manager.unmount("burette-50");
    expect(unmountRes.success).toBe(true);

    const burette = manager.get("burette-50")!;
    expect(burette.isMounted).toBe(false);
    expect(burette.mountedParentId).toBeUndefined();

    // Now clamp is vacant again
    const canMountAgain = manager.canMount("burette-50", "stand-burette", "clamp");
    expect(canMountAgain.allowed).toBe(true);
  });

  it("should return moved equipment to default storage coordinates", () => {
    const burette = manager.get("burette-50")!;
    const defaultPos = [...burette.defaultPosition];

    // Simulate moving burette
    burette.currentPosition = [0, 1.5, 0];
    expect(burette.currentPosition).not.toEqual(defaultPos);

    const returnRes = manager.returnToStorage("burette-50");
    expect(returnRes.success).toBe(true);
    expect(burette.currentPosition).toEqual(defaultPos);
  });
});

