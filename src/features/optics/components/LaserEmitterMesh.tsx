"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { useOpticsStore } from "../store/useOpticsStore";
import { OpticsEngine } from "../services/OpticsEngine";

export function LaserEmitterMesh() {
  const isLaserOn = useOpticsStore((s) => s.params.isLaserOn);
  const wavelengthNm = useOpticsStore((s) => s.params.wavelengthNm);
  const screenDistanceM = useOpticsStore((s) => s.params.screenDistanceM);
  const toggleLaser = useOpticsStore((s) => s.toggleLaser);

  const rgb = useMemo(() => {
    return OpticsEngine.getInstance().wavelengthToRgb(wavelengthNm);
  }, [wavelengthNm]);

  // Slit is at Z = 0.5m. Screen is at Z = 0.5 + screenDistanceM.
  const laserApertureZ = 0.05;
  const slitZ = 0.50;
  const screenZ = 0.50 + screenDistanceM;

  const preBeamLength = slitZ - laserApertureZ;
  const postBeamLength = screenZ - slitZ;

  return (
    <group position={[0, 0, 0]}>
      {/* ========================================================
          1. LASER CARRIER BASE & POST MOUNT (ON RAIL AT Z = -0.12m)
         ======================================================== */}
      <group position={[0, 1.04, -0.12]}>
        {/* Rail Rider Base */}
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[0.34, 0.03, 0.16]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* Vertical Post Holder */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.22, 16]} />
          <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Laser Head Housing Mount Collar */}
        <mesh position={[0, 0.23, 0]}>
          <boxGeometry args={[0.12, 0.07, 0.08]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} />
        </mesh>

        {/* ========================================================
            2. LASER CYLINDRICAL TUBE & HEATSINK FINS
           ======================================================== */}
        <group position={[0, 0.28, 0]}>
          {/* Main Laser Cylindrical Housing */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.26, 24]} />
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
          </mesh>

          {/* Heatsink Ring Fins */}
          {[-0.08, -0.04, 0, 0.04].map((zOffset, idx) => (
            <mesh key={`laser-fin-${idx}`} position={[0, 0, zOffset]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.046, 0.046, 0.01, 24]} />
              <meshStandardMaterial color="#475569" metalness={0.8} />
            </mesh>
          ))}

          {/* Front Brass Aperture Collar */}
          <mesh position={[0, 0, 0.135]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.038, 0.02, 20]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.25} />
          </mesh>

          {/* Emitter Bore Nozzle Ring */}
          <mesh position={[0, 0, 0.148]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.005, 0.018, 16]} />
            <meshBasicMaterial color="#090d16" />
          </mesh>

          {/* Rear Power Switch & LED Indicator */}
          <group
            position={[0, 0, -0.135]}
            onClick={(e) => {
              e.stopPropagation();
              toggleLaser();
            }}
          >
            <mesh position={[0, 0.015, 0]}>
              <boxGeometry args={[0.02, 0.03, 0.01]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>
            {/* Status Pilot Light */}
            <mesh position={[0, -0.015, 0]}>
              <sphereGeometry args={[0.006, 12, 12]} />
              <meshBasicMaterial color={isLaserOn ? "#10b981" : "#64748b"} />
            </mesh>
          </group>
        </group>
      </group>

      {/* ========================================================
          3. COHERENT LASER BEAM RAY (WHEN LASER IS ACTIVE)
         ======================================================== */}
      {isLaserOn && (
        <group position={[0, 1.32, 0]}>
          {/* Segment 1: Laser Aperture to Slit (Z = 0.05 to 0.50) */}
          <mesh
            position={[0, 0, laserApertureZ + preBeamLength / 2]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.003, 0.003, preBeamLength, 8]} />
            <meshBasicMaterial color={rgb.hex} transparent opacity={0.85} />
          </mesh>

          {/* Segment 2: Slit to Projection Screen (Z = 0.50 to screenZ) */}
          <mesh
            position={[0, 0, slitZ + postBeamLength / 2]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.004, 0.004, postBeamLength, 8]} />
            <meshBasicMaterial color={rgb.hex} transparent opacity={0.65} />
          </mesh>

          {/* Muzzle Glow Aperture */}
          <pointLight
            position={[0, 0, laserApertureZ]}
            color={rgb.hex}
            intensity={1.8}
            distance={2.5}
          />

          {/* Slit Interaction Glow Point */}
          <pointLight
            position={[0, 0, slitZ]}
            color={rgb.hex}
            intensity={1.4}
            distance={1.5}
          />
        </group>
      )}
    </group>
  );
}

