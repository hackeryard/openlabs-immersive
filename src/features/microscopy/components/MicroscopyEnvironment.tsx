"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";
import { ResearchMicroscopeMesh } from "./ResearchMicroscopeMesh";
import { SlideTrayMesh } from "./SlideTrayMesh";
import { EyepieceMonitorMesh } from "./EyepieceMonitorMesh";
import { ReagentDropperMesh } from "./ReagentDropperMesh";

export function MicroscopyEnvironment() {
  // Exit Transom Sign Canvas
  const exitSignTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 512, 160);

    ctx.fillStyle = "#10b981";
    ctx.fillRect(0, 0, 512, 14);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 152);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BIOLOGY CORRIDOR EXIT", 256, 52);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("Department of Biology", 256, 92);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("● WALK THROUGH TO EXIT", 256, 130);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group>
      {/* ========================================================
          1. BRIGHT LUMINESCENT LIGHTING RIG (Rule: ambientLight 1.35)
         ======================================================== */}
      <ambientLight intensity={1.35} />
      <directionalLight
        position={[6, 12, 6]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-6, 10, -6]} intensity={0.9} />
      <pointLight position={[0, 3.2, 0]} intensity={1.4} distance={8} color="#ecfdf5" />

      {/* Bench Focus Spotlights */}
      <spotLight
        position={[0, 2.5, 0.4]}
        target-position={[0, 0.95, 0]}
        intensity={1.8}
        angle={0.6}
        penumbra={0.5}
        color="#ffffff"
      />

      {/* ========================================================
          2. STRUCTURAL RAPIER FIXED COLLIDERS
         ======================================================== */}
      <RigidBody type="fixed" colliders={false}>
        {/* Floor */}
        <CuboidCollider args={[8.0, 0.2, 8.0]} position={[0, -0.2, 0]} />

        {/* High Ceiling */}
        <CuboidCollider args={[8.0, 0.2, 8.0]} position={[0, 4.2, 0]} />

        {/* North Wall (Back) */}
        <CuboidCollider args={[8.0, 2.2, 0.3]} position={[0, 2.0, -5.0]} />

        {/* East Wall */}
        <CuboidCollider args={[0.3, 2.2, 8.0]} position={[5.0, 2.0, 0]} />

        {/* West Wall */}
        <CuboidCollider args={[0.3, 2.2, 8.0]} position={[-5.0, 2.0, 0]} />

        {/* South Wall with Portal Opening for Door */}
        <CuboidCollider args={[2.8, 2.2, 0.3]} position={[-3.2, 2.0, 5.0]} />
        <CuboidCollider args={[2.8, 2.2, 0.3]} position={[3.2, 2.0, 5.0]} />

        {/* Heavy Granite Lab Bench Collider */}
        <CuboidCollider args={[1.5, 0.5, 0.7]} position={[0, 0.48, 0]} />
      </RigidBody>

      {/* ========================================================
          3. ROOM SURFACES: FLOOR, CEILING & CLEAN ROOM WALLS
         ======================================================== */}
      {/* Polished Epoxy Lab Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.16} metalness={0.08} />
      </mesh>

      {/* Safety demarcation border around workstation */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[1.7, 1.85, 32]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* White Cleanroom Walls */}
      <mesh position={[0, 2.0, -4.9]}>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[4.9, 2.0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[-4.9, 2.0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>

      {/* Ceiling with recessed cleanroom LED troffers */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.98, 0]}>
        <boxGeometry args={[3.0, 0.04, 1.4]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* ========================================================
          4. CENTRAL LABORATORY BENCH
         ======================================================== */}
      {/* Heavy Steel Bench Frame */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.9, 1.3]} />
        <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Polished Black Granite Bench Surface */}
      <mesh position={[0, 0.925, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.9, 0.05, 1.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.85} />
      </mesh>
      {/* Bright Green Anti-Static Bench Edge Trim */}
      <mesh position={[0, 0.925, 0.702]}>
        <boxGeometry args={[2.92, 0.02, 0.01]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* Upper Reagent Shelf above Bench */}
      <mesh position={[0, 1.6, -0.45]} castShadow>
        <boxGeometry args={[2.7, 0.03, 0.35]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} metalness={0.5} />
      </mesh>
      {/* Shelf Supports */}
      <mesh position={[-1.2, 1.25, -0.45]}>
        <cylinderGeometry args={[0.02, 0.02, 0.7, 16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} />
      </mesh>
      <mesh position={[1.2, 1.25, -0.45]}>
        <cylinderGeometry args={[0.02, 0.02, 0.7, 16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} />
      </mesh>

      {/* Laboratory Glassware on Upper Shelf */}
      <group position={[-0.7, 1.72, -0.45]}>
        <mesh>
          <cylinderGeometry args={[0.04, 0.06, 0.16, 20]} />
          <meshStandardMaterial color="#dbeafe" roughness={0.1} metalness={0.2} transparent opacity={0.6} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.038, 0.058, 0.1, 20]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
      </group>
      <group position={[0.7, 1.72, -0.45]}>
        <mesh>
          <cylinderGeometry args={[0.04, 0.06, 0.16, 20]} />
          <meshStandardMaterial color="#dbeafe" roughness={0.1} metalness={0.2} transparent opacity={0.6} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.038, 0.058, 0.1, 20]} />
          <meshBasicMaterial color="#06b6d4" />
        </mesh>
      </group>

      {/* ========================================================
          5. 3D MICROSCOPY APPARATUS ON BENCH
         ======================================================== */}
      {/* Main Research Microscope */}
      <ResearchMicroscopeMesh position={[0, 0.95, 0.05]} />

      {/* Slide Tray */}
      <SlideTrayMesh position={[-0.65, 0.95, 0.12]} />

      {/* Live Eyepiece Display Monitor */}
      <EyepieceMonitorMesh position={[0.75, 1.25, 0.02]} />

      {/* Stains & Dropper Bottles */}
      <ReagentDropperMesh position={[-0.22, 0.95, -0.25]} />

      {/* ========================================================
          6. EXIT PORTAL DOOR (Back to /biology Corridor)
         ======================================================== */}
      <group position={[0, 0, 4.8]} rotation={[0, Math.PI, 0]}>
        {/* Door Frame */}
        <mesh position={[-1.3, 1.6, 0]}>
          <boxGeometry args={[0.2, 3.2, 0.35]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[1.3, 1.6, 0]}>
          <boxGeometry args={[0.2, 3.2, 0.35]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[0, 3.2, 0]}>
          <boxGeometry args={[2.8, 0.25, 0.35]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.5} />
        </mesh>

        {/* Transom Sign */}
        <mesh position={[0, 3.65, 0.05]}>
          <planeGeometry args={[2.4, 0.7]} />
          {exitSignTexture ? (
            <meshBasicMaterial map={exitSignTexture} />
          ) : (
            <meshStandardMaterial color="#ffffff" />
          )}
        </mesh>

        {/* Threshold Green Glow Beacon */}
        <mesh position={[0, 3.12, 0.18]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <pointLight position={[0, 3.12, 0.35]} color="#10b981" intensity={2.0} distance={5} />

        {/* Frosted Glass Panels */}
        <mesh position={[-0.55, 1.45, 0]}>
          <boxGeometry args={[1.05, 2.9, 0.06]} />
          <meshStandardMaterial color="#ecfdf5" roughness={0.15} metalness={0.8} transparent opacity={0.35} />
        </mesh>
        <mesh position={[0.55, 1.45, 0]}>
          <boxGeometry args={[1.05, 2.9, 0.06]} />
          <meshStandardMaterial color="#ecfdf5" roughness={0.15} metalness={0.8} transparent opacity={0.35} />
        </mesh>
      </group>
    </group>
  );
}

