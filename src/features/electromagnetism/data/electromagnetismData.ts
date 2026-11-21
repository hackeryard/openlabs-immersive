import {
  CoilConfiguration,
  ElectromagnetismParameters,
  ElectromagnetismWorkflowStep,
} from "../types";

export const STANDARD_COILS: Record<CoilConfiguration["id"], CoilConfiguration> = {
  coil_200: {
    id: "coil_200",
    name: "Primary Solenoid (200 Turns)",
    turns: 200,
    radiusM: 0.035,
    lengthM: 0.10,
    resistanceOhm: 1.2,
  },
  coil_500: {
    id: "coil_500",
    name: "High-Inductance Secondary Solenoid (500 Turns)",
    turns: 500,
    radiusM: 0.035,
    lengthM: 0.12,
    resistanceOhm: 3.2,
  },
};

export const DEFAULT_ELECTROMAGNETISM_PARAMS: ElectromagnetismParameters = {
  mode: "bar_magnet",
  coil: STANDARD_COILS.coil_200,
  magnetStrengthTesla: 0.6,
  magnetPolarity: "north_first",
  magnetVelocityMs: 1.2,
  hasIronCore: false,
  ironCorePermeability: 25.0,
  dynamoRpm: 600,
  loadResistanceOhm: 8.0,
  isOscillating: false,
};

export const ELECTROMAGNETISM_WORKFLOW_STEPS: ElectromagnetismWorkflowStep[] = [
  {
    id: "em-step-1-lenz",
    stepNumber: 1,
    title: "1. Lenz's Law & Directional Deflection",
    category: "polarity_lenz",
    description: "Plunge the North pole of the bar magnet into the coil. Observe that the galvanometer needle deflects in one direction during insertion and reverses during withdrawal.",
    targetGoal: "Insert and withdraw bar magnet, confirming opposite directional current spikes.",
    isCompleted: false,
  },
  {
    id: "em-step-2-velocity",
    stepNumber: 2,
    title: "2. Velocity Dependence (ε ∝ dΦ/dt)",
    category: "velocity_law",
    description: "Increase magnet transit speed from 0.5 m/s to 2.5 m/s. Confirm that induced EMF scales directly with the rate of magnetic flux change.",
    targetGoal: "Test at least two different transit velocities and observe peak EMF growth.",
    isCompleted: false,
  },
  {
    id: "em-step-3-turns",
    stepNumber: 3,
    title: "3. Coil Turns Scaling (N = 200 vs N = 500)",
    category: "turns_scaling",
    description: "Switch to the 500-turn secondary coil. Verify that the induced voltage scales proportionally with turn count (ε ∝ N).",
    targetGoal: "Switch coil to 500 Turns and compare induced EMF with the 200-turn baseline.",
    isCompleted: false,
  },
  {
    id: "em-step-4-iron-core",
    stepNumber: 4,
    title: "4. Soft Iron Core Permeability Amplification",
    category: "iron_core",
    description: "Insert the laminated soft iron core (μ_r ≈ 25). Observe the massive increase in magnetic flux linkage and amplified voltage output.",
    targetGoal: "Toggle Soft Iron Core ON and record amplified peak voltage.",
    isCompleted: false,
  },
  {
    id: "em-step-5-ac-dynamo",
    stepNumber: 5,
    title: "5. Continuous AC Dynamo Generator",
    category: "ac_dynamo",
    description: "Switch to AC Dynamo mode. Rotate the magnetic rotor at variable RPM to generate a continuous sinusoidal alternating EMF waveform.",
    targetGoal: "Engage AC Dynamo at ≥ 600 RPM and inspect sinusoidal waveform on oscilloscope.",
    isCompleted: false,
  },
  {
    id: "em-step-6-power-illumination",
    stepNumber: 6,
    title: "6. Electrical Power Delivery & Bulb Illumination",
    category: "power_illumination",
    description: "Connect the filament bulb load. Deliver sufficient electrical power (P = V²/R) to cause visible thermal incandescence.",
    targetGoal: "Achieve bulb illumination with power delivery ≥ 1.0 Watt.",
    isCompleted: false,
  },
];

