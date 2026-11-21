"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useReactionLabStore } from "../store/useReactionLabStore";

interface BunsenBurnerApparatusProps {
  position?: [number, number, number];
}

export function BunsenBurnerApparatus({ position = [0, 0.95, 0] }: BunsenBurnerApparatusProps) {
  const burner = useReactionLabStore((s) => s.burner);
  const flameOuterRef = useRef<THREE.Mesh>(null);
  const flameInnerRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    if (burner.isLit) {
      const time = Date.now() * 0.015;
      const flicker = 1.0 + Math.sin(time) * 0.08 + Math.cos(time * 2.3) * 0.05;

      if (flameOuterRef.current) {
        flameOuterRef.current.scale.set(flicker, flicker * 1.1, flicker);
      }
      if (flameInnerRef.current) {
        flameInnerRef.current.scale.set(flicker * 0.9, flicker * 1.05, flicker * 0.9);
      }
      if (lightRef.current) {
        lightRef.current.intensity = (burner.flameType === "roaring" ? 3.2 : 2.0) * flicker;
      }
    }
  });

  const flameColors = {
    safety: { outer: "#f59e0b", inner: "#facc15", light: "#f59e0b" },
    heating: { outer: "#0284c7", inner: "#38bdf8", light: "#38bdf8" },
    roaring: { outer: "#2563eb", inner: "#06b6d4", light: "#06b6d4" },
  };

  const currentColors = flameColors[burner.flameType as keyof typeof flameColors] || flameColors.heating;

  return (
    <group position={position}>
      {/* 1. Heavy Cast-Iron Octagonal Base */}
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.03, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.8} />
      </mesh>

      {/* 2. Nickel-Plated Mixing Barrel / Chimney */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.18, 16]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.2} metalness={0.9} />
      </mesh>

      {/* 3. Rotatable Air Collar with Vent Holes */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.03, 16]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* 4. Gas Inlet Nozzle Pipe */}
      <mesh position={[0.035, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.006, 0.006, 0.05, 12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.85} />
      </mesh>

      {/* 5. Gas Intake Rubber Hose */}
      <mesh position={[0.1, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.08, 12]} />
        <meshStandardMaterial color="#e11d48" roughness={0.6} />
      </mesh>

      {/* 6. Dynamic 3D Flame Cone Mesh */}
      {burner.isLit && burner.flameType !== "off" && (
        <group position={[0, 0.21, 0]}>
          {/* Outer Flame Cone */}
          <mesh ref={flameOuterRef} position={[0, 0.08, 0]}>
            <coneGeometry args={[0.025, 0.16, 16]} />
            <meshBasicMaterial
              color={currentColors.outer}
              transparent
              opacity={0.85}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Inner Core Flame Cone */}
          <mesh ref={flameInnerRef} position={[0, 0.045, 0]}>
            <coneGeometry args={[0.014, 0.09, 16]} />
            <meshBasicMaterial
              color={currentColors.inner}
              transparent
              opacity={0.95}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Dynamic Light Source */}
          <pointLight
            ref={lightRef}
            position={[0, 0.1, 0]}
            color={currentColors.light}
            intensity={2.5}
            distance={4.0}
          />
        </group>
      )}
    </group>
  );
}

