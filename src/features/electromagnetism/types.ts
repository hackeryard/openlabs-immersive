export type OperationMode = "bar_magnet" | "ac_dynamo";
export type MagnetPolarity = "north_first" | "south_first";

export interface CoilConfiguration {
  id: "coil_200" | "coil_500";
  name: string;
  turns: number; // N
  radiusM: number; // R in meters
  lengthM: number; // Length in meters
  resistanceOhm: number; // Internal resistance in ohms
}

export interface ElectromagnetismParameters {
  mode: OperationMode;
  coil: CoilConfiguration;
  magnetStrengthTesla: number; // B_0 surface field (0.2 - 1.2 T)
  magnetPolarity: MagnetPolarity;
  magnetVelocityMs: number; // Transit velocity (0.2 - 4.0 m/s)
  hasIronCore: boolean;
  ironCorePermeability: number; // Relative permeability mu_r (e.g. 25x boost)
  dynamoRpm: number; // 0 to 3000 RPM
  loadResistanceOhm: number; // Bulb/galvanometer load resistance
  isOscillating: boolean; // Continuous periodic transit
}

export interface InductionTelemetry {
  magnetPositionZ: number; // Magnet axial position in meters (-0.25 to +0.25)
  magneticFluxWb: number; // Phi_B in Webers (Wb)
  dFluxDt: number; // dPhi/dt in Wb/s
  inducedEmfV: number; // Electromotive Force in Volts (V)
  inducedCurrentA: number; // Current in Amperes (A)
  galvanometerDeflectionDeg: number; // -45 to +45 degrees needle deflection
  electricalPowerW: number; // Power in Watts (W)
  bulbLuminosity: number; // 0.0 to 1.0 glow emission
  peakEmfV: number; // Peak voltage achieved
  frequencyHz: number; // AC frequency in Hz
  waveformSamples: Array<{ tMs: number; emf: number; flux: number }>;
}

export interface ElectromagnetismTrial {
  id: string;
  timestamp: number;
  trialNumber: number;
  params: ElectromagnetismParameters;
  telemetry: InductionTelemetry;
  notes: string;
}

export interface ElectromagnetismWorkflowStep {
  id: string;
  stepNumber: number;
  title: string;
  category: "polarity_lenz" | "velocity_law" | "turns_scaling" | "iron_core" | "ac_dynamo" | "power_illumination";
  description: string;
  targetGoal: string;
  isCompleted: boolean;
}

