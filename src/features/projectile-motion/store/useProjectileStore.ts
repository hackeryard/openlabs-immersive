import { create } from "zustand";
import {
  LaunchParameters,
  TrajectorySummary,
  LaunchTrial,
  ProjectileWorkflowStep,
  PlanetGravityPreset,
  ProjectilePreset,
} from "../types";
import {
  DEFAULT_LAUNCH_PARAMS,
  PROJECTILE_WORKFLOW_STEPS,
  PLANET_GRAVITIES,
  PROJECTILE_PRESETS,
} from "../data/projectileData";
import { ProjectileEngine } from "../services/ProjectileEngine";

interface ProjectileState {
  // Parameters
  params: LaunchParameters;
  activeTrajectory: TrajectorySummary;
  ghostTrajectory: TrajectorySummary | null;

  // Flight animation
  isFiring: boolean;
  flightProgress: number; // 0 to 1
  currentProjectilePos: [number, number, number];
  currentProjectileVelocity: [number, number, number];
  lastImpactPoint: [number, number, number] | null;
  muzzleFlashTrigger: number; // timestamp to trigger particle burst

  // History & Trials
  flightHistory: LaunchTrial[];

  // Workflow / Scientific Protocol
  activeStepIndex: number;
  workflowSteps: ProjectileWorkflowStep[];

  // Visual Overlays & Display
  showTrajectoryArc: boolean;
  showGhostArc: boolean;
  showLaserGuide: boolean;
  showTargetRing: boolean;
  simulationSpeed: number; // 1.0, 0.5, 0.25

  // Modals
  isInspectorOpen: boolean;
  isReportOpen: boolean;
  isProtocolOpen: boolean;

  // Actions
  setAngle: (angle: number) => void;
  setLaunchSpeed: (speed: number) => void;
  setElevationHeight: (height: number) => void;
  setPlanetGravity: (planetId: PlanetGravityPreset["id"]) => void;
  setProjectileType: (typeId: ProjectilePreset["id"]) => void;
  toggleAirResistance: () => void;
  setTargetDistance: (dist: number) => void;
  setSimulationSpeed: (speed: number) => void;

  toggleTrajectoryArc: () => void;
  toggleGhostArc: () => void;
  toggleLaserGuide: () => void;

  fireCannon: () => void;
  updateFlightFrame: (pos: [number, number, number], vel: [number, number, number], progress: number) => void;
  completeFlight: () => void;
  resetRange: () => void;
  clearHistory: () => void;

  openInspector: () => void;
  closeInspector: () => void;
  openReport: () => void;
  closeReport: () => void;
  openProtocol: () => void;
  closeProtocol: () => void;

  checkWorkflowProgress: () => void;
  resetExperiment: () => void;
}

const engine = ProjectileEngine.getInstance();
const initialTrajectory = engine.computeTrajectory(DEFAULT_LAUNCH_PARAMS);

