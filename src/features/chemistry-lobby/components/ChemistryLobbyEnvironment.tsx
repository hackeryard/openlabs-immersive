"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";
import { CHEMISTRY_EXPERIMENT_DOORS } from "@/features/lobby/data/buildingDirectory";
import { ExperimentDoor } from "@/features/lobby/types";

// Individual Door inside the Chemistry Department
function ChemExperimentDoor({ door }: { door: ExperimentDoor }) {
  const rotationY = useMemo(() => {
    switch (door.facing) {
      case "north":
        return 0;
      case "south":
        return Math.PI;
      case "east":
        return -Math.PI / 2;
      case "west":
        return Math.PI / 2;
      default:
        return 0;
    }
  }, [door.facing]);

  const isAvailable = door.isAvailable;
  const statusColor = isAvailable ? "#10b981" : "#f59e0b";

  // Transom sign texture
  const signTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 512, 160);

    ctx.fillStyle = door.accentColor;
    ctx.fillRect(0, 0, 512, 12);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 152);

    ctx.fillStyle = door.accentColor;
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(door.code.toUpperCase(), 256, 48);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(door.name, 256, 88);

    ctx.fillStyle = statusColor;
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(isAvailable ? "● ACTIVE WORKSTATION" : "● COMING SOON", 256, 130);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [door.code, door.name, door.accentColor, isAvailable, statusColor]);

  return (
    <group position={door.position} rotation={[0, rotationY, 0]}>
      {/* Rapier Colliders */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.2, 1.8, 0.3]} position={[-1.3, 1.8, 0]} />
        <CuboidCollider args={[0.2, 1.8, 0.3]} position={[1.3, 1.8, 0]} />
        <CuboidCollider args={[1.5, 0.4, 0.3]} position={[0, 3.4, 0]} />
        {!isAvailable && (
          <CuboidCollider args={[1.1, 1.5, 0.1]} position={[0, 1.5, 0]} />
        )}
      </RigidBody>

      {/* Frame Posts */}
      <mesh position={[-1.3, 1.6, 0]}>
        <boxGeometry args={[0.25, 3.2, 0.4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[1.3, 1.6, 0]}>
        <boxGeometry args={[0.25, 3.2, 0.4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[0, 3.25, 0]}>
        <boxGeometry args={[2.85, 0.3, 0.4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} metalness={0.5} />
      </mesh>

      {/* Neon Accent Trim */}
      <mesh position={[-1.2, 1.6, 0.15]}>
        <boxGeometry args={[0.04, 3.0, 0.04]} />
        <meshBasicMaterial color={door.accentColor} />
      </mesh>
      <mesh position={[1.2, 1.6, 0.15]}>
        <boxGeometry args={[0.04, 3.0, 0.04]} />
        <meshBasicMaterial color={door.accentColor} />
      </mesh>
      <mesh position={[0, 3.05, 0.15]}>
        <boxGeometry args={[2.44, 0.04, 0.04]} />
        <meshBasicMaterial color={door.accentColor} />
      </mesh>

      {/* Transom Sign */}
      <mesh position={[0, 3.65, 0.05]}>
        <planeGeometry args={[2.4, 0.7]} />
        {signTexture ? (
          <meshBasicMaterial map={signTexture} />
        ) : (
          <meshStandardMaterial color="#ffffff" />
        )}
      </mesh>

      {/* Status Light Beacon */}
      <mesh position={[0, 3.12, 0.22]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color={statusColor} />
      </mesh>
      <pointLight position={[0, 3.12, 0.35]} color={statusColor} intensity={2.0} distance={5} />

      {/* Interactive Door Panels */}
      <group
        userData={{
          isInteractable: true,
          isDoor: true,
          id: door.id,
          name: door.name,
          category: door.departmentName,
          actionPrompt: isAvailable ? `Enter ${door.name} [E]` : `${door.name} [Coming Soon]`,
          doorData: door,
        }}
      >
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

        {/* Handles */}
        <mesh position={[-0.08, 1.35, 0.08]}>
          <cylinderGeometry args={[0.02, 0.02, 0.7, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
        </mesh>
        <mesh position={[0.08, 1.35, 0.08]}>
          <cylinderGeometry args={[0.02, 0.02, 0.7, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
        </mesh>

        {/* Floor Line */}
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[2.4, 0.03, 0.4]} />
          <meshBasicMaterial color={door.accentColor} />
        </mesh>
      </group>
    </group>
  );
}

export function ChemistryLobbyEnvironment() {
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

    ctx.fillStyle = "#0284c7";
    ctx.fillRect(0, 0, 1024, 16);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 1012, 244);

    ctx.fillStyle = "#0284c7";
    ctx.font = "bold 56px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CHEMISTRY DEPARTMENT", 512, 95);

    ctx.fillStyle = "#334155";
    ctx.font = "600 28px sans-serif";
    ctx.fillText("Analytical Chemistry • Volumetric Titration • Reaction Kinetics", 512, 150);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("● LAB 101, LAB 102, LAB 103 & LAB 104 ALL ACTIVE & READY", 512, 205);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group>
      {/* ========================================================
          1. BRIGHT, PRISTINE LIGHTING RIG
         ======================================================== */}
      <ambientLight intensity={1.4} color="#ffffff" />
      <directionalLight position={[0, 15, 0]} intensity={1.8} color="#ffffff" castShadow />
      <directionalLight position={[5, 10, 5]} intensity={1.0} color="#e0f2fe" />

      {/* Hallway Overhead Lights */}
      {[-6, 0, 6].map((pz, idx) => (
        <group key={`light-${idx}`} position={[0, 4.3, pz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[3.5, 1.2]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight position={[0, -0.2, 0]} intensity={1.6} color="#ffffff" distance={8} />
        </group>
      ))}

      {/* ========================================================
          2. STRUCTURAL COLLIDERS
         ======================================================== */}
      <RigidBody type="fixed" colliders={false}>
        {/* Floor */}
        <CuboidCollider args={[5.0, 0.2, 14.0]} position={[0, -0.2, 0]} />
        {/* Ceiling */}
        <CuboidCollider args={[5.0, 0.2, 14.0]} position={[0, 4.6, 0]} />
        {/* Left Wall with doorway opening at Z = -2 for Lab 103 (Electrochemistry) */}
        <CuboidCollider args={[0.3, 2.5, 5.4]} position={[-3.6, 2.3, -8.6]} />
        <CuboidCollider args={[0.3, 2.5, 7.4]} position={[-3.6, 2.3, 6.6]} />
        <CuboidCollider args={[0.3, 0.8, 1.2]} position={[-3.6, 4.0, -2.0]} />
        {/* Right Wall with doorway openings at Z = -2 (Lab 102) and Z = 4.0 (Lab 104) */}
        <CuboidCollider args={[0.3, 2.5, 5.4]} position={[3.6, 2.3, -8.6]} />
        <CuboidCollider args={[0.3, 0.8, 1.2]} position={[3.6, 4.0, -2.0]} />
        <CuboidCollider args={[0.3, 2.5, 1.8]} position={[3.6, 2.3, 1.0]} />
        <CuboidCollider args={[0.3, 0.8, 1.2]} position={[3.6, 4.0, 4.0]} />
        <CuboidCollider args={[0.3, 2.5, 4.4]} position={[3.6, 2.3, 9.6]} />
        {/* North End Wall behind Titration Door */}
        <CuboidCollider args={[5.0, 2.5, 0.3]} position={[0, 2.3, -11.8]} />
        {/* South Wall behind Exit Door */}
        <CuboidCollider args={[5.0, 2.5, 0.3]} position={[0, 2.3, 10.8]} />
      </RigidBody>

      {/* ========================================================
          3. VISUAL ARCHITECTURE: FLOOR, WALLS, CEILING
         ======================================================== */}
      {/* Clean White Epoxy Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[7.2, 24]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.18} metalness={0.08} />
      </mesh>

      {/* Central Guide Strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <planeGeometry args={[0.25, 20]} />
        <meshBasicMaterial color="#0284c7" />
      </mesh>

      {/* Amber Floor Strip Branch to Lab 102 (Flame Test) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.7, 0.009, -2]}>
        <planeGeometry args={[3.2, 0.22]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>

      {/* Accent PointLight directly highlighting Lab 102 doorway */}
      <pointLight position={[2.8, 3.8, -2]} color="#f59e0b" intensity={2.5} distance={7} />

      {/* Emerald Floor Strip Branch to Lab 103 (Electrochemistry) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.7, 0.009, -2]}>
        <planeGeometry args={[3.2, 0.22]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* Accent PointLight directly highlighting Lab 103 doorway */}
      <pointLight position={[-2.8, 3.8, -2]} color="#10b981" intensity={2.5} distance={7} />

      {/* Purple Floor Strip Branch to Lab 104 (Universal Reaction Lab) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.7, 0.009, 4.0]}>
        <planeGeometry args={[3.2, 0.22]} />
        <meshBasicMaterial color="#a855f7" />
      </mesh>

      {/* Accent PointLight directly highlighting Lab 104 doorway */}
      <pointLight position={[2.8, 3.8, 4.0]} color="#a855f7" intensity={2.5} distance={7} />

      {/* White Architectural Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.4, 0]}>
        <planeGeometry args={[7.2, 24]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>

      {/* Side Walls */}
      {/* Left Wall */}
      <mesh position={[-3.6, 2.2, 0]}>
        <boxGeometry args={[0.2, 4.4, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {/* Right Wall */}
      <mesh position={[3.6, 2.2, 0]}>
        <boxGeometry args={[0.2, 4.4, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {/* North End Wall */}
      <mesh position={[0, 2.2, -11.8]}>
        <boxGeometry args={[7.2, 4.4, 0.2]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {/* South Wall */}
      <mesh position={[0, 2.2, 10.8]}>
        <boxGeometry args={[7.2, 4.4, 0.2]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>

      {/* Overhead Department Banner Sign */}
      <mesh position={[0, 3.8, -5.0]}>
        <planeGeometry args={[5.2, 1.2]} />
        {headerBannerTexture ? (
          <meshBasicMaterial map={headerBannerTexture} />
        ) : (
          <meshStandardMaterial color="#ffffff" />
        )}
      </mesh>

      {/* Decorative Science Vitrines along walls */}
      <mesh position={[-3.3, 1.2, 2.0]}>
        <boxGeometry args={[0.4, 2.0, 2.4]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.6} />
      </mesh>
      <mesh position={[3.3, 1.2, 0.5]}>
        <boxGeometry args={[0.4, 2.0, 1.6]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.6} />
      </mesh>

      {/* ========================================================
          4. EXPERIMENT LAB DOORS
         ======================================================== */}
      {CHEMISTRY_EXPERIMENT_DOORS.map((door) => (
        <ChemExperimentDoor key={door.id} door={door} />
      ))}
    </group>
  );
}

