export type ElectrodeType = "zn" | "cu" | "ag" | "fe" | "mg" | "pb" | "al";

export interface MetalElectrode {
  id: string;
  type: ElectrodeType;
  name: string;
  symbol: string;
  cationFormula: string;
  nElectrons: number;
  standardReductionPotential: number; // Volts vs SHE at 298.15 K
  colorHex: string;
  appearance: string;
  densityGPerCm3: number;
}

export interface ElectrolyteSolution {
  id: string;
  name: string;
  formula: string;
  cationSymbol: string;
  standardConcentrationM: number;
  colorHex: string;
  solutionAppearance: string;
}

export interface HalfCellState {
  electrode: MetalElectrode | null;
  solution: ElectrolyteSolution | null;
  concentrationM: number;
  volumeML: number;
}

export type MultimeterDialMode = "OFF" | "V_2V" | "V_20V" | "mV";

export interface MultimeterState {
  isPowered: boolean;
  dialMode: MultimeterDialMode;
  redProbeConnectedTo: "cathode" | "anode" | null;
  blackProbeConnectedTo: "anode" | "cathode" | null;
}

export interface SaltBridgeState {
  isMounted: boolean;
  electrolyteFormula: string;
  name: string;
}

export interface ElectrochemCalculation {
  anodeElectrode: MetalElectrode;
  cathodeElectrode: MetalElectrode;
  standardAnodePotential: number;
  standardCathodePotential: number;
  standardCellPotential: number; // E°cell = E°cat - E°an
  reactionQuotientQ: number; // [Anode]/[Cathode]
  nernstPotential: number; // Ecell
  freeEnergyDeltaGkJ: number; // ΔG° = -nFE°cell
  isSpontaneous: boolean;
  nElectronsTransferred: number;
  cellNotation: string;
}

export interface ElectrochemReport {
  studentName: string;
  anodeSymbol: string;
  cathodeSymbol: string;
  measuredEMF: number;
  calculatedStandardEMF: number;
  reactionQuotientQ: number;
  deltaGkJ: number;
  accuracyScore: number;
  isSpontaneous: boolean;
  cellNotation: string;
  certificateId: string;
  timestamp: string;
}

export interface ElectrochemWorkflowStep {
  step:
    | "safety_ppe"
    | "select_electrodes"
    | "fill_electrolytes"
    | "mount_salt_bridge"
    | "connect_leads"
    | "measure_standard_emf"
    | "nernst_concentration_shift"
    | "submit_report";
  title: string;
  objective: string;
  instruction: string;
  hint: string;
  requiredActionPrompt: string;
}

