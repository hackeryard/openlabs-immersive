export type FlameColorCategory =
  | "blue" // Standard oxidizing burner flame
  | "yellow_safety" // Luminous safety flame
  | "golden_yellow" // Na
  | "lilac" // K
  | "emerald_green" // Cu
  | "crimson_red" // Sr
  | "apple_green" // Ba
  | "brick_red" // Ca
  | "carmine_red"; // Li

export interface SpectralLine {
  wavelengthNM: number;
  intensity: number; // 0.0 to 1.0
  colorHex: string;
  label?: string;
}

export interface SaltSample {
  id: string;
  name: string;
  formula: string;
  cation: string;
  cationSymbol: string;
  cationCharge: string;
  flameColor: string; // Hex color for 3D light & mesh
  flameName: string;
  emissionDescription: string;
  spectralLines: SpectralLine[];
  requiresCobaltFilter?: boolean;
  cobaltFilteredColor?: string;
  sampleColorHex: string; // Color of the salt crystal powder
  crystalAppearance: string;
}

export type AirCollarSetting = "closed" | "half" | "open";

export interface BunsenBurnerState {
  isGasValveOpen: boolean;
  isLit: boolean;
  airCollar: AirCollarSetting;
  flameTemperatureC: number;
  currentActiveColor: string;
  activeCation: string | null;
}

export interface WireLoopState {
  isHolding: boolean;
  isClean: boolean;
  coatedSalt: SaltSample | null;
  burnRemainingSec: number;
}

export interface FlameWorkflowStep {
  step:
    | "safety_ppe"
    | "inspect_apparatus"
    | "ignite_burner"
    | "adjust_flame"
    | "clean_wire_loop"
    | "test_copper"
    | "inspect_spectroscopy"
    | "test_potassium_cobalt"
    | "test_strontium_barium"
    | "test_unknown_cation"
    | "generate_report";
  title: string;
  instruction: string;
  hint?: string;
  targetApparatus?: string;
}

export interface FlameTestRecord {
  saltId: string;
  saltName: string;
  observedColor: string;
  spectroscopyLinesObserved: number[];
  usedCobaltGlass: boolean;
  timestamp: number;
}

export interface FlameTestReport {
  studentName: string;
  experimentDate: string;
  unknownSampleId: string;
  identifiedCation: string;
  isIdentificationCorrect: boolean;
  testedCount: number;
  testsRecorded: FlameTestRecord[];
  accuracyScore: number;
  completionTimeSec: number;
  certificateId: string;
}
