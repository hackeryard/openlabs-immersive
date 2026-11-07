"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";
import { DepartmentGate } from "../types";

interface MainLobbyGateProps {
  gate: DepartmentGate;
}

export function MainLobbyGate({ gate }: MainLobbyGateProps) {
  const rotationY = useMemo(() => {
    switch (gate.facing) {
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
  }, [gate.facing]);

  const isAvailable = gate.isAvailable;
  const statusColor = isAvailable ? "#10b981" : "#f59e0b";

  // Canvas texture for the department gate sign
  const signTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Crisp white/light-slate background with modern high-contrast borders
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1024, 256);

    // Department Accent Bar
    ctx.fillStyle = gate.accentColor;
    ctx.fillRect(0, 0, 1024, 16);

    // Border
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 1012, 244);

    // Gate Name
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 60px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(gate.name.toUpperCase(), 512, 95);

    // Subtitle
    ctx.fillStyle = "#475569";
    ctx.font = "600 28px sans-serif";
    ctx.fillText(gate.subtitle, 512, 150);

    // Status Badge
    ctx.fillStyle = statusColor;
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(isAvailable ? "● OPEN — ENTER DEPARTMENT" : "● COMING SOON", 512, 210);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [gate.name, gate.subtitle, gate.accentColor, isAvailable, statusColor]);

  return (
    <group position={gate.position} rotation={[0, rotationY, 0]}>
      {/* 1. Rapier Colliders */}
      <RigidBody type="fixed" colliders={false}>
        {/* Left Post */}
        <CuboidCollider args={[0.3, 2.2, 0.4]} position={[-2.4, 2.2, 0]} />
        {/* Right Post */}
        <CuboidCollider args={[0.3, 2.2, 0.4]} position={[2.4, 2.2, 0]} />
        {/* Lintel Header */}
        <CuboidCollider args={[2.6, 0.5, 0.4]} position={[0, 4.4, 0]} />
        {/* Barrier for unavailable gates */}
        {!isAvailable && (
          <CuboidCollider args={[2.2, 2.0, 0.15]} position={[0, 2.0, 0]} />
        )}
      </RigidBody>

      {/* 2. Visual Portal Architecture */}
      {/* Left Column Post */}
      <mesh position={[-2.4, 2.2, 0]}>
        <boxGeometry args={[0.5, 4.4, 0.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.4} />
      </mesh>
      {/* Right Column Post */}
      <mesh position={[2.4, 2.2, 0]}>
        <boxGeometry args={[0.5, 4.4, 0.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.4} />
      </mesh>

      {/* Accent Neon Frame Strips */}
      <mesh position={[-2.12, 2.2, 0.25]}>
        <boxGeometry args={[0.06, 4.2, 0.04]} />
        <meshBasicMaterial color={gate.accentColor} />
      </mesh>
      <mesh position={[2.12, 2.2, 0.25]}>
        <boxGeometry args={[0.06, 4.2, 0.04]} />
        <meshBasicMaterial color={gate.accentColor} />
      </mesh>
      <mesh position={[0, 4.15, 0.25]}>
        <boxGeometry args={[4.2, 0.06, 0.04]} />
        <meshBasicMaterial color={gate.accentColor} />
      </mesh>

      {/* Transom Signboard */}
      <mesh position={[0, 4.8, 0.1]}>
        <planeGeometry args={[4.6, 1.15]} />
        {signTexture ? (
          <meshBasicMaterial map={signTexture} />
        ) : (
          <meshStandardMaterial color="#ffffff" />
        )}
      </mesh>

      {/* Overhead Downlight Panel */}
      <mesh position={[0, 4.3, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 0.6]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <pointLight position={[0, 4.0, 0.6]} color="#ffffff" intensity={2.2} distance={8} />

      {/* 3. Interactive Gate Double Doors */}
      <group
        userData={{
          isInteractable: true,
          isGate: true,
          id: gate.id,
          name: gate.name,
          category: gate.departmentName,
          actionPrompt: isAvailable ? `Enter ${gate.name} [E]` : `${gate.name} [Coming Soon]`,
          doorData: gate,
          gateData: gate,
        }}
      >
        {/* Left Glass Door Panel */}
        <mesh position={[-1.05, 2.0, 0]}>
          <boxGeometry args={[2.0, 3.9, 0.08]} />
          <meshStandardMaterial
            color="#e0f2fe"
            roughness={0.1}
            metalness={0.9}
            transparent
            opacity={0.35}
          />
        </mesh>

        {/* Right Glass Door Panel */}
        <mesh position={[1.05, 2.0, 0]}>
          <boxGeometry args={[2.0, 3.9, 0.08]} />
          <meshStandardMaterial
            color="#e0f2fe"
            roughness={0.1}
            metalness={0.9}
            transparent
            opacity={0.35}
          />
        </mesh>

        {/* Stainless Steel Vertical Pull Handles */}
        <mesh position={[-0.1, 1.9, 0.1]}>
          <cylinderGeometry args={[0.025, 0.025, 1.2, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
        </mesh>
        <mesh position={[0.1, 1.9, 0.1]}>
          <cylinderGeometry args={[0.025, 0.025, 1.2, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
        </mesh>

        {/* Floor Guidance Line Strip */}
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.2, 0.4]} />
          <meshBasicMaterial color={gate.accentColor} />
        </mesh>
      </group>
    </group>
  );
}

