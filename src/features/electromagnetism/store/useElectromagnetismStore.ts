import { create } from "zustand";
import {
  ElectromagnetismParameters,
  InductionTelemetry,
  ElectromagnetismTrial,
  ElectromagnetismWorkflowStep,
  OperationMode,
  CoilConfiguration,
  MagnetPolarity,
} from "../types";
import {
  DEFAULT_ELECTROMAGNETISM_PARAMS,
  ELECTROMAGNETISM_WORKFLOW_STEPS,
  STANDARD_COILS,
} from "../data/electromagnetismData";
import { ElectromagnetismEngine } from "../services/ElectromagnetismEngine";

interface ElectromagnetismState {
  params: ElectromagnetismParameters;
  telemetry: InductionTelemetry;

  isPlunging: boolean;
  plungeStartTime: number;

  trials: ElectromagnetismTrial[];
  workflowSteps: ElectromagnetismWorkflowStep[];

  isInspectorOpen: boolean;
  isReportOpen: boolean;
  isProtocolOpen: boolean;

  // Actions
  setMode: (mode: OperationMode) => void;
  selectCoil: (coilId: CoilConfiguration["id"]) => void;
  setMagnetVelocity: (velocityMs: number) => void;
  setMagnetStrength: (strengthTesla: number) => void;
  togglePolarity: () => void;
  toggleIronCore: () => void;
  setDynamoRpm: (rpm: number) => void;
  toggleOscillation: () => void;
  triggerPlunge: () => void;
  stopPlunge: () => void;

  updateLiveTelemetry: (tSeconds: number, manualPos?: number, manualVel?: number) => void;
  recordTrial: (notes?: string) => void;
  clearTrials: () => void;

  openInspector: () => void;
  closeInspector: () => void;
  openReport: () => void;
  closeReport: () => void;
  openProtocol: () => void;
  closeProtocol: () => void;

  checkWorkflowProgress: () => void;
  resetExperiment: () => void;
}

const engine = ElectromagnetismEngine.getInstance();
const initialTelemetry = engine.computeTelemetry(DEFAULT_ELECTROMAGNETISM_PARAMS, 0);

