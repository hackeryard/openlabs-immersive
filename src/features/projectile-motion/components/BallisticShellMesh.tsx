"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useProjectileStore } from "../store/useProjectileStore";

export function BallisticShellMesh() {
  const isFiring = useProjectileStore((s) => s.isFiring);
  const activeTrajectory = useProjectileStore((s) => s.activeTrajectory);
  const simulationSpeed = useProjectileStore((s) => s.simulationSpeed);
  const projectilePreset = useProjectileStore((s) => s.params.projectilePreset);
  const currentPos = useProjectileStore((s) => s.currentProjectilePos);
  const updateFlightFrame = useProjectileStore((s) => s.updateFlightFrame);
  const completeFlight = useProjectileStore((s) => s.completeFlight);

  const flightTimeElapsedRef = useRef(0);
  const shellMeshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!isFiring) {
      flightTimeElapsedRef.current = 0;
      return;
    }

    const totalFlightTime = activeTrajectory.flightTime;
    if (totalFlightTime <= 0.01) {
      completeFlight();
      return;
    }

    // Advance time by delta * simulationSpeed
    flightTimeElapsedRef.current += delta * simulationSpeed;
    const t = flightTimeElapsedRef.current;
    const progress = Math.min(1.0, t / totalFlightTime);

    // Interpolate position from activeTrajectory.points
    const points = activeTrajectory.points;
    if (points.length < 2) {
      completeFlight();
      return;
    }

    // Find bounding points
    let idx = 0;
    while (idx < points.length - 1 && points[idx + 1].t <= t) {
      idx++;
    }

    if (idx >= points.length - 1 || progress >= 1.0) {
      const last = points[points.length - 1];
      updateFlightFrame([last.x, last.y, last.z], [last.vx, last.vy, last.vz], 1.0);
      completeFlight();
      return;
    }

    const p0 = points[idx];
    const p1 = points[idx + 1];
    const segmentAlpha = (t - p0.t) / (p1.t - p0.t || 0.001);

    const x = p0.x + segmentAlpha * (p1.x - p0.x);
    const y = Math.max(0, p0.y + segmentAlpha * (p1.y - p0.y));
    const z = p0.z + segmentAlpha * (p1.z - p0.z);

    const vx = p0.vx + segmentAlpha * (p1.vx - p0.vx);
    const vy = p0.vy + segmentAlpha * (p1.vy - p0.vy);
    const vz = p0.vz + segmentAlpha * (p1.vz - p0.vz);

    updateFlightFrame([x, y, z], [vx, vy, vz], progress);

    if (shellMeshRef.current) {
      shellMeshRef.current.position.set(x, y, z);
    }
  });

  // Only render during or after flight
  const radius = Math.max(0.06, Math.min(0.2, projectilePreset.radius));

  return (
    <group>
      <mesh
        ref={shellMeshRef}
        position={currentPos}
        castShadow
      >
        <sphereGeometry args={[radius, 24, 24]} />
        <meshStandardMaterial
          color={projectilePreset.color}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Glow aura while in flight */}
      {isFiring && (
        <pointLight
          position={currentPos}
          color="#38bdf8"
          intensity={1.8}
          distance={3}
        />
      )}
    </group>
  );
}

