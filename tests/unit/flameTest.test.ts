import { describe, it, expect, beforeEach } from "vitest";
import { SALT_SAMPLES, FLAME_WORKFLOW_STEPS } from "@/features/flame-test/data/flameTestData";
import { FlameTestWorkflowManager } from "@/features/flame-test/services/FlameTestWorkflowManager";
import { useFlameTestStore } from "@/features/flame-test/store/useFlameTestStore";

describe("Flame Test & Atomic Emission Spectroscopy Feature", () => {
  let manager: FlameTestWorkflowManager;

  beforeEach(() => {
    manager = FlameTestWorkflowManager.getInstance();
    manager.reset();
    useFlameTestStore.getState().resetExperiment();
  });

  describe("Salt Catalog & Spectral Physics Data", () => {
    it("should provide complete NIST-calibrated metal salt entries", () => {
      expect(SALT_SAMPLES["salt-na"]).toBeDefined();
      expect(SALT_SAMPLES["salt-k"]).toBeDefined();
      expect(SALT_SAMPLES["salt-cu"]).toBeDefined();
      expect(SALT_SAMPLES["salt-sr"]).toBeDefined();
      expect(SALT_SAMPLES["salt-ba"]).toBeDefined();
      expect(SALT_SAMPLES["salt-ca"]).toBeDefined();
      expect(SALT_SAMPLES["salt-li"]).toBeDefined();
    });

    it("should include characteristic 589 nm D-line doublet for Sodium", () => {
      const na = SALT_SAMPLES["salt-na"];
      expect(na.flameColor).toBe("#facc15"); // Golden Yellow
      const lines = na.spectralLines.map((l) => l.wavelengthNM);
      expect(lines).toContain(589.0);
      expect(lines).toContain(589.6);
    });

    it("should mandate cobalt blue filter for Potassium to shield sodium interference", () => {
      const k = SALT_SAMPLES["salt-k"];
      expect(k.requiresCobaltFilter).toBe(true);
      expect(k.cobaltFilteredColor).toBeDefined();
      expect(k.spectralLines.some((l) => l.wavelengthNM < 410)).toBe(true); // Violet 404nm line
    });

    it("should have correct emission colors and wavelengths for Copper, Strontium, and Barium", () => {
      const cu = SALT_SAMPLES["salt-cu"];
      expect(cu.flameColor).toBe("#10b981"); // Emerald green
      expect(cu.spectralLines.some((l) => l.wavelengthNM >= 510 && l.wavelengthNM <= 535)).toBe(true);

      const sr = SALT_SAMPLES["salt-sr"];
      expect(sr.flameColor).toBe("#ef4444"); // Crimson red
      expect(sr.spectralLines.some((l) => l.wavelengthNM >= 660)).toBe(true);

      const ba = SALT_SAMPLES["salt-ba"];
      expect(ba.flameColor).toBe("#84cc16"); // Apple green
      expect(ba.spectralLines.some((l) => l.wavelengthNM >= 550 && l.wavelengthNM <= 560)).toBe(true);
    });
  });

  describe("Bunsen Burner State Machine", () => {
    it("should prevent ignition when gas valve is closed", () => {
      const store = useFlameTestStore.getState();
      expect(store.burner.isGasValveOpen).toBe(false);
      expect(store.burner.isLit).toBe(false);

      const ignited = store.strikeIgnition();
      expect(ignited).toBe(false);
      expect(useFlameTestStore.getState().burner.isLit).toBe(false);
    });

    it("should ignite burner into safety flame when gas is on and air collar is closed", () => {
      const store = useFlameTestStore.getState();
      store.toggleGasValve();
      expect(useFlameTestStore.getState().burner.isGasValveOpen).toBe(true);

      const ignited = store.strikeIgnition();
      expect(ignited).toBe(true);

      const burner = useFlameTestStore.getState().burner;
      expect(burner.isLit).toBe(true);
      expect(burner.airCollar).toBe("closed");
      expect(burner.flameTemperatureC).toBe(800);
      expect(burner.currentActiveColor).toBe("#f59e0b"); // Luminous yellow safety flame
    });

    it("should transition to roaring blue oxidizing flame (1500°C) when air collar opens", () => {
      const store = useFlameTestStore.getState();
      store.toggleGasValve();
      store.strikeIgnition();
      store.toggleAirCollar();

      const burner = useFlameTestStore.getState().burner;
      expect(burner.airCollar).toBe("open");
      expect(burner.flameTemperatureC).toBe(1500);
      expect(burner.currentActiveColor).toBe("#38bdf8"); // Non-luminous pale blue flame
    });

    it("should extinguish burner when extinguished or gas valve closed", () => {
      const store = useFlameTestStore.getState();
      store.toggleGasValve();
      store.strikeIgnition();
      expect(useFlameTestStore.getState().burner.isLit).toBe(true);

      store.extinguishBurner();
      const burner = useFlameTestStore.getState().burner;
      expect(burner.isLit).toBe(false);
      expect(burner.isGasValveOpen).toBe(false);
      expect(burner.flameTemperatureC).toBe(0);
    });
  });

  describe("Wire Loop & Flame Excitation", () => {
    it("should clean wire loop in concentrated HCl", () => {
      const store = useFlameTestStore.getState();
      store.coatLoopWithSalt("salt-na");
      expect(useFlameTestStore.getState().wireLoop.coatedSalt).not.toBeNull();

      store.cleanLoopInHCL();
      const loop = useFlameTestStore.getState().wireLoop;
      expect(loop.isClean).toBe(true);
      expect(loop.coatedSalt).toBeNull();
    });

    it("should coat loop with selected salt and excite flame color upon insertion", () => {
      const store = useFlameTestStore.getState();
      store.toggleGasValve();
      store.strikeIgnition();
      store.toggleAirCollar(); // open blue flame

      store.cleanLoopInHCL();
      store.coatLoopWithSalt("salt-cu");
      expect(useFlameTestStore.getState().wireLoop.coatedSalt?.id).toBe("salt-cu");

      const inserted = store.insertLoopIntoFlame();
      expect(inserted).toBe(true);

      const state = useFlameTestStore.getState();
      expect(state.isLoopInFlame).toBe(true);
      expect(state.burner.currentActiveColor).toBe("#10b981"); // Copper emerald green
      expect(state.burner.activeCation).toBe("Cu");

      store.removeLoopFromFlame();
      expect(useFlameTestStore.getState().isLoopInFlame).toBe(false);
      expect(useFlameTestStore.getState().burner.currentActiveColor).toBe("#38bdf8"); // Back to blue
    });

    it("should filter yellow sodium flare when Cobalt Blue Glass is equipped", () => {
      const store = useFlameTestStore.getState();
      store.toggleGasValve();
      store.strikeIgnition();
      store.coatLoopWithSalt("salt-k");
      store.insertLoopIntoFlame();

      // Normal potassium flame is pale lilac
      expect(useFlameTestStore.getState().burner.currentActiveColor).toBe("#c084fc");

      // Equip cobalt glass filter
      store.toggleCobaltGlass();
      expect(useFlameTestStore.getState().isCobaltGlassEquipped).toBe(true);
      // Flame color shifts to cobalt-filtered deep purple
      expect(useFlameTestStore.getState().burner.currentActiveColor).toBe("#a855f7");
    });
  });

  describe("Workflow Progression & Unknown Sample Certification", () => {
    it("should advance through protocol steps sequentially", () => {
      const store = useFlameTestStore.getState();
      expect(store.currentStep.step).toBe("safety_ppe");
      expect(store.stepIndex).toBe(0);

      store.advanceStep();
      expect(useFlameTestStore.getState().currentStep.step).toBe("inspect_apparatus");
      expect(useFlameTestStore.getState().stepIndex).toBe(1);
    });

    it("should evaluate student unknown identification report correctly", () => {
      const store = useFlameTestStore.getState();
      const unknown = manager.getUnknownSample();

      // Perform a test to record history
      store.toggleGasValve();
      store.strikeIgnition();
      store.coatLoopWithSalt("salt-cu");
      store.insertLoopIntoFlame();

      // Submit correct answer
      const reportCorrect = store.submitReport("Marie Curie", unknown.cationSymbol);
      expect(reportCorrect.isIdentificationCorrect).toBe(true);
      expect(reportCorrect.accuracyScore).toBeGreaterThanOrEqual(70);
      expect(reportCorrect.certificateId).toContain("FLAME-");

      // Submit incorrect answer
      const reportWrong = manager.evaluateReport("Student X", "NonExistentCation");
      expect(reportWrong.isIdentificationCorrect).toBe(false);
      expect(reportWrong.accuracyScore).toBeLessThan(70);
    });

    it("should toggle optical spectroscope modal without blocking movement keys", () => {
      const store = useFlameTestStore.getState();
      expect(store.isSpectroscopeOpen).toBe(false);

      store.openSpectroscope();
      expect(useFlameTestStore.getState().isSpectroscopeOpen).toBe(true);

      store.closeSpectroscope();
      expect(useFlameTestStore.getState().isSpectroscopeOpen).toBe(false);
    });
  });
});
