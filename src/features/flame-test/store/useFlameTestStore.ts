"use client";

import { create } from "zustand";
import {
  AirCollarSetting,
  BunsenBurnerState,
  FlameTestRecord,
  FlameTestReport,
  FlameWorkflowStep,
  SaltSample,
  WireLoopState,
} from "../types";
import { FLAME_WORKFLOW_STEPS, SALT_SAMPLES } from "../data/flameTestData";
import { FlameTestWorkflowManager } from "../services/FlameTestWorkflowManager";

interface FlameTestState {
  // Burner State
  burner: BunsenBurnerState;
  toggleGasValve: () => boolean;
  strikeIgnition: () => boolean;
  toggleAirCollar: () => void;
  extinguishBurner: () => void;

  // Wire Loop State
  wireLoop: WireLoopState;
  isLoopInFlame: boolean;
  pickupWireLoop: () => void;
  putDownWireLoop: () => void;
  cleanLoopInHCL: () => boolean;
  coatLoopWithSalt: (saltId: string) => boolean;
  insertLoopIntoFlame: () => boolean;
  removeLoopFromFlame: () => void;

  // Tools & Viewers
  isCobaltGlassEquipped: boolean;
  toggleCobaltGlass: () => void;
  isSpectroscopeOpen: boolean;
  openSpectroscope: () => void;
  closeSpectroscope: () => void;

  // Workflow & Guide
  isGuideOpen: boolean;
  toggleGuide: () => void;
  stepIndex: number;
  totalSteps: number;
  currentStep: FlameWorkflowStep;
  advanceStep: () => boolean;
  setStepIndex: (idx: number) => void;

  // Reporting & Modals
  isReportModalOpen: boolean;
  openReportModal: () => void;
  closeReportModal: () => void;
  finalReport: FlameTestReport | null;
  submitReport: (studentName: string, guessedCation: string) => FlameTestReport;
  resetExperiment: () => void;
}

