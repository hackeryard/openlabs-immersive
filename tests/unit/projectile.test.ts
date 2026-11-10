import { describe, it, expect, beforeEach } from "vitest";
import { ProjectileEngine } from "@/features/projectile-motion/services/ProjectileEngine";
import {
  PLANET_GRAVITIES,
  PROJECTILE_PRESETS,
  DEFAULT_LAUNCH_PARAMS,
} from "@/features/projectile-motion/data/projectileData";
import { useProjectileStore } from "@/features/projectile-motion/store/useProjectileStore";
import { LaunchParameters } from "@/features/projectile-motion/types";

describe("Projectile Motion & Kinematics Ballistics Feature", () => {
  let engine: ProjectileEngine;

  beforeEach(() => {
    engine = ProjectileEngine.getInstance();
    useProjectileStore.getState().resetExperiment();
  });

  describe("Theoretical Kinematics & Analytical Vacuum Formulas", () => {
    it("should compute exact vacuum range for 45° launch on flat terrain (R = v0² / g)", () => {
      const v0 = 14.0;
      const g = 9.807;
      const analytical = engine.calculateAnalyticalVacuum(v0, 45, 0, g);

      const expectedRange = (v0 * v0) / g; // 196 / 9.807 = 19.9857 m
      expect(analytical.idealRange).toBeCloseTo(expectedRange, 2);
    });

    it("should confirm complementary angles (30° and 60°) produce identical range in vacuum", () => {
      const v0 = 20.0;
      const g = 9.807;
      const traj30 = engine.calculateAnalyticalVacuum(v0, 30, 0, g);
      const traj60 = engine.calculateAnalyticalVacuum(v0, 60, 0, g);

      expect(traj30.idealRange).toBeCloseTo(traj60.idealRange, 2);
      // Higher launch angle yields greater apex height and longer flight time
      expect(traj60.apexHeight).toBeGreaterThan(traj30.apexHeight);
      expect(traj60.flightTime).toBeGreaterThan(traj30.flightTime);
    });

    it("should accurately compute vertical launch apex height (H = v0² / 2g)", () => {
      const v0 = 20.0;
      const g = 9.807;
      const analytical = engine.calculateAnalyticalVacuum(v0, 90, 0, g);

      const expectedApex = (v0 * v0) / (2 * g); // 400 / 19.614 = 20.39 m
      expect(analytical.apexHeight).toBeCloseTo(expectedApex, 2);
      expect(analytical.idealRange).toBeCloseTo(0, 2);
    });

    it("should compute correct optimal angle for elevated platform launches (y0 > 0)", () => {
      const v0 = 20.0;
      const g = 9.807;

      // On flat terrain, optimal angle is exactly 45°
      expect(engine.calculateOptimalAngleDeg(v0, 0, g)).toBeCloseTo(45.0, 1);

      // On an elevated cliff (y0 = 8m), optimal angle must be strictly less than 45°
      const optElevated = engine.calculateOptimalAngleDeg(v0, 8, g);
      expect(optElevated).toBeLessThan(45.0);
      expect(optElevated).toBeGreaterThan(30.0);
    });
  });

  describe("Extraterrestrial Gravitation Regimes", () => {
    it("should compute ~6x longer range on the Moon compared to Earth", () => {
      const v0 = 15.0;
      const earthParams: LaunchParameters = {
        ...DEFAULT_LAUNCH_PARAMS,
        launchSpeed: v0,
        angleDeg: 45,
        elevationHeight: 0,
        gravityPreset: PLANET_GRAVITIES.earth,
        enableAirResistance: false,
      };

      const moonParams: LaunchParameters = {
        ...earthParams,
        gravityPreset: PLANET_GRAVITIES.moon,
      };

      const earthTraj = engine.computeTrajectory(earthParams);
      const moonTraj = engine.computeTrajectory(moonParams);

      const ratio = moonTraj.actualRange / earthTraj.actualRange;
      expect(ratio).toBeCloseTo(PLANET_GRAVITIES.earth.g / PLANET_GRAVITIES.moon.g, 1); // ~6.04x
    });

    it("should compute significantly reduced range on high-gravity Jupiter", () => {
      const v0 = 20.0;
      const earthParams: LaunchParameters = {
        ...DEFAULT_LAUNCH_PARAMS,
        launchSpeed: v0,
        gravityPreset: PLANET_GRAVITIES.earth,
        enableAirResistance: false,
      };

      const jupiterParams: LaunchParameters = {
        ...earthParams,
        gravityPreset: PLANET_GRAVITIES.jupiter,
      };

      const earthTraj = engine.computeTrajectory(earthParams);
      const jupiterTraj = engine.computeTrajectory(jupiterParams);

      expect(jupiterTraj.actualRange).toBeLessThan(earthTraj.actualRange * 0.5);
      expect(jupiterTraj.apexHeight).toBeLessThan(earthTraj.apexHeight * 0.5);
    });
  });

  describe("Aerodynamic Air Drag Dynamics (RK4 Numerical Integration)", () => {
    it("should reduce horizontal range when quadratic air drag is active", () => {
      const vacuumParams: LaunchParameters = {
        ...DEFAULT_LAUNCH_PARAMS,
        launchSpeed: 25.0,
        angleDeg: 45,
        enableAirResistance: false,
      };

      const dragParams: LaunchParameters = {
        ...vacuumParams,
        enableAirResistance: true,
      };

      const vacuumTraj = engine.computeTrajectory(vacuumParams);
      const dragTraj = engine.computeTrajectory(dragParams);

      expect(dragTraj.actualRange).toBeLessThan(vacuumTraj.actualRange);
      expect(dragTraj.impactVelocity.speed).toBeLessThan(vacuumTraj.impactVelocity.speed);
    });

    it("should demonstrate that high-density tungsten core resists air drag more than hardwood", () => {
      const tungstenParams: LaunchParameters = {
        ...DEFAULT_LAUNCH_PARAMS,
        launchSpeed: 25.0,
        angleDeg: 45,
        projectilePreset: PROJECTILE_PRESETS.tungsten_core,
        enableAirResistance: true,
      };

      const woodParams: LaunchParameters = {
        ...DEFAULT_LAUNCH_PARAMS,
        launchSpeed: 25.0,
        angleDeg: 45,
        projectilePreset: PROJECTILE_PRESETS.wood_sphere,
        enableAirResistance: true,
      };

      const tungstenTraj = engine.computeTrajectory(tungstenParams);
      const woodTraj = engine.computeTrajectory(woodParams);

      // Tungsten has 10x greater density/inertia, so it maintains range much better in air
      expect(tungstenTraj.actualRange).toBeGreaterThan(woodTraj.actualRange);
    });
  });

  describe("Target Proximity & Accuracy Scoring", () => {
    it("should award 100% accuracy and hitBullseye when projectile lands at target distance", () => {
      const params: LaunchParameters = {
        ...DEFAULT_LAUNCH_PARAMS,
        targetDistance: 20.0,
      };

      // Find initial speed or set target equal to landing range
      const traj = engine.computeTrajectory(params);
      const exactTargetParams = {
        ...params,
        targetDistance: traj.actualRange,
      };

      const scoredTraj = engine.computeTrajectory(exactTargetParams);
      expect(scoredTraj.hitBullseye).toBe(true);
      expect(scoredTraj.hitTarget).toBe(true);
      expect(scoredTraj.accuracyScore).toBe(100);
      expect(scoredTraj.targetError).toBeLessThan(0.01);
    });

    it("should compute lower accuracy score when projectile deviates from target", () => {
      const params: LaunchParameters = {
        ...DEFAULT_LAUNCH_PARAMS,
        targetDistance: 10.0, // Deliberately far from ~33m range
      };

      const traj = engine.computeTrajectory(params);
      expect(traj.hitBullseye).toBe(false);
      expect(traj.targetError).toBeGreaterThan(5.0);
      expect(traj.accuracyScore).toBeLessThan(50);
    });
  });

  describe("Zustand Store State Management", () => {
    it("should update parameters and recompute active trajectory", () => {
      const store = useProjectileStore.getState();
      store.setAngle(60);
      expect(useProjectileStore.getState().params.angleDeg).toBe(60);

      store.setLaunchSpeed(30);
      expect(useProjectileStore.getState().params.launchSpeed).toBe(30);

      store.setElevationHeight(5);
      expect(useProjectileStore.getState().params.elevationHeight).toBe(5);

      const traj = useProjectileStore.getState().activeTrajectory;
      expect(traj.apexHeight).toBeGreaterThan(5);
    });

    it("should toggle air resistance and preserve reference ghost trajectory", () => {
      const store = useProjectileStore.getState();
      expect(store.params.enableAirResistance).toBe(false);
      expect(store.ghostTrajectory).toBeNull();

      store.toggleAirResistance();
      expect(useProjectileStore.getState().params.enableAirResistance).toBe(true);
      expect(useProjectileStore.getState().ghostTrajectory).not.toBeNull();
    });

    it("should log trials and complete scientific workflow steps upon firing", () => {
      const store = useProjectileStore.getState();
      expect(store.flightHistory.length).toBe(0);

      store.fireCannon();
      expect(useProjectileStore.getState().isFiring).toBe(true);

      store.completeFlight();
      expect(useProjectileStore.getState().isFiring).toBe(false);
      expect(useProjectileStore.getState().flightHistory.length).toBe(1);
      expect(useProjectileStore.getState().workflowSteps[0].isCompleted).toBe(true);
    });

    it("should reset experiment back to default baseline parameters", () => {
      const store = useProjectileStore.getState();
      store.setAngle(75);
      store.fireCannon();
      store.completeFlight();

      expect(useProjectileStore.getState().flightHistory.length).toBe(1);

      store.resetExperiment();
      expect(useProjectileStore.getState().params.angleDeg).toBe(45);
      expect(useProjectileStore.getState().flightHistory.length).toBe(0);
    });
  });
});
