"use client";

import React from "react";

export function InductionBenchMesh() {
  return (
    <group position={[0, 0, 0]}>
      {/* 4 Heavy Steel Legs */}
      {[
        [-0.9, 0.45, -0.5],
        [0.9, 0.45, -0.5],
        [-0.9, 0.45, 0.5],
        [0.9, 0.45, 0.5],
      ].map(([px, py, pz], idx) => (
        <group key={`ind-leg-${idx}`} position={[px, py, pz]}>
          <mesh>
            <cylinderGeometry args={[0.05, 0.06, 0.9, 16]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <cylinderGeometry args={[0.07, 0.08, 0.04, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Main Benchtop (Dark Hardwood Lab Surface) */}
      <mesh position={[0, 0.92, 0]}>
        <boxGeometry args={[2.0, 0.08, 1.2]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.3} />
      </mesh>

      {/* Surface Insulated Workmat Plate */}
      <mesh position={[0, 0.965, 0]}>
        <boxGeometry args={[1.92, 0.01, 1.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} />
      </mesh>

      {/* Red & Black Banana Binding Post Terminals */}
      <group position={[-0.45, 0.98, 0.35]}>
        <mesh position={[-0.04, 0.02, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.04, 16]} />
          <meshStandardMaterial color="#dc2626" metalness={0.7} />
        </mesh>
        <mesh position={[0.04, 0.02, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.04, 16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

