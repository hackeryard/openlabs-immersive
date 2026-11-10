"use client";

import React, { useRef, useMemo, useEffect } from "react";
import * as THREE from "three";
import { useOpticsStore } from "../store/useOpticsStore";
import { OpticsEngine } from "../services/OpticsEngine";

export function ProjectionScreenMesh() {
  const screenDistanceM = useOpticsStore((s) => s.params.screenDistanceM);
  const canvasVersion = useOpticsStore((s) => s.canvasVersion);
  const params = useOpticsStore((s) => s.params);

  // Optical screen Z position = Slit (0.50m) + screenDistanceM
  // Clamp within bench bounds
  const screenZ = 0.50 + screenDistanceM;

  // Offscreen canvas and Three.js canvas texture
  const { canvas, texture } = useMemo(() => {
    if (typeof document === "undefined") {
      return { canvas: null, texture: null };
    }
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const t = new THREE.CanvasTexture(c);
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return { canvas: c, texture: t };
  }, []);

  // Re-render canvas texture whenever parameters or version change
  useEffect(() => {
    if (!canvas || !texture) return;
    OpticsEngine.getInstance().renderScreenCanvas(canvas, params);
    texture.needsUpdate = true;
  }, [canvas, texture, params, canvasVersion]);

  return (
    <group position={[0, 0, 0]}>
      {/* Dynamic Screen Carrier along Rail at screenZ */}
      <group position={[0, 1.04, screenZ]}>
        {/* Rail Carrier Clamp Rider */}
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[0.34, 0.03, 0.16]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* Lock Thumb Screw */}
        <mesh position={[0.18, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.012, 0.03, 16]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.8} />
        </mesh>

        {/* Heavy Upright Support Mast */}
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.3, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
        </mesh>

        {/* ========================================================
            2. WHITE DIFFUSE PROJECTION SCREEN
           ======================================================== */}
        <group position={[0, 0.28, 0]}>
          {/* Backing Screen Panel */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.9, 0.52, 0.02]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
          </mesh>

          {/* Chrome Screen Outer Frame Border */}
          <mesh position={[0, 0, 0.011]}>
            <boxGeometry args={[0.92, 0.54, 0.005]} />
            <meshStandardMaterial color="#475569" metalness={0.8} />
          </mesh>

          {/* Front Active Canvas Display Surface (Facing towards -Z, facing laser source!) */}
          <mesh position={[0, 0, -0.012]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.86, 0.48]} />
            {texture ? (
              <meshBasicMaterial map={texture} />
            ) : (
              <meshStandardMaterial color="#ffffff" roughness={0.9} />
            )}
          </mesh>
        </group>
      </group>
    </group>
  );
}

