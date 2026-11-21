"use client";

import React, { useRef, useState, useCallback, Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { ElectromagnetismEnvironment } from "./ElectromagnetismEnvironment";
import { InductionBenchMesh } from "./InductionBenchMesh";
import { CoilAssemblyMesh } from "./CoilAssemblyMesh";
import { BarMagnetMesh } from "./BarMagnetMesh";
import { GalvanometerMesh } from "./GalvanometerMesh";
import { LoadBulbMesh } from "./LoadBulbMesh";
import { DynamoRotorMesh } from "./DynamoRotorMesh";
import { ElectromagnetismPlayer } from "./ElectromagnetismPlayer";
import { ElectromagnetismHUD } from "./ElectromagnetismHUD";
import { OscilloscopeInspectorModal } from "./OscilloscopeInspectorModal";
import { ElectromagnetismReportModal } from "./ElectromagnetismReportModal";
import { ElectromagnetismGuideHUD } from "./ElectromagnetismGuideHUD";

export function ElectromagnetismRuntime() {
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
        console.warn("[ElectromagnetismRuntime] Could not lock pointer:", err);
      }
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-screen w-screen overflow-hidden bg-slate-950 font-sans"
    >
      {/* 2D Overlay HUD & Modals */}
      <ElectromagnetismHUD
        onLockPointer={handleLockPointer}
        isPointerLocked={isPointerLocked}
      />
      <OscilloscopeInspectorModal />
      <ElectromagnetismReportModal />
      <ElectromagnetismGuideHUD />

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
            position: [0, 1.6, 2.2],
          }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              {/* Modern Physics Cleanroom & Exit Door */}
              <ElectromagnetismEnvironment />

              {/* Workstation Table Bench */}
              <InductionBenchMesh />

              {/* Solenoid Coils & Iron Core */}
              <CoilAssemblyMesh />

              {/* Neodymium Bar Magnet with Animated Plunge */}
              <BarMagnetMesh />

              {/* Center-Zero Galvanometer with Moving Needle */}
              <GalvanometerMesh />

              {/* Filament Incandescent Load Bulb */}
              <LoadBulbMesh />

              {/* Rotary AC Dynamo Armature */}
              <DynamoRotorMesh />

              {/* First-Person Player */}
              <ElectromagnetismPlayer initialPosition={[0, 1.0, 2.2]} />
            </Physics>
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
}

