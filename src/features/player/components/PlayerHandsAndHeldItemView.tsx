"use client";

import React, { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";

// Procedural Nitrile Glove and Lab Coat Colors
const GLOVE_COLOR = "#0284c7"; // Medical Cyan/Blue Nitrile
const GLOVE_ROUGHNESS = 0.25;
const GLOVE_METALNESS = 0.08;
const LAB_COAT_COLOR = "#f8fafc"; // Clean White
const LAB_COAT_ROUGHNESS = 0.6;
const CUFF_COLOR = "#cbd5e1";

export function PlayerHandsAndHeldItemView() {
  const groupRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const pourStreamRef = useRef<THREE.Group>(null);

  const heldItem = useInteractionStore((s) => s.heldItem);
  const isPouring = useInteractionStore((s) => s.isPouring);
  const targetedObject = useInteractionStore((s) => s.targetedObject);
  const heldRotation = useInventoryStore((s) => s.heldRotation);

  const { camera } = useThree();

  // Animation and Viewmodel Sync
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const time = state.clock.elapsedTime;

    // Natural breathing bob
    const idleBobY = Math.sin(time * 2.0) * 0.003;
    const idleSwayX = Math.cos(time * 1.2) * 0.002;

    // Lock root viewmodel in front of camera
    const rootOffset = new THREE.Vector3(idleSwayX, -0.26 + idleBobY, -0.46);
    rootOffset.applyQuaternion(camera.quaternion);

    groupRef.current.position.copy(camera.position).add(rootOffset);
    groupRef.current.quaternion.copy(camera.quaternion);

    // Target reaching gesture: when looking at an interactable object within reach
    const hasReachTarget = Boolean(targetedObject && targetedObject.distance < 2.5);
    const reachZ = hasReachTarget && !heldItem ? 0.04 : 0;

    // Right Arm / Hand Animation
    if (rightArmRef.current) {
      if (isPouring) {
        // Tilt forward & inward to pour over targeted vessel
        rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, 0.45, 12, delta);
        rightArmRef.current.rotation.y = THREE.MathUtils.damp(rightArmRef.current.rotation.y, -0.35, 12, delta);
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, -1.2, 12, delta);
        rightArmRef.current.position.x = THREE.MathUtils.damp(rightArmRef.current.position.x, 0.12, 12, delta);
        rightArmRef.current.position.y = THREE.MathUtils.damp(rightArmRef.current.position.y, 0.04, 12, delta);
        rightArmRef.current.position.z = THREE.MathUtils.damp(rightArmRef.current.position.z, -0.06, 12, delta);
      } else if (heldItem) {
        // Holding item firmly in front-right
        rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, 0.12, 10, delta);
        rightArmRef.current.rotation.y = THREE.MathUtils.damp(rightArmRef.current.rotation.y, -0.15 + heldRotation, 10, delta);
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, 0.02, 10, delta);
        rightArmRef.current.position.x = THREE.MathUtils.damp(rightArmRef.current.position.x, 0.22, 10, delta);
        rightArmRef.current.position.y = THREE.MathUtils.damp(rightArmRef.current.position.y, 0.0, 10, delta);
        rightArmRef.current.position.z = THREE.MathUtils.damp(rightArmRef.current.position.z, 0.0, 10, delta);
      } else {
        // Empty-handed ready stance
        rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, 0.05, 10, delta);
        rightArmRef.current.rotation.y = THREE.MathUtils.damp(rightArmRef.current.rotation.y, -0.2, 10, delta);
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, 0.1, 10, delta);
        rightArmRef.current.position.x = THREE.MathUtils.damp(rightArmRef.current.position.x, 0.24, 10, delta);
        rightArmRef.current.position.y = THREE.MathUtils.damp(rightArmRef.current.position.y, -0.04, 10, delta);
        rightArmRef.current.position.z = THREE.MathUtils.damp(rightArmRef.current.position.z, reachZ, 10, delta);
      }
    }

    // Left Arm / Hand Animation
    if (leftArmRef.current) {
      if (isPouring) {
        // Steadying hand pulled back slightly
        leftArmRef.current.position.x = THREE.MathUtils.damp(leftArmRef.current.position.x, -0.22, 10, delta);
        leftArmRef.current.position.y = THREE.MathUtils.damp(leftArmRef.current.position.y, -0.08, 10, delta);
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, 0.2, 10, delta);
      } else if (heldItem) {
        // 2-handed laboratory posture (left hand supporting bottle base)
        leftArmRef.current.position.x = THREE.MathUtils.damp(leftArmRef.current.position.x, 0.05, 10, delta);
        leftArmRef.current.position.y = THREE.MathUtils.damp(leftArmRef.current.position.y, -0.12, 10, delta);
        leftArmRef.current.position.z = THREE.MathUtils.damp(leftArmRef.current.position.z, -0.02, 10, delta);
        leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, 0.35, 10, delta);
        leftArmRef.current.rotation.y = THREE.MathUtils.damp(leftArmRef.current.rotation.y, 0.45, 10, delta);
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, 0.3, 10, delta);
      } else {
        // Empty-handed resting left hand
        leftArmRef.current.position.x = THREE.MathUtils.damp(leftArmRef.current.position.x, -0.24, 10, delta);
        leftArmRef.current.position.y = THREE.MathUtils.damp(leftArmRef.current.position.y, -0.04, 10, delta);
        leftArmRef.current.position.z = THREE.MathUtils.damp(leftArmRef.current.position.z, 0.0, 10, delta);
        leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, 0.05, 10, delta);
        leftArmRef.current.rotation.y = THREE.MathUtils.damp(leftArmRef.current.rotation.y, 0.2, 10, delta);
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, -0.1, 10, delta);
      }
    }
  });

  const liquidColor = heldItem?.liquidColor || heldItem?.color || "#38bdf8";

  return (
    <group ref={groupRef}>
      {/* =========================================================================
          1. RIGHT ARM, WRIST, GLOVE & HELD APPARATUS
          ========================================================================= */}
      <group ref={rightArmRef} position={[0.24, -0.04, 0]}>
        {/* Lab Coat Sleeve (White Cloth) */}
        <mesh position={[0.08, -0.16, 0.18]} rotation={[0.4, 0, -0.15]}>
          <cylinderGeometry args={[0.048, 0.056, 0.28, 16]} />
          <meshStandardMaterial color={LAB_COAT_COLOR} roughness={LAB_COAT_ROUGHNESS} />
        </mesh>

        {/* Lab Coat Sleeve Cuff Rim */}
        <mesh position={[0.04, -0.06, 0.06]} rotation={[0.4, 0, -0.15]}>
          <cylinderGeometry args={[0.05, 0.052, 0.02, 16]} />
          <meshStandardMaterial color={CUFF_COLOR} roughness={0.5} />
        </mesh>

        {/* Gloved Wrist (Cyan/Blue Nitrile) */}
        <mesh position={[0.02, -0.02, 0.02]} rotation={[0.2, 0, -0.1]}>
          <cylinderGeometry args={[0.038, 0.044, 0.08, 14]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        {/* Gloved Palm */}
        <mesh position={[0, 0.03, -0.02]} rotation={[0.1, 0, -0.1]}>
          <boxGeometry args={[0.072, 0.03, 0.085]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        {/* Fingers (Curled naturally around item, or open when empty) */}
        {/* Thumb */}
        <mesh position={[-0.038, 0.025, -0.02]} rotation={[0.2, 0.4, 0.6]}>
          <cylinderGeometry args={[0.012, 0.014, 0.055, 10]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        {/* Index Finger */}
        <mesh position={[-0.025, 0.03, -0.07]} rotation={[heldItem ? 0.8 : 0.2, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.012, 0.05, 10]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        {/* Middle Finger */}
        <mesh position={[-0.008, 0.028, -0.074]} rotation={[heldItem ? 0.9 : 0.25, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.012, 0.052, 10]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        {/* Ring Finger */}
        <mesh position={[0.01, 0.026, -0.072]} rotation={[heldItem ? 0.95 : 0.3, 0, 0]}>
          <cylinderGeometry args={[0.009, 0.011, 0.048, 10]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        {/* Pinky Finger */}
        <mesh position={[0.027, 0.024, -0.065]} rotation={[heldItem ? 1.0 : 0.35, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.01, 0.042, 10]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        {/* =====================================================================
            HELD 3D ITEM MODELS (Anchored directly in gloved right hand)
            ===================================================================== */}
        {heldItem && (
          <group position={[-0.02, 0.05, -0.06]}>
            {/* 1. Amber Reagent Bottle */}
            {heldItem.modelType === "bottle-amber" && (
              <group scale={[1.1, 1.1, 1.1]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.045, 0.045, 0.15, 16]} />
                  <meshStandardMaterial color="#78350f" roughness={0.2} metalness={0.1} />
                </mesh>
                <mesh position={[0, 0.09, 0]}>
                  <cylinderGeometry args={[0.022, 0.026, 0.035, 14]} />
                  <meshStandardMaterial color="#dc2626" roughness={0.3} />
                </mesh>
                {/* White Chemical Label */}
                <mesh position={[0, 0, 0.047]}>
                  <planeGeometry args={[0.055, 0.08]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            )}

            {/* 2. Clear Glass Reagent Solution Bottle */}
            {heldItem.modelType === "bottle-clear" && (
              <group scale={[1.1, 1.1, 1.1]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.045, 0.045, 0.15, 16]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.65} roughness={0.1} />
                </mesh>
                {/* Internal Liquid Volume */}
                <mesh position={[0, -0.02, 0]}>
                  <cylinderGeometry args={[0.043, 0.043, 0.1, 14]} />
                  <meshStandardMaterial color={liquidColor} transparent opacity={0.8} />
                </mesh>
                <mesh position={[0, 0.09, 0]}>
                  <cylinderGeometry args={[0.022, 0.026, 0.035, 14]} />
                  <meshStandardMaterial color={heldItem.color || "#0284c7"} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0, 0.047]}>
                  <planeGeometry args={[0.055, 0.08]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            )}

            {/* 3. Solid Element Specimen Jar */}
            {heldItem.modelType === "element-jar" && (
              <group scale={[1.1, 1.1, 1.1]}>
                {/* Clear Thick Glass Jar */}
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.048, 0.048, 0.12, 16]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.5} roughness={0.1} />
                </mesh>
                {/* Internal Solid Element Powder / Granules */}
                <mesh position={[0, -0.02, 0]}>
                  <cylinderGeometry args={[0.045, 0.045, 0.07, 14]} />
                  <meshStandardMaterial color={heldItem.color || "#cbd5e1"} roughness={0.4} metalness={0.6} />
                </mesh>
                {/* Threaded Metal Cap */}
                <mesh position={[0, 0.07, 0]}>
                  <cylinderGeometry args={[0.049, 0.049, 0.02, 16]} />
                  <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.8} />
                </mesh>
                {/* Element Symbol Label */}
                <mesh position={[0, 0, 0.05]}>
                  <planeGeometry args={[0.06, 0.06]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            )}

            {/* 4. Glass Volumetric Reaction Beaker */}
            {heldItem.modelType === "beaker" && (
              <group scale={[1.1, 1.1, 1.1]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.048, 0.048, 0.13, 16]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.55} roughness={0.1} />
                </mesh>
                {/* Fluid volume inside beaker */}
                <mesh position={[0, -0.01, 0]}>
                  <cylinderGeometry args={[0.046, 0.046, 0.09, 14]} />
                  <meshStandardMaterial color={liquidColor} transparent opacity={0.75} roughness={0.15} />
                </mesh>
              </group>
            )}

            {/* 5. Conical Erlenmeyer Flask */}
            {heldItem.modelType === "flask" && (
              <group scale={[1.1, 1.1, 1.1]}>
                <mesh position={[0, -0.02, 0]}>
                  <cylinderGeometry args={[0.024, 0.07, 0.14, 16]} />
                  <meshStandardMaterial color="#bae6fd" transparent opacity={0.6} roughness={0.1} />
                </mesh>
                <mesh position={[0, 0.07, 0]}>
                  <cylinderGeometry args={[0.026, 0.024, 0.04, 14]} />
                  <meshStandardMaterial color="#bae6fd" transparent opacity={0.65} roughness={0.1} />
                </mesh>
                <mesh position={[0, -0.04, 0]}>
                  <cylinderGeometry args={[0.045, 0.065, 0.08, 14]} />
                  <meshStandardMaterial color={liquidColor} transparent opacity={0.8} />
                </mesh>
              </group>
            )}

            {/* 6. Wash Bottle (Deionized H2O) */}
            {heldItem.modelType === "wash-bottle" && (
              <group scale={[1.1, 1.1, 1.1]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.04, 0.04, 0.17, 16]} />
                  <meshStandardMaterial color="#f8fafc" transparent opacity={0.85} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.095, 0]}>
                  <cylinderGeometry args={[0.022, 0.025, 0.025, 14]} />
                  <meshStandardMaterial color="#0284c7" roughness={0.3} />
                </mesh>
                <mesh position={[0.015, 0.13, 0]} rotation={[0, 0, -0.45]}>
                  <cylinderGeometry args={[0.0035, 0.0035, 0.08, 10]} />
                  <meshStandardMaterial color="#0284c7" roughness={0.3} />
                </mesh>
              </group>
            )}

            {/* 7. Graduated Cylinder */}
            {heldItem.modelType === "cylinder" && (
              <group scale={[1.1, 1.1, 1.1]}>
                <mesh position={[0, -0.1, 0]}>
                  <cylinderGeometry args={[0.038, 0.042, 0.025, 6]} />
                  <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.04, 0]}>
                  <cylinderGeometry args={[0.018, 0.018, 0.25, 16]} />
                  <meshStandardMaterial color="#bae6fd" transparent opacity={0.65} roughness={0.1} />
                </mesh>
              </group>
            )}

            {/* 8. Dropper Pipette Bottle */}
            {heldItem.modelType === "dropper" && (
              <group scale={[1.2, 1.2, 1.2]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.09, 14]} />
                  <meshStandardMaterial color="#92400e" roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.065, 0]}>
                  <sphereGeometry args={[0.018, 12, 12]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.9} />
                </mesh>
              </group>
            )}

            {/* 9. Individual Test Tube */}
            {heldItem.modelType === "test-tube" && (
              <group scale={[1.1, 1.1, 1.1]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.012, 0.012, 0.16, 14]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.65} roughness={0.1} />
                </mesh>
                <mesh position={[0, -0.08, 0]}>
                  <sphereGeometry args={[0.012, 14, 14]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.65} roughness={0.1} />
                </mesh>
              </group>
            )}

            {/* 10. Stainless Steel Spatula */}
            {heldItem.modelType === "spatula" && (
              <group scale={[1.2, 1.2, 1.2]} rotation={[0, 0, 0.2]}>
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.01, 0.22, 0.004]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.11, 0]}>
                  <boxGeometry args={[0.02, 0.05, 0.003]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
                </mesh>
              </group>
            )}

            {/* 11. Glass Stirring Rod */}
            {heldItem.modelType === "stir-rod" && (
              <group scale={[1.1, 1.1, 1.1]} rotation={[0, 0, 0.2]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.004, 0.004, 0.28, 12]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.1} transparent opacity={0.85} />
                </mesh>
              </group>
            )}

            {/* 12. Glass Funnel */}
            {heldItem.modelType === "funnel" && (
              <group scale={[1.2, 1.2, 1.2]}>
                <mesh position={[0, 0.02, 0]}>
                  <coneGeometry args={[0.04, 0.05, 16, 1, true]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.7} roughness={0.1} side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[0, -0.03, 0]}>
                  <cylinderGeometry args={[0.005, 0.004, 0.05, 14]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.7} roughness={0.1} />
                </mesh>
              </group>
            )}

            {/* =================================================================
                DYNAMIC LIQUID / PARTICLE POURING STREAM
                ================================================================= */}
            {isPouring && (
              <group ref={pourStreamRef} position={[0.02, -0.05, 0.02]}>
                {/* Main continuous liquid stream */}
                <mesh position={[0, -0.18, 0]}>
                  <cylinderGeometry args={[0.004, 0.007, 0.36, 12]} />
                  <meshStandardMaterial color={liquidColor} transparent opacity={0.85} roughness={0.1} />
                </mesh>

                {/* Descending fluid droplets */}
                {[0.08, 0.16, 0.24, 0.32].map((yDrop, dIdx) => (
                  <mesh key={`drop-${dIdx}`} position={[0, -yDrop, 0]}>
                    <sphereGeometry args={[0.005, 8, 8]} />
                    <meshStandardMaterial color={liquidColor} transparent opacity={0.9} />
                  </mesh>
                ))}

                {/* Light glow at stream contact */}
                <pointLight position={[0, -0.36, 0]} color={liquidColor} intensity={1.5} distance={2} />
              </group>
            )}
          </group>
        )}
      </group>

      {/* =========================================================================
          2. LEFT ARM, WRIST & GLOVE (Support / Ready Stance)
          ========================================================================= */}
      <group ref={leftArmRef} position={[-0.24, -0.04, 0]}>
        {/* Lab Coat Sleeve (White Cloth) */}
        <mesh position={[-0.08, -0.16, 0.18]} rotation={[0.4, 0, 0.15]}>
          <cylinderGeometry args={[0.048, 0.056, 0.28, 16]} />
          <meshStandardMaterial color={LAB_COAT_COLOR} roughness={LAB_COAT_ROUGHNESS} />
        </mesh>

        {/* Lab Coat Sleeve Cuff Rim */}
        <mesh position={[-0.04, -0.06, 0.06]} rotation={[0.4, 0, 0.15]}>
          <cylinderGeometry args={[0.05, 0.052, 0.02, 16]} />
          <meshStandardMaterial color={CUFF_COLOR} roughness={0.5} />
        </mesh>

        {/* Gloved Wrist (Cyan/Blue Nitrile) */}
        <mesh position={[-0.02, -0.02, 0.02]} rotation={[0.2, 0, 0.1]}>
          <cylinderGeometry args={[0.038, 0.044, 0.08, 14]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        {/* Gloved Palm */}
        <mesh position={[0, 0.03, -0.02]} rotation={[0.1, 0, 0.1]}>
          <boxGeometry args={[0.072, 0.03, 0.085]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        {/* Fingers */}
        <mesh position={[0.038, 0.025, -0.02]} rotation={[0.2, -0.4, -0.6]}>
          <cylinderGeometry args={[0.012, 0.014, 0.055, 10]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        <mesh position={[0.025, 0.03, -0.07]} rotation={[0.3, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.012, 0.05, 10]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        <mesh position={[0.008, 0.028, -0.074]} rotation={[0.32, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.012, 0.052, 10]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        <mesh position={[-0.01, 0.026, -0.072]} rotation={[0.35, 0, 0]}>
          <cylinderGeometry args={[0.009, 0.011, 0.048, 10]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>

        <mesh position={[-0.027, 0.024, -0.065]} rotation={[0.4, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.01, 0.042, 10]} />
          <meshStandardMaterial color={GLOVE_COLOR} roughness={GLOVE_ROUGHNESS} metalness={GLOVE_METALNESS} />
        </mesh>
      </group>
    </group>
  );
}

