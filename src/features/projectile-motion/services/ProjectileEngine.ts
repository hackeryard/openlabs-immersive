import {
  LaunchParameters,
  TrajectoryPoint,
  TrajectorySummary,
  PlanetGravityPreset,
  ProjectilePreset,
} from "../types";

export class ProjectileEngine {
  private static instance: ProjectileEngine;

  private constructor() {}

  public static getInstance(): ProjectileEngine {
    if (!ProjectileEngine.instance) {
      ProjectileEngine.instance = new ProjectileEngine();
    }
    return ProjectileEngine.instance;
  }

  /**
   * Computes analytical vacuum kinematics values
   */
  public calculateAnalyticalVacuum(
    v0: number,
    angleDeg: number,
    y0: number,
    g: number
  ): {
    apexTime: number;
    apexHeight: number;
    apexDistance: number;
    flightTime: number;
    idealRange: number;
    impactVx: number;
    impactVy: number;
    impactSpeed: number;
    impactAngleDeg: number;
  } {
    const rad = (angleDeg * Math.PI) / 180;
    const v0x = v0 * Math.cos(rad);
    const v0y = v0 * Math.sin(rad);

    if (g <= 0.001) {
      // Near Zero-G regime
      return {
        apexTime: 999,
        apexHeight: y0 + 100,
        apexDistance: 100,
        flightTime: 999,
        idealRange: 999,
        impactVx: v0x,
        impactVy: v0y,
        impactSpeed: v0,
        impactAngleDeg: angleDeg,
      };
    }

    const apexTime = Math.max(0, v0y / g);
    const apexHeight = y0 + (v0y * v0y) / (2 * g);
    const apexDistance = v0x * apexTime;

    // Quadratic solution for y(t) = y0 + v0y*t - 0.5*g*t^2 = 0
    // 0.5*g*t^2 - v0y*t - y0 = 0
    const discriminant = v0y * v0y + 2 * g * y0;
    const flightTime = (v0y + Math.sqrt(Math.max(0, discriminant))) / g;
    const idealRange = v0x * flightTime;

    const impactVx = v0x;
    const impactVy = v0y - g * flightTime;
    const impactSpeed = Math.hypot(impactVx, impactVy);
    const impactAngleDeg = (Math.atan2(impactVy, impactVx) * 180) / Math.PI;

    return {
      apexTime,
      apexHeight,
      apexDistance,
      flightTime,
      idealRange,
      impactVx,
      impactVy,
      impactSpeed,
      impactAngleDeg,
    };
  }

  /**
   * Calculates the exact optimal launch angle for maximum range on elevated terrain
   * theta_opt = arcsin( 1 / sqrt(2 + 2*g*y0 / v0^2) )
   */
  public calculateOptimalAngleDeg(v0: number, y0: number, g: number): number {
    if (y0 <= 0 || g <= 0.001) return 45;
    const ratio = (2 * g * y0) / (v0 * v0);
    const sinTheta = 1 / Math.sqrt(2 + ratio);
    return (Math.asin(sinTheta) * 180) / Math.PI;
  }

