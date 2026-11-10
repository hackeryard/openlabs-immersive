"use client";

import React from "react";
import { useMicroscopyStore } from "../store/useMicroscopyStore";
import { SPECIMEN_SLIDES } from "../data/microscopyData";

export function SlideTrayMesh({ position = [-0.48, 0.95, 0.05] }: { position?: [number, number, number] }) {
  const currentSpecimenId = useMicroscopyStore((s) => s.params.specimenId);
  const setSpecimen = useMicroscopyStore((s) => s.setSpecimen);

  return (
    <group position={position}>
      {/* Acrylic Slide Tray Base */}
      <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.025, 0.32]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
      </mesh>
      {/* Green Neon Trim */}
      <mesh position={[0, 0.028, 0]}>
        <boxGeometry args={[0.25, 0.004, 0.31]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* Slide slots & Glass Slides */}
      {SPECIMEN_SLIDES.map((slide, idx) => {
        const isSelected = slide.id === currentSpecimenId;
        const z = -0.1 + idx * 0.065;

        return (
          <group
            key={slide.id}
            position={[0, 0.038, z]}
            onClick={(e) => {
              e.stopPropagation();
              setSpecimen(slide.id);
            }}
          >
            {/* Slide Glass Slab */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.18, 0.006, 0.045]} />
              <meshStandardMaterial
                color={isSelected ? "#ecfdf5" : "#e0f2fe"}
                roughness={0.1}
                metalness={0.1}
                transparent
                opacity={0.8}
              />
            </mesh>

            {/* Specimen Stained Specimen Spot in Center */}
            <mesh position={[-0.01, 0.004, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.001, 16]} />
              <meshBasicMaterial
                color={
                  slide.id === "onion_epidermis"
                    ? "#854d0e"
                    : slide.id === "cheek_epithelial"
                    ? "#2563eb"
                    : slide.id === "elodea_leaf"
                    ? "#16a34a"
                    : "#e11d48"
                }
              />
            </mesh>

            {/* White frosted label strip on left */}
            <mesh position={[0.06, 0.004, 0]}>
              <boxGeometry args={[0.045, 0.001, 0.042]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>

            {/* Selection highlight glow */}
            {isSelected && (
              <mesh position={[0, 0.008, 0]}>
                <boxGeometry args={[0.19, 0.002, 0.05]} />
                <meshBasicMaterial color="#10b981" wireframe />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

