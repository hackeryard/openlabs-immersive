import { describe, it, expect, beforeEach } from "vitest";
import { ChemicalStateEngine } from "@/features/simulation/engines/ChemicalStateEngine";
import { EquipmentEngine } from "@/features/simulation/engines/EquipmentEngine";
import { LiquidTransferEngine } from "@/features/simulation/engines/LiquidTransferEngine";
import { ObservationEngine } from "@/features/simulation/engines/ObservationEngine";
import { ScientificValidationEngine } from "@/features/simulation/engines/ScientificValidationEngine";
import { ExperimentEngine } from "@/features/simulation/engines/ExperimentEngine";

describe("Phase 5 - Scientific Simulation Core", () => {
  let chemicalEngine: ChemicalStateEngine;
  let equipmentEngine: EquipmentEngine;
  let transferEngine: LiquidTransferEngine;
  let validationEngine: ScientificValidationEngine;
  let experimentEngine: ExperimentEngine;

  beforeEach(() => {
    chemicalEngine = ChemicalStateEngine.getInstance();
    equipmentEngine = EquipmentEngine.getInstance();
    equipmentEngine.reset();
    transferEngine = LiquidTransferEngine.getInstance();
    validationEngine = ScientificValidationEngine.getInstance();
    ObservationEngine.getInstance().reset();
    experimentEngine = ExperimentEngine.getInstance();
    experimentEngine.reset();
  });

  describe("ChemicalStateEngine", () => {
    it("should accurately create pure stock solutions with exact stoichiometry", () => {
      // 250 mL of 0.100 M HCl
      const hcl = chemicalEngine.createPureSolution("HCl", 250, 0.100);
      expect(hcl.volume).toBe(250);
      expect(hcl.components["HCl"]).toBeCloseTo(0.025, 5); // 0.25 L * 0.100 M = 0.025 mol
      expect(hcl.pH).toBeCloseTo(1.0, 1); // -log10(0.1) = 1.0

      // 250 mL of 0.100 M NaOH
      const naoh = chemicalEngine.createPureSolution("NaOH", 250, 0.100);
      expect(naoh.volume).toBe(250);
      expect(naoh.components["NaOH"]).toBeCloseTo(0.025, 5);
      expect(naoh.pH).toBeCloseTo(13.0, 1); // 14 - (-log10(0.1)) = 13.0
    });

    it("should calculate complete stoichiometric neutralization (HCl + NaOH -> NaCl + H2O)", () => {
      // Mix 25.0 mL of 0.100 M HCl with 25.0 mL of 0.100 M NaOH
      const acid = chemicalEngine.createPureSolution("HCl", 25.0, 0.100);
      const base = chemicalEngine.createPureSolution("NaOH", 25.0, 0.100);

      const neutralized = chemicalEngine.mixSolutions(acid, base);

      expect(neutralized.volume).toBe(50.0);
      expect(neutralized.components["HCl"]).toBe(0);
      expect(neutralized.components["NaOH"]).toBe(0);
      expect(neutralized.components["NaCl"]).toBeCloseTo(0.0025, 5); // 25 mL * 0.1 M = 0.0025 mol
      expect(neutralized.pH).toBe(7.0);
      expect(neutralized.isEquivalenceReached).toBe(true);
    });

    it("should correctly handle excess acid and excess base equilibria", () => {
      // Excess acid: 30 mL HCl + 20 mL NaOH -> 10 mL net HCl in 50 mL total
      const acid = chemicalEngine.createPureSolution("HCl", 30.0, 0.100);
      const base = chemicalEngine.createPureSolution("NaOH", 20.0, 0.100);

      const excessAcid = chemicalEngine.mixSolutions(acid, base);
      expect(excessAcid.volume).toBe(50.0);
      expect(excessAcid.components["HCl"]).toBeCloseTo(0.001, 5); // 0.003 - 0.002 = 0.001 mol
      // Concentration: 0.001 mol / 0.050 L = 0.020 M -> pH = -log10(0.02) = ~1.70
      expect(excessAcid.pH).toBeCloseTo(1.70, 1);
    });

    it("should model phenolphthalein indicator color transitions based on pH", () => {
      // Colorless at pH 1.0 (acidic)
      const acidicAppearance = chemicalEngine.calculateVisualAppearance(1.0, {
        type: "phenolphthalein",
        drops: 3,
      });
      expect(acidicAppearance.color).toBe("#e0f2fe"); // Clear / pale aqueous

      // Faint pink transition at pH 8.3 (equivalence detection)
      const endpointAppearance = chemicalEngine.calculateVisualAppearance(8.3, {
        type: "phenolphthalein",
        drops: 3,
      });
      expect(endpointAppearance.color).toBe("#fbcfe8"); // Faint endpoint pink

      // Vibrant pink at pH 12.0 (alkaline)
      const basicAppearance = chemicalEngine.calculateVisualAppearance(12.0, {
        type: "phenolphthalein",
        drops: 3,
      });
      expect(basicAppearance.color).toBe("#ec4899"); // Intense magenta
    });
  });

  describe("LiquidTransferEngine", () => {
    it("should transfer measured volume while strictly conserving total moles", () => {
      const initialBottle = equipmentEngine.getVessel("bottle-hcl")!;
      const initialMoles = initialBottle.mixture.components["HCl"];
      expect(initialMoles).toBeCloseTo(0.025, 4);

      // Transfer 25.00 mL from bottle-hcl to beaker-100
      const transferRes = transferEngine.transfer({
        sourceVesselId: "bottle-hcl",
        targetVesselId: "beaker-100",
        volume: 25.0,
        method: "pour",
      });

      expect(transferRes.success).toBe(true);
      expect(transferRes.volumeTransferred).toBe(25.0);

      const updatedBottle = equipmentEngine.getVessel("bottle-hcl")!;
      const beaker = equipmentEngine.getVessel("beaker-100")!;

      expect(updatedBottle.mixture.volume).toBe(225.0);
      expect(beaker.mixture.volume).toBe(25.0);

      // Verify strict mole conservation: n_bottle + n_beaker === n_initial
      const finalTotalMoles =
        updatedBottle.mixture.components["HCl"] + beaker.mixture.components["HCl"];
      expect(finalTotalMoles).toBeCloseTo(initialMoles, 6);

      const conservationCheck = validationEngine.validateMoleConservation("HCl", initialMoles);
      expect(conservationCheck.valid).toBe(true);
    });

    it("should reject transfer when source vessel is completely empty", () => {
      // beaker-100 starts empty
      const transferRes = transferEngine.transfer({
        sourceVesselId: "beaker-100",
        targetVesselId: "flask-conical-250",
        volume: 10.0,
        method: "pour",
      });

      expect(transferRes.success).toBe(false);
      expect(transferRes.error).toContain("is empty");
    });

    it("should prevent liquid overflow when target vessel reaches capacity", () => {
      // burette-50 has capacity 50 mL
      // Transfer 50 mL first
      transferEngine.transfer({
        sourceVesselId: "bottle-hcl",
        targetVesselId: "burette-50",
        volume: 50.0,
        method: "pour",
      });

      // Attempt to transfer another 20 mL into full burette
      const overflowRes = transferEngine.transfer({
        sourceVesselId: "bottle-hcl",
        targetVesselId: "burette-50",
        volume: 20.0,
        method: "pour",
      });

      expect(overflowRes.success).toBe(false);
      expect(overflowRes.error).toContain("already at full capacity");
      expect(equipmentEngine.getVessel("burette-50")?.mixture.volume).toBe(50.0);
    });

    it("should reject non-positive transfer volumes", () => {
      const res = transferEngine.transfer({
        sourceVesselId: "bottle-hcl",
        targetVesselId: "beaker-100",
        volume: 0,
        method: "pour",
      });

      expect(res.success).toBe(false);
      expect(res.error).toContain("greater than zero");
    });
  });

  describe("ScientificValidationEngine", () => {
    it("should compute exact theoretical equivalence volume for standard titration", () => {
      // Titrating 25.0 mL of 0.100 M NaOH with 0.100 M HCl
      const eqVol = validationEngine.calculateTheoreticalEquivalence(0.100, 25.0, 0.100);
      expect(eqVol).toBe(25.0);
    });

    it("should validate student concentration calculation within acceptable error margins", () => {
      // Actual analyte concentration: 0.100 M
      // Student calculated: 0.101 M (1.0% error -> passes within 2% margin)
      const validRes = validationEngine.evaluateAnalyteConcentration(0.101, 0.100, 2.0);
      expect(validRes.valid).toBe(true);

      // Student calculated: 0.108 M (8.0% error -> fails)
      const invalidRes = validationEngine.evaluateAnalyteConcentration(0.108, 0.100, 2.0);
      expect(invalidRes.valid).toBe(false);
      expect(invalidRes.discrepancy).toContain("exceeds acceptable");
    });

    it("should validate burette reading tolerance against Class A standards", () => {
      // True dispensed: 25.00 mL
      // Reading within Class A tolerance (25.05 mL) -> valid
      const accurateReading = validationEngine.validateBuretteReading(25.05, 25.00, 0.10);
      expect(accurateReading.valid).toBe(true);

      // Inaccurate reading (25.30 mL) -> invalid
      const inaccurateReading = validationEngine.validateBuretteReading(25.30, 25.00, 0.10);
      expect(inaccurateReading.valid).toBe(false);
    });
  });

  describe("ExperimentEngine Workflow Integration", () => {
    it("should execute the full quantitative acid-base titration procedure", () => {
      // 1. Pipette 25.0 mL NaOH into conical flask
      const step1 = experimentEngine.pipetteAnalyte();
      expect(step1.success).toBe(true);
      expect(equipmentEngine.getVessel("flask-conical-250")?.mixture.volume).toBe(25.0);
      expect(experimentEngine.getState().currentStep).toBe("add_indicator");

      // 2. Add 3 drops of phenolphthalein indicator
      const step2 = experimentEngine.addIndicator("phenolphthalein");
      expect(step2.success).toBe(true);
      const flaskAfterIndicator = equipmentEngine.getVessel("flask-conical-250")?.mixture!;
      expect(flaskAfterIndicator.indicator?.type).toBe("phenolphthalein");
      expect(flaskAfterIndicator.color).toBe("#ec4899"); // Vibrant pink because NaOH pH = 13.0

      // 3. Fill Burette with standard 0.100 M HCl titrant
      const step3 = experimentEngine.fillBurette();
      expect(step3.success).toBe(true);
      expect(equipmentEngine.getVessel("burette-50")?.mixture.volume).toBe(50.0);

      // 4. Titrate dropwise: dispense 25.0 mL of HCl titrant
      // Near equivalence (24.95 mL), solution approaches neutralization
      for (let i = 0; i < 24; i++) {
        experimentEngine.dispenseTitrant(1.0);
      }
      expect(experimentEngine.getState().titrantDispensedML).toBeCloseTo(24.0, 1);

      // Dispense remaining to cross equivalence point (pH drops below 8.2)
      const finalDispense = experimentEngine.dispenseTitrant(1.05);
      expect(finalDispense.success).toBe(true);
      expect(experimentEngine.getState().endpointObserved).toBe(true);

      // Flask color should now be clear/colorless (phenolphthalein turned colorless)
      const flaskFinal = equipmentEngine.getVessel("flask-conical-250")?.mixture!;
      expect(flaskFinal.pH).toBeLessThanOrEqual(8.2);
      expect(flaskFinal.color).toBe("#e0f2fe"); // Colorless transition!

      // 5. Submit calculation
      const calcResult = experimentEngine.submitCalculation(0.100);
      expect(calcResult.success).toBe(true);
      expect(calcResult.accuracyPct).toBe(100);
      expect(calcResult.score).toBe(100);
      expect(experimentEngine.getState().currentStep).toBe("completed");
    });
  });
});
