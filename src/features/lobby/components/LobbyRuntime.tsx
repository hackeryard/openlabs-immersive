"use client";

import React, { useRef, useState, useCallback, Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { LobbyEnvironment } from "./LobbyEnvironment";
import { LobbyPlayer } from "./LobbyPlayer";
import { LobbyHUD } from "./LobbyHUD";
import { LobbyCutsceneCamera } from "./LobbyCutsceneCamera";
import { LobbyCutsceneOverlay } from "./LobbyCutsceneOverlay";
import { LobbyCutsceneFX } from "./LobbyCutsceneFX";
import { useLobbyStore } from "../store/useLobbyStore";

export function LobbyRuntime() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const startCutscene = useLobbyStore((s) => s.startCutscene);

  // Clear transition state and check if first visit for intro cutscene
  useEffect(() => {
    useLobbyStore.getState().cancelTransition();

    if (typeof window !== "undefined") {
      try {
        const hasWatched = localStorage.getItem("openlabs_intro_watched");
        if (!hasWatched) {
          // Delay briefly to allow 3D Canvas initialization
          const timer = setTimeout(() => {
            startCutscene();
          }, 300);
          return () => clearTimeout(timer);
        }
      } catch {}
    }
  }, [startCutscene]);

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
        console.warn("[Lobby] Could not lock pointer:", err);
      }
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-screen w-screen overflow-hidden bg-slate-950"
    >
      {/* 2D Overlay HUD */}
      <LobbyHUD onLockPointer={handleLockPointer} isPointerLocked={isPointerLocked} />

      {/* Cinematic Intro Cutscene Overlay */}
      <LobbyCutsceneOverlay />

      {/* 3D WebGL Canvas */}
      <div
        className="h-full w-full cursor-crosshair"
        onClick={handleLockPointer}
      >
        <Canvas
          camera={{
            fov: 75,
            near: 0.1,
            far: 80,
            position: [0, 1.6, 3.2],
          }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            {/* Cinematic Drone Camera Driver */}
            <LobbyCutsceneCamera />

            {/* Cinematic 3D Holographic Reactor FX */}
            <LobbyCutsceneFX />

            <Physics gravity={[0, -9.81, 0]}>
              {/* Grand Atrium & Department Corridors */}
              <LobbyEnvironment />

              {/* First-person player with WASD walking & door navigation */}
              <LobbyPlayer
                initialPosition={[0, 1.0, 3.2]}
                doorThresholdTargets={[
                  {
                    x: 0,
                    z: -9.8,
                    destination: "/chemistry",
                    message: "Entering Chemistry Department...",
                    radius: 2.2,
                  },
                  {
                    x: 9.8,
                    z: 0,
                    destination: "/physics",
                    message: "Entering Physics Department...",
                    radius: 2.2,
                  },
                  {
                    x: -9.8,
                    z: 0,
                    destination: "/biology",
                    message: "Entering Biology & Life Sciences Department...",
                    radius: 2.2,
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

