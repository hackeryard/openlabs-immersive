"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMicroscopyStore } from "../store/useMicroscopyStore";
import { OBJECTIVE_LENSES } from "../data/microscopyData";

export function ResearchMicroscopeMesh({ position = [0, 0.95, 0] }: { position?: [number, number, number] }) {
  const objective = useMicroscopyStore((s) => s.params.objective);
  const coarseFocusUm = useMicroscopyStore((s) => s.params.coarseFocusUm);
  const fineFocusUm = useMicroscopyStore((s) => s.params.fineFocusUm);
  const lightIntensityPercent = useMicroscopyStore((s) => s.params.lightIntensityPercent);
  const hasImmersionOil = useMicroscopyStore((s) => s.params.hasImmersionOil);

  const turretRef = useRef<THREE.Group>(null);
  const stageRef = useRef<THREE.Group>(null);

  // Target turret angle based on selected objective lens
  const targetTurretAngle = React.useMemo(() => {
    switch (objective) {
      case 4:
        return 0;
      case 10:
        return Math.PI / 2;
      case 40:
        return Math.PI;
      case 100:
        return (3 * Math.PI) / 2;
      default:
        return 0;
    }
  }, [objective]);

  // Stage vertical position based on focus micrometer
  // Total range 0-1000 um maps to small physical displacement
  const targetStageY = React.useMemo(() => {
    const totalZUm = coarseFocusUm + fineFocusUm;
    return 0.28 + ((totalZUm - 500) / 500) * 0.025;
  }, [coarseFocusUm, fineFocusUm]);

  useFrame((_, delta) => {
    if (turretRef.current) {
      // Smoothly rotate turret to active objective
      turretRef.current.rotation.y = THREE.MathUtils.damp(
        turretRef.current.rotation.y,
        targetTurretAngle,
        8,
        delta
      );
    }
    if (stageRef.current) {
      stageRef.current.position.y = THREE.MathUtils.damp(
        stageRef.current.position.y,
        targetStageY,
        10,
        delta
      );
    }
  });

  return (
    <group position={position}>
      {/* ========================================================
          1. HEAVY MICROSCOPE CAST-METAL BASE
         ======================================================== */}
      {/* Base Footpad Plinth */}
      <mesh position={[0, 0.03, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.06, 0.44]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.4} />
      </mesh>
      {/* Dark rubber footpad rim */}
      <mesh position={[0, 0.005, 0.05]}>
        <boxGeometry args={[0.35, 0.015, 0.45]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {/* Field Diaphragm / LED Light Source Housing */}
      <mesh position={[0, 0.065, 0.06]} castShadow>
        <cylinderGeometry args={[0.065, 0.075, 0.03, 32]} />
        <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.8} />
      </mesh>
      {/* Substage Illuminator Glass Lens */}
      <mesh position={[0, 0.081, 0.06]}>
        <cylinderGeometry args={[0.052, 0.052, 0.005, 32]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#fef08a"
          emissiveIntensity={(lightIntensityPercent / 100) * 2.5}
          roughness={0.1}
        />
      </mesh>
      {/* Upward Substage Light Beam */}
      <pointLight
        position={[0, 0.12, 0.06]}
        color="#fef9c3"
        intensity={(lightIntensityPercent / 100) * 1.5}
        distance={0.6}
      />

      {/* ========================================================
          2. CURVED C-FRAME ENAMELED ARM & PILLAR
         ======================================================== */}
      {/* Lower Vertical Pillar */}
      <mesh position={[0, 0.22, -0.12]} castShadow>
        <boxGeometry args={[0.14, 0.34, 0.16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.3} />
      </mesh>

      {/* Coaxial Focus Knobs (Left & Right) */}
      {/* Left Coarse Knob */}
      <mesh position={[-0.09, 0.14, -0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.042, 0.042, 0.04, 32]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Left Fine Knob (smaller concentric) */}
      <mesh position={[-0.115, 0.14, -0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.025, 32]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.8} />
      </mesh>
      {/* Right Coarse Knob */}
      <mesh position={[0.09, 0.14, -0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.042, 0.042, 0.04, 32]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Right Fine Knob */}
      <mesh position={[0.115, 0.14, -0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.025, 32]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.8} />
      </mesh>

      {/* Upper Curved Neck */}
      <mesh position={[0, 0.44, -0.06]} rotation={[0.4, 0, 0]} castShadow>
        <boxGeometry args={[0.12, 0.22, 0.14]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.3} />
      </mesh>

      {/* Horizontal Optical Head Carrier */}
      <mesh position={[0, 0.54, 0.04]} castShadow>
        <boxGeometry args={[0.13, 0.08, 0.22]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.3} />
      </mesh>

      {/* ========================================================
          3. MECHANICAL STAGE & CONDENSER (Focus-Adjustable)
         ======================================================== */}
      <group ref={stageRef} position={[0, 0.28, 0.06]}>
        {/* Abbe Substage Condenser */}
        <mesh position={[0, -0.07, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.035, 0.05, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0, -0.042, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.008, 24]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.1} metalness={0.9} />
        </mesh>

        {/* Stage Platform Bracket */}
        <mesh position={[0, -0.015, -0.1]} castShadow>
          <boxGeometry args={[0.08, 0.08, 0.06]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Anodized Black Mechanical Stage Plate */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 0.018, 0.22]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.85} />
        </mesh>
        {/* Central Stage Light Aperture */}
        <mesh position={[0, 0.0095, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.002, 32]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>

        {/* Spring Slide Clamp (Curved Chrome Finger) */}
        <mesh position={[-0.07, 0.015, 0.02]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[0.012, 0.008, 0.09]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.1} metalness={0.95} />
        </mesh>
        <mesh position={[0.07, 0.015, 0.02]} rotation={[0, -0.2, 0]}>
          <boxGeometry args={[0.012, 0.008, 0.09]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.1} metalness={0.95} />
        </mesh>

        {/* Mounted Glass Specimen Slide */}
        <mesh position={[0, 0.012, 0]}>
          <boxGeometry args={[0.11, 0.0025, 0.038]} />
          <meshStandardMaterial
            color="#e0f2fe"
            roughness={0.05}
            metalness={0.1}
            transparent
            opacity={0.65}
          />
        </mesh>
        {/* Cover Slip with Specimen Stained Dot */}
        <mesh position={[0, 0.014, 0]}>
          <boxGeometry args={[0.028, 0.0015, 0.028]} />
          <meshStandardMaterial
            color="#bae6fd"
            roughness={0.05}
            metalness={0.1}
            transparent
            opacity={0.8}
          />
        </mesh>
        {/* Immersion Oil Drop (if active) */}
        {hasImmersionOil && (
          <mesh position={[0, 0.018, 0]}>
            <sphereGeometry args={[0.005, 16, 16]} />
            <meshStandardMaterial
              color="#fef08a"
              roughness={0.05}
              metalness={0.2}
              transparent
              opacity={0.7}
            />
          </mesh>
        )}
      </group>

      {/* ========================================================
          4. REVOLVING NOSEPIECE & OBJECTIVES
         ======================================================== */}
      {/* Quadruple Revolving Turret Disk */}
      <group ref={turretRef} position={[0, 0.49, 0.06]}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.055, 0.025, 32]} />
          <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.8} />
        </mesh>

        {/* The 4 Objective Lenses */}
        {OBJECTIVE_LENSES.map((lens, idx) => {
          const angle = (idx * Math.PI) / 2;
          const r = 0.042;
          const lx = Math.cos(angle) * r;
          const lz = Math.sin(angle) * r;

          // Height of objective inversely correlates with WD
          const lensHeight = 0.038 + (lens.power / 100) * 0.022;

          return (
            <group key={lens.power} position={[lx, -lensHeight / 2 - 0.012, lz]}>
              {/* Chrome Barrel */}
              <mesh castShadow>
                <cylinderGeometry args={[0.014, 0.011, lensHeight, 20]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.15} metalness={0.9} />
              </mesh>
              {/* ISO Standard Colored Ring Band */}
              <mesh position={[0, lensHeight * 0.25, 0]}>
                <cylinderGeometry args={[0.0142, 0.0142, 0.005, 20]} />
                <meshBasicMaterial color={lens.colorRing} />
              </mesh>
              {/* Front Optic Glass Tip */}
              <mesh position={[0, -lensHeight / 2 - 0.001, 0]}>
                <cylinderGeometry args={[0.006, 0.006, 0.002, 16]} />
                <meshStandardMaterial color="#38bdf8" roughness={0.05} metalness={0.9} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* ========================================================
          5. BINOCULAR OBSERVATION HEAD & OCULAR EYEPIECES
         ======================================================== */}
      <group position={[0, 0.58, 0.02]}>
        {/* Prism Prism Housing Block */}
        <mesh position={[0, 0.04, -0.04]} castShadow>
          <boxGeometry args={[0.13, 0.09, 0.12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.3} />
        </mesh>

        {/* Top Trinocular Camera Port Mount */}
        <mesh position={[0, 0.10, -0.04]}>
          <cylinderGeometry args={[0.02, 0.022, 0.04, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.7} />
        </mesh>
        {/* Digital Camera Puck */}
        <mesh position={[0, 0.13, -0.04]}>
          <cylinderGeometry args={[0.035, 0.035, 0.025, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.8} />
        </mesh>
        {/* Camera Indicator Status LED */}
        <mesh position={[0, 0.145, -0.02]}>
          <sphereGeometry args={[0.004, 12, 12]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>

        {/* 30-Degree Inclined Binocular Eyepiece Tubes */}
        {/* Left Eyepiece */}
        <group position={[-0.035, 0.07, 0.03]} rotation={[-0.55, -0.08, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.08, 20]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
          </mesh>
          {/* Rubber Eyecup */}
          <mesh position={[0, 0.042, 0]}>
            <cylinderGeometry args={[0.022, 0.018, 0.014, 20]} />
            <meshStandardMaterial color="#18181b" roughness={0.9} />
          </mesh>
          {/* Ocular Lens Glass */}
          <mesh position={[0, 0.044, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.002, 16]} />
            <meshStandardMaterial color="#67e8f9" roughness={0.05} metalness={0.5} />
          </mesh>
        </group>

        {/* Right Eyepiece */}
        <group position={[0.035, 0.07, 0.03]} rotation={[-0.55, 0.08, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.08, 20]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
          </mesh>
          {/* Rubber Eyecup */}
          <mesh position={[0, 0.042, 0]}>
            <cylinderGeometry args={[0.022, 0.018, 0.014, 20]} />
            <meshStandardMaterial color="#18181b" roughness={0.9} />
          </mesh>
          {/* Ocular Lens Glass */}
          <mesh position={[0, 0.044, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.002, 16]} />
            <meshStandardMaterial color="#67e8f9" roughness={0.05} metalness={0.5} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

