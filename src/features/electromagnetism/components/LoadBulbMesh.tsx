"use client";

import React from "react";
import { useElectromagnetismStore } from "../store/useElectromagnetismStore";

export function LoadBulbMesh() {
  const bulbLuminosity = useElectromagnetismStore((s) => s.telemetry.bulbLuminosity);

  const isIlluminated = bulbLuminosity > 0.02;

  return (
    <group position={[0.4, 0.98, 0.2]}>
      {/* Porcelain Insulated Socket Base */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 0.04, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>

      {/* Brass Threaded Collar */}
      <mesh position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.02, 20]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Incandescent Glass Bulb Envelope */}
      <mesh position={[0, 0.095, 0]}>
        <sphereGeometry args={[0.05, 24, 24]} />
        <meshStandardMaterial
          color={isIlluminated ? "#fef08a" : "#f1f5f9"}
          emissive={isIlluminated ? "#f59e0b" : "#000000"}
          emissiveIntensity={bulbLuminosity * 4.0}
          transparent
          opacity={isIlluminated ? 0.85 : 0.45}
          roughness={0.1}
          metalness={0.1}
        />
      </mesh>

      {/* Tungsten Filament Element Inside */}
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[0.015, 0.015, 0.003]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={isIlluminated ? "#ffffff" : "#334155"}
          emissiveIntensity={bulbLuminosity * 6.0}
        />
      </mesh>

      {/* Dynamic Incandescent Light Source */}
      {isIlluminated && (
        <pointLight
          position={[0, 0.1, 0]}
          color="#fbbf24"
          intensity={bulbLuminosity * 3.5}
          distance={4.0}
        />
      )}
    </group>
  );
}

