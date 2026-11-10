"use client";

import React from "react";

export function OpticalBenchMesh() {
  return (
    <group position={[0, 0, 0]}>
      {/* ========================================================
          1. OPTICAL TABLE FOUNDATION & ANTI-VIBRATION LEGS
         ======================================================== */}
      {/* 4 Heavy Steel Legs */}
      {[
        [-0.7, 0.45, -0.6],
        [0.7, 0.45, -0.6],
        [-0.7, 0.45, 2.6],
        [0.7, 0.45, 2.6],
      ].map(([px, py, pz], idx) => (
        <group key={`bench-leg-${idx}`} position={[px, py, pz]}>
          <mesh>
            <cylinderGeometry args={[0.06, 0.07, 0.9, 16]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Rubber leveling foot pad */}
          <mesh position={[0, -0.45, 0]}>
            <cylinderGeometry args={[0.08, 0.09, 0.04, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Main Tabletop Anodized Breadboard Plate */}
      <mesh position={[0, 0.92, 1.0]}>
        <boxGeometry args={[1.6, 0.1, 3.4]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Breadboard Aluminum Surface Rim */}
      <mesh position={[0, 0.975, 1.0]}>
        <boxGeometry args={[1.56, 0.01, 3.36]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Grid of tapped holes indication (decorative laser-etched matrix) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.982, 1.0]}>
        <planeGeometry args={[1.4, 3.2]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* ========================================================
          2. PRECISION OPTICAL RAILS (DUAL CHROME RODS)
         ======================================================== */}
      {/* Left Rail */}
      <mesh position={[-0.15, 1.02, 1.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 2.8, 16]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.95} roughness={0.08} />
      </mesh>
      {/* Right Rail */}
      <mesh position={[0.15, 1.02, 1.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 2.8, 16]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.95} roughness={0.08} />
      </mesh>

      {/* Rail End Clamps */}
      <mesh position={[0, 1.02, -0.3]}>
        <boxGeometry args={[0.38, 0.04, 0.06]} />
        <meshStandardMaterial color="#475569" metalness={0.7} />
      </mesh>
      <mesh position={[0, 1.02, 2.5]}>
        <boxGeometry args={[0.38, 0.04, 0.06]} />
        <meshStandardMaterial color="#475569" metalness={0.7} />
      </mesh>
    </group>
  );
}

