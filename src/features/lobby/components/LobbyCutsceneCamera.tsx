"use client";

import React, { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLobbyStore } from "../store/useLobbyStore";

export function LobbyCutsceneCamera() {
  const { camera } = useThree();
  const isCutsceneActive = useLobbyStore((s) => s.isCutsceneActive);
  const stopCutscene = useLobbyStore((s) => s.stopCutscene);
  const setCutsceneTime = useLobbyStore((s) => s.setCutsceneTime);

  const elapsedTimeRef = useRef(0);
  const currentPos = useRef(new THREE.Vector3(0, 6.8, 9.0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0.6, 0.0));

  useEffect(() => {
    if (isCutsceneActive) {
      elapsedTimeRef.current = 0;
      currentPos.current.set(0, 6.8, 9.0);
      currentLookAt.current.set(0, 0.6, 0.0);
    }
  }, [isCutsceneActive]);

  useFrame((_, delta) => {
    if (!isCutsceneActive) return;

    elapsedTimeRef.current += delta;
    const t = elapsedTimeRef.current;
    setCutsceneTime(t);

    const targetPos = new THREE.Vector3();
    const targetLookAt = new THREE.Vector3();

    if (t < 4.5) {
      // Phase 1: High Skylight Descent
      const p = t / 4.5;
      const ease = 0.5 - 0.5 * Math.cos(Math.PI * p);

      targetPos.set(
        Math.sin(p * 0.4) * 0.5,
        THREE.MathUtils.lerp(6.8, 4.2, ease),
        THREE.MathUtils.lerp(9.0, 5.5, ease)
      );
      targetLookAt.set(0, 0.5, 0);
    } else if (t < 9.5) {
      // Phase 2: Panoramic Flyby Across Department Gates
      const p = (t - 4.5) / 5.0; // 0 to 1
      const ease = 0.5 - 0.5 * Math.cos(Math.PI * p);

      if (p < 0.33) {
        // Sweeping toward Physics Wing (East)
        const subP = p / 0.33;
        targetPos.set(
          THREE.MathUtils.lerp(0, 3.2, subP),
          THREE.MathUtils.lerp(4.2, 2.8, subP),
          THREE.MathUtils.lerp(5.5, 2.5, subP)
        );
        targetLookAt.set(
          THREE.MathUtils.lerp(0, 9.5, subP),
          1.8,
          THREE.MathUtils.lerp(0, 0, subP)
        );
      } else if (p < 0.66) {
        // Sweeping toward Chemistry Wing (North)
        const subP = (p - 0.33) / 0.33;
        targetPos.set(
          THREE.MathUtils.lerp(3.2, 0, subP),
          THREE.MathUtils.lerp(2.8, 2.4, subP),
          THREE.MathUtils.lerp(2.5, 1.8, subP)
        );
        targetLookAt.set(
          THREE.MathUtils.lerp(9.5, 0, subP),
          1.8,
          THREE.MathUtils.lerp(0, -9.5, subP)
        );
      } else {
        // Sweeping toward Biology Wing (West)
        const subP = (p - 0.66) / 0.34;
        targetPos.set(
          THREE.MathUtils.lerp(0, -3.2, subP),
          THREE.MathUtils.lerp(2.4, 2.8, subP),
          THREE.MathUtils.lerp(1.8, 2.5, subP)
        );
        targetLookAt.set(
          THREE.MathUtils.lerp(0, -9.5, subP),
          1.8,
          THREE.MathUtils.lerp(-9.5, 0, subP)
        );
      }
    } else if (t < 14.5) {
      // Phase 3: Gliding to Entrance Arch & Smooth Landing
      const p = (t - 9.5) / 5.0;
      const ease = 0.5 - 0.5 * Math.cos(Math.PI * p);

      targetPos.set(
        THREE.MathUtils.lerp(-3.2, 0, ease),
        THREE.MathUtils.lerp(2.8, 1.65, ease),
        THREE.MathUtils.lerp(2.5, 3.2, ease)
      );
      targetLookAt.set(
        THREE.MathUtils.lerp(-9.5, 0, ease),
        1.65,
        THREE.MathUtils.lerp(0, -10.0, ease)
      );
    } else {
      // Completed!
      stopCutscene();
      return;
    }

    // Smooth camera interpolation
    currentPos.current.lerp(targetPos, Math.min(1.0, delta * 6));
    currentLookAt.current.lerp(targetLookAt, Math.min(1.0, delta * 6));

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
