"use client";

import React from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";

export function LaboratoryEnvironment() {
  return (
    <group>
      {/* =========================================================================
          LIGHTING RIG
          ========================================================================= */}
      <ambientLight color="#f8fafc" intensity={0.45} />

      {/* Primary Overhead Laboratory Downlights */}
      <directionalLight
        position={[0, 4.5, 0]}
        intensity={0.65}
        color="#ffffff"
      />
      <pointLight position={[0, 3.2, -0.5]} intensity={0.8} distance={8} color="#e0f2fe" />
      <pointLight position={[-3.5, 3.2, -4.0]} intensity={0.6} distance={6} color="#f0fdf4" />
      <pointLight position={[3.5, 3.2, -4.0]} intensity={0.6} distance={6} color="#fef3c7" />

      {/* =========================================================================
          ROOM ARCHITECTURE (12m x 10m x 3.5m)
          ========================================================================= */}

      {/* 1. Floor (12m x 10m) */}
      <RigidBody type="fixed" colliders={false} position={[0, -0.05, 0]}>
        <CuboidCollider args={[6.0, 0.05, 5.0]} />
        <mesh receiveShadow>
          <boxGeometry args={[12.0, 0.1, 10.0]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.1} />
        </mesh>
      </RigidBody>

      {/* 2. Ceiling */}
      <RigidBody type="fixed" colliders={false} position={[0, 3.55, 0]}>
        <CuboidCollider args={[6.0, 0.05, 5.0]} />
        <mesh>
          <boxGeometry args={[12.0, 0.1, 10.0]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
      </RigidBody>

      {/* 3. North Wall (Z = -5.0m) */}
      <RigidBody type="fixed" colliders={false} position={[0, 1.75, -5.1]}>
        <CuboidCollider args={[6.0, 1.75, 0.1]} />
        <mesh>
          <boxGeometry args={[12.0, 3.5, 0.2]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* 4. East Wall (X = +6.0m) */}
      <RigidBody type="fixed" colliders={false} position={[6.1, 1.75, 0]}>
        <CuboidCollider args={[0.1, 1.75, 5.0]} />
        <mesh>
          <boxGeometry args={[0.2, 3.5, 10.0]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* 5. West Wall (X = -6.0m) */}
      <RigidBody type="fixed" colliders={false} position={[-6.1, 1.75, 0]}>
        <CuboidCollider args={[0.1, 1.75, 5.0]} />
        <mesh>
          <boxGeometry args={[0.2, 3.5, 10.0]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* 6. South Wall with Entrance (Z = +5.0m) */}
      {/* South Wall - Left Segment */}
      <RigidBody type="fixed" colliders={false} position={[-3.6, 1.75, 5.1]}>
        <CuboidCollider args={[2.4, 1.75, 0.1]} />
        <mesh>
          <boxGeometry args={[4.8, 3.5, 0.2]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* South Wall - Right Segment */}
      <RigidBody type="fixed" colliders={false} position={[3.6, 1.75, 5.1]}>
        <CuboidCollider args={[2.4, 1.75, 0.1]} />
        <mesh>
          <boxGeometry args={[4.8, 3.5, 0.2]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* South Wall - Lintel over door frame (opening 2.4m wide x 2.3m high) */}
      <RigidBody type="fixed" colliders={false} position={[0, 2.9, 5.1]}>
        <CuboidCollider args={[1.2, 0.6, 0.1]} />
        <mesh>
          <boxGeometry args={[2.4, 1.2, 0.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* =========================================================================
          WORKBENCHES & LAB STATIONS
          ========================================================================= */}

      {/* Central Titration Workbench (Main Experiment Station) */}
      <RigidBody
        type="fixed"
        colliders={false}
        position={[0, 0.45, -0.6]}
        userData={{
          isInteractable: true,
          id: "station-titration",
          name: "Central Titration Workbench",
          category: "Workstation",
          actionPrompt: "Inspect Titration Apparatus",
        }}
      >
        <CuboidCollider args={[1.6, 0.45, 0.6]} />
        {/* Base cabinets */}
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[3.1, 0.8, 1.1]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.2} />
        </mesh>
        {/* Chemical-resistant dark resin countertop */}
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[3.2, 0.1, 1.2]} />
          <meshStandardMaterial color="#0284c7" roughness={0.2} metalness={0.1} />
        </mesh>
        {/* Burette Stand Base indicator on top */}
        <mesh position={[-0.4, 0.52, 0]}>
          <boxGeometry args={[0.3, 0.04, 0.4]} />
          <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.7} />
        </mesh>
      </RigidBody>

      {/* Secondary Preparation Workbench (West side) */}
      <RigidBody
        type="fixed"
        colliders={false}
        position={[-3.6, 0.45, -0.6]}
        userData={{
          isInteractable: true,
          id: "station-prep",
          name: "Analytical Preparation Bench",
          category: "Workstation",
          actionPrompt: "Inspect Prep Bench",
        }}
      >
        <CuboidCollider args={[1.2, 0.45, 0.6]} />
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[2.3, 0.8, 1.1]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[2.4, 0.1, 1.2]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
      </RigidBody>

      {/* =========================================================================
          STORAGE AREAS
          ========================================================================= */}

      {/* Chemical Storage Area: Reagent Rack (North-West) */}
      <RigidBody
        type="fixed"
        colliders={false}
        position={[-3.0, 1.1, -4.5]}
        userData={{
          isInteractable: true,
          id: "storage-chemicals",
          name: "Chemical Reagent Rack",
          category: "Chemicals",
          actionPrompt: "Browse Reagents (HCl, NaOH, Indicators)",
        }}
      >
        <CuboidCollider args={[1.1, 1.1, 0.35]} />
        {/* Shelf frame */}
        <mesh>
          <boxGeometry args={[2.2, 2.2, 0.7]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
        {/* Shelf tiers */}
        {[-0.5, 0.0, 0.5].map((yOffset, i) => (
          <mesh key={i} position={[0, yOffset, 0.1]}>
            <boxGeometry args={[2.0, 0.04, 0.5]} />
            <meshStandardMaterial color="#059669" roughness={0.3} />
          </mesh>
        ))}
      </RigidBody>

      {/* Equipment Storage Area: Glassware Cabinet (North-East) */}
      <RigidBody
        type="fixed"
        colliders={false}
        position={[3.0, 1.1, -4.5]}
        userData={{
          isInteractable: true,
          id: "storage-equipment",
          name: "Glassware & Equipment Storage",
          category: "Storage",
          actionPrompt: "Open Equipment Storage",
        }}
      >
        <CuboidCollider args={[1.1, 1.1, 0.35]} />
        <mesh>
          <boxGeometry args={[2.2, 2.2, 0.7]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
        {/* Glass doors aesthetic */}
        <mesh position={[0, 0, 0.36]}>
          <boxGeometry args={[2.0, 2.0, 0.02]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.25} roughness={0.1} />
        </mesh>
      </RigidBody>

      {/* =========================================================================
          WASHING & SAFETY AREAS
          ========================================================================= */}

      {/* Washing Area: Stainless Steel Sink Station (West Wall) */}
      <RigidBody
        type="fixed"
        colliders={false}
        position={[-5.3, 0.45, 2.0]}
        userData={{
          isInteractable: true,
          id: "station-sink",
          name: "Laboratory Sink & Washing Station",
          category: "Facilities",
          actionPrompt: "Use Sink / Rinse Apparatus",
        }}
      >
        <CuboidCollider args={[0.6, 0.45, 0.9]} />
        {/* Countertop */}
        <mesh>
          <boxGeometry args={[1.2, 0.9, 1.8]} />
          <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.7} />
        </mesh>
        {/* Faucet geometry */}
        <mesh position={[0.2, 0.65, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.4]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
        </mesh>
      </RigidBody>

      {/* Safety Area: Emergency Eyewash & Safety Post (East Wall) */}
      <RigidBody
        type="fixed"
        colliders={false}
        position={[5.4, 1.0, 3.2]}
        userData={{
          isInteractable: true,
          id: "station-safety",
          name: "Emergency Eyewash & Safety Station",
          category: "Safety",
          actionPrompt: "Inspect Emergency Equipment",
        }}
      >
        <CuboidCollider args={[0.5, 1.0, 0.5]} />
        {/* Safety cabinet / backboard */}
        <mesh>
          <boxGeometry args={[0.2, 1.8, 0.8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.5} />
        </mesh>
        {/* Eyewash basin */}
        <mesh position={[-0.25, 0.1, 0]}>
          <cylinderGeometry args={[0.25, 0.2, 0.25]} />
          <meshStandardMaterial color="#facc15" roughness={0.4} />
        </mesh>
      </RigidBody>
    </group>
  );
}

