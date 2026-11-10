"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { useOpticsStore } from "../store/useOpticsStore";

export function ApertureSlideMesh() {
  const apertureMode = useOpticsStore((s) => s.params.apertureMode);
  const slitWidthMm = useOpticsStore((s) => s.params.slitWidthMm);
  const slitSpacingMm = useOpticsStore((s) => s.params.slitSpacingMm);
  const gratingLinesPerMm = useOpticsStore((s) => s.params.gratingLinesPerMm);

  // Slide label texture
  const slideLabelTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 256, 128);

    ctx.fillStyle = "#0284c7";
    ctx.fillRect(0, 0, 256, 10);

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 248, 120);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";

    if (apertureMode === "double_slit") {
      ctx.fillText("YOUNG'S DOUBLE SLIT", 128, 45);
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 16px monospace";
      ctx.fillText(`a=${slitWidthMm}mm  d=${slitSpacingMm}mm`, 128, 85);
    } else if (apertureMode === "single_slit") {
      ctx.fillText("SINGLE SLIT APERTURE", 128, 45);
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 16px monospace";
      ctx.fillText(`a=${slitWidthMm}mm`, 128, 85);
    } else {
      ctx.fillText("DIFFRACTION GRATING", 128, 45);
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 16px monospace";
      ctx.fillText(`${gratingLinesPerMm} lines/mm`, 128, 85);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [apertureMode, slitWidthMm, slitSpacingMm, gratingLinesPerMm]);

  return (
    <group position={[0, 0, 0]}>
      {/* Positioned on rail at Z = 0.50m */}
      <group position={[0, 1.04, 0.5]}>
        {/* Rail Carrier Clamp Rider */}
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[0.34, 0.03, 0.12]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* Vertical Post */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.22, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
        </mesh>

        {/* Slide Stage Holder Ring Frame */}
        <group position={[0, 0.28, 0]}>
          {/* Outer Black Circular Frame */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.015, 32]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
          </mesh>

          {/* Micro-meter Adjustment Thumb Knobs */}
          <mesh position={[-0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.016, 0.016, 0.04, 16]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.8} />
          </mesh>
          <mesh position={[0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.016, 0.016, 0.04, 16]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.8} />
          </mesh>

          {/* Aperture Slide Glass / Metal Plate Insert */}
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[0.14, 0.14, 0.005]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
          </mesh>

          {/* Central Etched Slit Window */}
          <mesh position={[0, 0, 0.015]}>
            <boxGeometry args={[0.02, 0.05, 0.002]} />
            <meshBasicMaterial color="#090d16" />
          </mesh>

          {/* Information Label Plate */}
          <mesh position={[0, 0.09, 0.012]}>
            <planeGeometry args={[0.16, 0.05]} />
            {slideLabelTexture ? (
              <meshBasicMaterial map={slideLabelTexture} />
            ) : (
              <meshBasicMaterial color="#ffffff" />
            )}
          </mesh>
        </group>
      </group>
    </group>
  );
}

