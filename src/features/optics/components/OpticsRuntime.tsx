"use client";

import React, { useRef, useState, useCallback, Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { OpticsEnvironment } from "./OpticsEnvironment";
import { OpticalBenchMesh } from "./OpticalBenchMesh";
import { LaserEmitterMesh } from "./LaserEmitterMesh";
import { ApertureSlideMesh } from "./ApertureSlideMesh";
import { ProjectionScreenMesh } from "./ProjectionScreenMesh";
import { PhotodetectorMesh } from "./PhotodetectorMesh";
import { OpticsPlayer } from "./OpticsPlayer";
import { OpticsHUD } from "./OpticsHUD";
import { WaveIntensityInspectorModal } from "./WaveIntensityInspectorModal";
import { OpticsReportModal } from "./OpticsReportModal";
import { OpticsGuideHUD } from "./OpticsGuideHUD";

export function OpticsRuntime() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  useEffect(() => {
    const handlePointerLockChange = () => {
      setIsPointerLocked(document.pointerLockElement !== null);
    };

    document.addEventListener("pointerlockchange", handlePointerLockChange);
    return () => {
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
    };
  }, []);

  const handleLockPointer = useCallback(() => {
    if (containerRef.current) {
      try {
        containerRef.current.requestPointerLock();
      } catch (err) {
        console.warn("[OpticsRuntime] Could not lock pointer:", err);
      }
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-screen w-screen overflow-hidden bg-slate-950 font-sans"
    >
      {/* 2D Overlay HUD & Modals */}
      <OpticsHUD
        onLockPointer={handleLockPointer}
        isPointerLocked={isPointerLocked}
      />
      <WaveIntensityInspectorModal />
      <OpticsReportModal />
      <OpticsGuideHUD />

      {/* 3D WebGL Canvas */}
      <div
        className="h-full w-full cursor-crosshair"
        onClick={handleLockPointer}
      >
        <Canvas
          camera={{
            fov: 75,
            near: 0.1,
            far: 60,
            position: [0, 1.6, 3.2],
          }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              {/* Optical Cleanroom Laboratory */}
              <OpticsEnvironment />

              {/* Anodized Optical Breadboard Table & Rails */}
              <OpticalBenchMesh />

              {/* Tunable Monochromatic Laser Emitter & Coherent Beam */}
              <LaserEmitterMesh />

              {/* Interchangeable Slit Aperture Stage */}
              <ApertureSlideMesh />

              {/* Dynamic Photographic Projection Screen */}
              <ProjectionScreenMesh />

              {/* Photodiode Sensor & Irradiance Meter */}
              <PhotodetectorMesh />

              {/* First-person player with WASD movement & doorway auto-exit */}
              <OpticsPlayer initialPosition={[0, 1.0, 3.2]} />
            </Physics>
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
}

