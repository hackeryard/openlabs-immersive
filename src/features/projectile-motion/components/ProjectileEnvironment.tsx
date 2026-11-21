"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";

export function ProjectileEnvironment() {
  // Exit Sign Canvas Texture
  const exitSignTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 512, 160);

    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 148);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 56px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("EXIT", 256, 75);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("TO PHYSICS CORRIDOR", 256, 125);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Department Wall Banner
  const hangarBannerTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1024, 256);

    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(0, 0, 1024, 16);
    ctx.fillRect(0, 240, 1024, 16);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 44px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LAB 201 • HIGH-BAY BALLISTICS RANGE", 512, 95);

    ctx.fillStyle = "#64748b";
    ctx.font = "600 24px sans-serif";
    ctx.fillText("NEWTONIAN TRAJECTORY DYNAMICS • AERODYNAMIC DRAG • GRAVITATION", 512, 160);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("RANGE CAPACITY: 40 METERS • CALIBRATED LASER TELEMETRY", 512, 210);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group>
      {/* ========================================================
          1. BRIGHT PRISTINE LIGHTING RIG (HIGH-LUMEN HANGAR)
         ======================================================== */}
      <ambientLight intensity={1.35} color="#ffffff" />
      <directionalLight
        position={[20, 22, 10]}
        intensity={1.8}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[0, 16, -10]} intensity={1.2} color="#fef3c7" />

      {/* Down-range high bay light fixtures */}
      {[
        [-2, 8.5, 0],
        [8, 8.5, 0],
        [18, 8.5, 0],
        [28, 8.5, 0],
        [38, 8.5, 0],
      ].map(([px, py, pz], idx) => (
        <group key={`hangar-luminaire-${idx}`} position={[px, py, pz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.5, 2.5]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight position={[0, -0.4, 0]} intensity={2.0} color="#ffffff" distance={16} />
        </group>
      ))}

      {/* ========================================================
          2. STRUCTURAL RAPIER COLLIDERS
         ======================================================== */}
      <RigidBody type="fixed" colliders={false}>
        {/* Main Floor Ground */}
        <CuboidCollider args={[30, 0.2, 12]} position={[18, -0.2, 0]} />
        {/* High Ceiling Barrier */}
        <CuboidCollider args={[30, 0.2, 12]} position={[18, 9.2, 0]} />

        {/* Back Wall (behind cannon) with Exit Door Opening */}
        <CuboidCollider args={[0.3, 4.5, 3.2]} position={[-7, 4.5, 4.2]} />
        <CuboidCollider args={[0.3, 4.5, 3.2]} position={[-7, 4.5, -4.2]} />
        <CuboidCollider args={[0.3, 1.2, 2.0]} position={[-7, 7.8, 0]} />

        {/* Far Impact Wall */}
        <CuboidCollider args={[0.3, 4.5, 8]} position={[45, 4.5, 0]} />

        {/* North Wall (Control Gallery Barrier) */}
        <CuboidCollider args={[28, 4.5, 0.3]} position={[18, 4.5, 7.2]} />
        {/* South Wall */}
        <CuboidCollider args={[28, 4.5, 0.3]} position={[18, 4.5, -7.2]} />

        {/* Safety Glass Barrier Collider */}
        <CuboidCollider args={[24, 0.6, 0.1]} position={[18, 0.6, 5.0]} />
      </RigidBody>

      {/* ========================================================
          3. VISUAL ARCHITECTURE: FLOOR & CEILING
         ======================================================== */}
      {/* Surrounding Bright Epoxy Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[18, -0.01, 0]} receiveShadow>
        <planeGeometry args={[56, 15]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.08} />
      </mesh>

      {/* White High Ceiling Structure */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[18, 9.0, 0]}>
        <planeGeometry args={[56, 15]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>

      {/* ========================================================
          4. ARCHITECTURAL WALLS
         ======================================================== */}
      {/* North Wall */}
      <mesh position={[18, 4.5, 7.2]}>
        <boxGeometry args={[56, 9.0, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>

      {/* South Wall */}
      <mesh position={[18, 4.5, -7.2]}>
        <boxGeometry args={[56, 9.0, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>

      {/* Far Wall (Catch Backdrop) */}
      <mesh position={[45, 4.5, 0]}>
        <boxGeometry args={[0.2, 9.0, 14.4]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
      </mesh>

      {/* Large Lab Hangar Banner */}
      <mesh position={[18, 7.2, 7.05]}>
        <planeGeometry args={[8.5, 2.1]} />
        {hangarBannerTexture ? (
          <meshBasicMaterial map={hangarBannerTexture} />
        ) : (
          <meshStandardMaterial color="#f59e0b" />
        )}
      </mesh>

      {/* ========================================================
          5. CONTROL GALLERY & SAFETY OBSERVATION GLASS
         ======================================================== */}
      {/* Safety Glass Barrier Rails along side */}
      <mesh position={[18, 0.65, 5.0]}>
        <boxGeometry args={[44, 1.1, 0.04]} />
        <meshStandardMaterial
          color="#38bdf8"
          roughness={0.1}
          metalness={0.8}
          transparent
          opacity={0.35}
        />
      </mesh>
      {/* Top Chrome Safety Handrail */}
      <mesh position={[18, 1.22, 5.0]}>
        <boxGeometry args={[44, 0.06, 0.08]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.9} />
      </mesh>

      {/* Control Console Desk near Cannon with Solid Collider */}
      <RigidBody type="fixed" colliders={false} position={[-2, 0.45, 3.2]}>
        <CuboidCollider args={[0.95, 0.45, 0.5]} />
      </RigidBody>

      <group position={[-2, 0, 3.2]}>
        {/* Desk Top */}
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[1.8, 0.08, 0.9]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.5} />
        </mesh>
        {/* Desk Legs */}
        <mesh position={[-0.8, 0.42, 0.35]}>
          <cylinderGeometry args={[0.03, 0.03, 0.84, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
        </mesh>
        <mesh position={[0.8, 0.42, 0.35]}>
          <cylinderGeometry args={[0.03, 0.03, 0.84, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
        </mesh>
        <mesh position={[-0.8, 0.42, -0.35]}>
          <cylinderGeometry args={[0.03, 0.03, 0.84, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
        </mesh>
        <mesh position={[0.8, 0.42, -0.35]}>
          <cylinderGeometry args={[0.03, 0.03, 0.84, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
        </mesh>

        {/* Dual Telemetry Monitors */}
        <mesh position={[-0.45, 1.15, 0.1]} rotation={[0, 0.15, 0]}>
          <boxGeometry args={[0.6, 0.4, 0.05]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[-0.45, 1.15, 0.13]} rotation={[0, 0.15, 0]}>
          <planeGeometry args={[0.55, 0.35]} />
          <meshBasicMaterial color="#0284c7" />
        </mesh>

        <mesh position={[0.45, 1.15, 0.1]} rotation={[0, -0.15, 0]}>
          <boxGeometry args={[0.6, 0.4, 0.05]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.45, 1.15, 0.13]} rotation={[0, -0.15, 0]}>
          <planeGeometry args={[0.55, 0.35]} />
          <meshBasicMaterial color="#f59e0b" />
        </mesh>
      </group>

      {/* ========================================================
          6. ARCHITECTURAL EXIT DOORWAY (AT X = -7.0m)
         ======================================================== */}
      <group position={[-6.9, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        {/* Door Frame Posts */}
        <mesh position={[-1.3, 1.6, 0]}>
          <boxGeometry args={[0.25, 3.2, 0.4]} />
          <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[1.3, 1.6, 0]}>
          <boxGeometry args={[0.25, 3.2, 0.4]} />
          <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[0, 3.25, 0]}>
          <boxGeometry args={[2.85, 0.3, 0.4]} />
          <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.5} />
        </mesh>

        {/* Green Neon Door Border */}
        <mesh position={[-1.2, 1.6, 0.15]}>
          <boxGeometry args={[0.04, 3.0, 0.04]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <mesh position={[1.2, 1.6, 0.15]}>
          <boxGeometry args={[0.04, 3.0, 0.04]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <mesh position={[0, 3.05, 0.15]}>
          <boxGeometry args={[2.44, 0.04, 0.04]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>

        {/* Illuminated Transom EXIT Sign */}
        <mesh position={[0, 3.65, 0.05]}>
          <planeGeometry args={[2.4, 0.7]} />
          {exitSignTexture ? (
            <meshBasicMaterial map={exitSignTexture} />
          ) : (
            <meshStandardMaterial color="#10b981" />
          )}
        </mesh>

        {/* Green Overhead Indicator Light */}
        <mesh position={[0, 3.12, 0.22]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <pointLight position={[0, 3.12, 0.35]} color="#10b981" intensity={2.5} distance={6} />

        {/* Frosted Double Glass Doors */}
        <mesh position={[-0.55, 1.45, 0]}>
          <boxGeometry args={[1.05, 2.9, 0.08]} />
          <meshStandardMaterial
            color="#e0f2fe"
            roughness={0.15}
            metalness={0.8}
            transparent
            opacity={0.35}
          />
        </mesh>
        <mesh position={[0.55, 1.45, 0]}>
          <boxGeometry args={[1.05, 2.9, 0.08]} />
          <meshStandardMaterial
            color="#e0f2fe"
            roughness={0.15}
            metalness={0.8}
            transparent
            opacity={0.35}
          />
        </mesh>

        {/* Chrome Door Handles */}
        <mesh position={[-0.08, 1.35, 0.08]}>
          <cylinderGeometry args={[0.02, 0.02, 0.35, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.9} />
        </mesh>
        <mesh position={[0.08, 1.35, 0.08]}>
          <cylinderGeometry args={[0.02, 0.02, 0.35, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

