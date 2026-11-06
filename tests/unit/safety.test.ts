import { describe, it, expect, beforeEach } from "vitest";
import { SafetyManager } from "@/features/inventory/services/SafetyManager";

describe("Phase 4 - Safety & PPE Subsystem", () => {
  let safety: SafetyManager;

  beforeEach(() => {
    safety = SafetyManager.getInstance();
    safety.reset();
  });

  it("should initialize default PPE items as unequipped", () => {
    const allPPE = safety.getAllPPE();
    expect(allPPE).toHaveLength(3);

    expect(safety.isEquipped("lab_coat")).toBe(false);
    expect(safety.isEquipped("safety_goggles")).toBe(false);
    expect(safety.isEquipped("nitrile_gloves")).toBe(false);
  });

  it("should toggle PPE equipment state correctly", () => {
    const isNowEquipped = safety.togglePPE("safety_goggles");
    expect(isNowEquipped).toBe(true);
    expect(safety.isEquipped("safety_goggles")).toBe(true);

    const isUnequipped = safety.togglePPE("safety_goggles");
    expect(isUnequipped).toBe(false);
    expect(safety.isEquipped("safety_goggles")).toBe(false);
  });

  it("should block handling 0.100 M HCl when required PPE is missing", () => {
    const result = safety.validateHandlingSafety("bottle-hcl");
    expect(result.allowed).toBe(false);
    expect(result.missingPPE).toContain("safety_goggles");
    expect(result.missingPPE).toContain("nitrile_gloves");
    expect(result.missingPPE).toContain("lab_coat");
    expect(result.warningMessage).toContain("Safety Protocol Violation");
  });

  it("should permit handling 0.100 M HCl once all required PPE is equipped", () => {
    safety.setEquipped("lab_coat", true);
    safety.setEquipped("safety_goggles", true);
    safety.setEquipped("nitrile_gloves", true);

    const result = safety.validateHandlingSafety("bottle-hcl");
    expect(result.allowed).toBe(true);
    expect(result.missingPPE).toHaveLength(0);
  });

  it("should permit handling non-hazardous deionized wash bottle without full PPE", () => {
    const result = safety.validateHandlingSafety("bottle-wash-water");
    expect(result.allowed).toBe(true);
  });

  it("should enforce safe chemical waste disposal rules", () => {
    // Pouring concentrated HCl or NaOH into normal sink is blocked
    const sinkDisposal = safety.validateDisposal("bottle-hcl", "sink");
    expect(sinkDisposal.allowed).toBe(false);
    expect(sinkDisposal.reason).toContain("cannot be poured down the sink");

    // Pouring into hazardous waste carboy is allowed
    const carboyDisposal = safety.validateDisposal("bottle-hcl", "waste_carboy");
    expect(carboyDisposal.allowed).toBe(true);
  });
});

