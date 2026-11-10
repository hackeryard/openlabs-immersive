import {
  LaserWavelengthPreset,
  OpticsParameters,
  OpticsWorkflowStep,
} from "../types";

export const LASER_PRESETS: Record<LaserWavelengthPreset["id"], LaserWavelengthPreset> = {
  red_633: {
    id: "red_633",
    name: "Helium-Neon Red (632.8 nm)",
    wavelengthNm: 632.8,
    colorHex: "#ef4444",
    glowColor: "rgba(239, 68, 68, 0.6)",
    description: "Standard gas discharge laser line with high temporal coherence length.",
  },
  green_532: {
    id: "green_532",
    name: "DPSS Green (532.0 nm)",
    wavelengthNm: 532.0,
    colorHex: "#10b981",
    glowColor: "rgba(16, 185, 129, 0.6)",
    description: "Frequency-doubled Nd:YAG laser. Peak spectral sensitivity of human photopic vision.",
  },
  blue_450: {
    id: "blue_450",
    name: "InGaN Blue (450.0 nm)",
    wavelengthNm: 450.0,
    colorHex: "#3b82f6",
    glowColor: "rgba(59, 130, 246, 0.6)",
    description: "Short wavelength blue diode with compressed fringe spatial periodicity.",
  },
  violet_405: {
    id: "violet_405",
    name: "GaN Violet (405.0 nm)",
    wavelengthNm: 405.0,
    colorHex: "#8b5cf6",
    glowColor: "rgba(139, 92, 246, 0.6)",
    description: "Near-UV high photonic energy laser yielding finest diffraction fringe widths.",
  },
  yellow_589: {
    id: "yellow_589",
    name: "Sodium Yellow (589.0 nm)",
    wavelengthNm: 589.0,
    colorHex: "#eab308",
    glowColor: "rgba(234, 179, 8, 0.6)",
    description: "Equivalent to the famous Fraunhofer D-doublet lines in classical spectrometry.",
  },
  deepred_680: {
    id: "deepred_680",
    name: "Deep Red Diode (680.0 nm)",
    wavelengthNm: 680.0,
    colorHex: "#dc2626",
    glowColor: "rgba(220, 38, 38, 0.6)",
    description: "Longest visible optical wavelength, providing maximum angular beam dispersion.",
  },
};

export const DEFAULT_OPTICS_PARAMS: OpticsParameters = {
  wavelengthNm: 632.8,
  apertureMode: "double_slit",
  slitWidthMm: 0.04, // 40 um
  slitSpacingMm: 0.20, // 200 um
  gratingLinesPerMm: 300,
  screenDistanceM: 1.50, // 1.5 meters
  laserPowerMw: 5.0,
  isLaserOn: true,
  photodetectorPositionMm: 0.0,
};

export const OPTICS_WORKFLOW_STEPS: OpticsWorkflowStep[] = [
  {
    id: "opt-step-1-laser",
    stepNumber: 1,
    title: "1. Monochromatic Laser Alignment",
    category: "laser_setup",
    description: "Turn on the solid-state laser source, align the optical beam axis through the center of the aperture slide, and ensure clean illumination on the projection screen.",
    targetGoal: "Power ON laser and verify central beam spot on the projection screen.",
    isCompleted: false,
  },
  {
    id: "opt-step-2-fringe-width",
    stepNumber: 2,
    title: "2. Young's Double-Slit Fringe Width Verification",
    category: "fringe_width",
    description: "Set aperture to Double-Slit. Measure the linear fringe spacing β = λD/d on the millimeter scale and verify agreement with wave interference theory.",
    targetGoal: "Configure D = 1.5m and d = 0.20mm, record baseline fringe width β.",
    isCompleted: false,
  },
  {
    id: "opt-step-3-chromatic-shift",
    stepNumber: 3,
    title: "3. Chromatic Wavelength Shift (Color Sweep)",
    category: "chromatic_shift",
    description: "Switch between Red (633nm), Green (532nm), and Violet (405nm). Observe that shorter wavelengths compress fringe widths (β ∝ λ).",
    targetGoal: "Test at least 2 different laser wavelengths and note fringe compression.",
    isCompleted: false,
  },
  {
    id: "opt-step-4-fraunhofer-envelope",
    stepNumber: 4,
    title: "4. Single-Slit Fraunhofer Diffraction Envelope",
    category: "fraunhofer_envelope",
    description: "Switch to Single-Slit mode. Observe that the central maximum width W₀ = 2λD/a is twice as wide as secondary fringes, following the sinc²(β) distribution.",
    targetGoal: "Inspect single-slit diffraction and adjust slit width 'a'.",
    isCompleted: false,
  },
  {
    id: "opt-step-5-missing-orders",
    stepNumber: 5,
    title: "5. Missing Orders Investigation (d = m · a)",
    category: "missing_orders",
    description: "Set slit separation d to an integer multiple of slit width a (e.g. d = 4a with d=0.20mm, a=0.05mm). Confirm that the 4th interference order disappears.",
    targetGoal: "Align d/a to an integer ratio and verify absent bright fringe order.",
    isCompleted: false,
  },
  {
    id: "opt-step-6-grating",
    stepNumber: 6,
    title: "6. High-Density Diffraction Grating",
    category: "grating_spectroscopy",
    description: "Select Diffraction Grating mode (300 lines/mm). Observe sharp, razor-thin principal spectral maxima with intensities scaling as N².",
    targetGoal: "Switch to Diffraction Grating and scan principal maxima.",
    isCompleted: false,
  },
];