  /**
   * Simulates trajectory with high precision.
   * Uses RK4 integration if air resistance is active, or exact analytical sampling for vacuum.
   */
  public computeTrajectory(params: LaunchParameters): TrajectorySummary {
    const {
      angleDeg,
      launchSpeed,
      elevationHeight,
      gravityPreset,
      projectilePreset,
      enableAirResistance,
      airDensity,
      targetDistance,
      targetRadius,
    } = params;

    const g = gravityPreset.g;
    const m = projectilePreset.mass;
    const r = projectilePreset.radius;
    const cd = projectilePreset.dragCoefficient;
    const crossArea = Math.PI * r * r;
    const rad = (angleDeg * Math.PI) / 180;

    // Vacuum baseline
    const vacuum = this.calculateAnalyticalVacuum(launchSpeed, angleDeg, elevationHeight, g);

    const points: TrajectoryPoint[] = [];

    let currentX = 0;
    let currentY = elevationHeight;
    let currentZ = 0;
    let currentVx = launchSpeed * Math.cos(rad);
    let currentVy = launchSpeed * Math.sin(rad);
    let currentVz = 0;
    let t = 0;

    let apexTime = 0;
    let apexHeight = currentY;
    let apexDistance = 0;

    const dt = 0.005; // 5ms physics tick
    const sampleInterval = 0.02; // Sample every 20ms for visuals
    let nextSampleTime = 0;

    // Initial point
    const initialSpeed = Math.hypot(currentVx, currentVy);
    const initialKe = 0.5 * m * initialSpeed * initialSpeed;
    const initialPe = m * g * Math.max(0, currentY);

    points.push({
      t: 0,
      x: 0,
      y: currentY,
      z: 0,
      vx: currentVx,
      vy: currentVy,
      vz: 0,
      speed: initialSpeed,
      kineticEnergy: initialKe,
      potentialEnergy: initialPe,
      totalEnergy: initialKe + initialPe,
    });

    const maxSteps = 15000;
    let stepCount = 0;

    while (stepCount < maxSteps && t < 100) {
      stepCount++;

      // RK4 state derivatives
      const getDerivatives = (vx: number, vy: number) => {
        let ax = 0;
        let ay = -g;

        if (enableAirResistance) {
          const v = Math.hypot(vx, vy);
          const fDrag = 0.5 * airDensity * cd * crossArea * v * v;
          const fDragX = fDrag > 0 && v > 0 ? -(fDrag * (vx / v)) : 0;
          const fDragY = fDrag > 0 && v > 0 ? -(fDrag * (vy / v)) : 0;
          ax += fDragX / m;
          ay += fDragY / m;
        }

        return { dx: vx, dy: vy, dvx: ax, dvy: ay };
      };

      // RK4 Step
      const k1 = getDerivatives(currentVx, currentVy);
      const k2 = getDerivatives(
        currentVx + 0.5 * dt * k1.dvx,
        currentVy + 0.5 * dt * k1.dvy
      );
      const k3 = getDerivatives(
        currentVx + 0.5 * dt * k2.dvx,
        currentVy + 0.5 * dt * k2.dvy
      );
      const k4 = getDerivatives(
        currentVx + dt * k3.dvx,
        currentVy + dt * k3.dvy
      );

      const nextX = currentX + (dt / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx);
      const nextY = currentY + (dt / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy);
      const nextVx = currentVx + (dt / 6) * (k1.dvx + 2 * k2.dvx + 2 * k3.dvx + k4.dvx);
      const nextVy = currentVy + (dt / 6) * (k1.dvy + 2 * k2.dvy + 2 * k3.dvy + k4.dvy);

      t += dt;

      // Track Apex
      if (nextY > apexHeight) {
        apexHeight = nextY;
        apexTime = t;
        apexDistance = nextX;
      }

      // Check ground collision (y <= 0)
      if (nextY <= 0) {
        // Linear interpolation to exact ground impact (y = 0)
        const alpha = (0 - currentY) / (nextY - currentY);
        const finalX = currentX + alpha * (nextX - currentX);
        const finalVx = currentVx + alpha * (nextVx - currentVx);
        const finalVy = currentVy + alpha * (nextVy - currentVy);
        const finalT = t - dt + alpha * dt;
        const finalSpeed = Math.hypot(finalVx, finalVy);
        const finalKe = 0.5 * m * finalSpeed * finalSpeed;

        points.push({
          t: Number(finalT.toFixed(3)),
          x: Number(finalX.toFixed(3)),
          y: 0,
          z: 0,
          vx: finalVx,
          vy: finalVy,
          vz: 0,
          speed: finalSpeed,
          kineticEnergy: finalKe,
          potentialEnergy: 0,
          totalEnergy: finalKe,
        });

        currentX = finalX;
        currentY = 0;
        currentVx = finalVx;
        currentVy = finalVy;
        t = finalT;
        break;
      }

      currentX = nextX;
      currentY = nextY;
      currentVx = nextVx;
      currentVy = nextVy;

      // Visual sampling
      if (t >= nextSampleTime) {
        const speed = Math.hypot(currentVx, currentVy);
        const ke = 0.5 * m * speed * speed;
        const pe = m * g * Math.max(0, currentY);

        points.push({
          t: Number(t.toFixed(3)),
          x: Number(currentX.toFixed(3)),
          y: Number(currentY.toFixed(3)),
          z: 0,
          vx: currentVx,
          vy: currentVy,
          vz: 0,
          speed,
          kineticEnergy: ke,
          potentialEnergy: pe,
          totalEnergy: ke + pe,
        });

        nextSampleTime += sampleInterval;
      }
    }

    const actualRange = currentX;
    const flightTime = t;
    const impactSpeed = Math.hypot(currentVx, currentVy);
    const impactAngleDeg = (Math.atan2(currentVy, currentVx) * 180) / Math.PI;

    // Target scoring
    const targetError = Math.abs(actualRange - targetDistance);
    const bullseyeRadius = 0.35;
    const hitBullseye = targetError <= bullseyeRadius;
    const hitTarget = targetError <= targetRadius;

    let accuracyScore = 0;
    if (hitBullseye) {
      accuracyScore = 100 - (targetError / bullseyeRadius) * 5; // 95 - 100%
    } else if (hitTarget) {
      const normalizedError = (targetError - bullseyeRadius) / (targetRadius - bullseyeRadius);
      accuracyScore = 95 - normalizedError * 35; // 60 - 95%
    } else {
      const outerError = targetError - targetRadius;
      accuracyScore = Math.max(0, 60 - outerError * 15);
    }

    return {
      apexTime: Number(apexTime.toFixed(3)),
      apexHeight: Number(apexHeight.toFixed(3)),
      apexDistance: Number(apexDistance.toFixed(3)),
      flightTime: Number(flightTime.toFixed(3)),
      theoreticalIdealRange: Number(vacuum.idealRange.toFixed(3)),
      actualRange: Number(actualRange.toFixed(3)),
      impactVelocity: {
        vx: Number(currentVx.toFixed(3)),
        vy: Number(currentVy.toFixed(3)),
        speed: Number(impactSpeed.toFixed(3)),
        angleDeg: Number(impactAngleDeg.toFixed(2)),
      },
      targetDistance,
      targetError: Number(targetError.toFixed(3)),
      accuracyScore: Number(accuracyScore.toFixed(1)),
      hitBullseye,
      hitTarget,
      points,
    };
  }

  /**
   * Generates sample points for 3D Curve rendering
   */
  public generateTrajectoryPath(points: TrajectoryPoint[]): Array<[number, number, number]> {
    return points.map((p) => [p.x, p.y, p.z]);
  }
}

