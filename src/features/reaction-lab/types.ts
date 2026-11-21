export type ElementCategory =
  | "alkali-metal"
  | "alkaline-earth"
  | "transition-metal"
  | "post-transition"
  | "metalloid"
  | "reactive-nonmetal"
  | "halogen"
  | "noble-gas"
  | "lanthanide"
  | "actinide";

export type MatterState = "solid" | "liquid" | "gas" | "aqueous";

export interface PeriodicElement {
  atomicNumber: number;
  symbol: string;
  name: string;
  atomicMass: number;
  period: number;
  group: number;
  category: ElementCategory;
  valenceElectrons: number;
  electronegativity: number; // Pauling scale (0 for unmeasured/noble)
  standardState: MatterState;
  colorName: string;
  hexColor: string;
  density?: number; // g/cm3
  boilingPointK?: number;
  meltingPointK?: number;
  description: string;
}

export type CompoundCategory =
  | "acid"
  | "base"
  | "salt"
  | "oxide"
  | "metal"
  | "nonmetal"
  | "solvent"
  | "indicator"
  | "organic";

export interface CompoundReagent {
  id: string;
  formula: string;
  name: string;
  category: CompoundCategory;
  molarMass: number; // g/mol
  standardState: MatterState;
  defaultConcentration?: number; // M (mol/L) for aqueous
  colorName: string;
  hexColor: string;
  density: number; // g/mL
  pH?: number; // standard pH for solution
  hazards: string[];
  description: string;
}

export interface VesselSubstance {
  id: string;
  formula: string;
  name: string;
  amount: number; // grams for solid, mL for liquid/aqueous, L for gas
  unit: "g" | "mL" | "L" | "mol";
  concentration?: number; // M (mol/L)
  moles: number;
  state: MatterState;
  hexColor: string;
  isSolute?: boolean;
}

export type ReactionType =
  | "synthesis"
  | "decomposition"
  | "single_replacement"
  | "double_replacement"
  | "neutralization"
  | "redox"
  | "combustion"
  | "vigorous"
  | "precipitation"
  | "no_reaction";

export interface PrecipitateInfo {
  formula: string;
  name: string;
  hexColor: string;
  colorName: string;
  massGrams: number;
}

export interface GasEvolvedInfo {
  formula: string;
  name: string;
  volumeLiters: number;
  bubblesRate: number; // 0 to 1
}

export interface ReactionEvaluation {
  occurred: boolean;
  reactionType: ReactionType;
  equation: string;
  name: string;
  deltaH_kJ: number; // negative = exothermic, positive = endothermic
  tempChangeC: number;
  finalColor: string;
  precipitate: PrecipitateInfo | null;
  gasEvolved: GasEvolvedInfo | null;
  smokeIntensity: number; // 0 to 1
  flameIntensity: number; // 0 to 1
  soundCue?: "fizz" | "pop" | "splash" | "hiss" | "boom" | "clink";
  description: string;
  safetyNote?: string;
  products: {
    formula: string;
    name: string;
    amount: number;
    unit: "g" | "mL" | "L" | "mol";
    state: MatterState;
    hexColor: string;
  }[];
  consumedSubstanceIds: string[];
}

export interface LabNotebookEntry {
  id: string;
  timestamp: string;
  title: string;
  reactantsUsed: { name: string; formula: string; amount: string }[];
  equation: string;
  reactionType: string;
  observations: string;
  temperaturePeak: number;
  finalPH: number;
  precipitateObserved: string | null;
  gasObserved: string | null;
}

export type BunsenFlameType = "off" | "safety" | "heating" | "roaring";

export interface BunsenBurnerState {
  isGasOn: boolean;
  isLit: boolean;
  flameType: BunsenFlameType;
  temperatureC: number; // ambient up to 1100C
}

export interface MagneticStirrerState {
  isOn: boolean;
  rpm: number; // 0 to 1200
}

export interface VesselState {
  capacityMl: number;
  totalVolumeMl: number;
  totalMassGrams: number;
  temperatureC: number;
  pH: number;
  liquidColor: string;
  substances: VesselSubstance[];
  activeReaction: ReactionEvaluation | null;
  precipitate: PrecipitateInfo | null;
  effervescence: number; // 0 to 1
  smokeIntensity: number; // 0 to 1
  flameIntensity: number; // 0 to 1
}

