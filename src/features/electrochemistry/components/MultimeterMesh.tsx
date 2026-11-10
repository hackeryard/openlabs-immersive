"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { useElectrochemStore } from "../store/useElectrochemStore";

interface MultimeterMeshProps {
  position?: [number, number, number];
}

export function MultimeterMesh({ position = [0, 0.952, -0.4] }: MultimeterMeshProps) {
  const multimeter = useElectrochemStore((s) => s.multimeter);
  const liveVoltage = useElectrochemStore((s) => s.liveVoltage);
  const toggleMultimeterPower = useElectrochemStore((s) => s.toggleMultimeterPower);
  const setMultimeterDialMode = useElectrochemStore((s) => s.setMultimeterDialMode);

  // Digital 7-Segment LCD canvas texture
  const lcdTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Backlight
    ctx.fillStyle = multimeter.isPowered ? "#0f172a" : "#020617";
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 248);

    if (multimeter.isPowered) {
      // Glow header
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 24px monospace";
      ctx.fillText("DIGITAL MULTIMETER  DC-V", 24, 42);

      // Main Digital Voltage Readout
      ctx.fillStyle = liveVoltage >= 0 ? "#10b981" : "#ef4444";
      ctx.font = "bold 88px monospace";
      const sign = liveVoltage >= 0 ? "+" : "";
      const text = `${sign}${liveVoltage.toFixed(3)} V`;
      ctx.fillText(text, 24, 150);

      // Sub-indicators
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 24px sans-serif";
      ctx.fillText(`RANGE: 2.000V  |  AUTO-ZERO`, 24, 215);
    } else {
      ctx.fillStyle = "#334155";
      ctx.font = "bold 36px monospace";
      ctx.fillText("POWER OFF", 140, 140);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [liveVoltage, multimeter.isPowered]);

  // Lead wire bezier curves
  // Black lead connects to Left Anode Beaker [-0.35, 1.15, -0.6]
  // Red lead connects to Right Cathode Beaker [0.35, 1.15, -0.6]
  const blackWireCurve = useMemo(() => {
    return new THREE.CubicBezierCurve3(
      new THREE.Vector3(-0.06, 0.04, 0.12),
      new THREE.Vector3(-0.15, 0.15, 0.05),
      new THREE.Vector3(-0.3, 0.18, -0.1),
      new THREE.Vector3(-0.35, 0.2, -0.2)
    );
  }, []);

  const redWireCurve = useMemo(() => {
    return new THREE.CubicBezierCurve3(
      new THREE.Vector3(0.06, 0.04, 0.12),
      new THREE.Vector3(0.15, 0.15, 0.05),
      new THREE.Vector3(0.3, 0.18, -0.1),
      new THREE.Vector3(0.35, 0.2, -0.2)
    );
  }, []);

  return (
    <group
      position={position}
      userData={{
        id: "apparatus-multimeter",
        name: `Digital Benchtop Multimeter (${multimeter.isPowered ? `${liveVoltage.toFixed(3)} V` : "OFF"})`,
        isInteractable: true,
      }}
    >
      {/* Invisible Raycast Hit Box */}
      <mesh position={[0, 0.08, 0]} visible={false}>
        <boxGeometry args={[0.35, 0.22, 0.28]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Main Rugged Enclosure (Safety Yellow/Amber body with rubberized edges) */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.11, 0.2]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Front Face Panel (Dark Slate) */}
      <mesh position={[0, 0.062, 0.101]} rotation={[-0.12, 0, 0]}>
        <planeGeometry args={[0.24, 0.095]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>

      {/* LCD Screen Display */}
      <mesh position={[0, 0.085, 0.103]} rotation={[-0.12, 0, 0]}>
        <planeGeometry args={[0.18, 0.055]} />
        {lcdTexture ? (
          <meshBasicMaterial map={lcdTexture} />
        ) : (
          <meshBasicMaterial color="#0f172a" />
        )}
      </mesh>

      {/* Rotary Mode Selection Dial */}
      <group position={[0, 0.035, 0.108]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.012, 24]} />
          <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.7} />
        </mesh>
        {/* Dial Notch Indicator */}
        <mesh position={[0, 0.015, 0.007]}>
          <boxGeometry args={[0.003, 0.012, 0.003]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      </group>

      {/* Banana Jacks */}
      {/* Negative / Common (Black) */}
      <mesh position={[-0.06, 0.02, 0.104]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.012, 16]} />
        <meshStandardMaterial color="#090d16" roughness={0.5} />
      </mesh>
      {/* Positive / Volts (Red) */}
      <mesh position={[0.06, 0.02, 0.104]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.012, 16]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>

      {/* Curved Flexible Lead Wires */}
      {/* Black Wire */}
      <mesh>
        <tubeGeometry args={[blackWireCurve, 32, 0.004, 8, false]} />
        <meshStandardMaterial color="#090d16" roughness={0.6} />
      </mesh>
      {/* Red Wire */}
      <mesh>
        <tubeGeometry args={[redWireCurve, 32, 0.004, 8, false]} />
        <meshStandardMaterial color="#dc2626" roughness={0.5} />
      </mesh>
    </group>
  );
}
