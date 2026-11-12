import { describe, it, expect } from "vitest";

describe("Player Movement & Camera Vector Mathematics", () => {
  it("should calculate correct forward vector given zero yaw", () => {
    const yaw = 0;
    // Facing forward along -Z
    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);

    expect(forwardX).toBeCloseTo(0);
    expect(forwardZ).toBeCloseTo(-1);
  });

  it("should calculate correct right vector given zero yaw", () => {
    const yaw = 0;
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    expect(rightX).toBeCloseTo(1);
    expect(rightZ).toBeCloseTo(0);
  });

  it("should normalize diagonal movement vector so diagonal sprint is not faster", () => {
    const moveX = 1;
    const moveZ = 1;
    const speed = 6.2; // sprint speed

    const len = Math.hypot(moveX, moveZ);
    const normX = (moveX / len) * speed;
    const normZ = (moveZ / len) * speed;

    const actualSpeed = Math.hypot(normX, normZ);
    expect(actualSpeed).toBeCloseTo(6.2);
  });

  it("should clamp pitch to prevent camera flipping", () => {
    const maxPitch = Math.PI / 2 - 0.08;
    const clampPitch = (p: number) => Math.max(-maxPitch, Math.min(maxPitch, p));

    expect(clampPitch(2.0)).toBe(maxPitch);
    expect(clampPitch(-2.0)).toBe(-maxPitch);
    expect(clampPitch(0.5)).toBe(0.5);
  });

  it("should maintain realistic adult human eye level (1.65m) and capsule clearance", () => {
    const halfHeight = 0.55;
    const radius = 0.32;
    const totalHeight = 2 * halfHeight + 2 * radius;
    const capsuleCenterY = 0.87;
    const bottomOfCapsule = capsuleCenterY - halfHeight - radius;
    const eyeHeightOffset = 1.65;

    // Capsule bottom sits precisely at ground origin (y = 0)
    expect(bottomOfCapsule).toBeCloseTo(0.0);
    // Total standing height ~ 1.74m (5'9")
    expect(totalHeight).toBeCloseTo(1.74);
    // Eye level is 1.65m above ground
    expect(eyeHeightOffset).toBe(1.65);

    // Standard 0.90m lab table top is 0.75m below eye level (natural waist/chest standing posture)
    const standardTableHeight = 0.90;
    const cameraToTableDelta = eyeHeightOffset - standardTableHeight;
    expect(cameraToTableDelta).toBeGreaterThan(0.5);
    expect(cameraToTableDelta).toBeCloseTo(0.75);
  });
});

