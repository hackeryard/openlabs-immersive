import { describe, it, expect, beforeEach } from "vitest";
import { MicroscopyEngine } from "@/features/microscopy/services/MicroscopyEngine";
import { useMicroscopyStore } from "@/features/microscopy/store/useMicroscopyStore";
import {
  DEFAULT_MICROSCOPY_PARAMS,
  OBJECTIVE_LENSES,
  SPECIMEN_SLIDES,
} from "@/features/microscopy/data/microscopyData";

describe("Cellular Microscopy & Optical Cytology Engine (Lab 301)", () => {
  let engine: MicroscopyEngine;

  beforeEach(() => {
    engine = new MicroscopyEngine();
    useMicroscopyStore.getState().resetToDefaults();
    useMicroscopyStore.getState().clearTrials();
  });

  describe("Optical Magnification & Field of View (FOV)", () => {
    it("should compute accurate total magnification for all 4 objectives", () => {
      const p4 = { ...DEFAULT_MICROSCOPY_PARAMS, objective: 4 as const };
      const t4 = engine.computeTelemetry(p4);
      expect(t4.totalMagnification).toBe(40);
      expect(t4.fieldOfViewUm).toBe(5000);

      const p10 = { ...DEFAULT_MICROSCOPY_PARAMS, objective: 10 as const };
      const t10 = engine.computeTelemetry(p10);
      expect(t10.totalMagnification).toBe(100);
      expect(t10.fieldOfViewUm).toBe(2000);

      const p40 = { ...DEFAULT_MICROSCOPY_PARAMS, objective: 40 as const };
      const t40 = engine.computeTelemetry(p40);
      expect(t40.totalMagnification).toBe(400);
      expect(t40.fieldOfViewUm).toBe(500);

      const p100 = { ...DEFAULT_MICROSCOPY_PARAMS, objective: 100 as const, hasImmersionOil: true };
      const t100 = engine.computeTelemetry(p100);
      expect(t100.totalMagnification).toBe(1000);
      expect(t100.fieldOfViewUm).toBe(200);
    });
  });

  describe("Abbe Resolution Limit & Immersion Oil Physics", () => {
    it("should compute resolution limit according to Abbe diffraction equation delta = 0.61 * lambda / NA", () => {
      // 10x with NA = 0.25: delta = 0.61 * 0.55 / 0.25 = 1.342 um
      const p10 = { ...DEFAULT_MICROSCOPY_PARAMS, objective: 10 as const };
      const t10 = engine.computeTelemetry(p10);
      expect(t10.effectiveNA).toBe(0.25);
      expect(t10.resolutionLimitUm).toBeCloseTo(1.342, 2);

      // 40x with NA = 0.65: delta = 0.61 * 0.55 / 0.65 = 0.516 um
      const p40 = { ...DEFAULT_MICROSCOPY_PARAMS, objective: 40 as const };
      const t40 = engine.computeTelemetry(p40);
      expect(t40.effectiveNA).toBe(0.65);
      expect(t40.resolutionLimitUm).toBeCloseTo(0.516, 2);
    });

    it("should degrade 100x objective NA when immersion oil is omitted", () => {
      // Without oil: effective NA capped at 0.85 due to refraction at air-glass interface
      const pNoOil = { ...DEFAULT_MICROSCOPY_PARAMS, objective: 100 as const, hasImmersionOil: false };
      const tNoOil = engine.computeTelemetry(pNoOil);
      expect(tNoOil.effectiveNA).toBe(0.85);
      expect(tNoOil.resolutionLimitUm).toBeCloseTo(0.395, 2);
      expect(tNoOil.focusBlurScore).toBeGreaterThanOrEqual(0.45); // Blur floor

      // With oil: effective NA reaches full 1.25
      const pWithOil = { ...DEFAULT_MICROSCOPY_PARAMS, objective: 100 as const, hasImmersionOil: true };
      const tWithOil = engine.computeTelemetry(pWithOil);
      expect(tWithOil.effectiveNA).toBe(1.25);
      expect(tWithOil.resolutionLimitUm).toBeCloseTo(0.268, 2);
    });
  });

  describe("Focal Mechanics & Depth of Field (DOF)", () => {
    it("should decrease depth of field as numerical aperture increases", () => {
      const t4 = engine.computeTelemetry({ ...DEFAULT_MICROSCOPY_PARAMS, objective: 4 as const });
      const t40 = engine.computeTelemetry({ ...DEFAULT_MICROSCOPY_PARAMS, objective: 40 as const });
      const t100 = engine.computeTelemetry({
        ...DEFAULT_MICROSCOPY_PARAMS,
        objective: 100 as const,
        hasImmersionOil: true,
      });

      expect(t4.depthOfFieldUm).toBeGreaterThan(t40.depthOfFieldUm);
      expect(t40.depthOfFieldUm).toBeGreaterThan(t100.depthOfFieldUm);
    });

    it("should achieve sharp optical focus when current focal plane matches specimen optimal depth", () => {
      const onion = SPECIMEN_SLIDES.find((s) => s.id === "onion_epidermis")!;
      const params = {
        ...DEFAULT_MICROSCOPY_PARAMS,
        specimenId: "onion_epidermis" as const,
        objective: 10 as const,
        coarseFocusUm: 440,
        fineFocusUm: 10, // Total = 450 um = optimalFocusZUm
      };
      const tel = engine.computeTelemetry(params);
      expect(tel.focalErrorUm).toBe(0);
      expect(tel.focusBlurScore).toBe(0);
      expect(tel.isOptimalImage).toBe(true);
    });

    it("should increase blur score when out of focus", () => {
      const params = {
        ...DEFAULT_MICROSCOPY_PARAMS,
        coarseFocusUm: 100,
        fineFocusUm: 0, // Far from optimal 450 um
      };
      const tel = engine.computeTelemetry(params);
      expect(tel.focalErrorUm).toBe(350);
      expect(tel.focusBlurScore).toBe(1.0);
      expect(tel.isOptimalImage).toBe(false);
    });
  });

  describe("Specimen Catalog Integrity", () => {
    it("should include all 4 primary biological cytology specimens", () => {
      const ids = SPECIMEN_SLIDES.map((s) => s.id);
      expect(ids).toContain("onion_epidermis");
      expect(ids).toContain("cheek_epithelial");
      expect(ids).toContain("elodea_leaf");
      expect(ids).toContain("blood_smear");
      expect(SPECIMEN_SLIDES.length).toBe(4);
    });

    it("should provide organelle details for each specimen", () => {
      SPECIMEN_SLIDES.forEach((specimen) => {
        expect(specimen.organelles.length).toBeGreaterThanOrEqual(3);
        expect(specimen.referenceDimensionsMicrons.length).toBeGreaterThan(0);
        expect(specimen.stain).toBeDefined();
      });
    });
  });

  describe("Microscopy Store Reactive State & Actions", () => {
    it("should allow changing specimens and recalculating telemetry", () => {
      const store = useMicroscopyStore.getState();
      store.setSpecimen("blood_smear");
      expect(useMicroscopyStore.getState().params.specimenId).toBe("blood_smear");
      expect(useMicroscopyStore.getState().telemetry).toBeDefined();
    });

    it("should clamp focus knobs within physical limits", () => {
      const store = useMicroscopyStore.getState();
      store.setCoarseFocus(1500); // Exceeds 1000 max
      expect(useMicroscopyStore.getState().params.coarseFocusUm).toBe(1000);

      store.setCoarseFocus(-50);
      expect(useMicroscopyStore.getState().params.coarseFocusUm).toBe(0);

      store.setFineFocus(200); // Exceeds 100 max
      expect(useMicroscopyStore.getState().params.fineFocusUm).toBe(100);
    });

    it("should toggle immersion oil and update effective NA", () => {
      const store = useMicroscopyStore.getState();
      store.setObjective(100);
      expect(useMicroscopyStore.getState().telemetry.effectiveNA).toBe(0.85);

      store.toggleImmersionOil();
      expect(useMicroscopyStore.getState().params.hasImmersionOil).toBe(true);
      expect(useMicroscopyStore.getState().telemetry.effectiveNA).toBe(1.25);

      store.toggleImmersionOil();
      expect(useMicroscopyStore.getState().params.hasImmersionOil).toBe(false);
      expect(useMicroscopyStore.getState().telemetry.effectiveNA).toBe(0.85);
    });

    it("should record clinical observation trials into history", () => {
      const store = useMicroscopyStore.getState();
      expect(store.trials.length).toBe(0);

      store.recordTrial("Observation of Allium cepa nuclei.");
      const updated = useMicroscopyStore.getState();
      expect(updated.trials.length).toBe(1);
      expect(updated.trials[0].specimen.id).toBe("onion_epidermis");
      expect(updated.trials[0].notes).toBe("Observation of Allium cepa nuclei.");

      store.clearTrials();
      expect(useMicroscopyStore.getState().trials.length).toBe(0);
    });

    it("should progress workflow curriculum steps as user performs actions", () => {
      const store = useMicroscopyStore.getState();
      expect(store.workflowSteps[0].isCompleted).toBe(true); // Mount slide
      expect(store.workflowSteps[1].isCompleted).toBe(true); // 10x default power

      // Coarse focus check
      store.setCoarseFocus(440);
      store.setFineFocus(10);
      expect(useMicroscopyStore.getState().workflowSteps[2].isCompleted).toBe(true);

      // Record observation step
      store.recordTrial();
      expect(useMicroscopyStore.getState().workflowSteps[5].isCompleted).toBe(true);
    });
  });
});

