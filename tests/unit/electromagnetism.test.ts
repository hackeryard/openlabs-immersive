import { describe, it, expect, beforeEach } from "vitest";
import { ElectromagnetismEngine } from "@/features/electromagnetism/services/ElectromagnetismEngine";
import {
  DEFAULT_ELECTROMAGNETISM_PARAMS,
  STANDARD_COILS,
} from "@/features/electromagnetism/data/electromagnetismData";
import { useElectromagnetismStore } from "@/features/electromagnetism/store/useElectromagnetismStore";
import { ElectromagnetismParameters } from "@/features/electromagnetism/types";

describe("Electromagnetic Induction & Faraday's Law Feature", () => {
  let engine: ElectromagnetismEngine;

  beforeEach(() => {
    engine = ElectromagnetismEngine.getInstance();
    useElectromagnetismStore.getState().resetExperiment();
  });

  describe("Faraday's Law & Velocity Dependence (ε ∝ dΦ/dt)", () => {
    it("should compute induced EMF proportional to transit velocity", () => {
      const slowParams: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        magnetVelocityMs: 1.0,
      };
      const fastParams: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        magnetVelocityMs: 2.0,
      };

      const pos = 0.05; // 5cm from coil center
      const slowTel = engine.computeTelemetry(slowParams, 0, pos, 1.0);
      const fastTel = engine.computeTelemetry(fastParams, 0, pos, 2.0);

      expect(Math.abs(fastTel.inducedEmfV)).toBeCloseTo(Math.abs(slowTel.inducedEmfV) * 2, 2);
    });

    it("should compute zero induced EMF when magnet is stationary (v = 0)", () => {
      const stationaryTel = engine.computeTelemetry(DEFAULT_ELECTROMAGNETISM_PARAMS, 0, 0.05, 0.0);
      expect(stationaryTel.inducedEmfV).toBe(0);
      expect(stationaryTel.galvanometerDeflectionDeg).toBe(0);
    });
  });

  describe("Coil Turns Scaling (ε ∝ N)", () => {
    it("should produce 2.5x greater EMF in 500-turn coil compared to 200-turn coil", () => {
      const coil200Params: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        coil: STANDARD_COILS.coil_200,
      };
      const coil500Params: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        coil: STANDARD_COILS.coil_500,
      };

      const pos = 0.04;
      const v = 1.5;
      const tel200 = engine.computeTelemetry(coil200Params, 0, pos, v);
      const tel500 = engine.computeTelemetry(coil500Params, 0, pos, v);

      const ratio = Math.abs(tel500.inducedEmfV) / Math.abs(tel200.inducedEmfV);
      expect(ratio).toBeCloseTo(500 / 200, 2); // exactly 2.5x
    });
  });

  describe("Lenz's Law & Directional Needle Deflection", () => {
    it("should reverse the sign of induced EMF when magnet insertion vs withdrawal direction flips", () => {
      const pos = 0.05;
      const enteringTel = engine.computeTelemetry(DEFAULT_ELECTROMAGNETISM_PARAMS, 0, pos, 1.5);
      const withdrawingTel = engine.computeTelemetry(DEFAULT_ELECTROMAGNETISM_PARAMS, 0, pos, -1.5);

      expect(enteringTel.inducedEmfV).toBeCloseTo(-withdrawingTel.inducedEmfV, 2);
      expect(enteringTel.galvanometerDeflectionDeg).toBeCloseTo(-withdrawingTel.galvanometerDeflectionDeg, 1);
    });

    it("should invert EMF polarity when North vs South magnetic pole enters first", () => {
      const northParams: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        magnetPolarity: "north_first",
      };
      const southParams: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        magnetPolarity: "south_first",
      };

      const pos = 0.05;
      const v = 1.0;
      const northTel = engine.computeTelemetry(northParams, 0, pos, v);
      const southTel = engine.computeTelemetry(southParams, 0, pos, v);

      expect(northTel.inducedEmfV).toBeCloseTo(-southTel.inducedEmfV, 2);
    });
  });

  describe("Soft Iron Core Permeability Amplification", () => {
    it("should amplify induced EMF by relative permeability factor (μ_r = 25)", () => {
      const airCoreParams: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        hasIronCore: false,
      };
      const ironCoreParams: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        hasIronCore: true,
        ironCorePermeability: 25.0,
      };

      const pos = 0.04;
      const v = 1.0;
      const airTel = engine.computeTelemetry(airCoreParams, 0, pos, v);
      const ironTel = engine.computeTelemetry(ironCoreParams, 0, pos, v);

      expect(Math.abs(ironTel.inducedEmfV)).toBeCloseTo(Math.abs(airTel.inducedEmfV) * 25, 1);
    });
  });

  describe("AC Dynamo Continuous Generator Waveform", () => {
    it("should compute exact AC frequency from rotor RPM (f = RPM / 60)", () => {
      const dynamoParams: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        mode: "ac_dynamo",
        dynamoRpm: 1200,
      };

      const tel = engine.computeTelemetry(dynamoParams, 0);
      expect(tel.frequencyHz).toBe(20.0); // 1200 / 60 = 20 Hz
    });

    it("should scale peak EMF linearly with rotational speed", () => {
      const slowDynamo: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        mode: "ac_dynamo",
        dynamoRpm: 600,
      };
      const fastDynamo: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        mode: "ac_dynamo",
        dynamoRpm: 1800,
      };

      const slowTel = engine.computeTelemetry(slowDynamo, 0);
      const fastTel = engine.computeTelemetry(fastDynamo, 0);

      expect(fastTel.peakEmfV).toBeCloseTo(slowTel.peakEmfV * 3, 2);
    });
  });

  describe("Electrical Power & Filament Illumination", () => {
    it("should deliver electrical power to load and illuminate filament", () => {
      const highPowerParams: ElectromagnetismParameters = {
        ...DEFAULT_ELECTROMAGNETISM_PARAMS,
        mode: "ac_dynamo",
        dynamoRpm: 1800,
        hasIronCore: true,
      };

      const tel = engine.computeTelemetry(highPowerParams, 0.02);
      expect(tel.electricalPowerW).toBeGreaterThan(0.5);
      expect(tel.bulbLuminosity).toBeGreaterThan(0.2);
    });
  });

  describe("Zustand Store Reactive State Management", () => {
    it("should toggle mode between bar magnet and AC dynamo", () => {
      const store = useElectromagnetismStore.getState();
      expect(store.params.mode).toBe("bar_magnet");

      store.setMode("ac_dynamo");
      expect(useElectromagnetismStore.getState().params.mode).toBe("ac_dynamo");
    });

    it("should toggle polarity and update telemetry", () => {
      const store = useElectromagnetismStore.getState();
      expect(store.params.magnetPolarity).toBe("north_first");

      store.togglePolarity();
      expect(useElectromagnetismStore.getState().params.magnetPolarity).toBe("south_first");
    });

    it("should log experimental trials and complete protocol steps", () => {
      const store = useElectromagnetismStore.getState();
      expect(store.trials.length).toBe(0);

      store.recordTrial("Test trial");
      expect(useElectromagnetismStore.getState().trials.length).toBe(1);
      expect(useElectromagnetismStore.getState().workflowSteps[0].isCompleted).toBe(true);
    });

    it("should reset experiment back to default parameters", () => {
      const store = useElectromagnetismStore.getState();
      store.setDynamoRpm(2000);
      store.recordTrial();

      expect(useElectromagnetismStore.getState().trials.length).toBe(1);

      store.resetExperiment();
      expect(useElectromagnetismStore.getState().params.dynamoRpm).toBe(600);
      expect(useElectromagnetismStore.getState().trials.length).toBe(0);
    });
  });
});

