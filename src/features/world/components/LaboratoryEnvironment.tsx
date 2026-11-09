"use client";

import React from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";

export function LaboratoryEnvironment() {
  // Station metadata dictionaries
  const titrationWorkbenchData = {
    isInteractable: true,
    id: "station-titration",
    name: "Central Titration Workbench",
    category: "Workstation",
    actionPrompt: "Inspect Titration Setup",
    description: "Main experimental workbench prepared for quantitative acid-base titration.",
    items: [
      "50 mL Precision Glass Burette (0.1 mL graduations)",
      "Burette Retort Stand & Dual Clamp",
      "250 mL Conical (Erlenmeyer) Flask",
      "White Contrast Ceramic Tile",
      "Magnetic Stirrer & Teflon Stir Bar"
    ],
  };

  const prepBenchData = {
    isInteractable: true,
    id: "station-prep",
    name: "Analytical Preparation Bench",
    category: "Workstation",
    actionPrompt: "Inspect Preparation Area",
    description: "Secondary workstation for standard solution preparation and sample dilution.",
    items: [
      "Digital Analytical Balance (±0.1 mg)",
      "100 mL Volumetric Flasks",
      "Glass Stirring Rods",
      "Wash Bottle with Deionized Water"
    ],
  };

  const reagentRackData = {
    isInteractable: true,
    id: "storage-chemicals",
    name: "Chemical Reagent Rack",
    category: "Chemicals",
    actionPrompt: "Browse Reagents",
    description: "Ventilated chemical storage shelf holding analytical reagents and pH indicators.",
    items: [
      "Hydrochloric Acid (HCl, 0.100 M standardized)",
      "Sodium Hydroxide (NaOH, unknown concentration)",
      "Phenolphthalein Indicator Solution (0.1% in ethanol)",
      "Methyl Orange Indicator Solution",
      "Deionized Water Reservoir"
    ],
  };

  const equipmentCabinetData = {
    isInteractable: true,
    id: "storage-equipment",
    name: "Glassware & Apparatus Cabinet",
    category: "Storage",
    actionPrompt: "Open Equipment Cabinet",
    description: "Clean laboratory glass cabinet storing calibrated volumetric apparatus.",
    items: [
      "25 mL Volumetric Transfer Pipettes",
      "Rubber Three-Valve Pipette Bulb Filler",
      "100 mL Glass Beakers (Borosilicate)",
      "250 mL Conical Flasks",
      "Small Glass Powder Funnels"
    ],
  };

  const sinkData = {
    isInteractable: true,
    id: "station-sink",
    name: "Washing Station & Neutralization Sink",
    category: "Facilities",
    actionPrompt: "Inspect Wash Station",
    description: "Acid-resistant polypropylene sink for glassware rinsing and safe neutralization disposal.",
    items: [
      "Gooseneck Laboratory Swivel Faucet",
      "Deionized Water Rinse Gun",
      "Drying Pegboard Rack",
      "Acid/Base Waste Carboy"
    ],
  };

  const safetyData = {
    isInteractable: true,
    id: "station-safety",
    name: "Emergency Eyewash & Safety Post",
    category: "Safety",
    actionPrompt: "Review Safety Equipment",
    description: "Essential lab safety station with emergency eyewash and hazard guidelines.",
    items: [
      "Dual-stream Emergency Eyewash Basin",
      "Chemical Splash Goggles Station",
      "Nitrile Gloves Dispenser (Sizes M/L)",
      "Acid Spill Neutralizer Kit (Sodium Bicarbonate)",
      "CO2 Fire Extinguisher (Class B/C)"
    ],
  };

  return (
    <group>
      {/* =========================================================================
          LIGHTING RIG (BRIGHT, CLEAN MODERN LABORATORY ILLUMINATION)
          ========================================================================= */}
      <ambientLight color="#ffffff" intensity={1.35} />
      <directionalLight position={[0, 4.5, 0]} intensity={1.8} color="#ffffff" />
      <directionalLight position={[4, 3.5, 3]} intensity={1.0} color="#f0f9ff" />
      <pointLight position={[0, 3.2, -0.6]} intensity={2.2} distance={10} color="#ffffff" />
      <pointLight position={[-3.5, 3.2, -0.6]} intensity={1.8} distance={8} color="#ffffff" />
      <pointLight position={[3.5, 3.2, -4.0]} intensity={1.8} distance={8} color="#ffffff" />
      <pointLight position={[-3.5, 3.2, -4.0]} intensity={1.8} distance={8} color="#ffffff" />

      {/* Overhead Fluorescent Luminaire Fixtures */}
      {[-3, 0, 3].map((xOffset) => (
        <group key={`lum-${xOffset}`} position={[xOffset, 3.48, -0.6]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.8, 0.6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}

      {/* =========================================================================
          ROOM ARCHITECTURE (12m x 10m x 3.5m - BRIGHT OFF-WHITE EPOXY & PANELS)
          ========================================================================= */}

      {/* 1. Floor */}
      <RigidBody type="fixed" colliders={false} position={[0, -0.05, 0]}>
        <CuboidCollider args={[6.0, 0.05, 5.0]} />
        <mesh receiveShadow>
          <boxGeometry args={[12.0, 0.1, 10.0]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.08} />
        </mesh>
      </RigidBody>

      {/* 2. Ceiling */}
      <RigidBody type="fixed" colliders={false} position={[0, 3.55, 0]}>
        <CuboidCollider args={[6.0, 0.05, 5.0]} />
        <mesh>
          <boxGeometry args={[12.0, 0.1, 10.0]} />
          <meshStandardMaterial color="#ffffff" roughness={0.6} />
        </mesh>
      </RigidBody>

      {/* 3. North Wall (Z = -5.0m) */}
      <RigidBody type="fixed" colliders={false} position={[0, 1.75, -5.1]}>
        <CuboidCollider args={[6.0, 1.75, 0.1]} />
        <mesh>
          <boxGeometry args={[12.0, 3.5, 0.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
      </RigidBody>

      {/* 4. East Wall (X = +6.0m) */}
      <RigidBody type="fixed" colliders={false} position={[6.1, 1.75, 0]}>
        <CuboidCollider args={[0.1, 1.75, 5.0]} />
        <mesh>
          <boxGeometry args={[0.2, 3.5, 10.0]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
      </RigidBody>

      {/* 5. West Wall (X = -6.0m) */}
      <RigidBody type="fixed" colliders={false} position={[-6.1, 1.75, 0]}>
        <CuboidCollider args={[0.1, 1.75, 5.0]} />
        <mesh>
          <boxGeometry args={[0.2, 3.5, 10.0]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
      </RigidBody>

      {/* 6. South Wall with Entrance */}
      <RigidBody type="fixed" colliders={false} position={[-3.6, 1.75, 5.1]}>
        <CuboidCollider args={[2.4, 1.75, 0.1]} />
        <mesh>
          <boxGeometry args={[4.8, 3.5, 0.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
      </RigidBody>

      <RigidBody type="fixed" colliders={false} position={[3.6, 1.75, 5.1]}>
        <CuboidCollider args={[2.4, 1.75, 0.1]} />
        <mesh>
          <boxGeometry args={[4.8, 3.5, 0.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
      </RigidBody>

      <RigidBody type="fixed" colliders={false} position={[0, 2.9, 5.1]}>
        <CuboidCollider args={[1.2, 0.6, 0.1]} />
        <mesh>
          <boxGeometry args={[2.4, 1.2, 0.2]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
        </mesh>
      </RigidBody>

      {/* =========================================================================
          EXIT DOORWAY TO CHEMISTRY HALLWAY (Z = 5.0m)
          Walk-through portal & interactive doorway leading back to /chemistry
          ========================================================================= */}
      <group
        position={[0, 0, 5.0]}
        userData={{
          id: "door-exit",
          name: "Exit to Chemistry Hallway",
          isInteractable: true,
          actionPrompt: "Exit to Chemistry Hallway [E]",
        }}
      >
        {/* Generous Raycast Hit Volume spanning full doorway opening */}
        <mesh position={[0, 1.2, 0]} visible={false}>
          <boxGeometry args={[2.4, 2.4, 0.4]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>

        {/* Door Frame Posts (Dark Slate / Structural Aluminum) */}
        <mesh position={[-1.2, 1.15, 0]}>
          <boxGeometry args={[0.15, 2.3, 0.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[1.2, 1.15, 0]}>
          <boxGeometry args={[0.15, 2.3, 0.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0, 2.3, 0]}>
          <boxGeometry args={[2.55, 0.12, 0.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.7} />
        </mesh>

        {/* Illuminated Transom Header Sign */}
        <mesh position={[0, 2.65, 0.05]}>
          <boxGeometry args={[2.2, 0.45, 0.08]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        {/* Green Illuminated EXIT Sign Surface */}
        <mesh position={[0, 2.65, 0.1]}>
          <planeGeometry args={[1.8, 0.3]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>

        {/* Green Safety Status Beacon */}
        <mesh position={[0, 2.95, 0.12]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <pointLight position={[0, 2.95, 0.25]} color="#10b981" intensity={1.8} distance={6} />

        {/* Double Glass Door Panels (Frosted Architectural Glass) */}
        <mesh position={[-0.58, 1.1, 0]}>
          <boxGeometry args={[1.05, 2.15, 0.06]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            transmission={0.85}
            transparent
            opacity={0.5}
            roughness={0.15}
            ior={1.45}
          />
        </mesh>
        <mesh position={[0.58, 1.1, 0]}>
          <boxGeometry args={[1.05, 2.15, 0.06]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            transmission={0.85}
            transparent
            opacity={0.5}
            roughness={0.15}
            ior={1.45}
          />
        </mesh>

        {/* Chrome Door Handles */}
        <mesh position={[-0.08, 1.1, 0.06]}>
          <cylinderGeometry args={[0.018, 0.018, 0.6, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0.08, 1.1, 0.06]}>
          <cylinderGeometry args={[0.018, 0.018, 0.6, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Floor Guide Threshold Line */}
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[2.3, 0.02, 0.35]} />
          <meshBasicMaterial color="#0284c7" />
        </mesh>
      </group>

      {/* =========================================================================
          WORKBENCHES & LAB STATIONS
          ========================================================================= */}

      {/* Central Titration Workbench */}
      <RigidBody type="fixed" colliders={false} position={[0, 0.45, -0.6]}>
        <CuboidCollider args={[1.65, 0.45, 0.65]} />
        {/* Base cabinets */}
        <mesh position={[0, -0.05, 0]} userData={titrationWorkbenchData}>
          <boxGeometry args={[3.1, 0.8, 1.1]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.2} />
        </mesh>
        {/* Countertop */}
        <mesh position={[0, 0.45, 0]} userData={titrationWorkbenchData}>
          <boxGeometry args={[3.2, 0.1, 1.2]} />
          <meshStandardMaterial color="#0284c7" roughness={0.25} metalness={0.15} />
        </mesh>
      </RigidBody>

      {/* Secondary Preparation Workbench (West) */}
      <RigidBody type="fixed" colliders={false} position={[-3.6, 0.45, -0.6]}>
        <CuboidCollider args={[1.25, 0.45, 0.65]} />
        <mesh position={[0, -0.05, 0]} userData={prepBenchData}>
          <boxGeometry args={[2.3, 0.8, 1.1]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.45, 0]} userData={prepBenchData}>
          <boxGeometry args={[2.4, 0.1, 1.2]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
      </RigidBody>

      {/* =========================================================================
          STORAGE AREAS
          ========================================================================= */}

      {/* =========================================================================
          STORAGE AREAS (OPEN ARCHITECTURAL SHELVING - VISIBLE & INTERACTABLE)
          ========================================================================= */}

      {/* Chemical Storage Area: Tiered Reagent Rack (North-West) */}
      <group position={[-3.0, 1.1, -4.5]}>
        {/* Back wall panel */}
        <mesh position={[0, 0, -0.3]}>
          <boxGeometry args={[2.2, 2.2, 0.05]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        {/* Left side support */}
        <mesh position={[-1.075, 0, 0]}>
          <boxGeometry args={[0.05, 2.2, 0.65]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        {/* Right side support */}
        <mesh position={[1.075, 0, 0]}>
          <boxGeometry args={[0.05, 2.2, 0.65]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        {/* Base and Top */}
        <mesh position={[0, -1.075, 0]}>
          <boxGeometry args={[2.2, 0.05, 0.65]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.075, 0]}>
          <boxGeometry args={[2.2, 0.05, 0.65]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        {/* Top Header Sign */}
        <mesh position={[0, 0.95, 0.25]} userData={reagentRackData}>
          <boxGeometry args={[1.8, 0.15, 0.04]} />
          <meshStandardMaterial color="#059669" roughness={0.3} />
        </mesh>
        {/* Open shelf tiers */}
        {[-0.5, 0.0, 0.5].map((yOffset, i) => (
          <group key={`chem-shelf-${i}`} position={[0, yOffset, 0.05]}>
            <mesh userData={{ ...reagentRackData, isPlaceSurface: true }}>
              <boxGeometry args={[2.1, 0.04, 0.58]} />
              <meshStandardMaterial color="#10b981" roughness={0.25} />
            </mesh>
            {/* Front safety retention lip */}
            <mesh position={[0, 0.02, 0.28]}>
              <boxGeometry args={[2.1, 0.02, 0.02]} />
              <meshStandardMaterial color="#047857" roughness={0.3} />
            </mesh>
          </group>
        ))}
        {/* Dedicated shelf illumination */}
        <pointLight position={[0, 0.8, 0.5]} intensity={2.2} distance={6} color="#d1fae5" />
      </group>

      {/* Equipment Storage Area: Open Glassware Cabinet (North-East) */}
      <group position={[3.0, 1.1, -4.5]}>
        {/* Back wall panel */}
        <mesh position={[0, 0, -0.3]}>
          <boxGeometry args={[2.2, 2.2, 0.05]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        {/* Left side support */}
        <mesh position={[-1.075, 0, 0]}>
          <boxGeometry args={[0.05, 2.2, 0.65]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        {/* Right side support */}
        <mesh position={[1.075, 0, 0]}>
          <boxGeometry args={[0.05, 2.2, 0.65]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        {/* Base and Top */}
        <mesh position={[0, -1.075, 0]}>
          <boxGeometry args={[2.2, 0.05, 0.65]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.075, 0]}>
          <boxGeometry args={[2.2, 0.05, 0.65]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        {/* Top Header Sign */}
        <mesh position={[0, 0.95, 0.25]} userData={equipmentCabinetData}>
          <boxGeometry args={[1.8, 0.15, 0.04]} />
          <meshStandardMaterial color="#0284c7" roughness={0.3} />
        </mesh>
        {/* Open shelf tiers */}
        {[-0.5, 0.0, 0.5].map((yOffset, i) => (
          <group key={`glass-shelf-${i}`} position={[0, yOffset, 0.05]}>
            <mesh userData={{ ...equipmentCabinetData, isPlaceSurface: true }}>
              <boxGeometry args={[2.1, 0.04, 0.58]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.2} transparent opacity={0.8} />
            </mesh>
            {/* Front safety retention lip */}
            <mesh position={[0, 0.02, 0.28]}>
              <boxGeometry args={[2.1, 0.02, 0.02]} />
              <meshStandardMaterial color="#0369a1" roughness={0.3} />
            </mesh>
          </group>
        ))}
        {/* Dedicated shelf illumination */}
        <pointLight position={[0, 0.8, 0.5]} intensity={2.2} distance={6} color="#e0f2fe" />
      </group>

      {/* =========================================================================
          WASHING & SAFETY AREAS
          ========================================================================= */}

      {/* Washing Area (West Wall) */}
      <RigidBody type="fixed" colliders={false} position={[-5.3, 0.45, 2.0]}>
        <CuboidCollider args={[0.65, 0.45, 0.95]} />
        <mesh userData={sinkData}>
          <boxGeometry args={[1.2, 0.9, 1.8]} />
          <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0.2, 0.65, 0]} userData={sinkData}>
          <cylinderGeometry args={[0.02, 0.02, 0.4]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
        </mesh>
      </RigidBody>

      {/* Safety Area (East Wall) */}
      <RigidBody type="fixed" colliders={false} position={[5.4, 1.0, 3.2]}>
        <CuboidCollider args={[0.55, 1.0, 0.55]} />
        <mesh userData={safetyData}>
          <boxGeometry args={[0.2, 1.8, 0.8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.5} />
        </mesh>
        <mesh position={[-0.25, 0.1, 0]} userData={safetyData}>
          <cylinderGeometry args={[0.25, 0.2, 0.25]} />
          <meshStandardMaterial color="#facc15" roughness={0.4} />
        </mesh>
      </RigidBody>
    </group>
  );
}
