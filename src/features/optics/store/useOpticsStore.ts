import { create } from "zustand";
import {
  OpticsParameters,
  FringeAnalysis,
  OpticsTrial,
  OpticsWorkflowStep,
  ApertureMode,
  LaserWavelengthPreset,
} from "../types";
import {
  DEFAULT_OPTICS_PARAMS,
  OPTICS_WORKFLOW_STEPS,
  LASER_PRESETS,
} from "../data/opticsData";
import { OpticsEngine } from "../services/OpticsEngine";

interface OpticsState {
  params: OpticsParameters;
  activeAnalysis: FringeAnalysis;
  canvasVersion: number; // Trigger for Three.js texture updates

  trials: OpticsTrial[];
  workflowSteps: OpticsWorkflowStep[];

  isInspectorOpen: boolean;
  isReportOpen: boolean;
  isProtocolOpen: boolean;

  // Actions
  setWavelength: (wavelengthNm: number) => void;
  selectLaserPreset: (presetId: LaserWavelengthPreset["id"]) => void;
  setApertureMode: (mode: ApertureMode) => void;
  setSlitWidth: (widthMm: number) => void;
  setSlitSpacing: (spacingMm: number) => void;
  setGratingLines: (lines: number) => void;
  setScreenDistance: (distM: number) => void;
  setLaserPower: (powerMw: number) => void;
  toggleLaser: () => void;
  setPhotodetectorPosition: (posMm: number) => void;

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

const engine = OpticsEngine.getInstance();
const initialAnalysis = engine.analyzePattern(DEFAULT_OPTICS_PARAMS);

export const useOpticsStore = create<OpticsState>((set, get) => ({
  params: { ...DEFAULT_OPTICS_PARAMS },
  activeAnalysis: initialAnalysis,
  canvasVersion: 0,

  trials: [],
  workflowSteps: [...OPTICS_WORKFLOW_STEPS],

  isInspectorOpen: false,
  isReportOpen: false,
  isProtocolOpen: false,

  setWavelength: (wavelengthNm: number) => {
    const clamped = Math.max(380, Math.min(750, Number(wavelengthNm.toFixed(1))));
    const newParams = { ...get().params, wavelengthNm: clamped };
    const newAnalysis = engine.analyzePattern(newParams);
    set((s) => ({
      params: newParams,
      activeAnalysis: newAnalysis,
      canvasVersion: s.canvasVersion + 1,
    }));
    get().checkWorkflowProgress();
  },

  selectLaserPreset: (presetId) => {
    const preset = LASER_PRESETS[presetId];
    if (!preset) return;
    get().setWavelength(preset.wavelengthNm);
  },

  setApertureMode: (mode: ApertureMode) => {
    const newParams = { ...get().params, apertureMode: mode };
    const newAnalysis = engine.analyzePattern(newParams);
    set((s) => ({
      params: newParams,
      activeAnalysis: newAnalysis,
      canvasVersion: s.canvasVersion + 1,
    }));
    get().checkWorkflowProgress();
  },

  setSlitWidth: (widthMm: number) => {
    const clamped = Math.max(0.02, Math.min(0.25, Number(widthMm.toFixed(3))));
    const newParams = { ...get().params, slitWidthMm: clamped };
    const newAnalysis = engine.analyzePattern(newParams);
    set((s) => ({
      params: newParams,
      activeAnalysis: newAnalysis,
      canvasVersion: s.canvasVersion + 1,
    }));
    get().checkWorkflowProgress();
  },

  setSlitSpacing: (spacingMm: number) => {
    const clamped = Math.max(0.06, Math.min(0.80, Number(spacingMm.toFixed(3))));
    const newParams = { ...get().params, slitSpacingMm: clamped };
    const newAnalysis = engine.analyzePattern(newParams);
    set((s) => ({
      params: newParams,
      activeAnalysis: newAnalysis,
      canvasVersion: s.canvasVersion + 1,
    }));
    get().checkWorkflowProgress();
  },

  setGratingLines: (lines: number) => {
    const newParams = { ...get().params, gratingLinesPerMm: lines };
    const newAnalysis = engine.analyzePattern(newParams);
    set((s) => ({
      params: newParams,
      activeAnalysis: newAnalysis,
      canvasVersion: s.canvasVersion + 1,
    }));
    get().checkWorkflowProgress();
  },

  setScreenDistance: (distM: number) => {
    const clamped = Math.max(0.5, Math.min(3.0, Number(distM.toFixed(2))));
    const newParams = { ...get().params, screenDistanceM: clamped };
    const newAnalysis = engine.analyzePattern(newParams);
    set((s) => ({
      params: newParams,
      activeAnalysis: newAnalysis,
      canvasVersion: s.canvasVersion + 1,
    }));
    get().checkWorkflowProgress();
  },

  setLaserPower: (powerMw: number) => {
    const clamped = Math.max(1.0, Math.min(15.0, Number(powerMw.toFixed(1))));
    const newParams = { ...get().params, laserPowerMw: clamped };
    const newAnalysis = engine.analyzePattern(newParams);
    set((s) => ({
      params: newParams,
      activeAnalysis: newAnalysis,
      canvasVersion: s.canvasVersion + 1,
    }));
  },

  toggleLaser: () => {
    const current = get().params.isLaserOn;
    const newParams = { ...get().params, isLaserOn: !current };
    const newAnalysis = engine.analyzePattern(newParams);
    set((s) => ({
      params: newParams,
      activeAnalysis: newAnalysis,
      canvasVersion: s.canvasVersion + 1,
    }));
    get().checkWorkflowProgress();
  },

  setPhotodetectorPosition: (posMm: number) => {
    const clamped = Math.max(-30, Math.min(30, Number(posMm.toFixed(1))));
    const newParams = { ...get().params, photodetectorPositionMm: clamped };
    const newAnalysis = engine.analyzePattern(newParams);
    set((s) => ({
      params: newParams,
      activeAnalysis: newAnalysis,
      canvasVersion: s.canvasVersion + 1,
    }));
  },

  recordTrial: (notes) => {
    const { params, activeAnalysis, trials } = get();
    const newTrial: OpticsTrial = {
      id: `trial-opt-${Date.now()}`,
      timestamp: Date.now(),
      trialNumber: trials.length + 1,
      params: { ...params },
      analysis: { ...activeAnalysis },
      notes:
        notes ||
        `λ=${params.wavelengthNm}nm, Mode=${params.apertureMode}, Fringe Width β=${activeAnalysis.fringeWidthMm}mm`,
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
    const { params, trials, activeAnalysis } = get();
    const updated = [...get().workflowSteps];

    // Step 1: Laser Power On
    if (params.isLaserOn) {
      updated[0].isCompleted = true;
    }

    // Step 2: Double slit configured with standard screen distance
    if (params.apertureMode === "double_slit" && params.screenDistanceM >= 1.0) {
      updated[1].isCompleted = true;
    }

    // Step 3: Chromatic shift (tested multiple wavelengths)
    const testedWavelengths = new Set(trials.map((t) => t.params.wavelengthNm));
    if (testedWavelengths.size >= 2 || params.wavelengthNm !== 632.8) {
      updated[2].isCompleted = true;
    }

    // Step 4: Single slit mode inspected
    if (params.apertureMode === "single_slit") {
      updated[3].isCompleted = true;
    }

    // Step 5: Missing orders condition investigated
    if (activeAnalysis.missingOrders.length > 0) {
      updated[4].isCompleted = true;
    }

    // Step 6: Grating mode inspected
    if (params.apertureMode === "diffraction_grating") {
      updated[5].isCompleted = true;
    }

    set({ workflowSteps: updated });
  },

  resetExperiment: () => {
    const defaultParams = { ...DEFAULT_OPTICS_PARAMS };
    const defaultAnalysis = engine.analyzePattern(defaultParams);
    set({
      params: defaultParams,
      activeAnalysis: defaultAnalysis,
      canvasVersion: 0,
      trials: [],
      workflowSteps: [...OPTICS_WORKFLOW_STEPS],
    });
  },
}));

