"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";
import { LobbyDoor } from "../types";

interface LobbyDoorwayProps {
  door: LobbyDoor;
}

export function LobbyDoorway({ door }: LobbyDoorwayProps) {
  // Compute rotation based on door facing
  const rotationY = useMemo(() => {
    switch (door.doorFacing) {
      case "north":
        return 0; // Faces South into the hall
      case "south":
        return Math.PI;
      case "east":
        return -Math.PI / 2;
      case "west":
        return Math.PI / 2;
      default:
        return 0;
    }
  }, [door.doorFacing]);

  const isActive = door.status === "active";
  const isMaintenance = door.status === "maintenance" || door.status === "development";

  // Status beacon color
  const statusColor = isActive ? "#10b981" : isMaintenance ? "#f59e0b" : "#6366f1";

  // Create canvas texture for the door transom sign
  const signTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Dark sleek background
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 512, 128);

    // Glowing border
    ctx.strokeStyle = door.accentColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 120);

    // Header: Room Code
    ctx.fillStyle = door.accentColor;
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(door.code.toUpperCase(), 256, 45);

    // Subtitle: Room Name
    ctx.fillStyle = "#f8fafc";
    ctx.font = "600 22px sans-serif";
    ctx.fillText(door.name, 256, 85);

    // Status label
    ctx.fillStyle = statusColor;
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(`● ${door.statusLabel.toUpperCase()}`, 256, 112);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [door.code, door.name, door.accentColor, door.statusLabel, statusColor]);

  return (
    <group position={door.position} rotation={[0, rotationY, 0]}>
      {/* 1. Rapier Colliders for Door Frame and Threshold */}
      <RigidBody type="fixed" colliders={false}>
        {/* Left Jamb Collider */}
        <CuboidCollider args={[0.2, 1.8, 0.3]} position={[-1.3, 1.8, 0]} />
        {/* Right Jamb Collider */}
        <CuboidCollider args={[0.2, 1.8, 0.3]} position={[1.3, 1.8, 0]} />
        {/* Top Header Collider */}
        <CuboidCollider args={[1.5, 0.4, 0.3]} position={[0, 3.4, 0]} />
        {/* Door Surface Barrier: Solid for inactive doors, sensor/interactive for active doors */}
        {!isActive && (
          <CuboidCollider args={[1.1, 1.5, 0.1]} position={[0, 1.5, 0]} />
        )}
      </RigidBody>

      {/* 2. Visual Door Portal Frame */}
      {/* Left Frame Post */}
      <mesh position={[-1.3, 1.6, 0]}>
        <boxGeometry args={[0.25, 3.2, 0.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* Right Frame Post */}
      <mesh position={[1.3, 1.6, 0]}>
        <boxGeometry args={[0.25, 3.2, 0.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* Lintel Bar */}
      <mesh position={[0, 3.25, 0]}>
        <boxGeometry args={[2.85, 0.3, 0.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* Accent Neon Frame Outline */}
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

      {/* 3. Backlit Digital Door Sign */}
      <mesh position={[0, 3.65, 0.05]}>
        <planeGeometry args={[2.4, 0.6]} />
        {signTexture ? (
          <meshBasicMaterial map={signTexture} />
        ) : (
          <meshStandardMaterial
            color="#0f172a"
            emissive={door.accentColor}
            emissiveIntensity={0.2}
          />
        )}
      </mesh>

      {/* 4. Status Indicator Beacon Light */}
      <mesh position={[0, 3.12, 0.22]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color={statusColor} />
      </mesh>
      <pointLight
        position={[0, 3.12, 0.35]}
        color={statusColor}
        intensity={isActive ? 2.5 : 1.2}
        distance={4.5}
      />

      {/* 5. Interactive Door Panels (Left & Right) */}
      <group
        userData={{
          isInteractable: true,
          isDoor: true,
          id: door.id,
          name: door.name,
          category: door.departmentName,
          actionPrompt: door.actionPrompt,
          description: door.description,
          doorData: door,
        }}
      >
        {/* Left Door Leaf */}
        <mesh position={[-0.55, 1.45, 0]}>
          <boxGeometry args={[1.05, 2.9, 0.08]} />
          <meshStandardMaterial
            color={isActive ? "#090d16" : "#0d1322"}
            roughness={0.2}
            metalness={0.8}
            transparent
            opacity={0.92}
          />
        </mesh>

        {/* Right Door Leaf */}
        <mesh position={[0.55, 1.45, 0]}>
          <boxGeometry args={[1.05, 2.9, 0.08]} />
          <meshStandardMaterial
            color={isActive ? "#090d16" : "#0d1322"}
            roughness={0.2}
            metalness={0.8}
            transparent
            opacity={0.92}
          />
        </mesh>

        {/* Glass Vision Panel (Left) */}
        <mesh position={[-0.55, 1.7, 0.02]}>
          <boxGeometry args={[0.4, 1.2, 0.09]} />
          <meshStandardMaterial
            color="#38bdf8"
            roughness={0.1}
            metalness={0.9}
            transparent
            opacity={0.35}
            emissive={door.accentColor}
            emissiveIntensity={isActive ? 0.35 : 0.05}
          />
        </mesh>

        {/* Glass Vision Panel (Right) */}
        <mesh position={[0.55, 1.7, 0.02]}>
          <boxGeometry args={[0.4, 1.2, 0.09]} />
          <meshStandardMaterial
            color="#38bdf8"
            roughness={0.1}
            metalness={0.9}
            transparent
            opacity={0.35}
            emissive={door.accentColor}
            emissiveIntensity={isActive ? 0.35 : 0.05}
          />
        </mesh>

        {/* Vertical Stainless Door Handles */}
        <mesh position={[-0.08, 1.35, 0.08]}>
          <cylinderGeometry args={[0.02, 0.02, 0.7, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
        </mesh>
        <mesh position={[0.08, 1.35, 0.08]}>
          <cylinderGeometry args={[0.02, 0.02, 0.7, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
        </mesh>

        {/* Electronic Access Keypad / RFID Scanner on Door Frame */}
        <mesh position={[1.42, 1.4, 0.2]}>
          <boxGeometry args={[0.12, 0.28, 0.05]} />
          <meshStandardMaterial color="#020617" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[1.42, 1.45, 0.23]}>
          <planeGeometry args={[0.08, 0.08]} />
          <meshBasicMaterial color={isActive ? "#10b981" : "#f59e0b"} />
        </mesh>

        {/* Floor Entry Threshold Strip */}
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[2.4, 0.03, 0.4]} />
          <meshStandardMaterial
            color={door.accentColor}
            emissive={door.accentColor}
            emissiveIntensity={isActive ? 0.6 : 0.1}
            roughness={0.5}
          />
        </mesh>
      </group>
    </group>
  );
}

