"use client";

import React, { useMemo } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";
import { BeakerMesh } from "./BeakerMesh";
import { BunsenBurnerApparatus } from "./BunsenBurnerApparatus";
import { PhysicalLabItems } from "./PhysicalLabItems";
import { useReactionLabStore } from "../store/useReactionLabStore";

export function ReactionLabEnvironment() {
  const vessel = useReactionLabStore((s) => s.vessel);
  const burner = useReactionLabStore((s) => s.burner);
  const stirrer = useReactionLabStore((s) => s.stirrer);
  const physicalItems = useReactionLabStore((s) => s.physicalItems);
  const pickupPhysicalItem = useReactionLabStore((s) => s.pickupPhysicalItem);

  // Laboratory Header Banner Canvas Texture
  const bannerTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1024, 256);

    ctx.fillStyle = "#a855f7";
    ctx.fillRect(0, 0, 1024, 16);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 1012, 244);

    ctx.fillStyle = "#7e22ce";
    ctx.font = "bold 48px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("UNIVERSAL REACTION & SYNTHESIS LAB", 512, 85);

    ctx.fillStyle = "#334155";
    ctx.font = "600 26px sans-serif";
    ctx.fillText("Lab 104 • Unconstrained Elemental Reactions • Stoichiometry & Kinetics", 512, 140);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("● 118-ELEMENT CHEMICAL DISPENSARY ACTIVE", 512, 195);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group>
      {/* =========================================================================
          1. BRIGHT PRISTINE LABORATORY LIGHTING
          ========================================================================= */}
      <ambientLight color="#ffffff" intensity={1.35} />
      <directionalLight position={[0, 5.0, 0]} intensity={1.8} color="#ffffff" castShadow />
      <directionalLight position={[4, 4.0, 3]} intensity={1.0} color="#f0f9ff" />
      <pointLight position={[0, 3.2, -0.6]} intensity={2.2} distance={10} color="#ffffff" />
      <pointLight position={[-3.5, 3.2, -0.6]} intensity={1.8} distance={8} color="#ffffff" />
      <pointLight position={[3.5, 3.2, 0]} intensity={1.8} distance={8} color="#ffffff" />

      {/* Ceiling Luminaires */}
      {[-3, 0, 3].map((xOffset) => (
        <group key={`lum-${xOffset}`} position={[xOffset, 4.95, -0.6]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.0, 0.7]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight position={[0, -0.2, 0]} intensity={1.4} distance={8} color="#ffffff" />
        </group>
      ))}

      {/* =========================================================================
          2. ROOM ARCHITECTURE & RAPIER COLLIDERS
          ========================================================================= */}
      <RigidBody type="fixed" colliders={false}>
        {/* Floor */}
        <CuboidCollider args={[8, 0.1, 8]} position={[0, -0.1, 0]} />
        {/* North Wall */}
        <CuboidCollider args={[8, 3, 0.2]} position={[0, 3, -6]} />
        {/* South Wall with doorway */}
        <CuboidCollider args={[2.8, 3, 0.2]} position={[-4.0, 3, 6]} />
        <CuboidCollider args={[2.8, 3, 0.2]} position={[4.0, 3, 6]} />
        <CuboidCollider args={[1.2, 0.9, 0.2]} position={[0, 4.1, 6]} />
        {/* East Wall */}
        <CuboidCollider args={[0.2, 3, 8]} position={[6, 3, 0]} />
        {/* West Wall */}
        <CuboidCollider args={[0.2, 3, 8]} position={[-6, 3, 0]} />

        {/* Central Chemical Workbench Collider (Solid ergonomic 0.95m height) */}
        <CuboidCollider args={[1.6, 0.475, 0.7]} position={[0, 0.475, -0.6]} />
        {/* Reagent Side Shelf Table Collider */}
        <CuboidCollider args={[0.4, 0.475, 1.8]} position={[4.8, 0.475, -0.6]} />
        {/* Wash Sink Table Collider */}
        <CuboidCollider args={[0.4, 0.475, 1.5]} position={[-4.8, 0.475, -0.6]} />
      </RigidBody>

      {/* White Epoxy Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.16} metalness={0.08} />
      </mesh>

      {/* Purple Guide Floor Strip from South Entrance to Center Bench */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 2.5]}>
        <planeGeometry args={[0.3, 6.8]} />
        <meshBasicMaterial color="#a855f7" />
      </mesh>

      {/* North Wall */}
      <mesh position={[0, 2.5, -6]} receiveShadow>
        <planeGeometry args={[16, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {/* Overhead Header Banner */}
      <mesh position={[0, 3.6, -5.92]}>
        <planeGeometry args={[6.4, 1.6]} />
        {bannerTexture ? (
          <meshBasicMaterial map={bannerTexture} />
        ) : (
          <meshStandardMaterial color="#ffffff" />
        )}
      </mesh>

      {/* South Wall with Doorway */}
      <mesh position={[-4.0, 2.5, 6]} receiveShadow>
        <planeGeometry args={[5.6, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[4.0, 2.5, 6]} receiveShadow>
        <planeGeometry args={[5.6, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[0, 4.1, 6]} receiveShadow>
        <planeGeometry args={[2.4, 1.8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>

      {/* East & West Walls */}
      <mesh position={[6, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[16, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[-6, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[16, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>

      {/* =========================================================================
          3. CENTRAL EXPERIMENTAL WORKBENCH (0.95m WORKING HEIGHT)
          ========================================================================= */}
      <group position={[0, 0, -0.6]}>
        {/* Phenolic Resin Chemical Countertop */}
        <mesh position={[0, 0.93, 0]} receiveShadow>
          <boxGeometry args={[3.2, 0.05, 1.4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.4} />
        </mesh>
        {/* Heavy Steel Frame Base */}
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[3.0, 0.9, 1.2]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.6} />
        </mesh>

        {/* ── APPARATUS 1: MAGNETIC STIRRER & HOTPLATE UNIT ── */}
        <group position={[-0.35, 0.955, 0]}>
          {/* Ceramic Top Plate */}
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.38, 0.04, 0.38]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.15} />
          </mesh>
          {/* Base Chassis with Display */}
          <mesh position={[0, -0.015, 0]}>
            <boxGeometry args={[0.42, 0.05, 0.44]} />
            <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.5} />
          </mesh>
          {/* Digital LED Readout */}
          <mesh position={[0, 0.01, 0.19]} rotation={[-Math.PI / 6, 0, 0]}>
            <planeGeometry args={[0.18, 0.04]} />
            <meshBasicMaterial color={stirrer.isOn ? "#38bdf8" : "#334155"} />
          </mesh>

          {/* MAIN 500 mL REACTION BEAKER ON TOP OF HOTPLATE */}
          <BeakerMesh position={[0, 0.04, 0]} />
        </group>

        {/* ── APPARATUS 2: BUNSEN BURNER HEATING STATION ── */}
        <group position={[0.45, 0.955, 0]}>
          {/* Steel Tripod Legs */}
          {[-0.12, 0.12].map((x) =>
            [-0.12, 0.12].map((z) => (
              <mesh key={`tripod-${x}-${z}`} position={[x, 0.1, z]}>
                <cylinderGeometry args={[0.005, 0.005, 0.2, 8]} />
                <meshStandardMaterial color="#64748b" metalness={0.8} />
              </mesh>
            ))
          )}
          {/* Ceramic Wire Gauze Square */}
          <mesh position={[0, 0.205, 0]}>
            <boxGeometry args={[0.26, 0.008, 0.26]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
          {/* Ceramic Centered Heat Ring */}
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.002, 24]} />
            <meshStandardMaterial color={burner.isLit ? "#ea580c" : "#94a3b8"} roughness={0.5} />
          </mesh>

          {/* Bunsen Burner positioned directly under wire gauze */}
          <BunsenBurnerApparatus position={[0, 0, 0]} />
        </group>

        {/* ── APPARATUS 3: DIGITAL ANALYTICAL BALANCE ── */}
        <group position={[-1.15, 0.955, 0.2]}>
          <mesh position={[0, 0.025, 0]}>
            <boxGeometry args={[0.3, 0.05, 0.26]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.5} />
          </mesh>
          {/* Stainless Steel Weighing Pan */}
          <mesh position={[0, 0.052, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.006, 24]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.1} metalness={0.9} />
          </mesh>
          {/* Backlit LCD Mass Readout */}
          <mesh position={[0, 0.045, 0.11]} rotation={[-Math.PI / 4, 0, 0]}>
            <planeGeometry args={[0.16, 0.035]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
        </group>

        {/* ── APPARATUS 4: DUAL pH & THERMOMETER PROBE STATION ── */}
        <group position={[-0.35, 0.955, 0]}>
          {/* Retort Stand Vertical Rod */}
          <mesh position={[-0.18, 0.25, -0.15]}>
            <cylinderGeometry args={[0.006, 0.006, 0.5, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
          {/* Horizontal Probe Clamp Arm reaching into Beaker */}
          <mesh position={[-0.09, 0.42, -0.05]} rotation={[0, 0, -Math.PI / 4]}>
            <cylinderGeometry args={[0.004, 0.004, 0.24, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} />
          </mesh>
          {/* Immersion Glass Electrode Probe dipped into liquid */}
          <mesh position={[-0.04, 0.22, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.24, 12]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.1} metalness={0.2} transparent opacity={0.8} />
          </mesh>
          {/* Stainless Steel Thermocouple dipped into liquid */}
          <mesh position={[0.03, 0.22, 0]}>
            <cylinderGeometry args={[0.003, 0.003, 0.24, 12]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.1} metalness={0.9} />
          </mesh>
        </group>

        {/* ── APPARATUS 5: SQUEEZE WASH BOTTLE (DISTILLED WATER) ── */}
        <group position={[1.1, 0.955, -0.2]}>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.2, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} transparent opacity={0.65} />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <coneGeometry args={[0.045, 0.05, 16]} />
            <meshStandardMaterial color="#0284c7" roughness={0.3} />
          </mesh>
          <mesh position={[0.015, 0.25, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <cylinderGeometry args={[0.004, 0.004, 0.08, 8]} />
            <meshStandardMaterial color="#0284c7" roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* =========================================================================
          4. EAST WALL: REAGENT SHELVES & CHEMICAL DISPENSARY
          ========================================================================= */}
      <group position={[5.0, 0, -0.6]}>
        {/* Chemical Bench Counter */}
        <mesh position={[0, 0.93, 0]} receiveShadow>
          <boxGeometry args={[0.9, 0.05, 3.8]} />
          <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.8, 0.9, 3.6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
        </mesh>

        {/* Multi-Tier Glass Reagent Shelves on East Wall */}
        {[1.35, 1.75, 2.15].map((y, sIdx) => (
          <group key={`shelf-${sIdx}`} position={[0, y, 0]}>
            <mesh>
              <boxGeometry args={[0.4, 0.02, 3.4]} />
              <meshStandardMaterial color="#ffffff" roughness={0.1} transparent opacity={0.6} />
            </mesh>
            {/* Shelf Bracket Rails */}
            <mesh position={[0.18, -0.06, 0]}>
              <boxGeometry args={[0.02, 0.12, 3.3]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* =========================================================================
          5. WEST WALL: LAB SINK, DISPOSAL & ELEMENT SPECIMEN SHELVES
          ========================================================================= */}
      <group position={[-5.0, 0, -0.6]}>
        <mesh position={[0, 0.93, 0]} receiveShadow>
          <boxGeometry args={[0.9, 0.05, 3.8]} />
          <meshStandardMaterial color="#1e293b" roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.8, 0.9, 3.6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
        </mesh>

        {/* Multi-Tier Glass Element Specimen Shelves on West Wall */}
        {[1.35, 1.75, 2.15].map((y, sIdx) => (
          <group key={`w-shelf-${sIdx}`} position={[0, y, 0]}>
            <mesh>
              <boxGeometry args={[0.4, 0.02, 3.4]} />
              <meshStandardMaterial color="#ffffff" roughness={0.1} transparent opacity={0.6} />
            </mesh>
            {/* Shelf Bracket Rails */}
            <mesh position={[-0.18, -0.06, 0]}>
              <boxGeometry args={[0.02, 0.12, 3.3]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} />
            </mesh>
          </group>
        ))}

        {/* Stainless Steel Sink Basin */}
        <mesh position={[0, 0.88, 1.1]}>
          <boxGeometry args={[0.5, 0.15, 0.8]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.8} />
        </mesh>
        {/* Gooseneck Faucet */}
        <mesh position={[0.2, 1.15, 1.1]}>
          <cylinderGeometry args={[0.012, 0.012, 0.35, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
        {/* Hazardous Waste Carboy Container Under Bench */}
        <mesh position={[0, 0.3, -1.2]}>
          <cylinderGeometry args={[0.18, 0.18, 0.55, 16]} />
          <meshStandardMaterial color="#dc2626" roughness={0.4} />
        </mesh>
      </group>

      {/* =========================================================================
          6. NORTH WALL: FUME HOOD & 118-ELEMENT SYNTHESIZER CONSOLE
          ========================================================================= */}
      <group position={[0, 0, -5.6]}>
        {/* Architectural Glass Fume Hood Sash */}
        <mesh position={[0, 1.8, 0]}>
          <boxGeometry args={[3.6, 2.2, 0.8]} />
          <meshStandardMaterial
            color="#bae6fd"
            opacity={0.35}
            transparent
            roughness={0.08}
          />
        </mesh>
        {/* Fume Hood Base & Aerodynamic Air Baffles */}
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[3.8, 0.9, 0.9]} />
          <meshStandardMaterial color="#334155" roughness={0.3} />
        </mesh>

        {/* ── 118-ELEMENT SYNTHESIZER WALL CONSOLE ── */}
        <group position={[-2.8, 1.8, -0.2]}>
          {/* Bezel Terminal Frame */}
          <mesh>
            <boxGeometry args={[1.4, 1.1, 0.08]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.7} />
          </mesh>
          {/* Glowing Purple Interface Screen */}
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[1.3, 1.0]} />
            <meshBasicMaterial color="#581c87" />
          </mesh>
          {/* Accent Indicator Light */}
          <pointLight position={[0, 0, 0.2]} intensity={0.8} color="#c084fc" distance={3.5} />
        </group>
      </group>

      {/* =========================================================================
          7. 3D PHYSICAL LABORATORY ITEMS (BOTTLES, JARS, FLASKS, TOOLS)
          ========================================================================= */}
      <PhysicalLabItems items={physicalItems} onPickupItem={(item) => pickupPhysicalItem(item.id)} />
    </group>
  );
}

