"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";
import { BIOLOGY_EXPERIMENT_DOORS } from "@/features/lobby/data/buildingDirectory";
import { ExperimentDoor } from "@/features/lobby/types";

// Individual Door inside the Biology Department
function BioExperimentDoor({ door }: { door: ExperimentDoor }) {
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
            color="#ecfdf5"
            roughness={0.15}
            metalness={0.8}
            transparent
            opacity={0.35}
          />
        </mesh>
        <mesh position={[0.55, 1.45, 0]}>
          <boxGeometry args={[1.05, 2.9, 0.08]} />
          <meshStandardMaterial
            color="#ecfdf5"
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

// Centerpiece: Double-Helix DNA Sculpture
function DnaCenterpiece() {
  const basePairs = useMemo(() => {
    const pairs = [];
    const count = 18;
    const height = 2.4;
    const radius = 0.45;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 4;
      const y = (i / count) * height + 0.8;
      const x1 = Math.cos(angle) * radius;
      const z1 = Math.sin(angle) * radius;
      const x2 = -x1;
      const z2 = -z1;
      pairs.push({ x1, z1, x2, z2, y, angle });
    }
    return pairs;
  }, []);

  return (
    <group position={[0, 0, 0]}>
      {/* Plinth */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.8, 0.9, 0.8, 32]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.75, 0.75, 0.04, 32]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* Glass Enclosure Cylinder */}
      <mesh position={[0, 2.0, 0]}>
        <cylinderGeometry args={[0.65, 0.65, 2.4, 32, 1, true]} />
        <meshStandardMaterial
          color="#d1fae5"
          roughness={0.05}
          metalness={0.1}
          transparent
          opacity={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* DNA Helix rungs & backbone spheres */}
      {basePairs.map((pair, idx) => (
        <group key={idx}>
          {/* Left Backbone Sphere */}
          <mesh position={[pair.x1, pair.y, pair.z1]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
          {/* Right Backbone Sphere */}
          <mesh position={[pair.x2, pair.y, pair.z2]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshBasicMaterial color="#06b6d4" />
          </mesh>
          {/* Connecting Base Pair Hydrogen Bond Bar */}
          <mesh
            position={[0, pair.y, 0]}
            rotation={[0, -pair.angle, 0]}
          >
            <boxGeometry args={[0.85, 0.02, 0.02]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#34d399" : "#67e8f9"}
              roughness={0.4}
              metalness={0.3}
            />
          </mesh>
        </group>
      ))}

      {/* Subtle interior glow */}
      <pointLight position={[0, 2.0, 0]} color="#10b981" intensity={1.8} distance={4} />
    </group>
  );
}

export function BiologyLobbyEnvironment() {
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

    ctx.fillStyle = "#10b981";
    ctx.fillRect(0, 0, 1024, 16);
    ctx.fillRect(0, 240, 1024, 16);

    ctx.fillStyle = "#059669";
    ctx.font = "bold 44px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DEPARTMENT OF BIOLOGY & LIFE SCIENCES", 512, 95);

    ctx.fillStyle = "#64748b";
    ctx.font = "600 24px sans-serif";
    ctx.fillText("CYTOLOGY • CELLULAR MICROSCOPY • GENETICS • BIOREACTORS", 512, 160);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("LAB 301 ACTIVE • CELLULAR RESEARCH DIVISION", 512, 210);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group>
      {/* ========================================================
          1. BRIGHT LUMINESCENT LIGHTING RIG
         ======================================================== */}
      <ambientLight intensity={1.35} />
      <directionalLight
        position={[10, 15, 10]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-10, 12, -10]} intensity={0.9} />
      <directionalLight position={[0, 10, -5]} intensity={0.8} />

      {/* Ceiling LED troffers */}
      <pointLight position={[0, 4.8, -5]} intensity={1.8} distance={15} color="#ecfdf5" />
      <pointLight position={[0, 4.8, 3]} intensity={1.8} distance={15} color="#ecfdf5" />

      {/* ========================================================
          2. STRUCTURAL BOUNDARIES & RAPIER COLLIDERS
         ======================================================== */}
      <RigidBody type="fixed" colliders={false}>
        {/* Main Floor */}
        <CuboidCollider args={[5.0, 0.2, 12.0]} position={[0, -0.2, 0]} />

        {/* Ceiling */}
        <CuboidCollider args={[5.0, 0.2, 12.0]} position={[0, 5.2, 0]} />

        {/* West Wall with Lab 303 portal opening */}
        <CuboidCollider args={[0.3, 2.6, 3.8]} position={[-3.8, 2.6, -6.2]} />
        <CuboidCollider args={[0.3, 2.6, 3.8]} position={[-3.8, 2.6, 4.2]} />

        {/* East Wall with Lab 302 portal opening */}
        <CuboidCollider args={[0.3, 2.6, 3.8]} position={[3.8, 2.6, -6.2]} />
        <CuboidCollider args={[0.3, 2.6, 3.8]} position={[3.8, 2.6, 4.2]} />

        {/* North Wall with Lab 301 portal opening */}
        <CuboidCollider args={[1.2, 2.6, 0.3]} position={[-2.6, 2.6, -11.0]} />
        <CuboidCollider args={[1.2, 2.6, 0.3]} position={[2.6, 2.6, -11.0]} />

        {/* South Wall with Atrium portal opening */}
        <CuboidCollider args={[1.2, 2.6, 0.3]} position={[-2.6, 2.6, 10.0]} />
        <CuboidCollider args={[1.2, 2.6, 0.3]} position={[2.6, 2.6, 10.0]} />

        {/* Center Plinth Collider */}
        <CuboidCollider args={[0.8, 1.5, 0.8]} position={[0, 1.5, 0]} />
      </RigidBody>

      {/* ========================================================
          3. ARCHITECTURAL SURFACES: FLOOR, CEILING & WALLS
         ======================================================== */}
      {/* Polished White Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[7.2, 22]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.15} metalness={0.08} />
      </mesh>

      {/* Emerald Guide Pathway down corridor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[0.3, 20]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
      {/* Cross pathway into side labs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -2]}>
        <planeGeometry args={[6.8, 0.3]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* High Ceiling with acoustic panels */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5.0, 0]}>
        <planeGeometry args={[7.2, 22]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} />
      </mesh>

      {/* Recessed Ceiling Light Strips */}
      <mesh position={[-1.8, 4.95, 0]}>
        <boxGeometry args={[0.2, 0.05, 18]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[1.8, 4.95, 0]}>
        <boxGeometry args={[0.2, 0.05, 18]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Corridor Walls - West Wall */}
      <mesh position={[-3.6, 2.5, -6.2]}>
        <boxGeometry args={[0.2, 5.0, 7.6]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>
      <mesh position={[-3.6, 2.5, 4.2]}>
        <boxGeometry args={[0.2, 5.0, 7.6]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>

      {/* Corridor Walls - East Wall */}
      <mesh position={[3.6, 2.5, -6.2]}>
        <boxGeometry args={[0.2, 5.0, 7.6]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>
      <mesh position={[3.6, 2.5, 4.2]}>
        <boxGeometry args={[0.2, 5.0, 7.6]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>

      {/* North Wall Flanking */}
      <mesh position={[-2.6, 2.5, -10.8]}>
        <boxGeometry args={[2.0, 5.0, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>
      <mesh position={[2.6, 2.5, -10.8]}>
        <boxGeometry args={[2.0, 5.0, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>

      {/* South Wall Flanking */}
      <mesh position={[-2.6, 2.5, 9.8]}>
        <boxGeometry args={[2.0, 5.0, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>
      <mesh position={[2.6, 2.5, 9.8]}>
        <boxGeometry args={[2.0, 5.0, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>

      {/* Department Banner Overhead at North Portal */}
      <mesh position={[0, 4.3, -10.7]}>
        <planeGeometry args={[5.0, 1.25]} />
        {bannerTexture ? (
          <meshBasicMaterial map={bannerTexture} />
        ) : (
          <meshStandardMaterial color="#ffffff" />
        )}
      </mesh>

      {/* Centerpiece DNA Sculpture */}
      <DnaCenterpiece />

      {/* ========================================================
          4. EXPERIMENT ENTRANCE DOORS
         ======================================================== */}
      {BIOLOGY_EXPERIMENT_DOORS.map((door) => (
        <BioExperimentDoor key={door.id} door={door} />
      ))}
    </group>
  );
}

