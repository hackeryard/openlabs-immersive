export type SpecimenId =
  | "onion_epidermis"
  | "cheek_epithelial"
  | "elodea_leaf"
  | "blood_smear";

export type ObjectivePower = 4 | 10 | 40 | 100;

export type FilterMode =
  | "brightfield"
  | "darkfield"
  | "fluorescence_gfp"
  | "fluorescence_dapi";

export interface ObjectiveLens {
  power: ObjectivePower;
  label: string;
  na: number; // Numerical Aperture
  workingDistanceMm: number;
  colorRing: string; // ISO standard color (Red, Yellow, Blue, White)
  requiresOil: boolean;
  fieldOfViewUm: number; // Approximate FOV diameter
}

export interface OrganelleDetail {
  name: string;
  description: string;
  avgSizeMicrons: number;
  stainAffinity: string;
}

export interface SpecimenSlide {
  id: SpecimenId;
  name: string;
  scientificName: string;
  category: "plant" | "animal" | "human" | "microbiology";
  stain: string;
  description: string;
  optimalFocusZUm: number; // Optimal focal depth in microns
  features: string[];
  organelles: OrganelleDetail[];
  referenceDimensionsMicrons: { length: number; width: number };
}

export interface MicroscopyParameters {
  specimenId: SpecimenId;
  objective: ObjectivePower;
  coarseFocusUm: number; // 0 to 1000 um
  fineFocusUm: number; // 0 to 100 um
  stageXUm: number; // -500 to +500 um
  stageYUm: number; // -500 to +500 um
  condenserHeightPercent: number; // 0 to 100%
  irisAperturePercent: number; // 10 to 100%
  lightIntensityPercent: number; // 0 to 100%
  hasImmersionOil: boolean;
  filterMode: FilterMode;
  reticleScaleEnabled: boolean;
}

export interface MicroscopyTelemetry {
  totalMagnification: number; // e.g. 40x, 100x, 400x, 1000x
  effectiveNA: number;
  resolutionLimitUm: number; // Abbe limit delta = 0.61 * lambda / NA
  fieldOfViewUm: number;
  depthOfFieldUm: number;
  focalErrorUm: number;
  focusBlurScore: number; // 0.0 (sharp) to 1.0 (blurry)
  contrastScore: number; // 0.0 to 1.0
  illuminationScore: number; // 0.0 to 1.0
  isOptimalImage: boolean;
  activeFeaturesVisible: string[];
}

export interface MicroscopyTrial {
  id: string;
  timestamp: number;
  trialNumber: number;
  specimen: SpecimenSlide;
  params: MicroscopyParameters;
  telemetry: MicroscopyTelemetry;
  notes: string;
}

export interface MicroscopyWorkflowStep {
  id: string;
  title: string;
  description: string;
  instruction: string;
  isCompleted: boolean;
}

