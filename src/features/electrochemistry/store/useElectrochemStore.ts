"use client";

import { create } from "zustand";
import {
  ElectrochemReport,
  ElectrochemWorkflowStep,
  ElectrodeType,
  HalfCellState,
  MultimeterDialMode,
  MultimeterState,
  SaltBridgeState,
} from "../types";
import {
  ELECTROCHEM_WORKFLOW_STEPS,
  STANDARD_ELECTRODES,
  STANDARD_SOLUTIONS,
} from "../data/electrochemData";
import { ElectrochemEngine } from "../services/ElectrochemEngine";

interface ElectrochemState {
  // Half-Cells
  leftCell: HalfCellState;
  rightCell: HalfCellState;
  setLeftElectrode: (type: ElectrodeType) => void;
  setRightElectrode: (type: ElectrodeType) => void;
  setLeftConcentration: (concM: number) => void;
  setRightConcentration: (concM: number) => void;

  // Salt Bridge
  saltBridge: SaltBridgeState;
  toggleSaltBridge: () => void;

  // External Circuit Switch
  isCircuitSwitchClosed: boolean;
  toggleCircuitSwitch: () => void;

  // Multimeter
  multimeter: MultimeterState;
  toggleMultimeterPower: () => void;
  setMultimeterDialMode: (mode: MultimeterDialMode) => void;

  // Live Computed Physics
  liveVoltage: number;
  updateLiveVoltage: () => void;

  // Workflow & Guide
  stepIndex: number;
  totalSteps: number;
  currentStep: ElectrochemWorkflowStep;
  advanceStep: () => boolean;
  setStepIndex: (idx: number) => void;
  isGuideOpen: boolean;
  toggleGuide: () => void;

  // Modals & Reporting
  isNernstModalOpen: boolean;
  openNernstModal: () => void;
  closeNernstModal: () => void;
  isReportModalOpen: boolean;
  openReportModal: () => void;
  closeReportModal: () => void;
  finalReport: ElectrochemReport | null;
  submitReport: (studentName: string) => ElectrochemReport;
  resetExperiment: () => void;
}

const DEFAULT_LEFT_CELL: HalfCellState = {
  electrode: STANDARD_ELECTRODES.zn,
  solution: STANDARD_SOLUTIONS["sol-zn"],
  concentrationM: 1.0,
  volumeML: 100,
};

const DEFAULT_RIGHT_CELL: HalfCellState = {
  electrode: STANDARD_ELECTRODES.cu,
  solution: STANDARD_SOLUTIONS["sol-cu"],
  concentrationM: 1.0,
  volumeML: 100,
};

const DEFAULT_SALT_BRIDGE: SaltBridgeState = {
  isMounted: true,
  electrolyteFormula: "KNO₃",
  name: "Agar-KNO₃ Gel Salt Bridge",
};

const DEFAULT_MULTIMETER: MultimeterState = {
  isPowered: true,
  dialMode: "V_2V",
  redProbeConnectedTo: "cathode",
  blackProbeConnectedTo: "anode",
};

