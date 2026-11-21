"use client";

import React, { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLobbyStore } from "../store/useLobbyStore";
import { cutsceneAudio } from "../services/cutsceneAudio";

export function LobbyCutsceneCamera() {
  const { camera } = useThree();
  const isCutsceneActive = useLobbyStore((s) => s.isCutsceneActive);
  const stopCutscene = useLobbyStore((s) => s.stopCutscene);
  const setCutsceneTime = useLobbyStore((s) => s.setCutsceneTime);

  const elapsedTimeRef = useRef(0);
  const lastShotRef = useRef(0);
  const currentPos = useRef(new THREE.Vector3(0, 0.5, 7.5));
  const currentLookAt = useRef(new THREE.Vector3(0, 4.5, 0));

  useEffect(() => {
    if (isCutsceneActive) {
      elapsedTimeRef.current = 0;
      lastShotRef.current = 0;
      currentPos.current.set(0, 0.5, 7.5);
      currentLookAt.current.set(0, 4.5, 0);

      // Play initial power surge bass swell
      cutsceneAudio.playPowerSurge();
    }
  }, [isCutsceneActive]);

  useFrame((_, delta) => {
    if (!isCutsceneActive) return;

    elapsedTimeRef.current += delta;
    const t = elapsedTimeRef.current;
    setCutsceneTime(t);

    const targetPos = new THREE.Vector3();
    const targetLookAt = new THREE.Vector3();
    let rollAngle = 0;

    // Shot transitions with SFX triggers
    if (t >= 3.8 && lastShotRef.current < 1) {
      lastShotRef.current = 1;
      cutsceneAudio.playRelayClick();
    }
    if (t >= 8.2 && lastShotRef.current < 2) {
      lastShotRef.current = 2;
      cutsceneAudio.playRelayClick();
    }
    if (t >= 12.0 && lastShotRef.current < 3) {
      lastShotRef.current = 3;
      cutsceneAudio.playWelcomeChime();
    }

    if (t < 3.8) {
      // SHOT 1: GROUND ZERO // WAKE-UP ELEVATOR RISE
      // Starts low on floor looking up at skylight, smoothly ascends
      const p = t / 3.8;
      const ease = p * p * (3 - 2 * p); // smoothstep

      targetPos.set(
        Math.sin(p * Math.PI) * 0.4,
        THREE.MathUtils.lerp(0.5, 5.2, ease),
        THREE.MathUtils.lerp(7.5, 6.0, ease)
      );
      targetLookAt.set(0, THREE.MathUtils.lerp(4.5, 1.8, ease), 0);
      rollAngle = Math.sin(p * 2) * 0.02;
    } else if (t < 8.2) {
      // SHOT 2: HIGH-SPEED ORBITAL SWEEP ACROSS WINGS
      const p = (t - 3.8) / 4.4; // 0 to 1

      if (p < 0.35) {
        // Fast sweep toward East (Physics Gate)
        const subP = p / 0.35;
        const ease = subP * subP * (3 - 2 * subP);
        targetPos.set(
          THREE.MathUtils.lerp(0, 4.5, ease),
          THREE.MathUtils.lerp(5.2, 3.2, ease),
          THREE.MathUtils.lerp(6.0, 3.5, ease)
        );
        targetLookAt.set(
          THREE.MathUtils.lerp(0, 10.5, ease),
          THREE.MathUtils.lerp(1.8, 1.6, ease),
          THREE.MathUtils.lerp(0, 0, ease)
        );
        rollAngle = -0.06 * Math.sin(subP * Math.PI);
      } else if (p < 0.7) {
        // High-velocity arc around North (Chemistry Gate)
        const subP = (p - 0.35) / 0.35;
        const ease = subP * subP * (3 - 2 * subP);
        targetPos.set(
          THREE.MathUtils.lerp(4.5, 0, ease),
          THREE.MathUtils.lerp(3.2, 2.6, ease),
          THREE.MathUtils.lerp(3.5, 1.5, ease)
        );
        targetLookAt.set(
          THREE.MathUtils.lerp(10.5, 0, ease),
          1.6,
          THREE.MathUtils.lerp(0, -10.5, ease)
        );
        rollAngle = 0.05 * Math.sin(subP * Math.PI);
      } else {
        // Sweeping arc around West (Biology Gate)
        const subP = (p - 0.7) / 0.3;
        const ease = subP * subP * (3 - 2 * subP);
        targetPos.set(
          THREE.MathUtils.lerp(0, -4.2, ease),
          THREE.MathUtils.lerp(2.6, 2.9, ease),
          THREE.MathUtils.lerp(1.5, 2.8, ease)
        );
        targetLookAt.set(
          THREE.MathUtils.lerp(0, -10.5, ease),
          1.6,
          THREE.MathUtils.lerp(-10.5, 0, ease)
        );
        rollAngle = -0.04 * Math.sin(subP * Math.PI);
      }
    } else if (t < 12.0) {
      // SHOT 3: HERO REVEAL OF HOLOGRAPHIC CORE & ATRIUM
      const p = (t - 8.2) / 3.8;
      const ease = p * p * (3 - 2 * p);

      targetPos.set(
        THREE.MathUtils.lerp(-4.2, 0, ease),
        THREE.MathUtils.lerp(2.9, 2.2, ease),
        THREE.MathUtils.lerp(2.8, 4.2, ease)
      );
      targetLookAt.set(0, 1.8, 0);
      rollAngle = 0;
    } else if (t < 14.5) {
      // SHOT 4: AVATAR TOUCHDOWN & SEAMLESS CONTROL HANDOVER
      const p = (t - 12.0) / 2.5;
      const ease = p * p * (3 - 2 * p);

      targetPos.set(
        0,
        THREE.MathUtils.lerp(2.2, 1.80, ease),
        THREE.MathUtils.lerp(4.2, 3.2, ease)
      );
      targetLookAt.set(
        0,
        1.80,
        THREE.MathUtils.lerp(0, -10.0, ease)
      );
      rollAngle = 0;
    } else {
      // Cutscene complete!
      stopCutscene();
      return;
    }

    // Buttery-smooth cinematic camera interpolation
    currentPos.current.lerp(targetPos, Math.min(1.0, delta * 7.5));
    currentLookAt.current.lerp(targetLookAt, Math.min(1.0, delta * 7.5));

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);
    camera.rotation.z = rollAngle;
  });

  return null;
}
