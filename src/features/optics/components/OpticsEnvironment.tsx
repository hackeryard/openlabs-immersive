"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";

export function OpticsEnvironment() {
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

  // Optics Chalkboard Formula Canvas Texture
  const chalkboardTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#064e3b"; // Classic dark emerald chalkboard
    ctx.fillRect(0, 0, 1024, 512);

    ctx.strokeStyle = "#bbf7d0";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 1004, 492);

    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText("WAVE OPTICS & FRAUNHOFER DIFFRACTION", 60, 70);

    ctx.fillStyle = "#ffffff";
    ctx.font = "26px monospace";
    ctx.fillText("1. Young's Double-Slit Intensity:", 60, 130);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 30px monospace";
    ctx.fillText("   I(θ) = I₀ · cos²(πd·sinθ / λ) · sinc²(πa·sinθ / λ)", 60, 180);

    ctx.fillStyle = "#ffffff";
    ctx.font = "26px monospace";
    ctx.fillText("2. Linear Fringe Spacing on Screen:", 60, 240);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 30px monospace";
    ctx.fillText("   β = λ · D / d", 60, 290);

    ctx.fillStyle = "#ffffff";
    ctx.font = "26px monospace";
    ctx.fillText("3. Missing Orders Condition: d = m · a", 60, 350);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "22px sans-serif";
    ctx.fillText("   When diffraction minimum coincides with interference maximum.", 60, 400);

    ctx.fillStyle = "#f87171";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("★ CLASS 3B LASER HAZARD — WEAR OD 5+ EYEWEAR", 60, 465);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group>
      {/* ========================================================
          1. BRIGHT PRISTINE LIGHTING RIG (CLEANROOM FACILITY)
         ======================================================== */}
      <ambientLight intensity={1.35} color="#ffffff" />
      <directionalLight
        position={[6, 16, 6]}
        intensity={1.8}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-6, 12, -6]} intensity={1.1} color="#f0f9ff" />

      {/* Overhead Luminaire Panels */}
      {[
        [-2.5, 4.4, 0],
        [2.5, 4.4, 0],
        [-2.5, 4.4, 2.5],
        [2.5, 4.4, 2.5],
      ].map(([px, py, pz], idx) => (
        <group key={`optics-luminaire-${idx}`} position={[px, py, pz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.8, 1.8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight position={[0, -0.3, 0]} intensity={1.8} color="#ffffff" distance={10} />
        </group>
      ))}

      {/* ========================================================
          2. STRUCTURAL RAPIER COLLIDERS
         ======================================================== */}
      <RigidBody type="fixed" colliders={false}>
        {/* Floor Ground */}
        <CuboidCollider args={[8, 0.2, 10]} position={[0, -0.2, 1.0]} />
        {/* Ceiling */}
        <CuboidCollider args={[8, 0.2, 10]} position={[0, 4.7, 1.0]} />

        {/* North Wall (behind optical bench) */}
        <CuboidCollider args={[6, 2.5, 0.3]} position={[0, 2.5, -2.5]} />

        {/* East Wall with Chalkboard */}
        <CuboidCollider args={[0.3, 2.5, 8]} position={[5.2, 2.5, 1.0]} />

        {/* West Wall with Component Shelves */}
        <CuboidCollider args={[0.3, 2.5, 8]} position={[-5.2, 2.5, 1.0]} />

        {/* South Wall with Exit Doorway opening */}
        <CuboidCollider args={[1.8, 2.5, 0.3]} position={[-3.2, 2.5, 5.2]} />
        <CuboidCollider args={[1.8, 2.5, 0.3]} position={[3.2, 2.5, 5.2]} />
        <CuboidCollider args={[1.6, 0.6, 0.3]} position={[0, 4.0, 5.2]} />

        {/* Optical Table Heavy Base Collider */}
        <CuboidCollider args={[0.9, 0.55, 1.8]} position={[0, 0.55, 1.0]} />
      </RigidBody>

      {/* ========================================================
          3. VISUAL ARCHITECTURE: FLOOR & CEILING
         ======================================================== */}
      {/* Pristine Light Gray Epoxy Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.0]} receiveShadow>
        <planeGeometry args={[10.4, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.16} metalness={0.08} />
      </mesh>

      {/* Crimson/Amber Laser Safety Guide Runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 3.2]}>
        <planeGeometry args={[0.3, 3.8]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      {/* White Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.5, 1.0]}>
        <planeGeometry args={[10.4, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>

      {/* ========================================================
          4. ARCHITECTURAL WALLS
         ======================================================== */}
      {/* North Wall */}
      <mesh position={[0, 2.25, -2.5]}>
        <boxGeometry args={[10.4, 4.5, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>

      {/* East Wall with Chalkboard */}
      <mesh position={[5.2, 2.25, 1.0]}>
        <boxGeometry args={[0.2, 4.5, 12]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>

      {/* Wave Optics Chalkboard */}
      <mesh position={[5.08, 2.2, 1.0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[3.6, 1.8]} />
        {chalkboardTexture ? (
          <meshBasicMaterial map={chalkboardTexture} />
        ) : (
          <meshStandardMaterial color="#064e3b" />
        )}
      </mesh>

      {/* West Wall */}
      <mesh position={[-5.2, 2.25, 1.0]}>
        <boxGeometry args={[0.2, 4.5, 12]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>

      {/* Optical Safety Eyewear Station on West Wall */}
      <group position={[-5.05, 1.8, 0]}>
        {/* Cabinet box */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.15, 1.2, 1.6]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} />
        </mesh>
        {/* Yellow Safety Accent Stripe */}
        <mesh position={[0.08, 0.55, 0]}>
          <boxGeometry args={[0.01, 0.08, 1.58]} />
          <meshBasicMaterial color="#eab308" />
        </mesh>
      </group>

      {/* South Wall Flanking Exit Door */}
      <mesh position={[-3.2, 2.25, 5.2]}>
        <boxGeometry args={[4.0, 4.5, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[3.2, 2.25, 5.2]}>
        <boxGeometry args={[4.0, 4.5, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[0, 3.85, 5.2]}>
        <boxGeometry args={[2.8, 1.3, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>

      {/* ========================================================
          5. ARCHITECTURAL EXIT DOORWAY (AT Z = 5.0m)
         ======================================================== */}
      <group position={[0, 0, 5.0]} rotation={[0, Math.PI, 0]}>
        {/* Frame Posts */}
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

        {/* Green Neon Border Trim */}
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

        {/* Status Light Beacon */}
        <mesh position={[0, 3.12, 0.22]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <pointLight position={[0, 3.12, 0.35]} color="#10b981" intensity={2.5} distance={6} />

        {/* Frosted Glass Double Doors */}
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