export const useElectrochemStore = create<ElectrochemState>((set, get) => {
  const engine = ElectrochemEngine.getInstance();

  const computeVoltage = (
    switchClosed: boolean,
    bridgeMounted: boolean,
    multimeter: MultimeterState,
    left: HalfCellState,
    right: HalfCellState
  ): number => {
    if (!multimeter.isPowered || multimeter.dialMode === "OFF") return 0.0;
    return engine.evaluateCircuitEMF(
      switchClosed,
      bridgeMounted,
      multimeter.isPowered,
      left.electrode,
      right.electrode,
      left.concentrationM,
      right.concentrationM
    );
  };

  const initialVoltage = computeVoltage(
    true,
    DEFAULT_SALT_BRIDGE.isMounted,
    DEFAULT_MULTIMETER,
    DEFAULT_LEFT_CELL,
    DEFAULT_RIGHT_CELL
  );

  return {
    leftCell: DEFAULT_LEFT_CELL,
    rightCell: DEFAULT_RIGHT_CELL,

    setLeftElectrode: (type: ElectrodeType) => {
      const electrode = STANDARD_ELECTRODES[type];
      const solKey = `sol-${type}`;
      const solution = STANDARD_SOLUTIONS[solKey] || STANDARD_SOLUTIONS["sol-zn"];

      set((state) => {
        const nextLeft = { ...state.leftCell, electrode, solution };
        const nextV = computeVoltage(
          state.isCircuitSwitchClosed,
          state.saltBridge.isMounted,
          state.multimeter,
          nextLeft,
          state.rightCell
        );
        return { leftCell: nextLeft, liveVoltage: nextV };
      });
    },

    setRightElectrode: (type: ElectrodeType) => {
      const electrode = STANDARD_ELECTRODES[type];
      const solKey = `sol-${type}`;
      const solution = STANDARD_SOLUTIONS[solKey] || STANDARD_SOLUTIONS["sol-cu"];

      set((state) => {
        const nextRight = { ...state.rightCell, electrode, solution };
        const nextV = computeVoltage(
          state.isCircuitSwitchClosed,
          state.saltBridge.isMounted,
          state.multimeter,
          state.leftCell,
          nextRight
        );
        return { rightCell: nextRight, liveVoltage: nextV };
      });
    },

    setLeftConcentration: (concM: number) => {
      set((state) => {
        const nextLeft = { ...state.leftCell, concentrationM: Math.max(0.001, Math.min(3.0, concM)) };
        const nextV = computeVoltage(
          state.isCircuitSwitchClosed,
          state.saltBridge.isMounted,
          state.multimeter,
          nextLeft,
          state.rightCell
        );
        return { leftCell: nextLeft, liveVoltage: nextV };
      });
    },

    setRightConcentration: (concM: number) => {
      set((state) => {
        const nextRight = { ...state.rightCell, concentrationM: Math.max(0.001, Math.min(3.0, concM)) };
        const nextV = computeVoltage(
          state.isCircuitSwitchClosed,
          state.saltBridge.isMounted,
          state.multimeter,
          state.leftCell,
          nextRight
        );
        return { rightCell: nextRight, liveVoltage: nextV };
      });
    },

    saltBridge: DEFAULT_SALT_BRIDGE,
    toggleSaltBridge: () => {
      set((state) => {
        const nextMounted = !state.saltBridge.isMounted;
        const nextV = computeVoltage(
          state.isCircuitSwitchClosed,
          nextMounted,
          state.multimeter,
          state.leftCell,
          state.rightCell
        );
        return {
          saltBridge: { ...state.saltBridge, isMounted: nextMounted },
          liveVoltage: nextV,
        };
      });
    },

    isCircuitSwitchClosed: true,
    toggleCircuitSwitch: () => {
      set((state) => {
        const nextSwitch = !state.isCircuitSwitchClosed;
        const nextV = computeVoltage(
          nextSwitch,
          state.saltBridge.isMounted,
          state.multimeter,
          state.leftCell,
          state.rightCell
        );
        return { isCircuitSwitchClosed: nextSwitch, liveVoltage: nextV };
      });
    },

    multimeter: DEFAULT_MULTIMETER,
    toggleMultimeterPower: () => {
      set((state) => {
        const nextPower = !state.multimeter.isPowered;
        const nextM = {
          ...state.multimeter,
          isPowered: nextPower,
          dialMode: (nextPower ? "V_2V" : "OFF") as MultimeterDialMode,
        };
        const nextV = computeVoltage(
          state.isCircuitSwitchClosed,
          state.saltBridge.isMounted,
          nextM,
          state.leftCell,
          state.rightCell
        );
        return { multimeter: nextM, liveVoltage: nextV };
      });
    },

    setMultimeterDialMode: (dialMode: MultimeterDialMode) => {
      set((state) => {
        const nextM = {
          ...state.multimeter,
          dialMode,
          isPowered: dialMode !== "OFF",
        };
        const nextV = computeVoltage(
          state.isCircuitSwitchClosed,
          state.saltBridge.isMounted,
          nextM,
          state.leftCell,
          state.rightCell
        );
        return { multimeter: nextM, liveVoltage: nextV };
      });
    },

    liveVoltage: initialVoltage,
    updateLiveVoltage: () => {
      set((state) => {
        const baseV = computeVoltage(
          state.isCircuitSwitchClosed,
          state.saltBridge.isMounted,
          state.multimeter,
          state.leftCell,
          state.rightCell
        );
        // Realistic thermal noise (± 0.001 V)
        const jitter = baseV !== 0 ? (Math.random() - 0.5) * 0.002 : 0;
        return { liveVoltage: parseFloat((baseV + jitter).toFixed(3)) };
      });
    },

    // Workflow & Guide
    stepIndex: 0,
    totalSteps: ELECTROCHEM_WORKFLOW_STEPS.length,
    currentStep: ELECTROCHEM_WORKFLOW_STEPS[0],

    advanceStep: () => {
      const { stepIndex, totalSteps } = get();
      if (stepIndex < totalSteps - 1) {
        const nextIndex = stepIndex + 1;
        set({
          stepIndex: nextIndex,
          currentStep: ELECTROCHEM_WORKFLOW_STEPS[nextIndex],
        });
        return true;
      }
      return false;
    },

    setStepIndex: (idx: number) => {
      const clamped = Math.max(0, Math.min(ELECTROCHEM_WORKFLOW_STEPS.length - 1, idx));
      set({
        stepIndex: clamped,
        currentStep: ELECTROCHEM_WORKFLOW_STEPS[clamped],
      });
    },

    isGuideOpen: false,
    toggleGuide: () => set((s) => ({ isGuideOpen: !s.isGuideOpen })),

    // Modals & Reporting
    isNernstModalOpen: false,
    openNernstModal: () => set({ isNernstModalOpen: true }),
    closeNernstModal: () => set({ isNernstModalOpen: false }),

    isReportModalOpen: false,
    openReportModal: () => set({ isReportModalOpen: true }),
    closeReportModal: () => set({ isReportModalOpen: false }),

    finalReport: null,
    submitReport: (studentName: string) => {
      const { leftCell, rightCell, liveVoltage } = get();
      const report = engine.evaluateStudentReport(
        studentName,
        leftCell.electrode?.type || "zn",
        rightCell.electrode?.type || "cu",
        leftCell.concentrationM,
        rightCell.concentrationM,
        liveVoltage
      );

      set({ finalReport: report, isReportModalOpen: true });
      return report;
    },

    resetExperiment: () => {
      set({
        leftCell: DEFAULT_LEFT_CELL,
        rightCell: DEFAULT_RIGHT_CELL,
        saltBridge: DEFAULT_SALT_BRIDGE,
        isCircuitSwitchClosed: true,
        multimeter: DEFAULT_MULTIMETER,
        liveVoltage: initialVoltage,
        stepIndex: 0,
        currentStep: ELECTROCHEM_WORKFLOW_STEPS[0],
        finalReport: null,
        isNernstModalOpen: false,
        isReportModalOpen: false,
        isGuideOpen: false,
      });
    },
  };
});

