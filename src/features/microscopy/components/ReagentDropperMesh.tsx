"use client";

import React from "react";
import { useMicroscopyStore } from "../store/useMicroscopyStore";

export function ReagentDropperMesh({ position = [-0.18, 0.95, -0.22] }: { position?: [number, number, number] }) {
  const hasImmersionOil = useMicroscopyStore((s) => s.params.hasImmersionOil);
  const toggleImmersionOil = useMicroscopyStore((s) => s.toggleImmersionOil);

  return (
    <group position={position}>
      {/* 1. Methylene Blue Stain Bottle */}
      <group position={[-0.10, 0, 0]}>
        <mesh position={[0, 0.045, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.026, 0.09, 20]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.1} metalness={0.2} transparent opacity={0.85} />
        </mesh>
        {/* White label */}
        <mesh position={[0, 0.045, 0.027]}>
          <planeGeometry args={[0.034, 0.045]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
        {/* Dropper bulb cap */}
        <mesh position={[0, 0.10, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.025, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.012, 16, 16]} />
          <meshStandardMaterial color="#18181b" roughness={0.9} />
        </mesh>
      </group>

      {/* 2. Lugol's Iodine Stain Bottle */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.045, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.026, 0.09, 20]} />
          <meshStandardMaterial color="#78350f" roughness={0.1} metalness={0.2} transparent opacity={0.85} />
        </mesh>
        {/* Label */}
        <mesh position={[0, 0.045, 0.027]}>
          <planeGeometry args={[0.034, 0.045]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
        {/* Dropper cap */}
        <mesh position={[0, 0.10, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.025, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.012, 16, 16]} />
          <meshStandardMaterial color="#18181b" roughness={0.9} />
        </mesh>
      </group>

      {/* 3. Cedar Immersion Oil Bottle (Interactive: click to add/remove oil) */}
      <group
        position={[0.10, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          toggleImmersionOil();
        }}
      >
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.024, 0.08, 20]} />
          <meshStandardMaterial
            color="#ca8a04"
            roughness={0.1}
            metalness={0.1}
            transparent
            opacity={0.85}
          />
        </mesh>
        {/* Yellow highlight ring if oil is actively applied */}
        {hasImmersionOil && (
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.082, 20]} />
            <meshBasicMaterial color="#eab308" wireframe />
          </mesh>
        )}
        {/* Label */}
        <mesh position={[0, 0.04, 0.025]}>
          <planeGeometry args={[0.032, 0.04]} />
          <meshStandardMaterial color="#fef08a" roughness={0.4} />
        </mesh>
        {/* Cap */}
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.022, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
      </group>

      {/* 4. Lens Cleaning Tissue Booklet */}
      <mesh position={[0.22, 0.01, 0]} castShadow>
        <boxGeometry args={[0.09, 0.012, 0.06]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
    </group>
  );
}

