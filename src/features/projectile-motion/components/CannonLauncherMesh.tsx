"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useProjectileStore } from "../store/useProjectileStore";

export function CannonLauncherMesh() {
  const angleDeg = useProjectileStore((s) => s.params.angleDeg);
  const elevationHeight = useProjectileStore((s) => s.params.elevationHeight);
  const showLaserGuide = useProjectileStore((s) => s.showLaserGuide);
  const muzzleFlashTrigger = useProjectileStore((s) => s.muzzleFlashTrigger);
  const isFiring = useProjectileStore((s) => s.isFiring);

  const barrelRef = useRef<THREE.Group>(null);
  const flashMeshRef = useRef<THREE.Mesh>(null);
  const flashLightRef = useRef<THREE.PointLight>(null);

  // Elevation angle in radians
  const elevationRad = (angleDeg * Math.PI) / 180;

  // Animate muzzle blast flash decay
  useFrame(() => {
    if (barrelRef.current) {
      // Smoothly tilt barrel to match angleDeg
      // In Three.js: looking along +X, rotation.z tilts muzzle upward (+Z rotation tilts around Z axis)
      barrelRef.current.rotation.z = elevationRad;
    }

    if (flashMeshRef.current && flashLightRef.current) {
      const elapsed = Date.now() - muzzleFlashTrigger;
      if (elapsed < 180) {
        const opacity = Math.max(0, 1 - elapsed / 180);
        const scale = 1 + (elapsed / 180) * 1.5;
        flashMeshRef.current.visible = true;
        flashMeshRef.current.scale.set(scale, scale, scale);
        (flashMeshRef.current.material as THREE.MeshBasicMaterial).opacity = opacity;
        flashLightRef.current.intensity = opacity * 8;
      } else {
        flashMeshRef.current.visible = false;
        flashLightRef.current.intensity = 0;
      }
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* ========================================================
          1. HYDRAULIC ELEVATOR COLUMN (FOR y₀ > 0)
         ======================================================== */}
      {elevationHeight > 0 && (
        <group position={[0, elevationHeight / 2, 0]}>
          {/* Main Hydraulic Shaft */}
          <mesh>
            <cylinderGeometry args={[0.3, 0.35, elevationHeight, 20]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Hydraulic Collar Rings */}
          <mesh position={[0, elevationHeight * 0.25, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.15, 20]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, -elevationHeight * 0.25, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.15, 20]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* ========================================================
          2. TURNTABLE & GIMBAL FORK (AT ELEVATION HEIGHT)
         ======================================================== */}
      <group position={[0, elevationHeight, 0]}>
        {/* Base Foundation Plate */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[1.1, 1.25, 0.24, 32]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Foundation Amber Rim Accent */}
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[1.05, 1.05, 0.04, 32]} />
          <meshBasicMaterial color="#f59e0b" />
        </mesh>

        {/* Azimuth Turntable Ring */}
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.85, 0.95, 0.2, 24]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Left Trunnion Fork Bracket */}
        <mesh position={[0, 0.95, 0.42]}>
          <boxGeometry args={[0.35, 1.1, 0.18]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Right Trunnion Fork Bracket */}
        <mesh position={[0, 0.95, -0.42]}>
          <boxGeometry args={[0.35, 1.1, 0.18]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Trunnion Pivot Axis Pins */}
        <mesh position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 1.05, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* ========================================================
            3. ELEVATION PROTRACTOR GAUGE (SIDE SCALE)
           ======================================================== */}
        <group position={[0, 1.35, 0.54]}>
          {/* Half-circle brass protractor disc */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.42, 0.42, 0.03, 32, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#fef08a" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Needle Pointer */}
          <group rotation={[0, 0, elevationRad]}>
            <mesh position={[0.2, 0, 0.02]}>
              <boxGeometry args={[0.38, 0.03, 0.015]} />
              <meshBasicMaterial color="#dc2626" />
            </mesh>
          </group>
        </group>

        {/* ========================================================
            4. ROTARY CANNON BARREL (ROTATING AROUND PIVOT (0, 1.35, 0))
           ======================================================== */}
        <group ref={barrelRef} position={[0, 1.35, 0]}>
          {/* Main Cylindrical Barrel Tube extending forward along +X */}
          <mesh position={[1.1, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.25, 2.2, 24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
          </mesh>

          {/* Muzzle Collar Ring */}
          <mesh position={[2.18, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.22, 0.14, 24]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.3} />
          </mesh>

          {/* Muzzle Bore Cavity Interior */}
          <mesh position={[2.2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.2, 20]} />
            <meshBasicMaterial color="#090d16" />
          </mesh>

          {/* Breech Counterweight / Chamber Housing at back */}
          <mesh position={[-0.45, 0, 0]}>
            <boxGeometry args={[0.85, 0.48, 0.48]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
          </mesh>

          {/* Pneumatic Cylinder Tank on top */}
          <mesh position={[0.4, 0.25, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 1.2, 16]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.7} roughness={0.2} />
          </mesh>

          {/* ========================================================
              5. LASER BORE-SIGHT TARGETING BEAM
             ======================================================== */}
          {showLaserGuide && (
            <group position={[2.22, 0, 0]}>
              <mesh position={[15, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <cylinderGeometry args={[0.008, 0.008, 30, 8]} />
                <meshBasicMaterial color="#ef4444" transparent opacity={0.65} />
              </mesh>
            </group>
          )}

          {/* ========================================================
              6. MUZZLE FLASH BLAST & SHOCKWAVE (ANIMATED)
             ======================================================== */}
          <group position={[2.3, 0, 0]}>
            <mesh ref={flashMeshRef} visible={false}>
              <sphereGeometry args={[0.45, 16, 16]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={0.9} />
            </mesh>
            <pointLight ref={flashLightRef} color="#fbbf24" intensity={0} distance={8} />
          </group>
        </group>
      </group>
    </group>
  );
}

