import { describe, it, expect, beforeEach } from "vitest";
import { TitrationWorkflowManager, TITRATION_STEPS } from "@/features/titration/services/TitrationWorkflowManager";
import { useTitrationStore } from "@/features/titration/store/useTitrationStore";
import { SafetyManager } from "@/features/inventory/services/SafetyManager";
import { EquipmentManager } from "@/features/inventory/services/EquipmentManager";
import { EquipmentEngine } from "@/features/simulation/engines/EquipmentEngine";
import { ChemicalStateEngine } from "@/features/simulation/engines/ChemicalStateEngine";
import { TitrationCalculationInput, TitrationWorkflowStep } from "@/features/titration/types";

describe("Phase 6 - Titration Workflow & Stoichiometric Evaluation", () => {
  let manager: TitrationWorkflowManager;
  let safety: SafetyManager;
  let equipment: EquipmentManager;
  let simEquipment: EquipmentEngine;
  let chemical: ChemicalStateEngine;

  const advanceToStep = (targetStep: TitrationWorkflowStep) => {
    // Ensure all prerequisites are met for progressing through earlier steps
    safety.setEquipped("lab_coat", true);
    safety.setEquipped("safety_goggles", true);
    safety.setEquipped("nitrile_gloves", true);
    equipment.mount("burette-50", "stand-burette", "clamp");
    simEquipment.setMixture("flask-conical-250", {
      ...chemical.createPureSolution("NaOH", 25.0, 0.100),
      indicator: { type: "phenolphthalein", drops: 3 },
      color: "#f43f5e",
    });
    simEquipment.setMixture("burette-50", chemical.createPureSolution("HCl", 50.0, 0.100));

    while (manager.getCurrentStep().step !== targetStep) {
      const advanced = manager.advanceStep();
      if (!advanced) {
        throw new Error(
          `Failed to advance past ${manager.getCurrentStep().step}: ${manager.canAdvance().reason}`
        );
      }
    }
  };

  beforeEach(() => {
    manager = TitrationWorkflowManager.getInstance();
    manager.reset();

    safety = SafetyManager.getInstance();
    safety.reset();

    equipment = EquipmentManager.getInstance();
    equipment.reset();

    simEquipment = EquipmentEngine.getInstance();
    simEquipment.reset();

    chemical = ChemicalStateEngine.getInstance();

    useTitrationStore.getState().resetExperiment();
  });

  describe("Workflow Sequence & Protocol Steps", () => {
    it("should initialize at Step 1 (Safety PPE) with exactly 10 protocol steps", () => {
      expect(manager.getCurrentStepIndex()).toBe(0);
      expect(manager.getCurrentStep().step).toBe("safety_ppe");
      expect(manager.getAllSteps().length).toBe(10);
      expect(TITRATION_STEPS.length).toBe(10);
    });

    it("should prevent advancing from step 1 without all PPE items equipped", () => {
      const check1 = manager.canAdvance();
      expect(check1.allowed).toBe(false);
      expect(check1.reason).toContain("PPE");

      // Equip coat only
      safety.setEquipped("lab_coat", true);
      expect(manager.canAdvance().allowed).toBe(false);

      // Equip goggles
      safety.setEquipped("safety_goggles", true);
      expect(manager.canAdvance().allowed).toBe(false);

      // Equip gloves -> Now all 3 equipped
      safety.setEquipped("nitrile_gloves", true);
      expect(manager.canAdvance().allowed).toBe(true);

      const advanced = manager.advanceStep();
      expect(advanced).toBe(true);
      expect(manager.getCurrentStep().step).toBe("apparatus_assembly");
    });

    it("should enforce apparatus assembly: burette must be mounted before advancing", () => {
      // Pass PPE
      safety.setEquipped("lab_coat", true);
      safety.setEquipped("safety_goggles", true);
      safety.setEquipped("nitrile_gloves", true);
      manager.advanceStep(); // at apparatus_assembly

      expect(manager.getCurrentStep().step).toBe("apparatus_assembly");
      expect(manager.canAdvance().allowed).toBe(false);

      // Mount burette to stand
      equipment.mount("burette-50", "stand-burette", "clamp");
      expect(manager.canAdvance().allowed).toBe(true);

      manager.advanceStep();
      expect(manager.getCurrentStep().step).toBe("pipette_analyte");
    });

    it("should require 25.0 mL NaOH aliquot in conical flask to advance pipette step", () => {
      advanceToStep("pipette_analyte");
      expect(manager.getCurrentStep().step).toBe("pipette_analyte");

      // Empty flask
      simEquipment.setMixture("flask-conical-250", chemical.createEmptyMixture());
      expect(manager.canAdvance().allowed).toBe(false);

      // Fill conical flask with 25.0 mL NaOH
      const naohMix = chemical.createPureSolution("NaOH", 25.0, 0.100);
      simEquipment.setMixture("flask-conical-250", naohMix);

      expect(manager.canAdvance().allowed).toBe(true);
      manager.advanceStep();
      expect(manager.getCurrentStep().step).toBe("add_indicator");
    });

    it("should require phenolphthalein indicator in flask to advance indicator step", () => {
      advanceToStep("add_indicator");
      expect(manager.getCurrentStep().step).toBe("add_indicator");

      // Mixture without indicator
      simEquipment.setMixture("flask-conical-250", chemical.createPureSolution("NaOH", 25.0, 0.100));
      expect(manager.canAdvance().allowed).toBe(false);

      // Add indicator
      const currentMix = simEquipment.getMixture("flask-conical-250");
      currentMix.indicator = { type: "phenolphthalein", drops: 3 };
      currentMix.color = "#f43f5e"; // Pink in base
      simEquipment.setMixture("flask-conical-250", currentMix);

      expect(manager.canAdvance().allowed).toBe(true);
      manager.advanceStep();
      expect(manager.getCurrentStep().step).toBe("fill_burette");
    });

    it("should require burette filled with titrant (at least 45 mL) to advance fill_burette step", () => {
      advanceToStep("fill_burette");
      expect(manager.getCurrentStep().step).toBe("fill_burette");

      // Empty burette
      simEquipment.setMixture("burette-50", chemical.createEmptyMixture());
      expect(manager.canAdvance().allowed).toBe(false);

      // Fill burette with 50.0 mL HCl
      simEquipment.setMixture("burette-50", chemical.createPureSolution("HCl", 50.0, 0.100));
      expect(manager.canAdvance().allowed).toBe(true);
      manager.advanceStep();
      expect(manager.getCurrentStep().step).toBe("initial_reading");
    });
  });

  describe("Meniscus Readings & Endpoint Tracking", () => {
    it("should record initial meniscus reading and advance to titration", () => {
      advanceToStep("initial_reading");
      expect(manager.getCurrentStep().step).toBe("initial_reading");

      const res = manager.recordInitialReading(0.00);
      expect(res.success).toBe(true);
      expect(manager.getCurrentStep().step).toBe("titrate_endpoint");
    });

    it("should require endpoint pH <= 8.5 before allowing advance to final_reading", () => {
      advanceToStep("initial_reading");
      manager.recordInitialReading(0.00);
      expect(manager.getCurrentStep().step).toBe("titrate_endpoint");

      // While pH is still alkaline (~13.0), advancing is rejected
      expect(manager.canAdvance().allowed).toBe(false);

      // Titrate until neutralized (pH 8.2)
      simEquipment.setMixture("flask-conical-250", {
        ...simEquipment.getMixture("flask-conical-250"),
        pH: 8.2,
      });

      expect(manager.canAdvance().allowed).toBe(true);
      manager.advanceStep();
      expect(manager.getCurrentStep().step).toBe("final_reading");
    });

    it("should record final meniscus reading, compute titer, and create trial record", () => {
      advanceToStep("initial_reading");
      manager.recordInitialReading(0.00);
      simEquipment.setMixture("flask-conical-250", {
        ...simEquipment.getMixture("flask-conical-250"),
        pH: 8.2,
      });
      manager.advanceStep();

      expect(manager.getCurrentStep().step).toBe("final_reading");

      // Record final reading of 25.00 mL
      const finalRes = manager.recordFinalReading(25.00);
      expect(finalRes.success).toBe(true);
      expect(finalRes.titerML).toBe(25.00);

      const trials = manager.getTrials();
      expect(trials.length).toBe(1);
      expect(trials[0].initialReading).toBe(0.00);
      expect(trials[0].finalReading).toBe(25.00);
      expect(trials[0].titerVolume).toBe(25.00);
      expect(trials[0].isConcordant).toBe(true);
      expect(trials[0].overshot).toBe(false);

      expect(manager.getCurrentStep().step).toBe("calculate_concentration");
    });
  });

  describe("Stoichiometric Calculation & Report Evaluation", () => {
    it("should award A+ grade for highly accurate calculation and full PPE compliance", () => {
      safety.setEquipped("lab_coat", true);
      safety.setEquipped("safety_goggles", true);
      safety.setEquipped("nitrile_gloves", true);

      simEquipment.setMixture("flask-conical-250", {
        ...chemical.createPureSolution("NaOH", 25.0, 0.100),
        pH: 8.2, // Perfect endpoint
      });

      const input: TitrationCalculationInput = {
        titrantMolarity: 0.100,
        analyteVolume: 25.00,
        meanTiterVolume: 25.00,
        calculatedAnalyteMolarity: 0.1000, // Exact theoretical value
      };

      const report = manager.submitCalculation(input);

      expect(report).toBeDefined();
      expect(report.evaluation.grade).toBe("A+");
      expect(report.evaluation.score).toBeGreaterThanOrEqual(95);
      expect(report.evaluation.accuracyPct).toBeCloseTo(100.0, 1);
      expect(report.evaluation.ppeCompliance).toBe(true);
      expect(report.evaluation.endpointQuality).toBe("sharp_perfect");
      expect(manager.getCurrentStep().step).toBe("view_report");
    });

    it("should penalize for missing PPE, overshot endpoint, and calculation error", () => {
      // No PPE equipped
      safety.reset();

      // Overshot endpoint (pH 2.5)
      simEquipment.setMixture("flask-conical-250", {
        ...chemical.createPureSolution("NaOH", 25.0, 0.100),
        pH: 2.5,
      });

      // Flawed calculation input (0.1500 M instead of 0.1000 M = 50% error)
      const input: TitrationCalculationInput = {
        titrantMolarity: 0.100,
        analyteVolume: 25.00,
        meanTiterVolume: 35.00, // 40% titer error
        calculatedAnalyteMolarity: 0.1500,
      };

      const report = manager.submitCalculation(input);

      expect(report.evaluation.ppeCompliance).toBe(false);
      expect(report.evaluation.endpointQuality).toBe("overshot");
      expect(report.evaluation.score).toBeLessThan(70);
      expect(report.evaluation.feedback.some((f) => f.includes("Safety deduction"))).toBe(true);
      expect(report.evaluation.feedback.some((f) => f.includes("Endpoint deduction"))).toBe(true);
      expect(report.evaluation.feedback.some((f) => f.includes("Calculation deduction"))).toBe(true);
    });

    it("should log pH curve points during the experiment for SVG visualization", () => {
      manager.logPHPoint(0, 13.0);
      manager.logPHPoint(15, 12.8);
      manager.logPHPoint(25, 7.0);

      const curve = manager.getPHCurve();
      expect(curve.length).toBeGreaterThanOrEqual(3);
      expect(curve.some((p) => p.volumeAdded === 25 && p.pH === 7.0)).toBe(true);
    });
  });

  describe("useTitrationStore Zustand Integration", () => {
    it("should expose workflow actions and update modal open states", () => {
      const store = useTitrationStore.getState();

      expect(store.isGuideOpen).toBe(false);
      store.toggleGuide();
      expect(useTitrationStore.getState().isGuideOpen).toBe(true);
      store.setGuideOpen(false);
      expect(useTitrationStore.getState().isGuideOpen).toBe(false);

      // Open Meniscus reader
      store.openMeniscusReader("initial");
      expect(useTitrationStore.getState().isMeniscusModalOpen).toBe(true);
      expect(useTitrationStore.getState().meniscusReadingType).toBe("initial");
      store.closeMeniscusReader();
      expect(useTitrationStore.getState().isMeniscusModalOpen).toBe(false);

      // Calculation modal
      store.openCalculationModal();
      expect(useTitrationStore.getState().isCalculationModalOpen).toBe(true);
      store.closeCalculationModal();
      expect(useTitrationStore.getState().isCalculationModalOpen).toBe(false);

      // Report modal
      store.openReportModal();
      expect(useTitrationStore.getState().isReportModalOpen).toBe(true);
      store.closeReportModal();
      expect(useTitrationStore.getState().isReportModalOpen).toBe(false);
    });
  });
});
