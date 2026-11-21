"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";
import { MultimeterMesh } from "./MultimeterMesh";
import { ElectrochemicalCellMesh } from "./ElectrochemicalCellMesh";

export function ElectrochemEnvironment() {
  // Department banner canvas texture
  const headerBannerTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1024, 256);

    ctx.fillStyle = "#10b981"; // Emerald green
    ctx.fillRect(0, 0, 1024, 16);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 1012, 244);

    ctx.fillStyle = "#059669";
    ctx.font = "bold 52px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ELECTROCHEMISTRY & VOLTAIC CELLS", 512, 90);

    ctx.fillStyle = "#334155";
    ctx.font = "600 28px sans-serif";
    ctx.fillText("Lab 103 • Galvanic Cells • Reduction Potentials • Nernst Dynamics", 512, 145);

    ctx.fillStyle = "#0284c7";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("● HIGH-PRECISION DIGITAL ELECTROMETRY ACTIVE", 512, 200);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group>
      {/* =========================================================================
          LIGHTING RIG (BRIGHT, MODERN HIGH-TECH CHEMICAL LABORATORY)
          ========================================================================= */}
      <ambientLight color="#ffffff" intensity={1.35} />
      <directionalLight position={[0, 4.8, 0]} intensity={1.8} color="#ffffff" castShadow />
      <directionalLight position={[4, 3.8, 3]} intensity={1.0} color="#f0fdf4" />
      <pointLight position={[0, 3.2, -0.6]} intensity={2.2} distance={10} color="#ffffff" />
      <pointLight position={[-3.5, 3.2, -0.6]} intensity={1.8} distance={8} color="#ffffff" />
      <pointLight position={[3.5, 3.2, 0]} intensity={1.8} distance={8} color="#ffffff" />

      {/* Overhead Fluorescent Luminaire Fixtures */}
      {[-3, 0, 3].map((xOffset) => (
        <group key={`ec-lum-${xOffset}`} position={[xOffset, 4.95, -0.6]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.0, 0.7]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight position={[0, -0.2, 0]} intensity={1.4} distance={8} color="#ffffff" />
        </group>
      ))}

      {/* ========================================================================= */}
      {/* 1. ROOM ARCHITECTURE & COLLIDERS                                         */}
      {/* ========================================================================= */}
      <RigidBody type="fixed" colliders={false}>
        {/* Floor */}
        <CuboidCollider args={[8, 0.1, 8]} position={[0, -0.1, 0]} />
        {/* North Wall */}
        <CuboidCollider args={[8, 3, 0.2]} position={[0, 3, -6]} />
        {/* South Wall (Open doorway at center X in [-1.2, 1.2]) */}
        <CuboidCollider args={[2.8, 3, 0.2]} position={[-4.0, 3, 6]} />
        <CuboidCollider args={[2.8, 3, 0.2]} position={[4.0, 3, 6]} />
        <CuboidCollider args={[1.2, 0.9, 0.2]} position={[0, 4.1, 6]} />
        {/* East Wall */}
        <CuboidCollider args={[0.2, 3, 8]} position={[6, 3, 0]} />
        {/* West Wall */}
        <CuboidCollider args={[0.2, 3, 8]} position={[-6, 3, 0]} />
      </RigidBody>

      {/* Floor Mesh (Crisp, clean off-white reflective epoxy) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.08} />
      </mesh>

      {/* Emerald Green Floor Guide Strip Leading to Workbench */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 2.5]}>
        <planeGeometry args={[0.3, 6.8]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* Walls (Bright modern architectural off-white panels) */}
      {/* North Wall */}
      <mesh position={[0, 2.5, -6]} receiveShadow>
        <planeGeometry args={[16, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {/* Overhead Lab Banner Sign */}
      <mesh position={[0, 3.6, -5.92]}>
        <planeGeometry args={[6.4, 1.6]} />
        {headerBannerTexture ? (
          <meshBasicMaterial map={headerBannerTexture} />
        ) : (
          <meshStandardMaterial color="#ffffff" />
        )}
      </mesh>

      {/* South Wall */}
      <mesh position={[0, 2.5, 6]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[16, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {/* East Wall */}
      <mesh position={[6, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[16, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {/* West Wall */}
      <mesh position={[-6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[16, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>

      {/* ========================================================================= */}
      {/* 2. CENTRAL WORKBENCH                                                      */}
      {/* ========================================================================= */}
      {/* Solid Workbench Collider: exactly at z=-0.6m, y from 0 to 0.94m */}
      <RigidBody type="fixed" colliders={false} position={[0, 0.47, -0.6]}>
        <CuboidCollider args={[1.6, 0.47, 0.65]} />
      </RigidBody>

      <group position={[0, 0, -0.6]}>
        {/* Bench Top (Heavy ceramic chemical-resistant surface) */}
        <mesh
          position={[0, 0.92, 0]}
          castShadow
          receiveShadow
          userData={{ id: "station-workbench", isInteractable: true, isPlacementSurface: true }}
        >
          <boxGeometry args={[3.2, 0.06, 1.3]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.1} />
        </mesh>

        {/* Bench Cabinet Legs & Frame */}
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[3.1, 0.88, 1.2]} />
          <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.3} />
        </mesh>
      </group>

      {/* ========================================================================= */}
      {/* 3. APPARATUS ON BENCH                                                     */}
      {/* ========================================================================= */}
      <MultimeterMesh position={[0, 0.952, -0.35]} />
      <ElectrochemicalCellMesh />

      {/* ========================================================================= */}
      {/* 4. EMERGENCY SAFETY STATION                                               */}
      {/* ========================================================================= */}
      <group
        position={[-5.4, 0, 0]}
        userData={{ id: "station-safety", name: "Emergency Safety Station", isInteractable: true }}
      >
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[0.5, 1.2, 0.5]} position={[0, 1.2, 0]} />
        </RigidBody>

        {/* Safety Station Pillar */}
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[0.4, 2.2, 0.3]} />
          <meshStandardMaterial color="#15803d" roughness={0.4} />
        </mesh>

        {/* Eyewash Bowl */}
        <mesh position={[0, 0.95, 0.22]}>
          <cylinderGeometry args={[0.16, 0.12, 0.12, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.4} />
        </mesh>

        {/* Emergency Signboard */}
        <mesh position={[0, 2.0, 0.16]}>
          <boxGeometry args={[0.34, 0.2, 0.02]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* ========================================================================= */}
      {/* 5. EXIT DOORWAY LEADING BACK TO CHEMISTRY CORRIDOR                        */}
      {/* ========================================================================= */}
      <group
        position={[0, 0, 5.9]}
        userData={{
          id: "door-exit",
          name: "Exit to Chemistry Hallway",
          isInteractable: true,
          actionPrompt: "Exit to Chemistry Hallway [E]",
        }}
      >
        {/* Generous Raycast Hit Volume spanning full doorway */}
        <mesh position={[0, 1.6, 0]} visible={false}>
          <boxGeometry args={[2.4, 3.1, 0.4]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>

        {/* Door Frame Posts (Dark Slate / Aluminum) */}
        <mesh position={[-1.2, 1.6, 0]}>
          <boxGeometry args={[0.15, 3.2, 0.25]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[1.2, 1.6, 0]}>
          <boxGeometry args={[0.15, 3.2, 0.25]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 3.15, 0]}>
          <boxGeometry args={[2.55, 0.15, 0.25]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Double Glass Door Panels */}
        <mesh position={[-0.58, 1.5, 0]}>
          <boxGeometry args={[1.05, 2.9, 0.06]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            transmission={0.85}
            transparent
            opacity={0.5}
            roughness={0.15}
            ior={1.45}
          />
        </mesh>
        <mesh position={[0.58, 1.5, 0]}>
          <boxGeometry args={[1.05, 2.9, 0.06]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            transmission={0.85}
            transparent
            opacity={0.5}
            roughness={0.15}
            ior={1.45}
          />
        </mesh>

        {/* Chrome Door Handles */}
        <mesh position={[-0.08, 1.4, 0.06]}>
          <cylinderGeometry args={[0.018, 0.018, 0.6, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0.08, 1.4, 0.06]}>
          <cylinderGeometry args={[0.018, 0.018, 0.6, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Exit Sign Header */}
        <mesh position={[0, 3.4, -0.05]}>
          <boxGeometry args={[1.6, 0.35, 0.06]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        {/* Green Illuminated EXIT Sign Surface */}
        <mesh position={[0, 3.4, 0.01]}>
          <planeGeometry args={[1.4, 0.25]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>

        {/* Green Safety Status Beacon */}
        <mesh position={[0, 3.7, 0.06]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <pointLight position={[0, 3.7, 0.2]} color="#10b981" intensity={1.8} distance={6} />

        {/* Floor Guide Line */}
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[2.3, 0.02, 0.4]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
      </group>
    </group>
  );
}

