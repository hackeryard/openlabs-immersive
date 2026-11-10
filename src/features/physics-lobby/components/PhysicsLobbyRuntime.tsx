"use client";

import React, { useRef, useState, useCallback, Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { PhysicsLobbyEnvironment } from "./PhysicsLobbyEnvironment";
import { LobbyPlayer } from "@/features/lobby/components/LobbyPlayer";
import { PhysicsLobbyHUD } from "./PhysicsLobbyHUD";
import { useLobbyStore } from "@/features/lobby/store/useLobbyStore";

export function PhysicsLobbyRuntime() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  // Clear transition state whenever physics lobby runtime mounts
  useEffect(() => {
    useLobbyStore.getState().cancelTransition();
  }, []);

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
        console.warn("[PhysicsLobby] Could not lock pointer:", err);
      }
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-screen w-screen overflow-hidden bg-slate-950"
    >
      {/* 2D HUD */}
      <PhysicsLobbyHUD
        onLockPointer={handleLockPointer}
        isPointerLocked={isPointerLocked}
      />

      {/* 3D Canvas */}
      <div
        className="h-full w-full cursor-crosshair"
        onClick={handleLockPointer}
      >
        <Canvas
          camera={{
            fov: 75,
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
              <PhysicsLobbyEnvironment />
              {/* Player starts at corridor entrance facing north towards Lab 201 */}
              <LobbyPlayer
                initialPosition={[0, 1.0, 7.0]}
                doorThresholdTargets={[
                  {
                    x: 0,
                    z: -9.5,
                    destination: "/physics/projectile-motion",
                    message: "Entering Projectile Motion Lab...",
                    radius: 1.8,
                  },
                  {
                    x: 3.3,
                    z: -2.0,
                    destination: "/physics/optics",
                    message: "Entering Laser Optics & Wave Diffraction Lab...",
                    radius: 1.8,
                  },
                  {
                    x: -3.3,
                    z: -2.0,
                    destination: "/physics/electromagnetism",
                    message: "Entering Electromagnetism & Induction Lab...",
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

