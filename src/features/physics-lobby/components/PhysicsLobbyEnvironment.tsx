"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";
import { PHYSICS_EXPERIMENT_DOORS } from "@/features/lobby/data/buildingDirectory";
import { ExperimentDoor } from "@/features/lobby/types";

// Individual Door inside the Physics Department
function PhysExperimentDoor({ door }: { door: ExperimentDoor }) {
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
            color="#fef3c7"
            roughness={0.15}
            metalness={0.8}
            transparent
            opacity={0.35}
          />
        </mesh>
        <mesh position={[0.55, 1.45, 0]}>
          <boxGeometry args={[1.05, 2.9, 0.08]} />
          <meshStandardMaterial
            color="#fef3c7"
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

export function PhysicsLobbyEnvironment() {
  // Department banner canvas texture
  const bannerTexture = useMemo(() => {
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

    ctx.fillStyle = "#d97706";
    ctx.font = "bold 44px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DEPARTMENT OF PHYSICS", 512, 95);

    ctx.fillStyle = "#64748b";
    ctx.font = "600 24px sans-serif";
    ctx.fillText("KINEMATICS • BALLISTICS • WAVE OPTICS • ELECTROMAGNETISM", 512, 160);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("LAB 201 ACTIVE • ADVANCED RESEARCH DIVISION", 512, 210);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group>
      {/* ========================================================
          1. BRIGHT PRISTINE LIGHTING RIG
         ======================================================== */}
      <ambientLight intensity={1.35} color="#ffffff" />
      <directionalLight
        position={[8, 15, 6]}
        intensity={1.8}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-8, 12, -6]} intensity={1.1} color="#fef3c7" />

      {/* Corridor luminaire fixtures */}
      {[
        [0, 4.4, -6],
        [0, 4.4, -2],
        [0, 4.4, 2],
        [0, 4.4, 6],
      ].map(([px, py, pz], idx) => (
        <group key={`phys-luminaire-${idx}`} position={[px, py, pz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.6, 2.4]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight position={[0, -0.3, 0]} intensity={1.6} color="#ffffff" distance={10} />
        </group>
      ))}

      {/* Portal Accent Lights */}
      <pointLight position={[0, 3.5, -9.2]} intensity={2.2} color="#f59e0b" distance={8} />
      <pointLight position={[0, 3.5, 8.2]} intensity={2.0} color="#818cf8" distance={8} />

      {/* ========================================================
          2. STRUCTURAL RAPIER COLLIDERS
         ======================================================== */}
      <RigidBody type="fixed" colliders={false}>
        {/* Floor Ground */}
        <CuboidCollider args={[8, 0.2, 14]} position={[0, -0.2, 0]} />
        {/* Ceiling */}
        <CuboidCollider args={[8, 0.2, 14]} position={[0, 4.7, 0]} />

        {/* East Wall with Lab 202 doorway opening */}
        <CuboidCollider args={[0.3, 2.5, 3.2]} position={[3.6, 2.5, -6.8]} />
        <CuboidCollider args={[0.3, 2.5, 4.5]} position={[3.6, 2.5, 4.5]} />
        <CuboidCollider args={[0.3, 0.5, 1.6]} position={[3.6, 4.0, -2.0]} />

        {/* West Wall with Lab 203 doorway opening */}
        <CuboidCollider args={[0.3, 2.5, 3.2]} position={[-3.6, 2.5, -6.8]} />
        <CuboidCollider args={[0.3, 2.5, 4.5]} position={[-3.6, 2.5, 4.5]} />
        <CuboidCollider args={[0.3, 0.5, 1.6]} position={[-3.6, 4.0, -2.0]} />

        {/* North Wall with Lab 201 doorway opening */}
        <CuboidCollider args={[1.1, 2.5, 0.3]} position={[-2.4, 2.5, -10.2]} />
        <CuboidCollider args={[1.1, 2.5, 0.3]} position={[2.4, 2.5, -10.2]} />
        <CuboidCollider args={[1.5, 0.5, 0.3]} position={[0, 4.0, -10.2]} />

        {/* South Wall with Exit doorway opening */}
        <CuboidCollider args={[1.1, 2.5, 0.3]} position={[-2.4, 2.5, 9.5]} />
        <CuboidCollider args={[1.1, 2.5, 0.3]} position={[2.4, 2.5, 9.5]} />
        <CuboidCollider args={[1.5, 0.5, 0.3]} position={[0, 4.0, 9.5]} />
      </RigidBody>

      {/* ========================================================
          3. VISUAL ARCHITECTURE: FLOOR & CEILING
         ======================================================== */}
      {/* Polished White Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[7.2, 22]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.16} metalness={0.1} />
      </mesh>

      {/* Amber Runner Strip leading to Lab 201 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -0.5]}>
        <planeGeometry args={[0.3, 19]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>

      {/* Lateral floor indicator lines to Lab 202 & 203 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.6, 0.006, -2]}>
        <planeGeometry args={[3.2, 0.15]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.6, 0.006, -2]}>
        <planeGeometry args={[3.2, 0.15]} />
        <meshBasicMaterial color="#3b82f6" />
      </mesh>

      {/* White Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.5, 0]}>
        <planeGeometry args={[7.2, 22]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>

      {/* ========================================================
          4. CORRIDOR WALLS
         ======================================================== */}
      {/* East Walls */}
      <mesh position={[3.6, 2.25, -6.8]}>
        <boxGeometry args={[0.2, 4.5, 6.4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[3.6, 2.25, 4.5]}>
        <boxGeometry args={[0.2, 4.5, 9.0]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[3.6, 3.9, -2.0]}>
        <boxGeometry args={[0.2, 1.2, 3.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>

      {/* West Walls */}
      <mesh position={[-3.6, 2.25, -6.8]}>
        <boxGeometry args={[0.2, 4.5, 6.4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[-3.6, 2.25, 4.5]}>
        <boxGeometry args={[0.2, 4.5, 9.0]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[-3.6, 3.9, -2.0]}>
        <boxGeometry args={[0.2, 1.2, 3.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>

      {/* North Walls flanking Door 201 */}
      <mesh position={[-2.4, 2.25, -10.2]}>
        <boxGeometry args={[2.4, 4.5, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[2.4, 2.25, -10.2]}>
        <boxGeometry args={[2.4, 4.5, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[0, 4.0, -10.2]}>
        <boxGeometry args={[3.0, 1.0, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>

      {/* South Walls flanking Exit Door */}
      <mesh position={[-2.4, 2.25, 9.5]}>
        <boxGeometry args={[2.4, 4.5, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[2.4, 2.25, 9.5]}>
        <boxGeometry args={[2.4, 4.5, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>
      <mesh position={[0, 4.0, 9.5]}>
        <boxGeometry args={[3.0, 1.0, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </mesh>

      {/* Top Department Banner */}
      <mesh position={[0, 3.8, -9.95]}>
        <planeGeometry args={[4.2, 1.0]} />
        {bannerTexture ? (
          <meshBasicMaterial map={bannerTexture} />
        ) : (
          <meshStandardMaterial color="#f59e0b" />
        )}
      </mesh>

      {/* ========================================================
          5. PHYSICS DEPARTMENT DOORS
         ======================================================== */}
      {PHYSICS_EXPERIMENT_DOORS.map((door) => (
        <PhysExperimentDoor key={door.id} door={door} />
      ))}
    </group>
  );
}

