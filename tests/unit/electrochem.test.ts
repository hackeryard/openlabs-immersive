import { describe, it, expect, beforeEach } from "vitest";
import { ElectrochemEngine } from "@/features/electrochemistry/services/ElectrochemEngine";
import {
  STANDARD_ELECTRODES,
  STANDARD_SOLUTIONS,
  ELECTROCHEM_WORKFLOW_STEPS,
} from "@/features/electrochemistry/data/electrochemData";
import { useElectrochemStore } from "@/features/electrochemistry/store/useElectrochemStore";

describe("Electrochemistry & Galvanic Cells Feature", () => {
  let engine: ElectrochemEngine;

  beforeEach(() => {
    engine = ElectrochemEngine.getInstance();
    useElectrochemStore.getState().resetExperiment();
  });

  describe("Standard Reduction Potentials & Thermodynamic Physics", () => {
    it("should provide NIST-calibrated reduction potentials for all standard electrodes", () => {
      expect(STANDARD_ELECTRODES.zn.standardReductionPotential).toBeCloseTo(-0.763, 3);
      expect(STANDARD_ELECTRODES.cu.standardReductionPotential).toBeCloseTo(0.342, 3);
      expect(STANDARD_ELECTRODES.ag.standardReductionPotential).toBeCloseTo(0.799, 3);
      expect(STANDARD_ELECTRODES.fe.standardReductionPotential).toBeCloseTo(-0.447, 3);
      expect(STANDARD_ELECTRODES.mg.standardReductionPotential).toBeCloseTo(-2.372, 3);
    });

    it("should accurately compute Daniell Cell standard potential (E° = +1.105 V)", () => {
      const zn = STANDARD_ELECTRODES.zn;
      const cu = STANDARD_ELECTRODES.cu;
      const cell = engine.calculateCell(zn, cu, 1.0, 1.0);

      expect(cell.standardCellPotential).toBeCloseTo(1.105, 3);
      expect(cell.isSpontaneous).toBe(true);
      expect(cell.freeEnergyDeltaGkJ).toBeLessThan(0); // Spontaneous ΔG° < 0
    });

    it("should calculate Magnesium-Copper cell with large spontaneous EMF (~ +2.714 V)", () => {
      const mg = STANDARD_ELECTRODES.mg;
      const cu = STANDARD_ELECTRODES.cu;
      const cell = engine.calculateCell(mg, cu, 1.0, 1.0);

      expect(cell.standardCellPotential).toBeCloseTo(2.714, 3);
      expect(cell.isSpontaneous).toBe(true);
      expect(cell.freeEnergyDeltaGkJ).toBeLessThan(-500); // Highly exergonic
    });

    it("should correctly identify spontaneous anode vs cathode roles", () => {
      const roles = engine.determineSpontaneousRoles(
        STANDARD_ELECTRODES.zn,
        STANDARD_ELECTRODES.cu
      );
      expect(roles.cathode.symbol).toBe("Cu"); // Higher potential reduced
      expect(roles.anode.symbol).toBe("Zn"); // Lower potential oxidized
    });
  });

  describe("Nernst Equation Logarithmic Concentration Shifts", () => {
    it("should increase cell EMF when anode solution is diluted ([Zn²⁺] < [Cu²⁺])", () => {
      const zn = STANDARD_ELECTRODES.zn;
      const cu = STANDARD_ELECTRODES.cu;

      const standardCell = engine.calculateCell(zn, cu, 1.0, 1.0);
      const diluteAnodeCell = engine.calculateCell(zn, cu, 0.01, 1.0);

      // Le Chatelier / Nernst: Q = 0.01/1.0 = 0.01, log(Q) = -2 -> EMF increases
      expect(diluteAnodeCell.nernstPotential).toBeGreaterThan(standardCell.standardCellPotential);
      expect(diluteAnodeCell.nernstPotential).toBeCloseTo(1.164, 2);
    });

    it("should decrease cell EMF when anode solution is concentrated ([Zn²⁺] > [Cu²⁺])", () => {
      const zn = STANDARD_ELECTRODES.zn;
      const cu = STANDARD_ELECTRODES.cu;

      const standardCell = engine.calculateCell(zn, cu, 1.0, 1.0);
      const concentratedAnode = engine.calculateCell(zn, cu, 2.0, 0.1);

      expect(concentratedAnode.nernstPotential).toBeLessThan(standardCell.standardCellPotential);
    });

    it("should format IUPAC standard cell notation string", () => {
      const zn = STANDARD_ELECTRODES.zn;
      const cu = STANDARD_ELECTRODES.cu;
      const cell = engine.calculateCell(zn, cu, 1.0, 1.0);

      expect(cell.cellNotation).toBe("Zn(s) | Zn²⁺(1.00M) || Cu²⁺(1.00M) | Cu(s)");
    });
  });

  describe("Circuit Continuity & Terminal Voltmeter Interlocks", () => {
    it("should read 0.000 V when knife switch is open", () => {
      const zn = STANDARD_ELECTRODES.zn;
      const cu = STANDARD_ELECTRODES.cu;

      const voltage = engine.evaluateCircuitEMF(
        false, // switch open
        true, // salt bridge mounted
        true, // multimeter on
        zn,
        cu,
        1.0,
        1.0
      );
      expect(voltage).toBe(0.0);
    });

    it("should read 0.000 V when salt bridge is removed", () => {
      const zn = STANDARD_ELECTRODES.zn;
      const cu = STANDARD_ELECTRODES.cu;

      const voltage = engine.evaluateCircuitEMF(
        true,
        false, // salt bridge missing
        true,
        zn,
        cu,
        1.0,
        1.0
      );
      expect(voltage).toBe(0.0);
    });

    it("should read 0.000 V when multimeter is turned off", () => {
      const zn = STANDARD_ELECTRODES.zn;
      const cu = STANDARD_ELECTRODES.cu;

      const voltage = engine.evaluateCircuitEMF(
        true,
        true,
        false, // multimeter off
        zn,
        cu,
        1.0,
        1.0
      );
      expect(voltage).toBe(0.0);
    });

    it("should measure live terminal potential when circuit is complete", () => {
      const zn = STANDARD_ELECTRODES.zn;
      const cu = STANDARD_ELECTRODES.cu;

      const voltage = engine.evaluateCircuitEMF(true, true, true, zn, cu, 1.0, 1.0);
      expect(voltage).toBeCloseTo(1.105, 3);
    });
  });

  describe("Electrochemistry Zustand Store State Machine", () => {
    it("should initialize with classic Daniell cell configuration", () => {
      const state = useElectrochemStore.getState();
      expect(state.leftCell.electrode?.symbol).toBe("Zn");
      expect(state.rightCell.electrode?.symbol).toBe("Cu");
      expect(state.saltBridge.isMounted).toBe(true);
      expect(state.isCircuitSwitchClosed).toBe(true);
      expect(state.liveVoltage).toBeCloseTo(1.105, 2);
    });

    it("should update voltage when toggling knife switch", () => {
      const store = useElectrochemStore.getState();
      expect(store.liveVoltage).toBeGreaterThan(0);

      store.toggleCircuitSwitch();
      expect(useElectrochemStore.getState().isCircuitSwitchClosed).toBe(false);
      expect(useElectrochemStore.getState().liveVoltage).toBe(0.0);

      store.toggleCircuitSwitch();
      expect(useElectrochemStore.getState().isCircuitSwitchClosed).toBe(true);
      expect(useElectrochemStore.getState().liveVoltage).toBeGreaterThan(0);
    });

    it("should update voltage when toggling salt bridge", () => {
      const store = useElectrochemStore.getState();
      store.toggleSaltBridge();
      expect(useElectrochemStore.getState().saltBridge.isMounted).toBe(false);
      expect(useElectrochemStore.getState().liveVoltage).toBe(0.0);

      store.toggleSaltBridge();
      expect(useElectrochemStore.getState().saltBridge.isMounted).toBe(true);
      expect(useElectrochemStore.getState().liveVoltage).toBeGreaterThan(0);
    });

    it("should update cell when switching electrodes to Magnesium and Silver", () => {
      const store = useElectrochemStore.getState();
      store.setLeftElectrode("mg");
      store.setRightElectrode("ag");

      const state = useElectrochemStore.getState();
      expect(state.leftCell.electrode?.symbol).toBe("Mg");
      expect(state.rightCell.electrode?.symbol).toBe("Ag");
      // E°(Ag) - E°(Mg) = 0.799 - (-2.372) = +3.171 V
      expect(state.liveVoltage).toBeCloseTo(3.171, 2);
    });

    it("should advance workflow protocol steps sequentially", () => {
      const store = useElectrochemStore.getState();
      expect(store.currentStep.step).toBe("safety_ppe");
      expect(store.stepIndex).toBe(0);

      store.advanceStep();
      expect(useElectrochemStore.getState().currentStep.step).toBe("select_electrodes");
      expect(useElectrochemStore.getState().stepIndex).toBe(1);
    });

    it("should generate verifiable student certification report", () => {
      const store = useElectrochemStore.getState();
      const report = store.submitReport("Michael Faraday");

      expect(report.studentName).toBe("Michael Faraday");
      expect(report.certificateId).toContain("OPENLABS-EC-");
      expect(report.accuracyScore).toBeGreaterThanOrEqual(90);
      expect(report.isSpontaneous).toBe(true);
      expect(useElectrochemStore.getState().isReportModalOpen).toBe(true);
    });
  });
});

