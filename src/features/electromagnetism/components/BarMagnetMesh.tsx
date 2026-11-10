"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useElectromagnetismStore } from "../store/useElectromagnetismStore";

export function BarMagnetMesh() {
  const mode = useElectromagnetismStore((s) => s.params.mode);
  const magnetPolarity = useElectromagnetismStore((s) => s.params.magnetPolarity);
  const magnetVelocityMs = useElectromagnetismStore((s) => s.params.magnetVelocityMs);
  const isOscillating = useElectromagnetismStore((s) => s.params.isOscillating);
  const isPlunging = useElectromagnetismStore((s) => s.isPlunging);
  const plungeStartTime = useElectromagnetismStore((s) => s.plungeStartTime);
  const stopPlunge = useElectromagnetismStore((s) => s.stopPlunge);
  const updateLiveTelemetry = useElectromagnetismStore((s) => s.updateLiveTelemetry);

  const magnetGroupRef = useRef<THREE.Group>(null);
  const lastZRef = useRef(0.24);

  const isNorthFirst = magnetPolarity === "north_first";

  useFrame((state) => {
    if (mode !== "bar_magnet") return;

    const t = state.clock.getElapsedTime();
    let currentZ = 0.24;
    let currentV = 0;

    if (isPlunging) {
      // Single plunge in and out
      const elapsedSec = (performance.now() - plungeStartTime) / 1000;
      const durationSec = 1.2 / magnetVelocityMs; // scaled by velocity

      if (elapsedSec <= durationSec) {
        // Cosine wave: start at 0.24m, plunge to -0.20m, return to 0.24m
        const progress = elapsedSec / durationSec;
        const omega = (2 * Math.PI) / durationSec;
        currentZ = 0.02 + 0.22 * Math.cos(omega * elapsedSec);
        currentV = -0.22 * omega * Math.sin(omega * elapsedSec);
      } else {
        stopPlunge();
        currentZ = 0.24;
        currentV = 0;
      }
    } else if (isOscillating) {
      // Continuous periodic oscillation
      const amplitude = 0.18;
      const freq = magnetVelocityMs / (4 * amplitude);
      const omega = 2 * Math.PI * freq;
      currentZ = amplitude * Math.sin(omega * t);
      currentV = amplitude * omega * Math.cos(omega * t);
    } else {
      currentZ = 0.24;
      currentV = 0;
    }

    if (magnetGroupRef.current) {
      magnetGroupRef.current.position.z = currentZ;
    }

    updateLiveTelemetry(t, currentZ, currentV);
    lastZRef.current = currentZ;
  });

  if (mode !== "bar_magnet") return null;

  return (
    <group position={[-0.2, 1.08, 0]}>
      {/* Magnet carrier assembly at dynamic Z */}
      <group ref={magnetGroupRef} position={[0, 0, 0.24]}>
        {/* Transparent acrylic guide rod handle */}
        <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.16, 12]} />
          <meshStandardMaterial color="#cbd5e1" transparent opacity={0.6} />
        </mesh>

        {/* Magnet Pole A (North or South based on polarity) */}
        <mesh position={[0, 0, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.038, 0.038, 0.08]} />
          <meshStandardMaterial
            color={isNorthFirst ? "#dc2626" : "#2563eb"}
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>

        {/* Magnet Pole B (Opposite pole) */}
        <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.038, 0.038, 0.08]} />
          <meshStandardMaterial
            color={isNorthFirst ? "#2563eb" : "#dc2626"}
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>

        {/* Pole Label Badges ("N" and "S") */}
        <mesh position={[0.02, 0, -0.04]}>
          <planeGeometry args={[0.025, 0.025]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.02, 0, 0.04]}>
          <planeGeometry args={[0.025, 0.025]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Glowing Magnetic Field Ring around active pole */}
        <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.06, 0.003, 16, 32]} />
          <meshBasicMaterial
            color={isNorthFirst ? "#f87171" : "#60a5fa"}
            transparent
            opacity={0.65}
          />
        </mesh>
      </group>
    </group>
  );
}

