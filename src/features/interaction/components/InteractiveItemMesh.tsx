"use client";

import React, { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { InteractableObject } from "../types";
import { useInteractionStore } from "../store/useInteractionStore";
import { useSimulationStore } from "@/features/simulation/store/useSimulationStore";

/**
 * Animated falling liquid droplets when burette stopcock is open
 */
function FallingDroplets({ isFlowing }: { isFlowing: boolean }) {
  const d1 = useRef<THREE.Mesh>(null);
  const d2 = useRef<THREE.Mesh>(null);
  const d3 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!isFlowing) return;
    const t = state.clock.elapsedTime * 6;
    const p1 = t % 1;
    const p2 = (t + 0.33) % 1;
    const p3 = (t + 0.66) % 1;

    if (d1.current) d1.current.position.y = -0.01 - p1 * 0.28;
    if (d2.current) d2.current.position.y = -0.01 - p2 * 0.28;
    if (d3.current) d3.current.position.y = -0.01 - p3 * 0.28;
  });

  if (!isFlowing) return null;

  return (
    <group>
      <mesh ref={d1} position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.0035, 8, 8]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.85} roughness={0.1} />
      </mesh>
      <mesh ref={d2} position={[0, -0.10, 0]}>
        <sphereGeometry args={[0.0035, 8, 8]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.85} roughness={0.1} />
      </mesh>
      <mesh ref={d3} position={[0, -0.18, 0]}>
        <sphereGeometry args={[0.0035, 8, 8]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.85} roughness={0.1} />
      </mesh>
    </group>
  );
}

/**
 * Dynamic swirling liquid mesh inside conical flask
 */
function SwirlingFlaskLiquid({
  volume,
  color,
  opacity,
  isSwirling,
}: {
  volume: number;
  color: string;
  opacity: number;
  isSwirling: boolean;
}) {
  const liquidRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!liquidRef.current) return;
    if (isSwirling) {
      const wobble = Math.sin(state.clock.elapsedTime * 12) * 0.012;
      liquidRef.current.scale.set(1 + wobble, 1, 1 - wobble);
    } else {
      liquidRef.current.scale.set(1, 1, 1);
    }
  });

  const liquidHeight = Math.max(0.012, Math.min(0.12, (volume / 250.0) * 0.12));

  return (
    <mesh ref={liquidRef} position={[0, 0.01 + liquidHeight / 2, 0]}>
      <cylinderGeometry args={[0.045, 0.086, liquidHeight, 18]} />
      <meshStandardMaterial
        color={color || "#e0f2fe"}
        transparent
        opacity={opacity || 0.7}
        roughness={0.1}
      />
    </mesh>
  );
}

interface InteractiveItemMeshProps {
  object: InteractableObject;
}

