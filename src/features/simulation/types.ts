/**
 * OpenLabs Immersive - Scientific Simulation Core Type Definitions (Phase 5)
 */

export type ChemicalPhase = "aqueous" | "liquid" | "solid" | "gas";

export type IndicatorType = "phenolphthalein" | "methyl-orange" | "universal" | "none";

export interface ChemicalSpecies {
  id: string; // e.g. "HCl", "NaOH", "NaCl", "H2O", "H+", "OH-", "C20H14O4"
  formula: string;
  name: string;
  molarMass: number; // g/mol
  charge: number;
  isAcid?: boolean;
  isBase?: boolean;
  pKa?: number;
  pKb?: number;
}

export interface ComponentAmount {
  speciesId: string;
  moles: number; // mol
  concentration: number; // mol/L (M)
}

export interface SolutionMixture {
  volume: number; // in mL
  temperature: number; // in Celsius (default 25.0 °C)
  components: Record<string, number>; // speciesId -> moles
  pH: number;
  pOH: number;
  indicator: {
    type: IndicatorType;
    drops: number;
  } | null;
  color: string; // Hex or RGBA representation
  opacity: number; // 0.0 (colorless water) to 1.0
  isEquivalenceReached: boolean;
}

export interface VesselState {
  vesselId: string;
  capacity: number; // max volume in mL
  mixture: SolutionMixture;
  cleanliness: "sterile" | "clean" | "needs_rinse" | "contaminated";
  isDispensing?: boolean;
  dispenseRate?: number; // mL/sec
  stopcockOpen?: boolean;
  pipetteFilledVolume?: number; // for pipettes
}

export type ObservationType =
  | "liquid_transferred"
  | "color_change"
  | "meniscus_reading"
  | "equivalence_point"
  | "indicator_added"
  | "stopcock_toggled"
  | "capacity_overflow_prevented";

export interface ObservationEvent {
  id: string;
  timestamp: number;
  type: ObservationType;
  message: string;
  sourceVesselId?: string;
  targetVesselId?: string;
  details?: Record<string, any>;
}

export interface LiquidTransferOptions {
  sourceVesselId: string;
  targetVesselId: string;
  volume: number; // in mL
  method: "pour" | "pipette" | "dropwise" | "wash";
}

export interface LiquidTransferResult {
  success: boolean;
  volumeTransferred: number; // in mL
  observations: ObservationEvent[];
  error?: string;
}

export interface TitrationStoichiometryResult {
  molesAcid: number;
  molesBase: number;
  equivalenceVolumeNeeded: number; // in mL
  currentPH: number;
  isNeutralized: boolean;
  colorHex: string;
}
