"use client";

import React, { Suspense, useRef, useState, useCallback, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { useRouter } from "next/navigation";
import { MicroscopyEnvironment } from "./MicroscopyEnvironment";
import { MicroscopyPlayer } from "./MicroscopyPlayer";
import { MicroscopyHUD } from "./MicroscopyHUD";

export function MicroscopyRuntime() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  useEffect(() => {
    const handlePointerLockChange = () => {
      setIsPointerLocked(document.pointerLockElement === containerRef.current);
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
      } catch (e) {
        console.warn("Pointer lock request failed:", e);
      }
    }
  }, []);

  const handleThresholdExit = useCallback(() => {
    if (document.pointerLockElement) {
      try {
        document.exitPointerLock();
      } catch {}
    }
    router.push("/biology");
  }, [router]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 select-none">
      {/* 2D Overlay HUD & Viewfinder */}
      <MicroscopyHUD
        onLockPointer={handleLockPointer}
        isPointerLocked={isPointerLocked}
      />

      {/* 3D WebGL Canvas */}
      <div
        ref={containerRef}
        onClick={handleLockPointer}
        className="h-full w-full cursor-crosshair"
      >
        <Canvas
          shadows
          camera={{
            fov: 65,
            near: 0.1,
            far: 40,
            position: [0, 1.6, 2.0],
          }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              <MicroscopyEnvironment />
              <MicroscopyPlayer
                initialPosition={[0, 1.0, 1.8]}
                onThresholdExit={handleThresholdExit}
              />
            </Physics>
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
}

