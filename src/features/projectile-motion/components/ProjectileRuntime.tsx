"use client";

import React, { useRef, useState, useCallback, Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { ProjectileEnvironment } from "./ProjectileEnvironment";
import { CannonLauncherMesh } from "./CannonLauncherMesh";
import { BallisticsRangeMesh } from "./BallisticsRangeMesh";
import { BallisticShellMesh } from "./BallisticShellMesh";
import { ProjectilePlayer } from "./ProjectilePlayer";
import { ProjectileHUD } from "./ProjectileHUD";
import { TrajectoryInspectorModal } from "./TrajectoryInspectorModal";
import { ProjectileReportModal } from "./ProjectileReportModal";
import { ProjectileGuideHUD } from "./ProjectileGuideHUD";

export function ProjectileRuntime() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  // Sync pointer lock state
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
        console.warn("[ProjectileRuntime] Could not lock pointer:", err);
      }
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-screen w-screen overflow-hidden bg-slate-950 font-sans"
    >
      {/* 2D Overlay HUD & Modals */}
      <ProjectileHUD
        onLockPointer={handleLockPointer}
        isPointerLocked={isPointerLocked}
      />
      <TrajectoryInspectorModal />
      <ProjectileReportModal />
      <ProjectileGuideHUD />

      {/* 3D WebGL Canvas */}
      <div
        className="h-full w-full cursor-crosshair"
        onClick={handleLockPointer}
      >
        <Canvas
          camera={{
            fov: 75,
            near: 0.1,
            far: 90,
            position: [-3.5, 1.6, 2.5],
          }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              {/* High-Bay Testing Hangar & Exit Door */}
              <ProjectileEnvironment />

              {/* Rotary Pneumatic Cannon */}
              <CannonLauncherMesh />

              {/* 40-Meter Graduated Range, Movable Target & Trajectory Arc */}
              <BallisticsRangeMesh />

              {/* Animated Ballistic Projectile in Flight */}
              <BallisticShellMesh />

              {/* First-person player with WASD movement & door threshold auto-exit */}
              <ProjectilePlayer initialPosition={[-3.5, 1.0, 2.5]} />
            </Physics>
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
}

