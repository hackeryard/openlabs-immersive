import {
  PlanetGravityPreset,
  ProjectilePreset,
  LaunchParameters,
  ProjectileWorkflowStep,
} from "../types";

export const PLANET_GRAVITIES: Record<PlanetGravityPreset["id"], PlanetGravityPreset> = {
  earth: {
    id: "earth",
    name: "Earth (1.00g)",
    g: 9.807,
    color: "#38bdf8",
    description: "Standard terrestrial surface gravity (g = 9.81 m/s²).",
  },
  moon: {
    id: "moon",
    name: "Moon (0.165g)",
    g: 1.622,
    color: "#e2e8f0",
    description: "Lunar regolith gravity (~1/6th of Earth). Extended parabolic hang time.",
  },
  mars: {
    id: "mars",
    name: "Mars (0.379g)",
    g: 3.721,
    color: "#f87171",
    description: "Martian gravity. Trajectories travel ~2.6× further than on Earth.",
  },
  jupiter: {
    id: "jupiter",
    name: "Jupiter (2.53g)",
    g: 24.79,
    color: "#fb923c",
    description: "High gravity Jovian regime. Rapid trajectory pull-down and flattened arc.",
  },
  zerog: {
    id: "zerog",
    name: "Microgravity / Deep Space",
    g: 0.2,
    color: "#a855f7",
    description: "Near-zero gravity orbital condition. Linear projectile drift.",
  },
};

export const PROJECTILE_PRESETS: Record<ProjectilePreset["id"], ProjectilePreset> = {
  iron_cannonball: {
    id: "iron_cannonball",
    name: "Cast Iron Cannonball",
    mass: 3.0,
    radius: 0.08,
    dragCoefficient: 0.47,
    color: "#334155",
    description: "Standard solid iron artillery shot with spherical Reynolds aerodynamic profile.",
  },
  tungsten_core: {
    id: "tungsten_core",
    name: "Tungsten Heavy Core",
    mass: 8.5,
    radius: 0.06,
    dragCoefficient: 0.35,
    color: "#475569",
    description: "Ultra-dense composite with high inertia and minimal aerodynamic trajectory deflection.",
  },
  wood_sphere: {
    id: "wood_sphere",
    name: "Hardwood Test Sphere",
    mass: 0.8,
    radius: 0.09,
    dragCoefficient: 0.50,
    color: "#d97706",
    description: "Lightweight organic material with pronounced sensitivity to atmospheric drag.",
  },
  aerodynamic_dart: {
    id: "aerodynamic_dart",
    name: "Streamlined Kinetic Dart",
    mass: 0.45,
    radius: 0.035,
    dragCoefficient: 0.15,
    color: "#0284c7",
    description: "Fin-stabilized low-drag projectile designed for high-velocity ballistic efficiency.",
  },
};

export const DEFAULT_LAUNCH_PARAMS: LaunchParameters = {
  angleDeg: 45,
  launchSpeed: 18.0,
  elevationHeight: 0.0,
  gravityPreset: PLANET_GRAVITIES.earth,
  projectilePreset: PROJECTILE_PRESETS.iron_cannonball,
  enableAirResistance: false,
  airDensity: 1.225,
  targetDistance: 25.0,
  targetRadius: 1.5,
};

export const PROJECTILE_WORKFLOW_STEPS: ProjectileWorkflowStep[] = [
  {
    id: "step-1-calibrate",
    stepNumber: 1,
    title: "1. Cannon Calibration & Baseline Firing",
    category: "calibration",
    description: "Verify cannon elevation gimbal, check azimuth alignment, and perform an initial baseline launch at 45° in vacuum.",
    targetGoal: "Fire initial calibration shot at 45° with 18.0 m/s launch speed.",
    isCompleted: false,
  },
  {
    id: "step-2-angle-sweep",
    stepNumber: 2,
    title: "2. Angle of Maximum Range",
    category: "angle_sweep",
    description: "Demonstrate that complementary angles (e.g. 30° and 60°) yield identical ranges, while 45° produces the theoretical maximum range on flat terrain.",
    targetGoal: "Launch at 30°, 45°, and 60° to compare range and apex heights.",
    isCompleted: false,
  },
  {
    id: "step-3-elevation",
    stepNumber: 3,
    title: "3. Elevated Cliff Launch (y₀ > 0)",
    category: "elevation",
    description: "Raise the launch platform elevation. Observe that the optimal launch angle shifts below 45° to maximize horizontal distance.",
    targetGoal: "Set platform elevation to 4.0 m and launch projectile.",
    isCompleted: false,
  },
  {
    id: "step-4-drag",
    stepNumber: 4,
    title: "4. Aerodynamic Air Drag Analysis",
    category: "drag",
    description: "Engage quadratic atmospheric air resistance (F_drag = ½ ρ C_d A v²). Observe the asymmetric trajectory and reduced terminal range.",
    targetGoal: "Toggle Air Resistance ON and compare drag curve against vacuum ghost arc.",
    isCompleted: false,
  },
  {
    id: "step-5-space-gravity",
    stepNumber: 5,
    title: "5. Extraterrestrial Gravity Exploration",
    category: "space_gravity",
    description: "Simulate lunar or Martian gravitational fields. Compare apex altitude and time of flight under reduced g.",
    targetGoal: "Switch planet gravity to Moon or Mars and fire a long-range ballistic flight.",
    isCompleted: false,
  },
  {
    id: "step-6-target-mastery",
    stepNumber: 6,
    title: "6. Target Strike Mastery",
    category: "target_mastery",
    description: "Calculate the exact initial velocity or angle required to hit the movable target bullseye with ≥ 90% accuracy score.",
    targetGoal: "Achieve a confirmed target hit or bullseye strike.",
    isCompleted: false,
  },
];

