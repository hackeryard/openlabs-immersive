"use client";

import React, { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useInteractionStore } from "../store/useInteractionStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";

export function HeldItemView() {
  const groupRef = useRef<THREE.Group>(null);
  const heldItem = useInteractionStore((s) => s.heldItem);
  const heldRotation = useInventoryStore((s) => s.heldRotation);
  const { camera } = useThree();

  // Subtle natural breathing / bobbing animation while holding
  useFrame((state) => {
    if (!groupRef.current || !heldItem) return;

    const time = state.clock.elapsedTime;
    const bobX = Math.cos(time * 2) * 0.005;
    const bobY = Math.sin(time * 3.5) * 0.008;

    // Position in front and slightly right of camera
    const offset = new THREE.Vector3(0.28 + bobX, -0.24 + bobY, -0.52);
    offset.applyQuaternion(camera.quaternion);

    groupRef.current.position.copy(camera.position).add(offset);
    groupRef.current.quaternion.copy(camera.quaternion);

    // Apply pitch tilt and dynamic user rotation
    groupRef.current.rotateX(0.1);
    groupRef.current.rotateY(-0.15 + heldRotation);
  });

  if (!heldItem) return null;

  return (
    <group ref={groupRef}>
      {/* 1. Burette */}
      {heldItem.modelType === "burette" && (
        <group scale={[1.1, 1.1, 1.1]}>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.6, 16]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.65} roughness={0.1} />
          </mesh>
          <mesh position={[0, -0.32, 0]}>
            <boxGeometry args={[0.03, 0.02, 0.02]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
          <mesh position={[0.018, -0.32, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.005, 0.005, 0.025, 10]} />
            <meshStandardMaterial color="#ef4444" roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* 2. Conical Flask */}
      {heldItem.modelType === "flask" && (
        <group scale={[1.2, 1.2, 1.2]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.075, 0.15, 16]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.65}
              roughness={0.1}
              metalness={0.1}
            />
          </mesh>
          <mesh position={[0, 0.085, 0]}>
            <cylinderGeometry args={[0.028, 0.025, 0.025, 14]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.7} roughness={0.1} />
          </mesh>
        </group>
      )}

      {/* 3. Beaker */}
      {heldItem.modelType === "beaker" && (
        <group scale={[1.2, 1.2, 1.2]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.12, 16]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent
              opacity={0.6}
              roughness={0.1}
            />
          </mesh>
        </group>
      )}

      {/* 4. Measuring Cylinder */}
      {heldItem.modelType === "cylinder" && (
        <group scale={[1.2, 1.2, 1.2]}>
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

      {/* 5. Volumetric Pipette */}
      {heldItem.modelType === "pipette" && (
        <group scale={[1.1, 1.1, 1.1]} rotation={[0, 0, 0.2]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.45, 12]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.7} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.018, 14, 14]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.7} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.026, 14, 14]} />
            <meshStandardMaterial color="#dc2626" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* 6. Glass Stirring Rod */}
      {heldItem.modelType === "stir-rod" && (
        <group scale={[1.2, 1.2, 1.2]} rotation={[0, 0, 0.3]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.3, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.1} transparent opacity={0.85} />
          </mesh>
        </group>
      )}

      {/* 7. Wash Bottle */}
      {heldItem.modelType === "wash-bottle" && (
        <group scale={[1.2, 1.2, 1.2]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.18, 16]} />
            <meshStandardMaterial color="#f1f5f9" transparent opacity={0.85} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.022, 0.025, 0.025, 14]} />
            <meshStandardMaterial color="#0284c7" roughness={0.3} />
          </mesh>
          <mesh position={[0.016, 0.13, 0]} rotation={[0, 0, -0.5]}>
            <cylinderGeometry args={[0.0035, 0.0035, 0.08, 10]} />
            <meshStandardMaterial color="#0284c7" roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* 8. Amber Reagent Bottle (HCl) */}
      {heldItem.modelType === "bottle-amber" && (
        <group scale={[1.2, 1.2, 1.2]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.16, 16]} />
            <meshStandardMaterial color="#78350f" roughness={0.25} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.04, 14]} />
            <meshStandardMaterial color="#dc2626" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.052]}>
            <planeGeometry args={[0.06, 0.08]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* 9. Clear Reagent Bottle (NaOH) */}
      {heldItem.modelType === "bottle-clear" && (
        <group scale={[1.2, 1.2, 1.2]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.16, 16]} />
            <meshStandardMaterial
              color="#e2e8f0"
              transparent
              opacity={0.7}
              roughness={0.15}
              metalness={0.1}
            />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.04, 14]} />
            <meshStandardMaterial color="#0284c7" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.052]}>
            <planeGeometry args={[0.06, 0.08]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* 10. Small Dropper Bottle (Phenolphthalein / Methyl Orange) */}
      {heldItem.modelType === "dropper" && (
        <group scale={[1.4, 1.4, 1.4]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.1, 14]} />
            <meshStandardMaterial color="#92400e" roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <sphereGeometry args={[0.02, 12, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
        </group>
      )}

      {/* 11. Glass Funnel */}
      {heldItem.modelType === "funnel" && (
        <group scale={[1.3, 1.3, 1.3]}>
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
    </group>
  );
}
