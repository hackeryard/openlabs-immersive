"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useMicroscopyStore } from "../store/useMicroscopyStore";
import { MicroscopyEngine } from "../services/MicroscopyEngine";

export function EyepieceMonitorMesh({ position = [0.52, 1.25, -0.05] }: { position?: [number, number, number] }) {
  const params = useMicroscopyStore((s) => s.params);
  const telemetry = useMicroscopyStore((s) => s.telemetry);
  const openEyepiece = useMicroscopyStore((s) => s.openEyepiece);

  const engine = useMemo(() => new MicroscopyEngine(), []);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);

  // Initialize offscreen canvas and texture
  useEffect(() => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    canvasRef.current = canvas;

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    textureRef.current = texture;

    return () => {
      texture.dispose();
    };
  }, []);

  // Update canvas texture whenever params or telemetry changes
  useEffect(() => {
    if (canvasRef.current && textureRef.current) {
      engine.renderEyepieceCanvas(canvasRef.current, params, telemetry);
      textureRef.current.needsUpdate = true;
    }
  }, [params, telemetry, engine]);

  return (
    <group
      position={position}
      rotation={[0, -0.4, 0]}
      onClick={(e) => {
        e.stopPropagation();
        openEyepiece();
      }}
    >
      {/* Desk Stand Base */}
      <mesh position={[0, -0.28, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.09, 0.02, 24]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Articulated Vertical Neck */}
      <mesh position={[0, -0.12, 0]} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.32, 16]} />
        <meshStandardMaterial color="#334155" roughness={0.2} metalness={0.9} />
      </mesh>

      {/* Monitor Outer Chassis */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.48, 0.36, 0.03]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.85} />
      </mesh>
      {/* Thin Chrome Bezel Edge */}
      <mesh position={[0, 0, 0.016]}>
        <boxGeometry args={[0.484, 0.364, 0.002]} />
        <meshStandardMaterial color="#10b981" roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Live Video Display Screen */}
      <mesh position={[0, 0, 0.018]}>
        <planeGeometry args={[0.45, 0.33]} />
        {textureRef.current ? (
          <meshBasicMaterial map={textureRef.current} />
        ) : (
          <meshBasicMaterial color="#020617" />
        )}
      </mesh>

      {/* Top Webcam / Indicator LED */}
      <mesh position={[0, 0.17, 0.016]}>
        <sphereGeometry args={[0.004, 12, 12]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* "LIVE FEED - CLICK FOR EYEPIECE VIEW" Label Plaque */}
      <mesh position={[0, -0.20, 0.018]}>
        <boxGeometry args={[0.22, 0.025, 0.008]} />
        <meshStandardMaterial color="#0284c7" />
      </mesh>
    </group>
  );
}

