"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useElectromagnetismStore } from "../store/useElectromagnetismStore";

export function GalvanometerMesh() {
  const galvanometerDeflectionDeg = useElectromagnetismStore(
    (s) => s.telemetry.galvanometerDeflectionDeg
  );

  const needlePivotRef = useRef<THREE.Group>(null);

  // Smoothly damp needle deflection
  useFrame(() => {
    if (needlePivotRef.current) {
      const targetRad = (galvanometerDeflectionDeg * Math.PI) / 180;
      needlePivotRef.current.rotation.z = THREE.MathUtils.lerp(
        needlePivotRef.current.rotation.z,
        -targetRad, // Invert so positive current swings clockwise/right
        0.25
      );
    }
  });

  // Dial Face Canvas Texture
  const dialTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#fefce8"; // Parchment vintage white
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 320, 180, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Ticks
    for (let deg = -50; deg <= 50; deg += 10) {
      const rad = Math.PI * 1.5 + (deg * Math.PI) / 180;
      const x1 = 256 + Math.cos(rad) * 180;
      const y1 = 320 + Math.sin(rad) * 180;
      const isMajor = deg % 20 === 0;
      const tickLen = isMajor ? 24 : 14;
      const x2 = 256 + Math.cos(rad) * (180 - tickLen);
      const y2 = 320 + Math.sin(rad) * (180 - tickLen);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      if (isMajor) {
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 20px monospace";
        ctx.textAlign = "center";
        const tx = 256 + Math.cos(rad) * 135;
        const ty = 320 + Math.sin(rad) * 135;
        ctx.fillText(`${deg === 0 ? "0" : Math.abs(deg)}`, tx, ty);
      }
    }

    ctx.fillStyle = "#dc2626";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GALVANOMETER", 256, 390);

    ctx.fillStyle = "#64748b";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("CENTER ZERO (±50 μA)", 256, 420);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group position={[0.4, 0.98, -0.2]}>
      {/* Bakelite Angled Console Housing */}
      <mesh position={[0, 0.12, 0]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[0.26, 0.22, 0.14]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Dial Bezel Face Rim */}
      <mesh position={[0, 0.13, 0.05]} rotation={[-0.3, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.015, 32]} />
        <meshStandardMaterial color="#334155" metalness={0.8} />
      </mesh>

      {/* Dial Face Plate */}
      <mesh position={[0, 0.132, 0.056]} rotation={[-0.3, 0, 0]}>
        <planeGeometry args={[0.18, 0.18]} />
        {dialTexture ? (
          <meshBasicMaterial map={dialTexture} />
        ) : (
          <meshStandardMaterial color="#ffffff" />
        )}
      </mesh>

      {/* Balanced Pointer Needle */}
      <group position={[0, 0.08, 0.065]} rotation={[-0.3, 0, 0]}>
        <group ref={needlePivotRef}>
          {/* Needle Stem */}
          <mesh position={[0, 0.055, 0]}>
            <boxGeometry args={[0.003, 0.11, 0.001]} />
            <meshBasicMaterial color="#dc2626" />
          </mesh>
          {/* Pivot Brass Cap */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.006, 16]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

