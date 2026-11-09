"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useFlameTestStore } from "../store/useFlameTestStore";

interface BunsenBurnerMeshProps {
  position?: [number, number, number];
}

export function BunsenBurnerMesh({ position = [0, 0.95, -0.6] }: BunsenBurnerMeshProps) {
  const burner = useFlameTestStore((s) => s.burner);
  const isLoopInFlame = useFlameTestStore((s) => s.isLoopInFlame);

  const flameOuterRef = useRef<THREE.Mesh>(null);
  const flameInnerRef = useRef<THREE.Mesh>(null);
  const flameLightRef = useRef<THREE.PointLight>(null);

  // Animate dynamic flame flicker and scale
  useFrame((state) => {
    if (!burner.isLit) return;

    const time = state.clock.getElapsedTime();
    const flicker = Math.sin(time * 24) * 0.04 + Math.cos(time * 35) * 0.03;

    if (flameOuterRef.current) {
      flameOuterRef.current.scale.set(
        1 + flicker * 0.7,
        1 + flicker * 1.5,
        1 + flicker * 0.7
      );
    }

    if (flameInnerRef.current) {
      flameInnerRef.current.scale.set(
        1 + flicker * 0.4,
        1 + flicker * 0.8,
        1 + flicker * 0.4
      );
    }

    if (flameLightRef.current) {
      flameLightRef.current.intensity =
        (isLoopInFlame ? 2.5 : 1.2) + Math.sin(time * 20) * 0.2;
    }
  });

  const isOxidizing = burner.airCollar === "open";
  const flameColor = burner.currentActiveColor;

  return (
    <group position={position} userData={{ id: "apparatus-burner", name: "Bunsen Burner", isInteractable: true }}>
      {/* Invisible Large Hitbox for crosshair acquisition */}
      <mesh position={[0, 0.18, 0]} visible={false} userData={{ id: "apparatus-burner", isInteractable: true }}>
        <boxGeometry args={[0.26, 0.45, 0.26]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Burner Base (Heavy cast iron circular base) */}
      <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.085, 0.03, 24]} />
        <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.7} />
      </mesh>

      {/* Gas inlet nozzle */}
      <mesh position={[0.05, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.04, 12]} />
        <meshStandardMaterial color="#d97706" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Gas Supply Tubing leading off the table */}
      <mesh position={[0.15, 0.015, 0.05]} rotation={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.2, 12]} />
        <meshStandardMaterial color="#dc2626" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Rotating Air Collar */}
      <mesh position={[0, 0.055, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.03, 16]} />
        <meshStandardMaterial
          color={isOxidizing ? "#fbbf24" : "#92400e"}
          roughness={0.3}
          metalness={0.85}
        />
      </mesh>

      {/* Air intake vent holes on collar */}
      <mesh position={[0, 0.055, 0.017]}>
        <boxGeometry args={[0.01, 0.014, 0.004]} />
        <meshBasicMaterial color={isOxidizing ? "#0f172a" : "#451a03"} />
      </mesh>
      <mesh position={[0, 0.055, -0.017]}>
        <boxGeometry args={[0.01, 0.014, 0.004]} />
        <meshBasicMaterial color={isOxidizing ? "#0f172a" : "#451a03"} />
      </mesh>

      {/* Burner Chimney / Barrel */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.013, 0.013, 0.17, 20]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.2} metalness={0.9} />
      </mesh>

      {/* Burner Tip / Rim */}
      <mesh position={[0, 0.237, 0]}>
        <cylinderGeometry args={[0.015, 0.013, 0.01, 20]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.8} />
      </mesh>

      {/* Dynamic 3D Flame */}
      {burner.isLit && (
        <group position={[0, 0.245, 0]}>
          {/* Flame Point Light */}
          <pointLight
            ref={flameLightRef}
            position={[0, 0.08, 0]}
            color={flameColor}
            intensity={isLoopInFlame ? 2.5 : 1.2}
            distance={5.0}
            decay={2}
          />

          {/* Outer Flame Cone */}
          <mesh ref={flameOuterRef} position={[0, 0.08, 0]}>
            <coneGeometry args={[isOxidizing ? 0.024 : 0.032, isOxidizing ? 0.16 : 0.22, 16]} />
            <meshStandardMaterial
              color={flameColor}
              emissive={flameColor}
              emissiveIntensity={isLoopInFlame ? 2.8 : isOxidizing ? 1.4 : 1.8}
              transparent
              opacity={isLoopInFlame ? 0.92 : isOxidizing ? 0.65 : 0.85}
              roughness={0.1}
            />
          </mesh>

          {/* Inner Core Cone (High temp non-luminous oxidizing core) */}
          {isOxidizing && (
            <mesh ref={flameInnerRef} position={[0, 0.035, 0]}>
              <coneGeometry args={[0.011, 0.065, 16]} />
              <meshBasicMaterial color="#06b6d4" transparent opacity={0.9} />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
}
