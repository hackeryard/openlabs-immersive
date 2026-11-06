"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { InteractableObject } from "../types";
import { useInteractionStore } from "../store/useInteractionStore";

interface InteractiveItemMeshProps {
  object: InteractableObject;
}

export function InteractiveItemMesh({ object }: InteractiveItemMeshProps) {
  const meshRef = useRef<THREE.Group>(null);
  const targetedObject = useInteractionStore((s) => s.targetedObject);
  const heldItem = useInteractionStore((s) => s.heldItem);

  const isTargeted = targetedObject?.id === object.id;
  const isHeld = heldItem?.id === object.id || object.isHeld;

  // Pulse effect when targeted
  useFrame((state) => {
    if (!meshRef.current) return;
    if (isTargeted) {
      const pulse = Math.sin(state.clock.elapsedTime * 4) * 0.05 + 1.05;
      meshRef.current.scale.set(pulse, pulse, pulse);
    } else {
      meshRef.current.scale.set(1, 1, 1);
    }
  });

  if (isHeld) {
    return null; // Do not render in world while held in student's hand
  }

  const modelType = object.metadata?.modelType || "bottle-clear";

  return (
    <group
      ref={meshRef}
      position={object.position}
      userData={{
        isInteractable: true,
        interactableObject: object,
        id: object.id,
      }}
    >
      {/* 1. Amber Reagent Bottle (HCl) */}
      {modelType === "bottle-amber" && (
        <group>
          {/* Amber glass body */}
          <mesh position={[0, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.2, 18]} />
            <meshStandardMaterial
              color="#78350f"
              roughness={0.25}
              metalness={0.1}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.35 : 0}
            />
          </mesh>
          {/* Bottle neck & red screw cap */}
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.035, 0.04, 0.05, 16]} />
            <meshStandardMaterial color="#dc2626" roughness={0.3} />
          </mesh>
          {/* Paper label */}
          <mesh position={[0, 0.1, 0.071]}>
            <planeGeometry args={[0.08, 0.1]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* 2. Clear Reagent Bottle (NaOH) */}
      {modelType === "bottle-clear" && (
        <group>
          {/* Glass cylinder */}
          <mesh position={[0, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.2, 18]} />
            <meshStandardMaterial
              color="#e2e8f0"
              transparent
              opacity={0.7}
              roughness={0.15}
              metalness={0.1}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.35 : 0}
            />
          </mesh>
          {/* Blue chemical cap */}
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.035, 0.04, 0.05, 16]} />
            <meshStandardMaterial color="#0284c7" roughness={0.3} />
          </mesh>
          {/* Paper label */}
          <mesh position={[0, 0.1, 0.071]}>
            <planeGeometry args={[0.08, 0.1]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* 3. Small Dropper Bottle (Phenolphthalein) */}
      {modelType === "dropper" && (
        <group>
          {/* Small amber vial */}
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.12, 16]} />
            <meshStandardMaterial
              color="#92400e"
              roughness={0.2}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.4 : 0}
            />
          </mesh>
          {/* Black rubber dropper bulb */}
          <mesh position={[0, 0.14, 0]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
        </group>
      )}

      {/* 4. Conical (Erlenmeyer) Flask 250mL */}
      {modelType === "flask" && (
        <group>
          {/* Conical body */}
          <mesh position={[0, 0.09, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.09, 0.18, 18]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.65}
              roughness={0.1}
              metalness={0.1}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.35 : 0}
            />
          </mesh>
          {/* Neck rim */}
          <mesh position={[0, 0.19, 0]}>
            <cylinderGeometry args={[0.032, 0.03, 0.03, 16]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.7} roughness={0.1} />
          </mesh>
        </group>
      )}

      {/* 5. 100mL Glass Beaker */}
      {modelType === "beaker" && (
        <group>
          <mesh position={[0, 0.07, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.14, 18]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent
              opacity={0.6}
              roughness={0.1}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.35 : 0}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
