"use client";

import React, { useRef, useState, useCallback, Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { ChemistryLobbyEnvironment } from "./ChemistryLobbyEnvironment";
import { LobbyPlayer } from "@/features/lobby/components/LobbyPlayer";
import { ChemistryLobbyHUD } from "./ChemistryLobbyHUD";
import { useLobbyStore } from "@/features/lobby/store/useLobbyStore";

export function ChemistryLobbyRuntime() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  // Clear transition state whenever chemistry lobby runtime mounts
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
        console.warn("[ChemistryLobby] Could not lock pointer:", err);
      }
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-screen w-screen overflow-hidden bg-slate-950"
    >
      {/* 2D HUD */}
      <ChemistryLobbyHUD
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
              <ChemistryLobbyEnvironment />
              {/* Player starts at entrance facing down the chemistry corridor towards Door 101 */}
              <LobbyPlayer
                initialPosition={[0, 1.0, 7.0]}
                doorThresholdTargets={[
                  {
                    x: 0,
                    z: -9.5,
                    destination: "/chemistry/titration",
                    message: "Entering Acid-Base Titration Workstation...",
                    radius: 1.8,
                  },
                  {
                    x: 3.3,
                    z: -2.0,
                    destination: "/chemistry/flame-test",
                    message: "Entering Flame Test Lab...",
                    radius: 1.8,
                  },
                  {
                    x: -3.3,
                    z: -2.0,
                    destination: "/chemistry/electrochemistry",
                    message: "Entering Electrochemistry & Galvanic Cells Lab...",
                    radius: 1.8,
                  },
                  {
                    x: 0,
                    z: 8.8,
                    destination: "/",
                    message: "Returning to Main Building Atrium...",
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