export const useElectromagnetismStore = create<ElectromagnetismState>((set, get) => ({
  params: { ...DEFAULT_ELECTROMAGNETISM_PARAMS },
  telemetry: initialTelemetry,

  isPlunging: false,
  plungeStartTime: 0,

  trials: [],
  workflowSteps: [...ELECTROMAGNETISM_WORKFLOW_STEPS],

  isInspectorOpen: false,
  isReportOpen: false,
  isProtocolOpen: false,

  setMode: (mode: OperationMode) => {
    const newParams = { ...get().params, mode };
    const newTel = engine.computeTelemetry(newParams, 0);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  selectCoil: (coilId: CoilConfiguration["id"]) => {
    const coil = STANDARD_COILS[coilId] || STANDARD_COILS.coil_200;
    const newParams = { ...get().params, coil };
    const newTel = engine.computeTelemetry(newParams, 0);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  setMagnetVelocity: (velocityMs: number) => {
    const clamped = Math.max(0.2, Math.min(4.0, Number(velocityMs.toFixed(1))));
    const newParams = { ...get().params, magnetVelocityMs: clamped };
    const newTel = engine.computeTelemetry(newParams, 0);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  setMagnetStrength: (strengthTesla: number) => {
    const clamped = Math.max(0.2, Math.min(1.2, Number(strengthTesla.toFixed(2))));
    const newParams = { ...get().params, magnetStrengthTesla: clamped };
    const newTel = engine.computeTelemetry(newParams, 0);
    set({ params: newParams, telemetry: newTel });
  },

  togglePolarity: () => {
    const current = get().params.magnetPolarity;
    const newPolarity: MagnetPolarity = current === "north_first" ? "south_first" : "north_first";
    const newParams: ElectromagnetismParameters = { ...get().params, magnetPolarity: newPolarity };
    const newTel = engine.computeTelemetry(newParams, 0);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  toggleIronCore: () => {
    const current = get().params.hasIronCore;
    const newParams = { ...get().params, hasIronCore: !current };
    const newTel = engine.computeTelemetry(newParams, 0);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  setDynamoRpm: (rpm: number) => {
    const clamped = Math.max(0, Math.min(3000, Math.round(rpm)));
    const newParams = { ...get().params, dynamoRpm: clamped };
    const newTel = engine.computeTelemetry(newParams, 0);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  toggleOscillation: () => {
    const current = get().params.isOscillating;
    const newParams = { ...get().params, isOscillating: !current };
    set({ params: newParams });
  },

  triggerPlunge: () => {
    set({ isPlunging: true, plungeStartTime: performance.now() });
  },

  stopPlunge: () => {
    set({ isPlunging: false });
  },

  updateLiveTelemetry: (tSeconds, manualPos, manualVel) => {
    const params = get().params;
    const newTel = engine.computeTelemetry(params, tSeconds, manualPos, manualVel);
    set({ telemetry: newTel });

    // Auto-complete step 6 if bulb illuminates
    if (newTel.electricalPowerW >= 1.0) {
      get().checkWorkflowProgress();
    }
  },

  recordTrial: (notes) => {
    const { params, telemetry, trials } = get();
    const newTrial: ElectromagnetismTrial = {
      id: `trial-em-${Date.now()}`,
      timestamp: Date.now(),
      trialNumber: trials.length + 1,
      params: { ...params },
      telemetry: { ...telemetry },
      notes:
        notes ||
        `${params.mode === "ac_dynamo" ? `AC Dynamo @ ${params.dynamoRpm} RPM` : `Bar Magnet @ ${params.magnetVelocityMs} m/s`}, Peak EMF: ${telemetry.peakEmfV}V, Power: ${telemetry.electricalPowerW}W`,
    };

    set({ trials: [newTrial, ...trials] });
    get().checkWorkflowProgress();
  },

  clearTrials: () => set({ trials: [] }),

  openInspector: () => set({ isInspectorOpen: true }),
  closeInspector: () => set({ isInspectorOpen: false }),

  openReport: () => set({ isReportOpen: true }),
  closeReport: () => set({ isReportOpen: false }),

  openProtocol: () => set({ isProtocolOpen: true }),
  closeProtocol: () => set({ isProtocolOpen: false }),

  checkWorkflowProgress: () => {
    const { params, trials, telemetry } = get();
    const updated = [...get().workflowSteps];

    // Step 1: Lenz's Law / Polarity toggled or trial recorded
    if (trials.length >= 1 || params.magnetPolarity === "south_first") {
      updated[0].isCompleted = true;
    }

    // Step 2: Velocity varied
    const testedVelocities = new Set(trials.map((t) => t.params.magnetVelocityMs));
    if (testedVelocities.size >= 2 || params.magnetVelocityMs !== 1.2) {
      updated[1].isCompleted = true;
    }

    // Step 3: 500-Turn coil used
    if (params.coil.turns === 500 || trials.some((t) => t.params.coil.turns === 500)) {
      updated[2].isCompleted = true;
    }

    // Step 4: Soft Iron Core active
    if (params.hasIronCore || trials.some((t) => t.params.hasIronCore)) {
      updated[3].isCompleted = true;
    }

    // Step 5: AC Dynamo engaged
    if (params.mode === "ac_dynamo" && params.dynamoRpm >= 300) {
      updated[4].isCompleted = true;
    }

    // Step 6: Power delivered and bulb illuminated (>= 1.0W)
    if (telemetry.electricalPowerW >= 1.0 || trials.some((t) => t.telemetry.electricalPowerW >= 1.0)) {
      updated[5].isCompleted = true;
    }

    set({ workflowSteps: updated });
  },

  resetExperiment: () => {
    const defaultParams = { ...DEFAULT_ELECTROMAGNETISM_PARAMS };
    const defaultTel = engine.computeTelemetry(defaultParams, 0);
    set({
      params: defaultParams,
      telemetry: defaultTel,
      isPlunging: false,
      trials: [],
      workflowSteps: [...ELECTROMAGNETISM_WORKFLOW_STEPS],
    });
  },
}));
