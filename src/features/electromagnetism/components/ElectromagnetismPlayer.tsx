"use client";

import React, { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, RapierRigidBody } from "@react-three/rapier";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { useKeyboardInput } from "@/features/player/hooks/useKeyboardInput";
import { useElectromagnetismStore } from "../store/useElectromagnetismStore";
import { HeldItemView } from "@/features/interaction/components/HeldItemView";

interface ElectromagnetismPlayerProps {
  initialPosition?: [number, number, number];
  walkSpeed?: number;
  sprintSpeed?: number;
  mouseSensitivity?: number;
}

export function ElectromagnetismPlayer({
  initialPosition = [0, 1.0, 2.2],
  walkSpeed = 4.2,
  sprintSpeed = 7.0,
  mouseSensitivity = 0.0022,
}: ElectromagnetismPlayerProps) {
  const router = useRouter();
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const { camera, gl } = useThree();

  const isInspectorOpen = useElectromagnetismStore((s) => s.isInspectorOpen);
  const isReportOpen = useElectromagnetismStore((s) => s.isReportOpen);
  const isProtocolOpen = useElectromagnetismStore((s) => s.isProtocolOpen);
  const triggerPlunge = useElectromagnetismStore((s) => s.triggerPlunge);

  const isModalOpen = isInspectorOpen || isReportOpen || isProtocolOpen;
  const keys = useKeyboardInput(!isModalOpen);

  const yawRef = useRef<number>(Math.PI);
  const pitchRef = useRef<number>(0);
  const hasExitedRef = useRef(false);

  // Mouse Look
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!document.pointerLockElement) return;

      yawRef.current -= e.movementX * mouseSensitivity;
      pitchRef.current -= e.movementY * mouseSensitivity;

      // Clamp vertical pitch to ~82 degrees
      const maxPitch = Math.PI / 2 - 0.14;
      pitchRef.current = Math.max(-maxPitch, Math.min(maxPitch, pitchRef.current));
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
    };
  }, [mouseSensitivity]);

  // Hotkeys: Space to plunge bar magnet
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && document.pointerLockElement && !isModalOpen) {
        e.preventDefault();
        triggerPlunge();
      }

      if (e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight") {
        e.preventDefault();
        if (document.pointerLockElement) {
          try {
            document.exitPointerLock();
          } catch {}
        }
      }

      if (e.code === "Escape") {
        if (useElectromagnetismStore.getState().isInspectorOpen) {
          useElectromagnetismStore.getState().closeInspector();
        } else if (useElectromagnetismStore.getState().isReportOpen) {
          useElectromagnetismStore.getState().closeReport();
        } else if (useElectromagnetismStore.getState().isProtocolOpen) {
          useElectromagnetismStore.getState().closeProtocol();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight") {
        e.preventDefault();
        const hasOpenModal =
          useElectromagnetismStore.getState().isInspectorOpen ||
          useElectromagnetismStore.getState().isReportOpen ||
          useElectromagnetismStore.getState().isProtocolOpen;

        if (!hasOpenModal && gl.domElement) {
          try {
            gl.domElement.requestPointerLock();
          } catch {}
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [triggerPlunge, isModalOpen, gl.domElement]);

  // Frame Update
  useFrame(() => {
    if (!rigidBodyRef.current) return;

    // 1. Orient Camera
    camera.rotation.order = "YXZ";
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;

    // 2. Sync Camera position to physics body (eye level at realistic 1.80m height)
    const pos = rigidBodyRef.current.translation();
    camera.position.set(pos.x, pos.y + 1.80, pos.z);

    // 3. Fallback respawn if fallen
    if (pos.y < -5) {
      rigidBodyRef.current.setTranslation(
        { x: initialPosition[0], y: initialPosition[1] + 1, z: initialPosition[2] },
        true
      );
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // 4. Door Threshold Proximity: Auto-exit to Physics Corridor when walking through south exit door
    if (!hasExitedRef.current && pos.z >= 4.7 && Math.abs(pos.x) <= 1.8) {
      hasExitedRef.current = true;
      if (document.pointerLockElement) {
        try {
          document.exitPointerLock();
        } catch {}
      }
      router.push("/physics");
      return;
    }

    // 5. Movement handling
    if (!isModalOpen) {
      const { forward, backward, left, right, sprint } = keys.current;
      const speed = sprint ? sprintSpeed : walkSpeed;

      const forwardX = -Math.sin(yawRef.current);
      const forwardZ = -Math.cos(yawRef.current);

      const rightX = Math.cos(yawRef.current);
      const rightZ = -Math.sin(yawRef.current);

      let moveX = 0;
      let moveZ = 0;

      if (forward) {
        moveX += forwardX;
        moveZ += forwardZ;
      }
      if (backward) {
        moveX -= forwardX;
        moveZ -= forwardZ;
      }
      if (right) {
        moveX += rightX;
        moveZ += rightZ;
      }
      if (left) {
        moveX -= rightX;
        moveZ -= rightZ;
      }

      const len = Math.hypot(moveX, moveZ);
      if (len > 0.001) {
        moveX = (moveX / len) * speed;
        moveZ = (moveZ / len) * speed;
      }

      const currentLinvel = rigidBodyRef.current.linvel();
      rigidBodyRef.current.setLinvel({ x: moveX, y: currentLinvel.y, z: moveZ }, true);
    }
  });

  return (
    <>
      <RigidBody
        ref={rigidBodyRef}
        colliders={false}
        mass={75}
        type="dynamic"
        position={initialPosition}
        enabledRotations={[false, false, false]}
        linearDamping={0.8}
      >
        <CapsuleCollider args={[0.60, 0.35]} position={[0, 0.95, 0]} />
      </RigidBody>
      <HeldItemView />
    </>
  );
}