export const useProjectileStore = create<ProjectileState>((set, get) => ({
  params: { ...DEFAULT_LAUNCH_PARAMS },
  activeTrajectory: initialTrajectory,
  ghostTrajectory: null,

  isFiring: false,
  flightProgress: 0,
  currentProjectilePos: [0, DEFAULT_LAUNCH_PARAMS.elevationHeight, 0],
  currentProjectileVelocity: [0, 0, 0],
  lastImpactPoint: null,
  muzzleFlashTrigger: 0,

  flightHistory: [],

  activeStepIndex: 0,
  workflowSteps: [...PROJECTILE_WORKFLOW_STEPS],

  showTrajectoryArc: true,
  showGhostArc: true,
  showLaserGuide: true,
  showTargetRing: true,
  simulationSpeed: 1.0,

  isInspectorOpen: false,
  isReportOpen: false,
  isProtocolOpen: false,

  setAngle: (angle: number) => {
    const clamped = Math.max(0, Math.min(90, Math.round(angle)));
    const newParams = { ...get().params, angleDeg: clamped };
    const newTraj = engine.computeTrajectory(newParams);
    set({
      params: newParams,
      activeTrajectory: newTraj,
      currentProjectilePos: [0, newParams.elevationHeight, 0],
    });
    get().checkWorkflowProgress();
  },

  setLaunchSpeed: (speed: number) => {
    const clamped = Math.max(5, Math.min(50, Number(speed.toFixed(1))));
    const newParams = { ...get().params, launchSpeed: clamped };
    const newTraj = engine.computeTrajectory(newParams);
    set({
      params: newParams,
      activeTrajectory: newTraj,
    });
    get().checkWorkflowProgress();
  },

  setElevationHeight: (height: number) => {
    const clamped = Math.max(0, Math.min(12, Number(height.toFixed(1))));
    const newParams = { ...get().params, elevationHeight: clamped };
    const newTraj = engine.computeTrajectory(newParams);
    set({
      params: newParams,
      activeTrajectory: newTraj,
      currentProjectilePos: [0, clamped, 0],
    });
    get().checkWorkflowProgress();
  },

  setPlanetGravity: (planetId: PlanetGravityPreset["id"]) => {
    const preset = PLANET_GRAVITIES[planetId] || PLANET_GRAVITIES.earth;
    const newParams = { ...get().params, gravityPreset: preset };
    const newTraj = engine.computeTrajectory(newParams);
    set({
      params: newParams,
      activeTrajectory: newTraj,
    });
    get().checkWorkflowProgress();
  },

  setProjectileType: (typeId: ProjectilePreset["id"]) => {
    const preset = PROJECTILE_PRESETS[typeId] || PROJECTILE_PRESETS.iron_cannonball;
    const newParams = { ...get().params, projectilePreset: preset };
    const newTraj = engine.computeTrajectory(newParams);
    set({
      params: newParams,
      activeTrajectory: newTraj,
    });
    get().checkWorkflowProgress();
  },

  toggleAirResistance: () => {
    const current = get().params.enableAirResistance;
    const newParams = { ...get().params, enableAirResistance: !current };
    const newTraj = engine.computeTrajectory(newParams);

    // If enabling drag, automatically store current vacuum trajectory as ghost for comparison!
    let ghost = get().ghostTrajectory;
    if (!current && !ghost) {
      ghost = get().activeTrajectory;
    }

    set({
      params: newParams,
      activeTrajectory: newTraj,
      ghostTrajectory: ghost,
    });
    get().checkWorkflowProgress();
  },

  setTargetDistance: (dist: number) => {
    const clamped = Math.max(5, Math.min(40, Number(dist.toFixed(1))));
    const newParams = { ...get().params, targetDistance: clamped };
    const newTraj = engine.computeTrajectory(newParams);
    set({
      params: newParams,
      activeTrajectory: newTraj,
    });
    get().checkWorkflowProgress();
  },

  setSimulationSpeed: (speed: number) => {
    set({ simulationSpeed: speed });
  },

  toggleTrajectoryArc: () => {
    set((s) => ({ showTrajectoryArc: !s.showTrajectoryArc }));
  },

  toggleGhostArc: () => {
    set((s) => ({ showGhostArc: !s.showGhostArc }));
  },

  toggleLaserGuide: () => {
    set((s) => ({ showLaserGuide: !s.showLaserGuide }));
  },

  fireCannon: () => {
    const state = get();
    if (state.isFiring) return;

    // Save previous active trajectory as reference ghost
    const currentTraj = state.activeTrajectory;

    set({
      isFiring: true,
      flightProgress: 0,
      muzzleFlashTrigger: Date.now(),
      ghostTrajectory: state.ghostTrajectory || currentTraj,
    });
  },

  updateFlightFrame: (pos, vel, progress) => {
    set({
      currentProjectilePos: pos,
      currentProjectileVelocity: vel,
      flightProgress: progress,
    });
  },

  completeFlight: () => {
    const state = get();
    const summary = state.activeTrajectory;
    const params = state.params;

    const newTrial: LaunchTrial = {
      id: `trial-${Date.now()}`,
      timestamp: Date.now(),
      trialNumber: state.flightHistory.length + 1,
      params: { ...params },
      summary: { ...summary },
      hitBullseye: summary.hitBullseye,
      hitTarget: summary.hitTarget,
      notes: summary.hitBullseye
        ? "Direct Bullseye Strike!"
        : summary.hitTarget
        ? "Target Hit Confirmed"
        : `Deviation Error: ${summary.targetError.toFixed(2)}m`,
    };

    set({
      isFiring: false,
      flightProgress: 1,
      lastImpactPoint: [summary.actualRange, 0, 0],
      currentProjectilePos: [summary.actualRange, 0, 0],
      flightHistory: [newTrial, ...state.flightHistory],
    });

    get().checkWorkflowProgress();
  },

  resetRange: () => {
    const params = get().params;
    set({
      isFiring: false,
      flightProgress: 0,
      lastImpactPoint: null,
      currentProjectilePos: [0, params.elevationHeight, 0],
      currentProjectileVelocity: [0, 0, 0],
    });
  },

  clearHistory: () => {
    set({ flightHistory: [], lastImpactPoint: null, ghostTrajectory: null });
  },

  openInspector: () => set({ isInspectorOpen: true }),
  closeInspector: () => set({ isInspectorOpen: false }),

  openReport: () => set({ isReportOpen: true }),
  closeReport: () => set({ isReportOpen: false }),

  openProtocol: () => set({ isProtocolOpen: true }),
  closeProtocol: () => set({ isProtocolOpen: false }),

  checkWorkflowProgress: () => {
    const { flightHistory, params, activeTrajectory } = get();
    const updatedSteps = [...get().workflowSteps];

    // Step 1: Initial Calibration fired
    if (flightHistory.length >= 1) {
      updatedSteps[0].isCompleted = true;
    }

    // Step 2: Fired at varying angles (e.g. angle sweep completed)
    const distinctAngles = new Set(flightHistory.map((t) => t.params.angleDeg));
    if (distinctAngles.size >= 3) {
      updatedSteps[1].isCompleted = true;
    }

    // Step 3: Elevation launch
    if (flightHistory.some((t) => t.params.elevationHeight > 1.0)) {
      updatedSteps[2].isCompleted = true;
    }

    // Step 4: Air drag toggled and fired
    if (flightHistory.some((t) => t.params.enableAirResistance)) {
      updatedSteps[3].isCompleted = true;
    }

    // Step 5: Extraterrestrial gravity (Moon or Mars) fired
    if (flightHistory.some((t) => t.params.gravityPreset.id === "moon" || t.params.gravityPreset.id === "mars")) {
      updatedSteps[4].isCompleted = true;
    }

    // Step 6: Target hit or bullseye strike achieved
    if (flightHistory.some((t) => t.hitBullseye || t.summary.accuracyScore >= 90)) {
      updatedSteps[5].isCompleted = true;
    }

    set({ workflowSteps: updatedSteps });
  },

  resetExperiment: () => {
    const defaultParams = { ...DEFAULT_LAUNCH_PARAMS };
    const defaultTraj = engine.computeTrajectory(defaultParams);
    set({
      params: defaultParams,
      activeTrajectory: defaultTraj,
      ghostTrajectory: null,
      isFiring: false,
      flightProgress: 0,
      currentProjectilePos: [0, 0, 0],
      currentProjectileVelocity: [0, 0, 0],
      lastImpactPoint: null,
      flightHistory: [],
      activeStepIndex: 0,
      workflowSteps: [...PROJECTILE_WORKFLOW_STEPS],
    });
  },
}));

