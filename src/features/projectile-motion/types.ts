export interface PlanetGravityPreset {
  id: "earth" | "moon" | "mars" | "jupiter" | "zerog";
  name: string;
  g: number; // m/s^2
  color: string;
  description: string;
}

export interface ProjectilePreset {
  id: "iron_cannonball" | "tungsten_core" | "wood_sphere" | "aerodynamic_dart";
  name: string;
  mass: number; // kg
  radius: number; // meters
  dragCoefficient: number; // Cd (dimensionless)
  color: string;
  description: string;
}

export interface LaunchParameters {
  angleDeg: number; // 0 to 90 degrees
  launchSpeed: number; // 5 to 50 m/s
  elevationHeight: number; // 0 to 12 m
  gravityPreset: PlanetGravityPreset;
  projectilePreset: ProjectilePreset;
  enableAirResistance: boolean;
  airDensity: number; // kg/m^3 (Earth standard is 1.225)
  targetDistance: number; // 5 to 40 m
  targetRadius: number; // 1.5 m radius
}

export interface TrajectoryPoint {
  t: number; // s
  x: number; // m down-range
  y: number; // m altitude
  z: number; // m lateral
  vx: number; // m/s
  vy: number; // m/s
  vz: number; // m/s
  speed: number; // m/s
  kineticEnergy: number; // Joules
  potentialEnergy: number; // Joules
  totalEnergy: number; // Joules
}

export interface TrajectorySummary {
  apexTime: number; // s
  apexHeight: number; // m
  apexDistance: number; // m
  flightTime: number; // s
  theoreticalIdealRange: number; // m (vacuum formula)
  actualRange: number; // m
  impactVelocity: {
    vx: number;
    vy: number;
    speed: number;
    angleDeg: number;
  };
  targetDistance: number;
  targetError: number; // abs(actualRange - targetDistance)
  accuracyScore: number; // 0 to 100%
  hitBullseye: boolean;
  hitTarget: boolean;
  points: TrajectoryPoint[];
}

export interface LaunchTrial {
  id: string;
  timestamp: number;
  trialNumber: number;
  params: LaunchParameters;
  summary: TrajectorySummary;
  hitBullseye: boolean;
  hitTarget: boolean;
  notes: string;
}

export interface ProjectileWorkflowStep {
  id: string;
  stepNumber: number;
  title: string;
  category: "calibration" | "angle_sweep" | "elevation" | "drag" | "space_gravity" | "target_mastery";
  description: string;
  targetGoal: string;
  isCompleted: boolean;
}

