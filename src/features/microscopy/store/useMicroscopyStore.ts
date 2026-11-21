import { create } from "zustand";
import {
  MicroscopyParameters,
  MicroscopyTelemetry,
  MicroscopyTrial,
  MicroscopyWorkflowStep,
  SpecimenId,
  ObjectivePower,
  FilterMode,
} from "../types";
import {
  DEFAULT_MICROSCOPY_PARAMS,
  MICROSCOPY_WORKFLOW_STEPS,
  SPECIMEN_SLIDES,
} from "../data/microscopyData";
import { MicroscopyEngine } from "../services/MicroscopyEngine";

interface MicroscopyState {
  params: MicroscopyParameters;
  telemetry: MicroscopyTelemetry;

  trials: MicroscopyTrial[];
  workflowSteps: MicroscopyWorkflowStep[];

  isEyepieceOpen: boolean;
  isReportOpen: boolean;
  isGuideOpen: boolean;

  // Actions
  setSpecimen: (specimenId: SpecimenId) => void;
  setObjective: (objective: ObjectivePower) => void;
  setCoarseFocus: (um: number) => void;
  setFineFocus: (um: number) => void;
  setStageX: (um: number) => void;
  setStageY: (um: number) => void;
  setCondenser: (heightPercent: number, irisPercent: number) => void;
  setLightIntensity: (percent: number) => void;
  toggleImmersionOil: () => void;
  toggleReticle: () => void;
  setFilterMode: (mode: FilterMode) => void;

  recordTrial: (notes?: string) => void;
  clearTrials: () => void;
  resetToDefaults: () => void;

  openEyepiece: () => void;
  closeEyepiece: () => void;
  toggleEyepiece: () => void;

  openReport: () => void;
  closeReport: () => void;
  toggleReport: () => void;

  toggleGuide: () => void;
  checkWorkflowProgress: () => void;
}

const engine = new MicroscopyEngine();
const initialTelemetry = engine.computeTelemetry(DEFAULT_MICROSCOPY_PARAMS);

export const useMicroscopyStore = create<MicroscopyState>((set, get) => ({
  params: { ...DEFAULT_MICROSCOPY_PARAMS },
  telemetry: initialTelemetry,

  trials: [],
  workflowSteps: MICROSCOPY_WORKFLOW_STEPS.map((s) => ({ ...s })),

  isEyepieceOpen: false,
  isReportOpen: false,
  isGuideOpen: true,

  setSpecimen: (specimenId: SpecimenId) => {
    const newParams = { ...get().params, specimenId };
    const newTel = engine.computeTelemetry(newParams);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  setObjective: (objective: ObjectivePower) => {
    const newParams = { ...get().params, objective };
    const newTel = engine.computeTelemetry(newParams);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  setCoarseFocus: (um: number) => {
    const clamped = Math.max(0, Math.min(1000, Math.round(um)));
    const newParams = { ...get().params, coarseFocusUm: clamped };
    const newTel = engine.computeTelemetry(newParams);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  setFineFocus: (um: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(um)));
    const newParams = { ...get().params, fineFocusUm: clamped };
    const newTel = engine.computeTelemetry(newParams);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  setStageX: (um: number) => {
    const clamped = Math.max(-500, Math.min(500, Math.round(um)));
    const newParams = { ...get().params, stageXUm: clamped };
    const newTel = engine.computeTelemetry(newParams);
    set({ params: newParams, telemetry: newTel });
  },

  setStageY: (um: number) => {
    const clamped = Math.max(-500, Math.min(500, Math.round(um)));
    const newParams = { ...get().params, stageYUm: clamped };
    const newTel = engine.computeTelemetry(newParams);
    set({ params: newParams, telemetry: newTel });
  },

  setCondenser: (heightPercent: number, irisPercent: number) => {
    const newParams = {
      ...get().params,
      condenserHeightPercent: Math.max(0, Math.min(100, heightPercent)),
      irisAperturePercent: Math.max(10, Math.min(100, irisPercent)),
    };
    const newTel = engine.computeTelemetry(newParams);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  setLightIntensity: (percent: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    const newParams = { ...get().params, lightIntensityPercent: clamped };
    const newTel = engine.computeTelemetry(newParams);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  toggleImmersionOil: () => {
    const current = get().params.hasImmersionOil;
    const newParams = { ...get().params, hasImmersionOil: !current };
    const newTel = engine.computeTelemetry(newParams);
    set({ params: newParams, telemetry: newTel });
    get().checkWorkflowProgress();
  },

  toggleReticle: () => {
    const current = get().params.reticleScaleEnabled;
    set({
      params: { ...get().params, reticleScaleEnabled: !current },
    });
  },

  setFilterMode: (mode: FilterMode) => {
    const newParams = { ...get().params, filterMode: mode };
    const newTel = engine.computeTelemetry(newParams);
    set({ params: newParams, telemetry: newTel });
  },

  recordTrial: (notes?: string) => {
    const state = get();
    const specimen = SPECIMEN_SLIDES.find((s) => s.id === state.params.specimenId) || SPECIMEN_SLIDES[0];

    const newTrial: MicroscopyTrial = {
      id: `trial_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
      trialNumber: state.trials.length + 1,
      specimen,
      params: { ...state.params },
      telemetry: { ...state.telemetry },
      notes: notes || `Observation of ${specimen.name} at ${state.telemetry.totalMagnification}x magnification.`,
    };

    set({ trials: [newTrial, ...state.trials] });
    get().checkWorkflowProgress();
  },

  clearTrials: () => set({ trials: [] }),

  resetToDefaults: () => {
    const newParams = { ...DEFAULT_MICROSCOPY_PARAMS };
    const newTel = engine.computeTelemetry(newParams);
    set({
      params: newParams,
      telemetry: newTel,
    });
    get().checkWorkflowProgress();
  },

  openEyepiece: () => set({ isEyepieceOpen: true }),
  closeEyepiece: () => set({ isEyepieceOpen: false }),
  toggleEyepiece: () => set((s) => ({ isEyepieceOpen: !s.isEyepieceOpen })),

  openReport: () => set({ isReportOpen: true }),
  closeReport: () => set({ isReportOpen: false }),
  toggleReport: () => set((s) => ({ isReportOpen: !s.isReportOpen })),

  toggleGuide: () => set((s) => ({ isGuideOpen: !s.isGuideOpen })),

  checkWorkflowProgress: () => {
    const { params, telemetry, trials, workflowSteps } = get();

    const updated = workflowSteps.map((step) => {
      switch (step.id) {
        case "step_mount_specimen":
          return { ...step, isCompleted: Boolean(params.specimenId) };
        case "step_low_power_alignment":
          return { ...step, isCompleted: params.objective === 10 || params.objective === 4 };
        case "step_coarse_focus":
          return { ...step, isCompleted: telemetry.focusBlurScore <= 0.35 };
        case "step_condenser_iris":
          return {
            ...step,
            isCompleted:
              params.lightIntensityPercent >= 50 &&
              params.irisAperturePercent >= 50 &&
              params.condenserHeightPercent >= 60,
          };
        case "step_high_power_switch":
          return {
            ...step,
            isCompleted:
              params.objective >= 40 &&
              (params.objective !== 100 || params.hasImmersionOil),
          };
        case "step_record_observation":
          return { ...step, isCompleted: trials.length >= 1 };
        default:
          return step;
      }
    });

    set({ workflowSteps: updated });
  },
}));

