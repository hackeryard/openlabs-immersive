import { create } from "zustand";
import { SolutionMixture, ObservationEvent, LiquidTransferOptions } from "../types";
import { EquipmentEngine } from "../engines/EquipmentEngine";
import { LiquidTransferEngine } from "../engines/LiquidTransferEngine";
import { ObservationEngine } from "../engines/ObservationEngine";
import { ExperimentEngine, TitrationExperimentState } from "../engines/ExperimentEngine";
import { TitrationWorkflowManager } from "@/features/titration/services/TitrationWorkflowManager";

interface SimulationStoreState {
  // Vessel state snapshots
  vesselMixtures: Record<string, SolutionMixture>;
  isStopcockOpen: boolean;
  observations: ObservationEvent[];
  experimentState: TitrationExperimentState;

  // Actions
  transfer: (options: LiquidTransferOptions) => boolean;
  dispenseBurette: (volumeML?: number) => boolean;
  toggleStopcock: () => boolean;
  addIndicatorToFlask: (type?: "phenolphthalein" | "methyl-orange") => boolean;
  fillBuretteWithTitrant: () => boolean;
  pipetteAnalyteToFlask: () => boolean;
  submitConcentration: (val: number) => { success: boolean; score: number };
  resetSimulation: () => void;
  syncState: () => void;
}

export const useSimulationStore = create<SimulationStoreState>((set, get) => {
  const equipment = EquipmentEngine.getInstance();
  const transferEngine = LiquidTransferEngine.getInstance();
  const observation = ObservationEngine.getInstance();
  const experiment = ExperimentEngine.getInstance();

  const getMixtureSnapshots = () => {
    const snapshots: Record<string, SolutionMixture> = {};
    for (const v of equipment.getAllVessels()) {
      snapshots[v.vesselId] = { ...v.mixture };
    }
    return snapshots;
  };

  return {
    vesselMixtures: getMixtureSnapshots(),
    isStopcockOpen: false,
    observations: [],
    experimentState: experiment.getState(),

    syncState: () => {
      set({
        vesselMixtures: getMixtureSnapshots(),
        isStopcockOpen: equipment.getVessel("burette-50")?.stopcockOpen || false,
        observations: observation.getHistory(),
        experimentState: experiment.getState(),
      });
    },

    transfer: (options) => {
      const res = transferEngine.transfer(options);
      get().syncState();
      return res.success;
    },

    dispenseBurette: (volumeML = 0.05) => {
      const res = experiment.dispenseTitrant(volumeML);
      if (res.success) {
        TitrationWorkflowManager.getInstance().logPHPoint(
          experiment.getState().titrantDispensedML,
          res.newPH
        );
      }
      get().syncState();
      return res.success;
    },

    toggleStopcock: () => {
      const isOpen = equipment.toggleBuretteStopcock("burette-50");
      set({ isStopcockOpen: isOpen });
      return isOpen;
    },

    addIndicatorToFlask: (type = "phenolphthalein") => {
      const res = experiment.addIndicator(type);
      get().syncState();
      return res.success;
    },

    fillBuretteWithTitrant: () => {
      const res = experiment.fillBurette();
      get().syncState();
      return res.success;
    },

    pipetteAnalyteToFlask: () => {
      const res = experiment.pipetteAnalyte();
      get().syncState();
      return res.success;
    },

    submitConcentration: (val) => {
      const res = experiment.submitCalculation(val);
      get().syncState();
      return { success: res.success, score: res.score };
    },

    resetSimulation: () => {
      experiment.reset();
      get().syncState();
    },
  };
});
