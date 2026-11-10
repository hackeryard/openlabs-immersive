"use client";

import React, { useRef, useState, useCallback, Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { FlameTestEnvironment } from "./FlameTestEnvironment";
import { FlameTestPlayer } from "./FlameTestPlayer";
import { FlameTestHUD } from "./FlameTestHUD";

export function FlameTestRuntime() {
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
        console.warn("[FlameTest] Could not lock pointer:", err);
      }
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-screen w-screen overflow-hidden bg-slate-950"
    >
      {/* 2D HUD, Reticle, and Modals */}
      <FlameTestHUD
        onLockPointer={handleLockPointer}
        isPointerLocked={isPointerLocked}
      />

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
            position: [0, 1.6, 1.8],
          }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              <FlameTestEnvironment />
              <FlameTestPlayer />
            </Physics>
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
}
