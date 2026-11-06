"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider, CylinderCollider } from "@react-three/rapier";
import * as THREE from "three";
import { LOBBY_DOORS, DEPARTMENT_WINGS } from "../data/buildingDirectory";
import { LobbyDoorway } from "./LobbyDoorway";

export function LobbyEnvironment() {
  // Floor emblem canvas texture
  const floorEmblemTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Dark sleek circular base
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, 1024, 1024);

    // Outer ring
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(512, 512, 480, 0, Math.PI * 2);
    ctx.stroke();

    // Secondary dashed orbit ring
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 4;
    ctx.setLineDash([20, 16]);
    ctx.beginPath();
    ctx.arc(512, 512, 440, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cardinal Department Compass Indicators
    ctx.font = "bold 34px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // North: Chemistry
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("▲ NORTH • CHEMISTRY DEPARTMENT", 512, 110);

    // South: Safety
    ctx.fillStyle = "#818cf8";
    ctx.fillText("▼ SOUTH • SAFETY & MAIN ENTRANCE", 512, 914);

    // East: Physics
    ctx.fillStyle = "#f59e0b";
    ctx.save();
    ctx.translate(914, 512);
    ctx.rotate(Math.PI / 2);
    ctx.fillText("▲ EAST • PHYSICS DEPARTMENT", 0, 0);
    ctx.restore();

    // West: Biology
    ctx.fillStyle = "#10b981";
    ctx.save();
    ctx.translate(110, 512);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("▲ WEST • BIOLOGY & LIFE SCIENCES", 0, 0);
    ctx.restore();

    // Center Title
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 48px sans-serif";
    ctx.fillText("OPENLABS", 512, 485);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "24px sans-serif";
    ctx.fillText("VIRTUAL RESEARCH & LEARNING INSTITUTE", 512, 545);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Department Archway Sign Textures
  const chemArchTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 1012, 244);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 56px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CHEMISTRY DEPARTMENT", 512, 100);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "28px sans-serif";
    ctx.fillText("Analytical Chemistry • Volumetric Titration • Reaction Kinetics", 512, 160);
    ctx.fillStyle = "#10b981";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("● LAB 101 ACTIVE & READY FOR SESSIONS", 512, 205);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  const physArchTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 1012, 244);
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 56px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PHYSICS DEPARTMENT", 512, 100);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "28px sans-serif";
    ctx.fillText("Laser Optics • Wave Interference • Mechanics • Electromagnetism", 512, 160);
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("● OPTICS & WAVE SUITE PREVIEW READY", 512, 205);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  const bioArchTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 1012, 244);
    ctx.fillStyle = "#10b981";
    ctx.font = "bold 56px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BIOLOGY & LIFE SCIENCES", 512, 100);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "28px sans-serif";
    ctx.fillText("Cellular Microscopy • Histology • Molecular Genetics & DNA", 512, 160);
    ctx.fillStyle = "#10b981";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("● BIOSAFETY LEVEL 2 CLEANROOM", 512, 205);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  const safetyArchTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = "#818cf8";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 1012, 244);
    ctx.fillStyle = "#818cf8";
    ctx.font = "bold 56px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SAFETY INDUCTION & PPE DISPENSARY", 512, 100);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "28px sans-serif";
    ctx.fillText("Mandatory Protective Gear • Safety Guidelines • Emergency Stations", 512, 160);
    ctx.fillStyle = "#818cf8";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("● COMPLIANCE CHECKPOINT FOR ALL STUDENTS", 512, 205);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group>
      {/* ========================================================
          1. LIGHTING SETUP (Atmospheric Academic Hall)
         ======================================================== */}
      <ambientLight intensity={0.65} color="#f8fafc" />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        color="#ffffff"
      />
      {/* Central Skylight Glow */}
      <pointLight position={[0, 7.5, 0]} intensity={3.5} color="#e0f2fe" distance={30} />
      {/* Department Wing Accent Lights */}
      <pointLight position={[0, 4.0, -9.0]} intensity={2.8} color="#38bdf8" distance={15} />
      <pointLight position={[9.0, 4.0, 0]} intensity={2.8} color="#f59e0b" distance={15} />
      <pointLight position={[-9.0, 4.0, 0]} intensity={2.8} color="#10b981" distance={15} />
      <pointLight position={[0, 4.0, 9.0]} intensity={2.4} color="#818cf8" distance={15} />

      {/* ========================================================
          2. STRUCTURAL COLLIDERS (Rapier Fixed Bodies)
         ======================================================== */}
      <RigidBody type="fixed" colliders={false}>
        {/* Main Floor (Ground) */}
        <CuboidCollider args={[40, 0.2, 40]} position={[0, -0.2, 0]} />

        {/* High Ceiling Barrier */}
        <CuboidCollider args={[40, 0.2, 40]} position={[0, 7.8, 0]} />

        {/* Central Rotunda Boundary Walls (Diagonal Corners) */}
        {/* North-East Corner */}
        <CuboidCollider args={[4.5, 4.0, 0.5]} position={[9, 4.0, -9]} rotation={[0, Math.PI / 4, 0]} />
        {/* North-West Corner */}
        <CuboidCollider args={[4.5, 4.0, 0.5]} position={[-9, 4.0, -9]} rotation={[0, -Math.PI / 4, 0]} />
        {/* South-East Corner */}
        <CuboidCollider args={[4.5, 4.0, 0.5]} position={[9, 4.0, 9]} rotation={[0, -Math.PI / 4, 0]} />
        {/* South-West Corner */}
        <CuboidCollider args={[4.5, 4.0, 0.5]} position={[-9, 4.0, 9]} rotation={[0, Math.PI / 4, 0]} />

        {/* North Corridor Walls (Chemistry) */}
        <CuboidCollider args={[0.3, 4.0, 7.0]} position={[-3.8, 4.0, -15]} />
        <CuboidCollider args={[0.3, 4.0, 7.0]} position={[3.8, 4.0, -15]} />
        {/* North End Wall Behind Door 101 */}
        <CuboidCollider args={[4.5, 4.0, 0.5]} position={[0, 4.0, -21.8]} />

        {/* East Corridor Walls (Physics) */}
        <CuboidCollider args={[7.0, 4.0, 0.3]} position={[15, 4.0, -3.8]} />
        <CuboidCollider args={[7.0, 4.0, 0.3]} position={[15, 4.0, 3.8]} />
        {/* East End Wall Behind Door 201 */}
        <CuboidCollider args={[0.5, 4.0, 4.5]} position={[21.8, 4.0, 0]} />

        {/* West Corridor Walls (Biology) */}
        <CuboidCollider args={[7.0, 4.0, 0.3]} position={[-15, 4.0, -3.8]} />
        <CuboidCollider args={[7.0, 4.0, 0.3]} position={[-15, 4.0, 3.8]} />
        {/* West End Wall Behind Door 301 */}
        <CuboidCollider args={[0.5, 4.0, 4.5]} position={[-21.8, 4.0, 0]} />

        {/* South Corridor Walls (Safety) */}
        <CuboidCollider args={[0.3, 4.0, 5.0]} position={[-3.8, 4.0, 14]} />
        <CuboidCollider args={[0.3, 4.0, 5.0]} position={[3.8, 4.0, 14]} />
        {/* South End Wall */}
        <CuboidCollider args={[4.5, 4.0, 0.5]} position={[0, 4.0, 18.8]} />

        {/* 4 Architectural Columns */}
        <CylinderCollider args={[4.0, 0.6]} position={[-5.5, 4.0, -5.5]} />
        <CylinderCollider args={[4.0, 0.6]} position={[5.5, 4.0, -5.5]} />
        <CylinderCollider args={[4.0, 0.6]} position={[-5.5, 4.0, 5.5]} />
        <CylinderCollider args={[4.0, 0.6]} position={[5.5, 4.0, 5.5]} />

        {/* Central Information Desk Collider */}
        <CylinderCollider args={[0.6, 2.2]} position={[0, 0.6, 0]} />
      </RigidBody>

      {/* ========================================================
          3. VISUAL ARCHITECTURE: FLOOR & CEILING
         ======================================================== */}
      {/* Polished Terrazzo Ground Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0b1120" roughness={0.35} metalness={0.65} />
      </mesh>

      {/* Central Large Floor Emblem */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <circleGeometry args={[5.2, 48]} />
        {floorEmblemTexture ? (
          <meshBasicMaterial map={floorEmblemTexture} />
        ) : (
          <meshBasicMaterial color="#1e293b" />
        )}
      </mesh>

      {/* Pathway Light Strips to Department Wings */}
      {/* North Pathway (Cyan to Chemistry) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -10]}>
        <planeGeometry args={[0.2, 10]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      {/* East Pathway (Amber to Physics) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, 0.008, 0]}>
        <planeGeometry args={[10, 0.2]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>
      {/* West Pathway (Emerald to Biology) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-10, 0.008, 0]}>
        <planeGeometry args={[10, 0.2]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
      {/* South Pathway (Indigo to Safety) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 8]}>
        <planeGeometry args={[0.2, 8]} />
        <meshBasicMaterial color="#818cf8" />
      </mesh>

      {/* Ceiling & Skylight */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.6, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {/* Skylight Glass Aperture */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.58, 0]}>
        <circleGeometry args={[6.5, 32]} />
        <meshStandardMaterial
          color="#e0f2fe"
          emissive="#38bdf8"
          emissiveIntensity={0.4}
          roughness={0.1}
        />
      </mesh>

      {/* Structural Ceiling Trusses */}
      {[-4, 0, 4].map((offset) => (
        <group key={`truss-${offset}`}>
          <mesh position={[offset, 7.2, 0]}>
            <boxGeometry args={[0.3, 0.5, 20]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 7.2, offset]}>
            <boxGeometry args={[20, 0.5, 0.3]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* ========================================================
          4. FOUR GRAND STRUCTURAL PILLARS WITH VERTICAL LED ACCENTS
         ======================================================== */}
      {[
        [-5.5, -5.5, "#38bdf8"],
        [5.5, -5.5, "#f59e0b"],
        [-5.5, 5.5, "#10b981"],
        [5.5, 5.5, "#818cf8"],
      ].map(([px, pz, color], idx) => (
        <group key={`pillar-${idx}`} position={[px as number, 0, pz as number]}>
          {/* Main Column */}
          <mesh position={[0, 3.8, 0]}>
            <cylinderGeometry args={[0.55, 0.65, 7.6, 24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Capital Cap */}
          <mesh position={[0, 7.3, 0]}>
            <cylinderGeometry args={[0.85, 0.65, 0.5, 24]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Plinth Base */}
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.75, 0.85, 0.6, 24]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Vertical LED Accent Channel */}
          <mesh position={[0, 3.8, 0.56]}>
            <boxGeometry args={[0.06, 5.5, 0.04]} />
            <meshBasicMaterial color={color as string} />
          </mesh>
        </group>
      ))}

      {/* ========================================================
          5. CENTRAL RECEPTION & DIRECTORY ISLAND
         ======================================================== */}
      <group position={[0, 0, 0]}>
        {/* Curved Counter Base */}
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[2.0, 2.2, 1.1, 32]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.8} />
        </mesh>
        {/* Countertop Trim */}
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[2.15, 2.15, 0.08, 32]} />
          <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.9} />
        </mesh>
        {/* Counter Glow Ring */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[2.22, 2.22, 0.05, 32]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>

        {/* Central Hologram Pedestal */}
        <mesh position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.45, 0.55, 0.4, 20]} />
          <meshStandardMaterial color="#020617" roughness={0.2} metalness={0.9} />
        </mesh>

        {/* Interactive 3D Kiosk Console (South side of desk facing arriving students) */}
        <group
          position={[0, 1.25, 1.3]}
          rotation={[0.3, Math.PI, 0]}
          userData={{
            isInteractable: true,
            id: "station-kiosk-01",
            name: "Central Directory & Campus Kiosk",
            category: "OpenLabs Academic Administration",
            actionPrompt: "Access Campus Directory [E]",
            description:
              "Interactive directory displaying real-time lab statuses, floor layouts, and instant teleportation.",
            doorData: LOBBY_DOORS.find((d) => d.id === "station-kiosk-01"),
          }}
        >
          {/* Terminal Screen Stand */}
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[1.2, 0.7, 0.08]} />
            <meshStandardMaterial color="#090d16" roughness={0.3} metalness={0.8} />
          </mesh>
          {/* Glowing Display Face */}
          <mesh position={[0, 0.2, 0.045]}>
            <planeGeometry args={[1.1, 0.6]} />
            <meshBasicMaterial color="#0284c7" />
          </mesh>
        </group>

        {/* Holographic Spinning Ring in Center */}
        <mesh position={[0, 2.2, 0]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[0.8, 0.02, 16, 64]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, 2.2, 0]} rotation={[-0.4, 0.8, 0]}>
          <torusGeometry args={[0.65, 0.015, 16, 64]} />
          <meshBasicMaterial color="#06b6d4" transparent opacity={0.7} />
        </mesh>
      </group>

      {/* ========================================================
          6. DEPARTMENT ENTRANCE ARCHWAYS (SIGNAGE & PORTALS)
         ======================================================== */}
      {/* North Arch: Chemistry */}
      <group position={[0, 0, -8]}>
        {/* Left Column */}
        <mesh position={[-3.6, 2.5, 0]}>
          <boxGeometry args={[0.8, 5.0, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Right Column */}
        <mesh position={[3.6, 2.5, 0]}>
          <boxGeometry args={[0.8, 5.0, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Overhead Arch Header */}
        <mesh position={[0, 4.8, 0]}>
          <boxGeometry args={[8.0, 1.2, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Signboard Banner */}
        <mesh position={[0, 4.8, 0.42]}>
          <planeGeometry args={[6.8, 1.0]} />
          {chemArchTexture ? (
            <meshBasicMaterial map={chemArchTexture} />
          ) : (
            <meshBasicMaterial color="#0284c7" />
          )}
        </mesh>
        {/* Glowing Arch Trim */}
        <mesh position={[0, 4.15, 0.42]}>
          <boxGeometry args={[7.2, 0.06, 0.02]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>

      {/* East Arch: Physics */}
      <group position={[8, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[-3.6, 2.5, 0]}>
          <boxGeometry args={[0.8, 5.0, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[3.6, 2.5, 0]}>
          <boxGeometry args={[0.8, 5.0, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 4.8, 0]}>
          <boxGeometry args={[8.0, 1.2, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 4.8, 0.42]}>
          <planeGeometry args={[6.8, 1.0]} />
          {physArchTexture ? (
            <meshBasicMaterial map={physArchTexture} />
          ) : (
            <meshBasicMaterial color="#d97706" />
          )}
        </mesh>
        <mesh position={[0, 4.15, 0.42]}>
          <boxGeometry args={[7.2, 0.06, 0.02]} />
          <meshBasicMaterial color="#f59e0b" />
        </mesh>
      </group>

      {/* West Arch: Biology */}
      <group position={[-8, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[-3.6, 2.5, 0]}>
          <boxGeometry args={[0.8, 5.0, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[3.6, 2.5, 0]}>
          <boxGeometry args={[0.8, 5.0, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 4.8, 0]}>
          <boxGeometry args={[8.0, 1.2, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 4.8, 0.42]}>
          <planeGeometry args={[6.8, 1.0]} />
          {bioArchTexture ? (
            <meshBasicMaterial map={bioArchTexture} />
          ) : (
            <meshBasicMaterial color="#059669" />
          )}
        </mesh>
        <mesh position={[0, 4.15, 0.42]}>
          <boxGeometry args={[7.2, 0.06, 0.02]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
      </group>

      {/* South Arch: Safety & Entrance */}
      <group position={[0, 0, 8]} rotation={[0, Math.PI, 0]}>
        <mesh position={[-3.6, 2.5, 0]}>
          <boxGeometry args={[0.8, 5.0, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[3.6, 2.5, 0]}>
          <boxGeometry args={[0.8, 5.0, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 4.8, 0]}>
          <boxGeometry args={[8.0, 1.2, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 4.8, 0.42]}>
          <planeGeometry args={[6.8, 1.0]} />
          {safetyArchTexture ? (
            <meshBasicMaterial map={safetyArchTexture} />
          ) : (
            <meshBasicMaterial color="#4f46e5" />
          )}
        </mesh>
        <mesh position={[0, 4.15, 0.42]}>
          <boxGeometry args={[7.2, 0.06, 0.02]} />
          <meshBasicMaterial color="#818cf8" />
        </mesh>
      </group>

      {/* ========================================================
          7. CORRIDOR WALLS & ARCHITECTURAL SURFACES
         ======================================================== */}
      {/* North Corridor Walls (Chemistry) */}
      <mesh position={[-3.8, 2.5, -15]}>
        <boxGeometry args={[0.3, 5.0, 14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      <mesh position={[3.8, 2.5, -15]}>
        <boxGeometry args={[0.3, 5.0, 14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      {/* North End Wall */}
      <mesh position={[0, 2.5, -21.8]}>
        <boxGeometry args={[8.0, 5.0, 0.4]} />
        <meshStandardMaterial color="#090d16" roughness={0.8} />
      </mesh>

      {/* East Corridor Walls (Physics) */}
      <mesh position={[15, 2.5, -3.8]}>
        <boxGeometry args={[14, 5.0, 0.3]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      <mesh position={[15, 2.5, 3.8]}>
        <boxGeometry args={[14, 5.0, 0.3]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      {/* East End Wall */}
      <mesh position={[21.8, 2.5, 0]}>
        <boxGeometry args={[0.4, 5.0, 8.0]} />
        <meshStandardMaterial color="#090d16" roughness={0.8} />
      </mesh>

      {/* West Corridor Walls (Biology) */}
      <mesh position={[-15, 2.5, -3.8]}>
        <boxGeometry args={[14, 5.0, 0.3]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      <mesh position={[-15, 2.5, 3.8]}>
        <boxGeometry args={[14, 5.0, 0.3]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      {/* West End Wall */}
      <mesh position={[-21.8, 2.5, 0]}>
        <boxGeometry args={[0.4, 5.0, 8.0]} />
        <meshStandardMaterial color="#090d16" roughness={0.8} />
      </mesh>

      {/* South Corridor Walls (Safety) */}
      <mesh position={[-3.8, 2.5, 14]}>
        <boxGeometry args={[0.3, 5.0, 10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      <mesh position={[3.8, 2.5, 14]}>
        <boxGeometry args={[0.3, 5.0, 10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      {/* South End Wall */}
      <mesh position={[0, 2.5, 18.8]}>
        <boxGeometry args={[8.0, 5.0, 0.4]} />
        <meshStandardMaterial color="#090d16" roughness={0.8} />
      </mesh>

      {/* ========================================================
          8. SAFETY INDUCTION & PPE LOCKER BAY (SOUTH HALL)
         ======================================================== */}
      <group
        position={[0, 0, 16]}
        userData={{
          isInteractable: true,
          id: "station-safety-01",
          name: "Student Safety Induction & Locker Bay",
          category: "OpenLabs Safety Division",
          actionPrompt: "Review Safety Protocol [E]",
          description:
            "Equip essential Personal Protective Equipment (PPE) before entering wet chemical or laser laboratories.",
          doorData: LOBBY_DOORS.find((d) => d.id === "station-safety-01"),
        }}
      >
        {/* Locker Cabinet Units */}
        <mesh position={[-2.2, 1.2, 0]}>
          <boxGeometry args={[1.6, 2.4, 0.6]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[2.2, 1.2, 0]}>
          <boxGeometry args={[1.6, 2.4, 0.6]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Central Safety Bench & Eyewash Station */}
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[2.0, 1.0, 0.7]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        {/* Eyewash Basin */}
        <mesh position={[0, 1.05, 0]}>
          <cylinderGeometry args={[0.25, 0.2, 0.15, 16]} />
          <meshStandardMaterial color="#0284c7" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Safety Sign Board */}
        <mesh position={[0, 2.4, 0.35]}>
          <planeGeometry args={[2.0, 0.8]} />
          <meshStandardMaterial color="#020617" emissive="#818cf8" emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* ========================================================
          9. 3D LABORATORY DOORS ACROSS ALL WINGS
         ======================================================== */}
      {LOBBY_DOORS.filter((d) => d.id.startsWith("door-")).map((door) => (
        <LobbyDoorway key={door.id} door={door} />
      ))}
    </group>
  );
}

