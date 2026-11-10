"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useElectromagnetismStore } from "../store/useElectromagnetismStore";

export function DynamoRotorMesh() {
  const mode = useElectromagnetismStore((s) => s.params.mode);
  const dynamoRpm = useElectromagnetismStore((s) => s.params.dynamoRpm);
  const updateLiveTelemetry = useElectromagnetismStore((s) => s.updateLiveTelemetry);

  const rotorRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (mode !== "ac_dynamo") return;

    const omega = (2 * Math.PI * dynamoRpm) / 60; // rad/s
    if (rotorRef.current) {
      rotorRef.current.rotation.z += omega * delta;
    }

    updateLiveTelemetry(state.clock.getElapsedTime());
  });

  if (mode !== "ac_dynamo") return null;

  return (
    <group position={[-0.2, 1.08, 0]}>
      {/* Heavy Dynamo Stator Frame */}
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[0.26, 0.04, 0.22]} />
        <meshStandardMaterial color="#334155" metalness={0.8} />
      </mesh>

      {/* Left Stator Magnet (North - Red) */}
      <mesh position={[-0.09, 0, 0]}>
        <boxGeometry args={[0.04, 0.12, 0.14]} />
        <meshStandardMaterial color="#dc2626" metalness={0.7} />
      </mesh>

      {/* Right Stator Magnet (South - Blue) */}
      <mesh position={[0.09, 0, 0]}>
        <boxGeometry args={[0.04, 0.12, 0.14]} />
        <meshStandardMaterial color="#2563eb" metalness={0.7} />
      </mesh>

      {/* Central Rotating Armature Assembly */}
      <group ref={rotorRef}>
        {/* Drive Axle Shaft */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.008, 0.008, 0.22, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} />
        </mesh>

        {/* Rotating Copper Loop / Coil Wings */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.05, 0.015, 0.1]} />
          <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <boxGeometry args={[0.05, 0.015, 0.1]} />
          <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.3} />
        </mesh>

        {/* Commutator Slip Rings */}
        <mesh position={[0, 0, 0.06]}>
          <cylinderGeometry args={[0.016, 0.016, 0.015, 16]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

