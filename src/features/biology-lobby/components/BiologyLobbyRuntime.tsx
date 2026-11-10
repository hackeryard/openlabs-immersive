"use client";

import React, { Suspense, useRef, useState, useCallback, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { BiologyLobbyEnvironment } from "./BiologyLobbyEnvironment";
import { BiologyLobbyHUD } from "./BiologyLobbyHUD";
import { LobbyPlayer } from "@/features/lobby/components/LobbyPlayer";

export function BiologyLobbyRuntime() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  // Pointer lock change listener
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

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 select-none">
      {/* 2D Overlay HUD */}
      <BiologyLobbyHUD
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
            far: 60,
            position: [0, 1.6, 7.0],
          }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              <BiologyLobbyEnvironment />
              {/* Player starts at corridor entrance facing north towards Lab 301 */}
              <LobbyPlayer
                initialPosition={[0, 1.0, 7.0]}
                doorThresholdTargets={[
                  {
                    x: 0,
                    z: -9.5,
                    destination: "/biology/microscopy",
                    message: "Entering Cellular Microscopy Lab...",
                    radius: 1.8,
                  },
                  {
                    x: 0,
                    z: 8.8,
                    destination: "/",
                    message: "Returning to Grand Atrium...",
                    radius: 1.8,
                  },
                ]}
              />
            </Physics>
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
}

