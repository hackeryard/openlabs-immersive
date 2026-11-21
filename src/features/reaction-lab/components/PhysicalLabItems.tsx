"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { PhysicalLabItem } from "../data/physicalLabItems";

interface PhysicalLabItemsProps {
  items: PhysicalLabItem[];
  onPickupItem: (item: PhysicalLabItem) => void;
}

export function PhysicalLabItems({ items, onPickupItem }: PhysicalLabItemsProps) {
  return (
    <group>
      {items.map((item) => {
        if (item.isPickedUp) return null;

        return (
          <group
            key={item.id}
            position={item.currentPosition}
            rotation={item.rotation || [0, 0, 0]}
            userData={{
              isInteractable: true,
              id: item.id,
              name: item.name,
              category: item.category,
              actionPrompt: `Pick up ${item.name} [E]`,
              itemData: item,
            }}
          >
            {/* Interaction Hit Volume */}
            <mesh position={[0, 0.08, 0]} visible={false}>
              <boxGeometry args={[0.18, 0.28, 0.18]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>

            {/* 1. Amber Reagent Bottle */}
            {item.modelType === "bottle-amber" && (
              <group>
                <mesh position={[0, 0.08, 0]} castShadow>
                  <cylinderGeometry args={[0.045, 0.045, 0.16, 16]} />
                  <meshStandardMaterial color="#78350f" roughness={0.2} metalness={0.1} />
                </mesh>
                <mesh position={[0, 0.17, 0]}>
                  <cylinderGeometry args={[0.022, 0.026, 0.035, 14]} />
                  <meshStandardMaterial color={item.color || "#dc2626"} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.08, 0.047]}>
                  <planeGeometry args={[0.055, 0.08]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            )}

            {/* 2. Clear Solution Bottle */}
            {item.modelType === "bottle-clear" && (
              <group>
                <mesh position={[0, 0.08, 0]} castShadow>
                  <cylinderGeometry args={[0.045, 0.045, 0.16, 16]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.65} roughness={0.1} />
                </mesh>
                <mesh position={[0, 0.06, 0]}>
                  <cylinderGeometry args={[0.043, 0.043, 0.11, 14]} />
                  <meshStandardMaterial color={item.liquidColor || item.color || "#38bdf8"} transparent opacity={0.8} />
                </mesh>
                <mesh position={[0, 0.17, 0]}>
                  <cylinderGeometry args={[0.022, 0.026, 0.035, 14]} />
                  <meshStandardMaterial color={item.color || "#0284c7"} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.08, 0.047]}>
                  <planeGeometry args={[0.055, 0.08]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            )}

            {/* 3. Solid Element Specimen Jar */}
            {item.modelType === "element-jar" && (
              <group>
                <mesh position={[0, 0.06, 0]} castShadow>
                  <cylinderGeometry args={[0.048, 0.048, 0.12, 16]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.5} roughness={0.1} />
                </mesh>
                <mesh position={[0, 0.04, 0]}>
                  <cylinderGeometry args={[0.045, 0.045, 0.07, 14]} />
                  <meshStandardMaterial color={item.color || "#cbd5e1"} roughness={0.4} metalness={0.6} />
                </mesh>
                <mesh position={[0, 0.13, 0]}>
                  <cylinderGeometry args={[0.049, 0.049, 0.02, 16]} />
                  <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.8} />
                </mesh>
                <mesh position={[0, 0.06, 0.05]}>
                  <planeGeometry args={[0.06, 0.06]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            )}

            {/* 4. Conical Flask */}
            {item.modelType === "flask" && (
              <group>
                <mesh position={[0, 0.07, 0]} castShadow>
                  <cylinderGeometry args={[0.024, 0.07, 0.14, 16]} />
                  <meshStandardMaterial color="#bae6fd" transparent opacity={0.6} roughness={0.1} />
                </mesh>
                <mesh position={[0, 0.16, 0]}>
                  <cylinderGeometry args={[0.026, 0.024, 0.04, 14]} />
                  <meshStandardMaterial color="#bae6fd" transparent opacity={0.65} roughness={0.1} />
                </mesh>
              </group>
            )}

            {/* 5. Graduated Cylinder */}
            {item.modelType === "cylinder" && (
              <group>
                <mesh position={[0, 0.012, 0]}>
                  <cylinderGeometry args={[0.038, 0.042, 0.025, 6]} />
                  <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.14, 0]} castShadow>
                  <cylinderGeometry args={[0.018, 0.018, 0.25, 16]} />
                  <meshStandardMaterial color="#bae6fd" transparent opacity={0.65} roughness={0.1} />
                </mesh>
              </group>
            )}

            {/* 6. Wash Bottle */}
            {item.modelType === "wash-bottle" && (
              <group>
                <mesh position={[0, 0.09, 0]} castShadow>
                  <cylinderGeometry args={[0.04, 0.04, 0.18, 16]} />
                  <meshStandardMaterial color="#f8fafc" transparent opacity={0.85} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.19, 0]}>
                  <cylinderGeometry args={[0.022, 0.025, 0.025, 14]} />
                  <meshStandardMaterial color="#0284c7" roughness={0.3} />
                </mesh>
                <mesh position={[0.015, 0.22, 0]} rotation={[0, 0, -0.45]}>
                  <cylinderGeometry args={[0.0035, 0.0035, 0.08, 10]} />
                  <meshStandardMaterial color="#0284c7" roughness={0.3} />
                </mesh>
              </group>
            )}

            {/* 7. Dropper Bottle */}
            {item.modelType === "dropper" && (
              <group>
                <mesh position={[0, 0.05, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.1, 14]} />
                  <meshStandardMaterial color="#92400e" roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.12, 0]}>
                  <sphereGeometry args={[0.018, 12, 12]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.9} />
                </mesh>
              </group>
            )}

            {/* 8. Chemical Spatula */}
            {item.modelType === "spatula" && (
              <group rotation={[Math.PI / 2, 0, 0]}>
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.012, 0.22, 0.004]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.11, 0]}>
                  <boxGeometry args={[0.022, 0.05, 0.003]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
                </mesh>
              </group>
            )}

            {/* 9. Glass Stirring Rod */}
            {item.modelType === "stir-rod" && (
              <group rotation={[Math.PI / 2, 0, 0.2]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.004, 0.004, 0.28, 12]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.1} transparent opacity={0.85} />
                </mesh>
              </group>
            )}

            {/* 10. Watch Glass */}
            {item.modelType === "watch-glass" && (
              <group>
                <mesh position={[0, 0.01, 0]}>
                  <cylinderGeometry args={[0.06, 0.045, 0.015, 24]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.6} roughness={0.1} />
                </mesh>
              </group>
            )}

            {/* 11. Test Tube */}
            {item.modelType === "test-tube" && (
              <group position={[0, 0.08, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.012, 0.012, 0.16, 14]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.65} roughness={0.1} />
                </mesh>
                <mesh position={[0, -0.08, 0]}>
                  <sphereGeometry args={[0.012, 14, 14]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.65} roughness={0.1} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
}

