/**
 * OpenLabs Immersive - Acid-Base Titration Types & Protocol Specification (Phase 6)
 */

export type TitrationWorkflowStep =
  | "safety_ppe"
  | "apparatus_assembly"
  | "pipette_analyte"
  | "add_indicator"
  | "fill_burette"
  | "initial_reading"
  | "titrate_endpoint"
  | "final_reading"
  | "calculate_concentration"
  | "view_report";

export interface TitrationTrialData {
  trialNumber: number;
  initialReading: number; // in mL
  finalReading: number; // in mL
  titerVolume: number; // in mL
  isConcordant: boolean; // within 0.10 mL of other trials
  endpointPH: number;
  overshot: boolean;
}

export interface StepInstruction {
  step: TitrationWorkflowStep;
  title: string;
  instruction: string;
  hint: string;
  targetApparatus?: string;
  validationCheck: string;
}

export interface TitrationCalculationInput {
  titrantMolarity: number; // C1 (M)
  analyteVolume: number; // V2 (mL)
  meanTiterVolume: number; // V1 (mL)
  calculatedAnalyteMolarity: number; // C2 (M)
}

export interface TitrationEvaluationResult {
  score: number; // 0 - 100
  grade: "A+" | "A" | "B" | "C" | "Repeat Required";
  accuracyPct: number;
  actualAnalyteMolarity: number;
  studentCalculatedMolarity: number;
  titrationErrorPct: number;
  meniscusReadingAccuracy: number;
  ppeCompliance: boolean;
  endpointQuality: "sharp_perfect" | "acceptable" | "overshot";
  feedback: string[];
}

export interface TitrationReport {
  id: string;
  experimentTitle: string;
  timestamp: string;
  studentName: string;
  trials: TitrationTrialData[];
  meanTiterML: number;
  evaluation: TitrationEvaluationResult;
  reactionEquation: string;
  phCurvePoints: { volumeAdded: number; pH: number }[];
}

