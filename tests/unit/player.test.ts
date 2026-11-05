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
});

