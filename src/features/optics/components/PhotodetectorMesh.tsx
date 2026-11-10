"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { useOpticsStore } from "../store/useOpticsStore";

export function PhotodetectorMesh() {
  const screenDistanceM = useOpticsStore((s) => s.params.screenDistanceM);
  const photodetectorPositionMm = useOpticsStore((s) => s.params.photodetectorPositionMm);
  const irradianceAtDetector = useOpticsStore((s) => s.activeAnalysis.irradianceAtDetector);
  const isLaserOn = useOpticsStore((s) => s.params.isLaserOn);

  // Screen is at Z = 0.50 + screenDistanceM
  const screenZ = 0.50 + screenDistanceM;

  // Map -30mm to +30mm to ~ -0.42m to +0.42m across the 0.86m screen width
  const screenPhysicalSpanM = 0.86;
  const detectorX = (photodetectorPositionMm / 30.0) * (screenPhysicalSpanM / 2);

  // Dynamic LCD display for irradiance
  const lcdTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#0284c7";
    ctx.fillRect(0, 0, 256, 128);

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(6, 6, 244, 116);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("IRRADIANCE", 16, 32);

    ctx.fillStyle = isLaserOn ? "#38bdf8" : "#64748b";
    ctx.font = "bold 34px monospace";
    ctx.fillText(isLaserOn ? `${irradianceAtDetector.toFixed(2)}` : "0.00", 16, 78);

    ctx.font = "bold 16px sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("mW/cm²", 160, 78);

    ctx.font = "12px monospace";
    ctx.fillStyle = "#f59e0b";
    ctx.fillText(`Y = ${photodetectorPositionMm.toFixed(1)} mm`, 16, 108);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [irradianceAtDetector, isLaserOn, photodetectorPositionMm]);

  return (
    <group position={[0, 0, 0]}>
      {/* Positioned at Screen plane screenZ, slightly in front (-Z offset) */}
      <group position={[detectorX, 1.32, screenZ - 0.04]}>
        {/* Photodiode Pin Sensor Head */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.04, 16]} />
          <meshStandardMaterial color="#0284c7" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Photodiode Optical Quartz Glass Window */}
        <mesh position={[0, 0, -0.021]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.008, 16]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>

        {/* Translation Carriage Slider on Top of Screen */}
        <mesh position={[0, 0.32, 0.02]}>
          <boxGeometry args={[0.08, 0.04, 0.06]} />
          <meshStandardMaterial color="#334155" metalness={0.7} />
        </mesh>

        {/* Digital Radiometer Handheld Meter Box */}
        <group position={[0.42, 0, 0.1]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.18, 0.12, 0.04]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.3} />
          </mesh>

          {/* LCD Display Face */}
          <mesh position={[0, 0, -0.021]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.16, 0.1]} />
            {lcdTexture ? (
              <meshBasicMaterial map={lcdTexture} />
            ) : (
              <meshBasicMaterial color="#0284c7" />
            )}
          </mesh>
        </group>
      </group>
    </group>
  );
}