export function InteractiveItemMesh({ object }: InteractiveItemMeshProps) {
  const meshRef = useRef<THREE.Group>(null);
  const targetedObject = useInteractionStore((s) => s.targetedObject);
  const heldItem = useInteractionStore((s) => s.heldItem);
  const mixture = useSimulationStore((s) => s.vesselMixtures[object.id]);
  const isStopcockOpen = useSimulationStore((s) => s.isStopcockOpen);

  const isTargeted = targetedObject?.id === object.id;
  const isHeld = heldItem?.id === object.id || object.isHeld;

  // Pulse effect when targeted
  useFrame((state) => {
    if (!meshRef.current) return;
    if (isTargeted) {
      const pulse = Math.sin(state.clock.elapsedTime * 4) * 0.04 + 1.04;
      meshRef.current.scale.set(pulse, pulse, pulse);
    } else {
      meshRef.current.scale.set(1, 1, 1);
    }
  });

  // Dynamic position sync whenever object position coordinates change
  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.position.set(object.position[0], object.position[1], object.position[2]);
    }
  }, [object.position]);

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
      {/* =====================================================================
          1. BURETTE RETORT STAND (Heavy Base + Chrome Rod + Clamp)
          ===================================================================== */}
      {modelType === "burette-stand" && (
        <group>
          {/* Heavy rectangular cast-iron base */}
          <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 0.03, 0.32]} />
            <meshStandardMaterial
              color="#1e293b"
              roughness={0.8}
              metalness={0.7}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.35 : 0}
            />
          </mesh>

          {/* White porcelain / ceramic contrast tile on the base */}
          <mesh position={[0, 0.032, 0.04]}>
            <boxGeometry args={[0.15, 0.005, 0.16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.2} />
          </mesh>

          {/* Vertical stainless steel support rod */}
          <mesh position={[0, 0.45, -0.1]}>
            <cylinderGeometry args={[0.008, 0.008, 0.9, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
          </mesh>

          {/* Boss-head clamp holder bracket */}
          <mesh position={[0, 0.6, -0.05]}>
            <boxGeometry args={[0.03, 0.04, 0.1]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.4} />
          </mesh>

          {/* Burette Clamp Prong Jaws with red rubber sleeve */}
          <mesh position={[0, 0.6, 0.02]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.018, 0.006, 12, 24, Math.PI * 1.5]} />
            <meshStandardMaterial color="#dc2626" roughness={0.5} />
          </mesh>

          {/* Invisible target volume for effortless raycasting */}
          <mesh position={[0, 0.45, 0]} visible={false}>
            <boxGeometry args={[0.35, 0.95, 0.35]} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          2. 50 mL PRECISION GLASS BURETTE
          ===================================================================== */}
      {modelType === "burette" && (
        <group>
          {/* Invisible target volume for effortless raycasting */}
          <mesh position={[0, 0.35, 0]} visible={false}>
            <cylinderGeometry args={[0.06, 0.06, 0.75, 8]} />
          </mesh>

          {/* Dynamic liquid column inside burette */}
          {mixture && mixture.volume > 0 && (
            <mesh position={[0, 0.08 + Math.min(0.6, (mixture.volume / 50.0) * 0.6) / 2, 0]}>
              <cylinderGeometry
                args={[0.009, 0.009, Math.max(0.01, Math.min(0.6, (mixture.volume / 50.0) * 0.6)), 16]}
              />
              <meshStandardMaterial
                color={mixture.color || "#e0f2fe"}
                transparent
                opacity={mixture.opacity || 0.6}
              />
            </mesh>
          )}

          {/* Animated liquid droplets flowing when stopcock is open */}
          <FallingDroplets isFlowing={isStopcockOpen} />

          {/* Graduated glass column */}
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.7, 16]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent
              opacity={0.65}
              roughness={0.1}
              metalness={0.1}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.4 : 0}
            />
          </mesh>

          {/* PTFE rotary stopcock valve block */}
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[0.035, 0.025, 0.025]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>

          {/* Stopcock red handle */}
          <mesh
            position={[0.022, 0.06, 0]}
            rotation={[0, 0, isStopcockOpen ? 0 : Math.PI / 2]}
          >
            <cylinderGeometry args={[0.006, 0.006, 0.03, 12]} />
            <meshStandardMaterial color="#ef4444" roughness={0.3} />
          </mesh>

          {/* Precision tapered capillary jet delivery tip */}
          <mesh position={[0, 0.02, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.008, 0.05, 12]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.7} roughness={0.1} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          3. 250 mL CONICAL (ERLENMEYER) FLASK
          ===================================================================== */}
      {modelType === "flask" && (
        <group>
          {/* Invisible target volume for effortless raycasting */}
          <mesh position={[0, 0.1, 0]} visible={false}>
            <cylinderGeometry args={[0.11, 0.11, 0.22, 8]} />
          </mesh>

          {/* Dynamic swirling liquid in conical flask */}
          {mixture && mixture.volume > 0 && (
            <SwirlingFlaskLiquid
              volume={mixture.volume}
              color={mixture.color}
              opacity={mixture.opacity}
              isSwirling={isStopcockOpen}
            />
          )}

          {/* Conical vessel body */}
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
          {/* Narrow neck & reinforced lip rim */}
          <mesh position={[0, 0.19, 0]}>
            <cylinderGeometry args={[0.032, 0.03, 0.03, 16]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.7} roughness={0.1} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          4. BOROSILICATE GLASS BEAKER (100 mL / 250 mL)
          ===================================================================== */}
      {modelType === "beaker" && (
        <group>
          {/* Dynamic liquid in beaker */}
          {mixture && mixture.volume > 0 && (
            <mesh
              position={[
                0,
                0.01 + Math.min(0.11, (mixture.volume / (object.id.includes("250") ? 250 : 100)) * 0.11) / 2,
                0,
              ]}
            >
              <cylinderGeometry
                args={[
                  0.048,
                  0.048,
                  Math.max(0.01, Math.min(0.11, (mixture.volume / (object.id.includes("250") ? 250 : 100)) * 0.11)),
                  18,
                ]}
              />
              <meshStandardMaterial
                color={mixture.color || "#e0f2fe"}
                transparent
                opacity={mixture.opacity || 0.65}
              />
            </mesh>
          )}

          <mesh position={[0, 0.07, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.052, 0.14, 18]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent
              opacity={0.6}
              roughness={0.1}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.35 : 0}
            />
          </mesh>
          {/* Beaker pour lip */}
          <mesh position={[0.045, 0.138, 0]} rotation={[0, 0, -0.4]}>
            <cylinderGeometry args={[0.012, 0.018, 0.015, 8]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.7} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          5. 50 mL GRADUATED MEASURING CYLINDER
          ===================================================================== */}
      {modelType === "cylinder" && (
        <group>
          {/* Dynamic liquid in cylinder */}
          {mixture && mixture.volume > 0 && (
            <mesh
              position={[
                0,
                0.03 + Math.min(0.24, (mixture.volume / 50.0) * 0.24) / 2,
                0,
              ]}
            >
              <cylinderGeometry
                args={[
                  0.019,
                  0.019,
                  Math.max(0.01, Math.min(0.24, (mixture.volume / 50.0) * 0.24)),
                  16,
                ]}
              />
              <meshStandardMaterial
                color={mixture.color || "#bae6fd"}
                transparent
                opacity={mixture.opacity || 0.65}
              />
            </mesh>
          )}

          {/* Hexagonal anti-roll base */}
          <mesh position={[0, 0.015, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.05, 0.03, 6]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
          </mesh>
          {/* Tall graduated cylinder column */}
          <mesh position={[0, 0.17, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.3, 16]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.65}
              roughness={0.1}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.35 : 0}
            />
          </mesh>
          {/* Pour spout rim */}
          <mesh position={[0.018, 0.318, 0]} rotation={[0, 0, -0.3]}>
            <cylinderGeometry args={[0.008, 0.012, 0.012, 8]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.7} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          6. 25 mL VOLUMETRIC TRANSFER PIPETTE & BULB
          ===================================================================== */}
      {modelType === "pipette" && (
        <group>
          {/* Lower glass stem */}
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.24, 12]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent
              opacity={0.7}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.35 : 0}
            />
          </mesh>
          {/* Central calibrated expansion bulb */}
          <mesh position={[0, 0.28, 0]}>
            <sphereGeometry args={[0.022, 14, 14]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.7} />
          </mesh>
          {/* Upper pipette stem with calibration mark */}
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.22, 12]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.7} />
          </mesh>
          {/* Red rubber 3-valve pipette filler bulb */}
          <mesh position={[0, 0.56, 0]}>
            <sphereGeometry args={[0.03, 14, 14]} />
            <meshStandardMaterial color="#dc2626" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          7. TEST TUBE RACK WITH 6 TUBES
          ===================================================================== */}
      {modelType === "test-tubes" && (
        <group>
          {/* Acrylic rack base and tier plates */}
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[0.26, 0.015, 0.09]} />
            <meshStandardMaterial color="#475569" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.26, 0.01, 0.09]} />
            <meshStandardMaterial color="#475569" roughness={0.5} />
          </mesh>
          {/* 6 Glass test tubes */}
          {[-0.1, -0.06, -0.02, 0.02, 0.06, 0.1].map((xOffset, idx) => (
            <group key={idx} position={[xOffset, 0.08, 0]}>
              <mesh>
                <cylinderGeometry args={[0.01, 0.01, 0.14, 12]} />
                <meshStandardMaterial
                  color="#e0f2fe"
                  transparent
                  opacity={0.65}
                  roughness={0.1}
                  emissive={isTargeted ? "#10b981" : "#000000"}
                  emissiveIntensity={isTargeted ? 0.35 : 0}
                />
              </mesh>
              {/* Rounded hemisphere bottom */}
              <mesh position={[0, -0.07, 0]}>
                <sphereGeometry args={[0.01, 12, 12]} />
                <meshStandardMaterial color="#e0f2fe" transparent opacity={0.65} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* =====================================================================
          8. GLASS STIRRING ROD
          ===================================================================== */}
      {modelType === "stir-rod" && (
        <group rotation={[0, 0, 0.2]}>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.24, 12]} />
            <meshStandardMaterial
              color="#f8fafc"
              roughness={0.1}
              metalness={0.2}
              transparent
              opacity={0.8}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.4 : 0}
            />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          9. DEIONIZED WATER WASH BOTTLE
          ===================================================================== */}
      {modelType === "wash-bottle" && (
        <group>
          {/* Translucent squeeze bottle body */}
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 0.22, 16]} />
            <meshStandardMaterial
              color="#f1f5f9"
              transparent
              opacity={0.85}
              roughness={0.4}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.35 : 0}
            />
          </mesh>
          {/* Blue screw cap */}
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.025, 0.028, 0.03, 14]} />
            <meshStandardMaterial color="#0284c7" roughness={0.3} />
          </mesh>
          {/* Curved wash spout delivery tube */}
          <mesh position={[0.02, 0.28, 0]} rotation={[0, 0, -0.5]}>
            <cylinderGeometry args={[0.004, 0.004, 0.09, 10]} />
            <meshStandardMaterial color="#0284c7" roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          10. AMBER CHEMICAL BOTTLE (HCl Reagent)
          ===================================================================== */}
      {modelType === "bottle-amber" && (
        <group>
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
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.035, 0.04, 0.05, 16]} />
            <meshStandardMaterial color="#dc2626" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.1, 0.071]}>
            <planeGeometry args={[0.08, 0.1]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          11. CLEAR CHEMICAL BOTTLE (NaOH Analyte)
          ===================================================================== */}
      {modelType === "bottle-clear" && (
        <group>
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
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.035, 0.04, 0.05, 16]} />
            <meshStandardMaterial color="#0284c7" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.1, 0.071]}>
            <planeGeometry args={[0.08, 0.1]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          12. DROPPER BOTTLE (Phenolphthalein / Methyl Orange)
          ===================================================================== */}
      {modelType === "dropper" && (
        <group>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.12, 16]} />
            <meshStandardMaterial
              color="#92400e"
              roughness={0.2}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.4 : 0}
            />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          13. 50 mm BOROSILICATE GLASS FUNNEL
          ===================================================================== */}
      {modelType === "funnel" && (
        <group>
          {/* Upper conical funnel cup */}
          <mesh position={[0, 0.045, 0]} castShadow>
            <coneGeometry args={[0.042, 0.05, 18, 1, true]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent
              opacity={0.65}
              roughness={0.1}
              metalness={0.1}
              side={THREE.DoubleSide}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.35 : 0}
            />
          </mesh>
          {/* Narrow stem delivery tube */}
          <mesh position={[0, -0.012, 0]}>
            <cylinderGeometry args={[0.005, 0.004, 0.05, 16]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.7} roughness={0.1} />
          </mesh>
          {/* Rim ring */}
          <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.042, 0.002, 8, 24]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.75} roughness={0.1} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          14. WHITE CONTRAST CERAMIC TILE
          ===================================================================== */}
      {modelType === "white-tile" && (
        <group>
          <mesh position={[0, 0.006, 0]} receiveShadow>
            <boxGeometry args={[0.18, 0.012, 0.18]} />
            <meshStandardMaterial
              color="#ffffff"
              roughness={0.15}
              metalness={0.05}
              emissive={isTargeted ? "#10b981" : "#000000"}
              emissiveIntensity={isTargeted ? 0.3 : 0}
            />
          </mesh>
          {/* Subtle beveled top plate */}
          <mesh position={[0, 0.012, 0]}>
            <boxGeometry args={[0.17, 0.002, 0.17]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.1} metalness={0.08} />
          </mesh>
        </group>
      )}
    </group>
  );
}