export const useFlameTestStore = create<FlameTestState>((set, get) => {
  const manager = FlameTestWorkflowManager.getInstance();

  return {
    // Initial Burner State: gas off, unlit, air collar closed (safety default)
    burner: {
      isGasValveOpen: false,
      isLit: false,
      airCollar: "closed",
      flameTemperatureC: 0,
      currentActiveColor: "#38bdf8", // default subtle blue glow
      activeCation: null,
    },

    toggleGasValve: () => {
      const state = get();
      const newGasState = !state.burner.isGasValveOpen;
      const newLit = newGasState && state.burner.isLit;

      set({
        burner: {
          ...state.burner,
          isGasValveOpen: newGasState,
          isLit: newLit,
          flameTemperatureC: newLit
            ? state.burner.airCollar === "open"
              ? 1500
              : 800
            : 0,
        },
      });

      return newGasState;
    },

    strikeIgnition: () => {
      const state = get();
      if (!state.burner.isGasValveOpen) {
        return false;
      }

      const temp = state.burner.airCollar === "open" ? 1500 : 800;
      const initialColor =
        state.burner.airCollar === "open"
          ? "#38bdf8" // Translucent pale blue oxidizing flame
          : "#f59e0b"; // Luminous waving safety flame

      set({
        burner: {
          ...state.burner,
          isLit: true,
          flameTemperatureC: temp,
          currentActiveColor: initialColor,
        },
      });

      // Auto-advance step if on ignite step
      if (get().currentStep.step === "ignite_burner") {
        get().advanceStep();
      }

      return true;
    },

    toggleAirCollar: () => {
      const state = get();
      const current = state.burner.airCollar;
      const nextSetting: AirCollarSetting = current === "closed" ? "open" : "closed";
      const isLit = state.burner.isLit;
      const temp = isLit ? (nextSetting === "open" ? 1500 : 800) : 0;
      const defaultColor = nextSetting === "open" ? "#38bdf8" : "#f59e0b";

      set({
        burner: {
          ...state.burner,
          airCollar: nextSetting,
          flameTemperatureC: temp,
          currentActiveColor: state.burner.activeCation
            ? state.burner.currentActiveColor
            : defaultColor,
        },
      });

      if (get().currentStep.step === "adjust_flame" && nextSetting === "open") {
        get().advanceStep();
      }
    },

    extinguishBurner: () => {
      const state = get();
      set({
        burner: {
          ...state.burner,
          isGasValveOpen: false,
          isLit: false,
          flameTemperatureC: 0,
          currentActiveColor: "#38bdf8",
          activeCation: null,
        },
      });
    },

    // Wire Loop State
    wireLoop: {
      isHolding: false,
      isClean: false,
      coatedSalt: null,
      burnRemainingSec: 0,
    },
    isLoopInFlame: false,

    pickupWireLoop: () => {
      set({
        wireLoop: {
          ...get().wireLoop,
          isHolding: true,
        },
      });
    },

    putDownWireLoop: () => {
      set({
        wireLoop: {
          ...get().wireLoop,
          isHolding: false,
        },
        isLoopInFlame: false,
      });
    },

    cleanLoopInHCL: () => {
      set({
        wireLoop: {
          ...get().wireLoop,
          isClean: true,
          coatedSalt: null,
          burnRemainingSec: 0,
        },
      });

      if (get().currentStep.step === "clean_wire_loop") {
        get().advanceStep();
      }

      return true;
    },

    coatLoopWithSalt: (saltId: string) => {
      const salt =
        saltId === "dish-unknown" || saltId === "salt-unknown"
          ? manager.getUnknownSample()
          : SALT_SAMPLES[saltId];

      if (!salt) return false;

      set({
        wireLoop: {
          ...get().wireLoop,
          coatedSalt: salt,
          burnRemainingSec: 15,
        },
      });

      return true;
    },

    insertLoopIntoFlame: () => {
      const state = get();
      if (!state.burner.isLit) return false;

      const salt = state.wireLoop.coatedSalt;
      if (!salt) {
        // Just the clean wire in flame
        set({ isLoopInFlame: true });
        return true;
      }

      // Determine display color: if cobalt glass is equipped, check filtered color
      const displayColor =
        state.isCobaltGlassEquipped && salt.cobaltFilteredColor
          ? salt.cobaltFilteredColor
          : salt.flameColor;

      set({
        isLoopInFlame: true,
        burner: {
          ...state.burner,
          currentActiveColor: displayColor,
          activeCation: salt.cationSymbol,
        },
      });

      // Record test
      manager.recordTest({
        saltId: salt.id,
        saltName: salt.name,
        observedColor: salt.flameName,
        spectroscopyLinesObserved: salt.spectralLines.map((l) => l.wavelengthNM),
        usedCobaltGlass: state.isCobaltGlassEquipped,
        timestamp: Date.now(),
      });

      // Auto-advance appropriate steps
      const currentStep = get().currentStep.step;
      if (currentStep === "test_copper" && salt.id === "salt-cu") {
        get().advanceStep();
      } else if (currentStep === "test_potassium_cobalt" && salt.id === "salt-k") {
        get().advanceStep();
      } else if (
        currentStep === "test_strontium_barium" &&
        (salt.id === "salt-sr" || salt.id === "salt-ba")
      ) {
        get().advanceStep();
      } else if (currentStep === "test_unknown_cation") {
        get().advanceStep();
      }

      return true;
    },

    removeLoopFromFlame: () => {
      const state = get();
      const defaultColor =
        state.burner.airCollar === "open" ? "#38bdf8" : "#f59e0b";

      set({
        isLoopInFlame: false,
        burner: {
          ...state.burner,
          currentActiveColor: defaultColor,
          activeCation: null,
        },
      });
    },

    // Tools & Viewers
    isCobaltGlassEquipped: false,
    toggleCobaltGlass: () => {
      const next = !get().isCobaltGlassEquipped;
      set({ isCobaltGlassEquipped: next });

      // If loop is currently burning in flame, update active flame color
      const state = get();
      if (state.isLoopInFlame && state.wireLoop.coatedSalt) {
        const salt = state.wireLoop.coatedSalt;
        const color =
          next && salt.cobaltFilteredColor
            ? salt.cobaltFilteredColor
            : salt.flameColor;
        set({
          burner: {
            ...state.burner,
            currentActiveColor: color,
          },
        });
      }
    },

    isSpectroscopeOpen: false,
    openSpectroscope: () => {
      set({ isSpectroscopeOpen: true });
      if (get().currentStep.step === "inspect_spectroscopy") {
        get().advanceStep();
      }
    },
    closeSpectroscope: () => set({ isSpectroscopeOpen: false }),

    // Workflow & Guide
    isGuideOpen: true,
    toggleGuide: () => set((s) => ({ isGuideOpen: !s.isGuideOpen })),
    stepIndex: manager.getCurrentStepIndex(),
    totalSteps: manager.getTotalSteps(),
    currentStep: manager.getCurrentStep(),
    advanceStep: () => {
      const advanced = manager.advanceStep();
      if (advanced) {
        set({
          stepIndex: manager.getCurrentStepIndex(),
          currentStep: manager.getCurrentStep(),
        });
      }
      return advanced;
    },
    setStepIndex: (idx: number) => {
      manager.setStepIndex(idx);
      set({
        stepIndex: manager.getCurrentStepIndex(),
        currentStep: manager.getCurrentStep(),
      });
    },

    // Reporting & Modals
    isReportModalOpen: false,
    openReportModal: () => set({ isReportModalOpen: true }),
    closeReportModal: () => set({ isReportModalOpen: false }),
    finalReport: null,
    submitReport: (studentName: string, guessedCation: string) => {
      const report = manager.evaluateReport(studentName, guessedCation);
      set({ finalReport: report, isReportModalOpen: true });
      return report;
    },

    resetExperiment: () => {
      manager.reset();
      set({
        burner: {
          isGasValveOpen: false,
          isLit: false,
          airCollar: "closed",
          flameTemperatureC: 0,
          currentActiveColor: "#38bdf8",
          activeCation: null,
        },
        wireLoop: {
          isHolding: false,
          isClean: false,
          coatedSalt: null,
          burnRemainingSec: 0,
        },
        isLoopInFlame: false,
        isCobaltGlassEquipped: false,
        isSpectroscopeOpen: false,
        isReportModalOpen: false,
        finalReport: null,
        stepIndex: 0,
        currentStep: FLAME_WORKFLOW_STEPS[0],
      });
    },
  };
});
