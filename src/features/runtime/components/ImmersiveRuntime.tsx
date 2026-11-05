"use client";

import React, { useRef, useCallback, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { useRuntimeStore } from "../store/useRuntimeStore";
import { LaboratoryEnvironment } from "@/features/world/components/LaboratoryEnvironment";
import { FirstPersonPlayer } from "@/features/player/components/FirstPersonPlayer";
import { GameHUD } from "@/components/game-hud/GameHUD";

// Internal FPS meter component inside R3F canvas
function FpsTracker() {
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const setFps = useRuntimeStore((s) => s.setFps);

  useFrame(() => {
    frameCount.current++;
    const now = performance.now();
    if (now - lastTime.current >= 1000) {
      const calculatedFps = Math.round((frameCount.current * 1000) / (now - lastTime.current));
      setFps(calculatedFps);
      frameCount.current = 0;
      lastTime.current = now;
    }
  });

  return null;
}

export function ImmersiveRuntime() {
  const containerRef = useRef<HTMLDivElement>(null);
  const graphicsQuality = useRuntimeStore((s) => s.graphicsQuality);
  const setContextLost = useRuntimeStore((s) => s.setContextLost);
  const activeInspection = useRuntimeStore((s) => s.activeInspection);
  const isPointerLocked = useRuntimeStore((s) => s.isPointerLocked);

  // Request pointer lock when explicitly intended (clicking Resume or clicking the 3D canvas)
  const handleLockPointer = useCallback(() => {
    // Never lock if inspection modal is open
    if (activeInspection) return;

    if (containerRef.current) {
      try {
        containerRef.current.requestPointerLock();
      } catch (err) {
        console.warn("[Runtime] Could not engage pointer lock:", err);
      }
    }
  }, [activeInspection]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 select-none shadow-2xl"
    >
      {/* 2D HUD & Interactive Overlays */}
      <GameHUD onLockPointer={handleLockPointer} />

      {/* 3D WebGL Canvas - clicking the canvas directly locks pointer if not inspecting */}
      <div
        className="h-full w-full"
        onClick={() => {
          if (!isPointerLocked && !activeInspection) {
            handleLockPointer();
          }
        }}
      >
        <Canvas
          camera={{
            fov: 75,
            near: 0.1,
            far: 60,
            position: [0, 1.6, 3.2],
          }}
          dpr={
            graphicsQuality === "high"
              ? [1, 2]
              : graphicsQuality === "medium"
              ? [1, 1.5]
              : [1, 1]
          }
          gl={{
            antialias: graphicsQuality !== "low",
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            const domElement = gl.domElement;

            const handleContextLost = (e: Event) => {
              e.preventDefault();
              console.warn("[WebGL] Context lost");
              setContextLost(true);
            };

            const handleContextRestored = () => {
              console.info("[WebGL] Context restored");
              setContextLost(false);
            };

            domElement.addEventListener("webglcontextlost", handleContextLost, false);
            domElement.addEventListener("webglcontextrestored", handleContextRestored, false);
          }}
        >
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              {/* 12m x 10m Laboratory Greybox Environment */}
              <LaboratoryEnvironment />

              {/* First-Person Controller */}
              <FirstPersonPlayer initialPosition={[0, 1.0, 3.2]} />
            </Physics>

            {/* Performance Monitor */}
            <FpsTracker />
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
}
