"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider, CylinderCollider } from "@react-three/rapier";
import * as THREE from "three";
import { MAIN_LOBBY_GATES } from "../data/buildingDirectory";
import { MainLobbyGate } from "./MainLobbyGate";

export function LobbyEnvironment() {
  // Crisp, bright floor emblem canvas texture
  const floorEmblemTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Bright modern porcelain circular base
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle outer ring
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(512, 512, 470, 0, Math.PI * 2);
    ctx.stroke();

    // Inner dashed orbit
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 5;
    ctx.setLineDash([18, 14]);
    ctx.beginPath();
    ctx.arc(512, 512, 430, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cardinal Department Compass Direction Markers
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // North: Chemistry
    ctx.fillStyle = "#0284c7";
    ctx.fillText("▲ NORTH • CHEMISTRY DEPARTMENT", 512, 110);

    // South: Entrance
    ctx.fillStyle = "#64748b";
    ctx.fillText("▼ SOUTH • MAIN ENTRANCE & CAMPUS", 512, 914);

    // East: Physics
    ctx.fillStyle = "#d97706";
    ctx.save();
    ctx.translate(914, 512);
    ctx.rotate(Math.PI / 2);
    ctx.fillText("▲ EAST • PHYSICS DEPARTMENT", 0, 0);
    ctx.restore();

    // West: Biology
    ctx.fillStyle = "#059669";
    ctx.save();
    ctx.translate(110, 512);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("▲ WEST • BIOLOGY & LIFE SCIENCES", 0, 0);
    ctx.restore();

    // Center Emblem Title
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 52px sans-serif";
    ctx.fillText("OPENLABS", 512, 485);

    ctx.fillStyle = "#64748b";
    ctx.font = "600 24px sans-serif";
    ctx.fillText("VIRTUAL SCIENCE & RESEARCH INSTITUTE", 512, 545);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group>
      {/* ========================================================
          1. BRIGHT, PRISTINE LIGHTING RIG (Crisp Modern Atrium)
         ======================================================== */}
      {/* High-intensity ambient light prevents dark corners */}
      <ambientLight intensity={1.35} color="#ffffff" />

      {/* Main sunbeam casting soft shadows through skylight */}
      <directionalLight
        position={[12, 26, 12]}
        intensity={2.0}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Opposing soft fill light */}
      <directionalLight position={[-12, 20, -12]} intensity={1.1} color="#f0f9ff" />

      {/* Central Skylight Glow */}
      <pointLight position={[0, 7.5, 0]} intensity={3.5} color="#ffffff" distance={25} />

      {/* Wing Accent Lights */}
      <pointLight position={[0, 4.5, -9.5]} intensity={2.0} color="#38bdf8" distance={12} />
      <pointLight position={[9.5, 4.5, 0]} intensity={2.0} color="#f59e0b" distance={12} />
      <pointLight position={[-9.5, 4.5, 0]} intensity={2.0} color="#10b981" distance={12} />
      <pointLight position={[0, 4.5, 9.5]} intensity={1.8} color="#94a3b8" distance={12} />

      {/* ========================================================
          2. STRUCTURAL COLLIDERS (Rapier Fixed Bodies)
         ======================================================== */}
      <RigidBody type="fixed" colliders={false}>
        {/* Main Floor Ground */}
        <CuboidCollider args={[20, 0.2, 20]} position={[0, -0.2, 0]} />

        {/* High Ceiling Barrier */}
        <CuboidCollider args={[20, 0.2, 20]} position={[0, 7.8, 0]} />

        {/* Boundary Walls */}
        {/* North Wall with portal opening */}
        <CuboidCollider args={[3.8, 4.0, 0.4]} position={[-7.5, 4.0, -12]} />
        <CuboidCollider args={[3.8, 4.0, 0.4]} position={[7.5, 4.0, -12]} />

        {/* South Wall with entrance glass */}
        <CuboidCollider args={[3.8, 4.0, 0.4]} position={[-7.5, 4.0, 12]} />
        <CuboidCollider args={[3.8, 4.0, 0.4]} position={[7.5, 4.0, 12]} />

        {/* East Wall with portal opening */}
        <CuboidCollider args={[0.4, 4.0, 3.8]} position={[12, 4.0, -7.5]} />
        <CuboidCollider args={[0.4, 4.0, 3.8]} position={[12, 4.0, 7.5]} />

        {/* West Wall with portal opening */}
        <CuboidCollider args={[0.4, 4.0, 3.8]} position={[-12, 4.0, -7.5]} />
        <CuboidCollider args={[0.4, 4.0, 3.8]} position={[-12, 4.0, 7.5]} />

        {/* 4 Grand Columns */}
        <CylinderCollider args={[4.0, 0.55]} position={[-5.0, 4.0, -5.0]} />
        <CylinderCollider args={[4.0, 0.55]} position={[5.0, 4.0, -5.0]} />
        <CylinderCollider args={[4.0, 0.55]} position={[-5.0, 4.0, 5.0]} />
        <CylinderCollider args={[4.0, 0.55]} position={[5.0, 4.0, 5.0]} />

        {/* Reception Counter Collider */}
        <CylinderCollider args={[0.6, 2.1]} position={[0, 0.6, 0]} />
      </RigidBody>

      {/* ========================================================
          3. BRIGHT ARCHITECTURAL SURFACES: FLOOR & CEILING
         ======================================================== */}
      {/* Polished White Terrazzo Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.18} metalness={0.08} />
      </mesh>

      {/* Central Large Floor Emblem */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <circleGeometry args={[4.6, 48]} />
        {floorEmblemTexture ? (
          <meshBasicMaterial map={floorEmblemTexture} />
        ) : (
          <meshBasicMaterial color="#ffffff" />
        )}
      </mesh>

      {/* Bright Pathway Strips to Department Gates */}
      {/* North Pathway (Cyan to Chemistry) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -6.5]}>
        <planeGeometry args={[0.25, 6]} />
        <meshBasicMaterial color="#0284c7" />
      </mesh>
      {/* East Pathway (Amber to Physics) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[6.5, 0.008, 0]}>
        <planeGeometry args={[6, 0.25]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>
      {/* West Pathway (Emerald to Biology) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6.5, 0.008, 0]}>
        <planeGeometry args={[6, 0.25]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
      {/* South Pathway (Slate to Entrance) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 6.5]}>
        <planeGeometry args={[0.25, 6]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>

      {/* Bright Ceiling Structure */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.6, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>

      {/* Skylight Aperture */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.58, 0]}>
        <circleGeometry args={[5.5, 32]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.8}
          roughness={0.1}
        />
      </mesh>

      {/* Luminous Overhead LED Panels */}
      {[
        [-4, 7.4, -4],
        [4, 7.4, -4],
        [-4, 7.4, 4],
        [4, 7.4, 4],
      ].map(([px, py, pz], idx) => (
        <group key={`luminaire-${idx}`} position={[px, py, pz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.0, 2.0]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight position={[0, -0.2, 0]} intensity={1.5} color="#ffffff" distance={10} />
        </group>
      ))}

      {/* ========================================================
          4. FOUR GRAND STRUCTURAL PILLARS (BRIGHT ARCHITECTURAL)
         ======================================================== */}
      {[
        { px: -5.0, pz: -5.0, color: "#38bdf8" },
        { px: 5.0, pz: -5.0, color: "#f59e0b" },
        { px: -5.0, pz: 5.0, color: "#10b981" },
        { px: 5.0, pz: 5.0, color: "#94a3b8" },
      ].map(({ px, pz, color }, idx) => (
        <group key={`column-${idx}`} position={[px, 0, pz]}>
          {/* Main Pillar Shaft */}
          <mesh position={[0, 3.8, 0]}>
            <cylinderGeometry args={[0.5, 0.55, 7.6, 24]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.3} roughness={0.3} />
          </mesh>
          {/* Base Plinth */}
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.7, 0.75, 0.5, 24]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.2} />
          </mesh>
          {/* Capital Top */}
          <mesh position={[0, 7.35, 0]}>
            <cylinderGeometry args={[0.75, 0.6, 0.5, 24]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.2} />
          </mesh>
          {/* Vertical LED Accent Channel */}
          <mesh position={[0, 3.8, 0.52]}>
            <boxGeometry args={[0.05, 5.5, 0.03]} />
            <meshBasicMaterial color={color} />
          </mesh>
        </group>
      ))}

      {/* ========================================================
          5. CENTRAL RECEPTION & DIRECTORY ISLAND (BRIGHT WHITE)
         ======================================================== */}
      <group position={[0, 0, 0]}>
        {/* Curved White Corian Base */}
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[1.9, 2.1, 1.1, 32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.2} />
        </mesh>
        {/* Countertop Trim */}
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[2.05, 2.05, 0.08, 32]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.1} metalness={0.6} />
        </mesh>
        {/* Counter Accent Cyan Glow Band */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[2.12, 2.12, 0.04, 32]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>

        {/* Central Terminal Console */}
        <mesh position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.4, 0.5, 0.4, 20]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.5} />
        </mesh>

        {/* Interactive 3D Kiosk Screen (South side facing arriving student) */}
        <group
          position={[0, 1.25, 1.2]}
          rotation={[0.3, Math.PI, 0]}
          userData={{
            isInteractable: true,
            id: "station-kiosk-01",
            name: "Central Directory & Campus Kiosk",
            category: "OpenLabs Administration",
            actionPrompt: "Access Campus Directory [E]",
            description: "Directory displaying real-time campus departments.",
          }}
        >
          {/* Terminal Screen Stand */}
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[1.1, 0.65, 0.06]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.8} />
          </mesh>
          {/* Glowing Display Face */}
          <mesh position={[0, 0.2, 0.035]}>
            <planeGeometry args={[1.0, 0.55]} />
            <meshBasicMaterial color="#0284c7" />
          </mesh>
        </group>

        {/* Holographic Glowing Ring */}
        <mesh position={[0, 2.2, 0]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[0.75, 0.02, 16, 64]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} />
        </mesh>
      </group>

      {/* ========================================================
          6. PRISTINE ARCHITECTURAL WALLS
         ======================================================== */}
      {/* North Wall (Chemistry Gate Portal Flanking) */}
      <mesh position={[-7.5, 3.8, -12]}>
        <boxGeometry args={[7.5, 7.6, 0.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[7.5, 3.8, -12]}>
        <boxGeometry args={[7.5, 7.6, 0.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>

      {/* South Wall (Main Entrance) */}
      <mesh position={[-7.5, 3.8, 12]}>
        <boxGeometry args={[7.5, 7.6, 0.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[7.5, 3.8, 12]}>
        <boxGeometry args={[7.5, 7.6, 0.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {/* South Glass Facade Aperture (Entrance to Campus Exterior) */}
      <mesh position={[0, 3.5, 12]}>
        <planeGeometry args={[6.5, 6.0]} />
        <meshStandardMaterial
          color="#e0f2fe"
          roughness={0.1}
          metalness={0.8}
          transparent
          opacity={0.4}
        />
      </mesh>

      {/* East Wall (Physics Gate Flanking) */}
      <mesh position={[12, 3.8, -7.5]}>
        <boxGeometry args={[0.4, 7.6, 7.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[12, 3.8, 7.5]}>
        <boxGeometry args={[0.4, 7.6, 7.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>

      {/* West Wall (Biology Gate Flanking) */}
      <mesh position={[-12, 3.8, -7.5]}>
        <boxGeometry args={[0.4, 7.6, 7.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[-12, 3.8, 7.5]}>
        <boxGeometry args={[0.4, 7.6, 7.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>

      {/* ========================================================
          7. THE 3 DEPARTMENT GATES (CHEMISTRY, PHYSICS, BIOLOGY)
         ======================================================== */}
      {MAIN_LOBBY_GATES.map((gate) => (
        <MainLobbyGate key={gate.id} gate={gate} />
      ))}
    </group>
  );
}
