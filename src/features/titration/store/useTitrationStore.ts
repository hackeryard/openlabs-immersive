import { create } from "zustand";
import {
  StepInstruction,
  TitrationTrialData,
  TitrationCalculationInput,
  TitrationReport,
} from "../types";
import { TitrationWorkflowManager } from "../services/TitrationWorkflowManager";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { useSimulationStore } from "@/features/simulation/store/useSimulationStore";

interface TitrationState {
  currentStep: StepInstruction;
  stepIndex: number;
  totalSteps: number;
  isGuideOpen: boolean;
  isMeniscusModalOpen: boolean;
  meniscusReadingType: "initial" | "final";
  isCalculationModalOpen: boolean;
  isReportModalOpen: boolean;
  trials: TitrationTrialData[];
  finalReport: TitrationReport | null;

  // Actions
  toggleGuide: () => void;
  setGuideOpen: (open: boolean) => void;
  advanceStep: () => boolean;
  openMeniscusReader: (type: "initial" | "final") => void;
  closeMeniscusReader: () => void;
  recordMeniscusReading: (readingML: number) => { success: boolean; message: string };
  openCalculationModal: () => void;
  closeCalculationModal: () => void;
  submitCalculation: (input: TitrationCalculationInput) => TitrationReport;
  openReportModal: () => void;
  closeReportModal: () => void;
  resetExperiment: () => void;
}

export const useTitrationStore = create<TitrationState>((set, get) => {
  const manager = TitrationWorkflowManager.getInstance();

  return {
    currentStep: manager.getCurrentStep(),
    stepIndex: manager.getCurrentStepIndex(),
    totalSteps: manager.getAllSteps().length,
    isGuideOpen: false, // Hidden by default - shows only when requested [G]
    isMeniscusModalOpen: false,
    meniscusReadingType: "initial",
    isCalculationModalOpen: false,
    isReportModalOpen: false,
    trials: manager.getTrials(),
    finalReport: manager.getFinalReport(),

    toggleGuide: () => set((s) => ({ isGuideOpen: !s.isGuideOpen })),
    setGuideOpen: (open) => set({ isGuideOpen: open }),

    advanceStep: () => {
      const advanced = manager.advanceStep();
      if (advanced) {
        set({
          currentStep: manager.getCurrentStep(),
          stepIndex: manager.getCurrentStepIndex(),
        });
      } else {
        const check = manager.canAdvance();
        useInteractionStore.getState().setNotification(check.reason || "Action requirements not met.");
      }
      return advanced;
    },

    openMeniscusReader: (type) => {
      if (typeof document !== "undefined" && document.pointerLockElement) {
        document.exitPointerLock();
      }
      set({ isMeniscusModalOpen: true, meniscusReadingType: type });
    },

    closeMeniscusReader: () => set({ isMeniscusModalOpen: false }),

    recordMeniscusReading: (readingML) => {
      const type = get().meniscusReadingType;
      let res;
      if (type === "initial") {
        res = manager.recordInitialReading(readingML);
      } else {
        res = manager.recordFinalReading(readingML);
      }

      set({
        isMeniscusModalOpen: false,
        currentStep: manager.getCurrentStep(),
        stepIndex: manager.getCurrentStepIndex(),
        trials: manager.getTrials(),
      });

      useInteractionStore.getState().setNotification(res.message);
      return res;
    },

    openCalculationModal: () => {
      if (typeof document !== "undefined" && document.pointerLockElement) {
        document.exitPointerLock();
      }
      set({ isCalculationModalOpen: true });
    },

    closeCalculationModal: () => set({ isCalculationModalOpen: false }),

    submitCalculation: (input) => {
      const report = manager.submitCalculation(input);
      set({
        isCalculationModalOpen: false,
        isReportModalOpen: true,
        finalReport: report,
        currentStep: manager.getCurrentStep(),
        stepIndex: manager.getCurrentStepIndex(),
      });
      useInteractionStore.getState().setNotification("Titration calculations submitted and evaluated!");
      return report;
    },

    openReportModal: () => {
      if (typeof document !== "undefined" && document.pointerLockElement) {
        document.exitPointerLock();
      }
      set({ isReportModalOpen: true });
    },

    closeReportModal: () => set({ isReportModalOpen: false }),

    resetExperiment: () => {
      manager.reset();
      useSimulationStore.getState().resetSimulation();
      set({
        currentStep: manager.getCurrentStep(),
        stepIndex: 0,
        trials: [],
        finalReport: null,
        isReportModalOpen: false,
        isCalculationModalOpen: false,
        isMeniscusModalOpen: false,
      });
      useInteractionStore.getState().setNotification("Titration experiment reset for a fresh trial.");
    },
  };
});

