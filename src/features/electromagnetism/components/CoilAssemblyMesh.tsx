"use client";

import React from "react";
import { useElectromagnetismStore } from "../store/useElectromagnetismStore";

export function CoilAssemblyMesh() {
  const coil = useElectromagnetismStore((s) => s.params.coil);
  const hasIronCore = useElectromagnetismStore((s) => s.params.hasIronCore);
  const mode = useElectromagnetismStore((s) => s.params.mode);

  const is500Turns = coil.turns === 500;
  const windingThickness = is500Turns ? 0.055 : 0.038;

  // Coil is active primarily in bar_magnet mode
  const coilVisible = mode === "bar_magnet";

  if (!coilVisible) return null;

  return (
    <group position={[-0.2, 0.98, 0]}>
      {/* Wooden Mounting Stand Base */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.22, 0.04, 0.28]} />
        <meshStandardMaterial color="#78350f" roughness={0.6} />
      </mesh>

      {/* Spool Acrylic Flanges (Front & Back) */}
      <mesh position={[0, 0.1, -0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.012, 24]} />
        <meshStandardMaterial color="#cbd5e1" transparent opacity={0.5} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.1, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.012, 24]} />
        <meshStandardMaterial color="#cbd5e1" transparent opacity={0.5} roughness={0.1} />
      </mesh>

      {/* Central Acrylic Hollow Core Tube */}
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.18, 24]} />
        <meshStandardMaterial color="#94a3b8" transparent opacity={0.4} />
      </mesh>

      {/* Copper Wire Windings (Cylinder wrapped around core) */}
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.032 + windingThickness, 0.032 + windingThickness, 0.165, 32]} />
        <meshStandardMaterial
          color="#d97706"
          emissive="#b45309"
          emissiveIntensity={0.2}
          metalness={0.85}
          roughness={0.25}
        />
      </mesh>

      {/* Laminated Soft Iron Core Cylinder */}
      {/* If inserted: sits inside coil center. If retracted: sits on side cradle */}
      {hasIronCore ? (
        <group position={[0, 0.1, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.24, 24]} />
            <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.15} />
          </mesh>
          {/* Iron Core Grip Handle */}
          <mesh position={[0, 0, 0.13]}>
            <cylinderGeometry args={[0.03, 0.03, 0.02, 16]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
        </group>
      ) : (
        /* Retracted Iron Core sitting on bench */
        <group position={[0.22, 0.03, 0.0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.24, 24]} />
            <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0, 0.13]}>
            <cylinderGeometry args={[0.03, 0.03, 0.02, 16]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
        </group>
      )}

      {/* Connecting Wire Leads running to instrument terminals */}
      <mesh position={[-0.08, 0.06, 0.1]}>
        <boxGeometry args={[0.006, 0.08, 0.006]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
      <mesh position={[0.08, 0.06, 0.1]}>
        <boxGeometry args={[0.006, 0.08, 0.006]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

