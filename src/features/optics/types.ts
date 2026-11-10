export type ApertureMode = "double_slit" | "single_slit" | "diffraction_grating";

export interface LaserWavelengthPreset {
  id: "violet_405" | "blue_450" | "green_532" | "yellow_589" | "red_633" | "deepred_680";
  name: string;
  wavelengthNm: number;
  colorHex: string;
  glowColor: string;
  description: string;
}

export interface OpticsParameters {
  wavelengthNm: number; // 380 to 750 nm
  apertureMode: ApertureMode;
  slitWidthMm: number; // a in mm (0.02 - 0.25 mm)
  slitSpacingMm: number; // d in mm (0.06 - 0.80 mm)
  gratingLinesPerMm: number; // N in lines/mm (100, 300, 600)
  screenDistanceM: number; // D in meters (0.5 - 3.0 m)
  laserPowerMw: number; // Optical output power in mW (1.0 - 15.0 mW)
  isLaserOn: boolean;
  photodetectorPositionMm: number; // -30.0 to +30.0 mm
}

export interface IntensitySamplePoint {
  yMm: number; // Position on screen in mm (-35 to +35 mm)
  intensity: number; // Net physical intensity (0 to 1)
  envelopeIntensity: number; // Single-slit diffraction envelope sinc^2(beta)
  interferenceIntensity: number; // Pure multi-slit interference term cos^2(alpha)
}

export interface FringeAnalysis {
  fringeWidthMm: number; // beta = lambda * D / d
  centralMaxWidthMm: number; // W0 = 2 * lambda * D / a
  firstDarkFringeMm: number; // y1 = lambda * D / a
  missingOrders: number[]; // Orders where d/a is integer
  irradianceAtDetector: number; // mW/cm^2
  samples: IntensitySamplePoint[];
}

export interface OpticsTrial {
  id: string;
  timestamp: number;
  trialNumber: number;
  params: OpticsParameters;
  analysis: FringeAnalysis;
  notes: string;
}

export interface OpticsWorkflowStep {
  id: string;
  stepNumber: number;
  title: string;
  category: "laser_setup" | "fringe_width" | "chromatic_shift" | "fraunhofer_envelope" | "missing_orders" | "grating_spectroscopy";
  description: string;
  targetGoal: string;
  isCompleted: boolean;
}

