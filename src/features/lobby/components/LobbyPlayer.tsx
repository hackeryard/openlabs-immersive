"use client";

import React, { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { useKeyboardInput } from "@/features/player/hooks/useKeyboardInput";
import { useLobbyStore } from "../store/useLobbyStore";
import { DepartmentGate, ExperimentDoor, LobbyDoor } from "../types";
import { HeldItemView } from "@/features/interaction/components/HeldItemView";

interface LobbyPlayerProps {
  initialPosition?: [number, number, number];
  walkSpeed?: number;
  sprintSpeed?: number;
  mouseSensitivity?: number;
  doorThresholdTarget?: { x: number; z: number; destination: string; message: string; radius?: number };
  doorThresholdTargets?: Array<{ x: number; z: number; destination: string; message: string; radius?: number }>;
}

export function LobbyPlayer({
  initialPosition = [0, 1.0, 3.2],
  walkSpeed = 4.2,
  sprintSpeed = 7.0,
  mouseSensitivity = 0.0022,
  doorThresholdTarget = {
    x: 0,
    z: -9.8,
    destination: "/chemistry",
    message: "Entering Chemistry Department...",
  },
  doorThresholdTargets,
}: LobbyPlayerProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const { camera, scene, gl } = useThree();

  const isDirectoryOpen = useLobbyStore((s) => s.isDirectoryOpen);
  const comingSoonItem = useLobbyStore((s) => s.comingSoonItem);
  const inspectedDoor = useLobbyStore((s) => s.inspectedDoor);
  const isTransitioning = useLobbyStore((s) => s.isTransitioning);
  const teleportTarget = useLobbyStore((s) => s.teleportTarget);
  const clearTeleport = useLobbyStore((s) => s.clearTeleport);
  const setTargetedDoor = useLobbyStore((s) => s.setTargetedDoor);
  const openComingSoon = useLobbyStore((s) => s.openComingSoon);
  const toggleDirectory = useLobbyStore((s) => s.toggleDirectory);
  const startTransition = useLobbyStore((s) => s.startTransition);
  const setPlayerPos = useLobbyStore((s) => s.setPlayerPos);
  const setPlayerHeading = useLobbyStore((s) => s.setPlayerHeading);
  const isCutsceneActive = useLobbyStore((s) => s.isCutsceneActive);

  const isModalOpen = isDirectoryOpen || Boolean(comingSoonItem) || Boolean(inspectedDoor) || isTransitioning || isCutsceneActive;
  const keys = useKeyboardInput(!isModalOpen);

  // Rotation angles
  const yawRef = useRef<number>(Math.PI); // Facing North (-Z)
  const pitchRef = useRef<number>(0);

  // Reset orientation when exiting cutscene
  useEffect(() => {
    if (!isCutsceneActive) {
      yawRef.current = Math.PI;
      pitchRef.current = 0;
    }
  }, [isCutsceneActive]);

  // Raycasting
  const raycasterRef = useRef(new THREE.Raycaster());
  const centerScreen = useRef(new THREE.Vector2(0, 0));
  const lastInteractTimeRef = useRef(0);
  const lastHeadingUpdateTimeRef = useRef(0);

  // Mouse Look
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!document.pointerLockElement || isCutsceneActive) return;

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
  }, [mouseSensitivity, isCutsceneActive]);

  // Hotkeys: Tab/M for Directory, Escape to close modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Tab" || e.code === "KeyM") {
        e.preventDefault();
        toggleDirectory();
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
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
        if (useLobbyStore.getState().isDirectoryOpen) {
          useLobbyStore.getState().setIsDirectoryOpen(false);
        } else if (useLobbyStore.getState().comingSoonItem) {
          useLobbyStore.getState().closeComingSoon();
        } else if (useLobbyStore.getState().inspectedDoor) {
          useLobbyStore.getState().setInspectedDoor(null);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight") {
        e.preventDefault();
        const hasOpenModal =
          useLobbyStore.getState().isDirectoryOpen ||
          Boolean(useLobbyStore.getState().comingSoonItem) ||
          Boolean(useLobbyStore.getState().inspectedDoor);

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
  }, [toggleDirectory, gl.domElement]);

  // Teleport Target handling
  useEffect(() => {
    if (teleportTarget && rigidBodyRef.current) {
      const [tx, ty, tz] = teleportTarget.position;
      rigidBodyRef.current.setTranslation({ x: tx, y: ty, z: tz }, true);
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      yawRef.current = teleportTarget.yaw;
      pitchRef.current = 0;
      clearTeleport();
    }
  }, [teleportTarget, clearTeleport]);

  // Frame Update
  useFrame(() => {
    if (!rigidBodyRef.current || isCutsceneActive) return;

    // 1. Orient Camera
    camera.rotation.order = "YXZ";
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;

    // 2. Sync Camera position to physics body (eye level at realistic 1.80m height)
    const pos = rigidBodyRef.current.translation();
    camera.position.set(pos.x, pos.y + 1.80, pos.z);

    // Update coordinates in store periodically
    const now = performance.now();
    if (now - lastHeadingUpdateTimeRef.current > 120) {
      setPlayerPos([pos.x, pos.y, pos.z]);
      setPlayerHeading(yawRef.current);
      lastHeadingUpdateTimeRef.current = now;
    }

    // 3. Fallback respawn
    if (pos.y < -5) {
      rigidBodyRef.current.setTranslation(
        { x: initialPosition[0], y: initialPosition[1] + 1, z: initialPosition[2] },
        true
      );
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // 4. Movement handling
    if (!isModalOpen) {
      const { forward, backward, left, right, sprint, interact } = keys.current;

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

      // 5. Intelligent Raycasting: Detect Gates, Doors, and Kiosks
      raycasterRef.current.setFromCamera(centerScreen.current, camera);
      raycasterRef.current.far = 4.2;

      const intersects = raycasterRef.current.intersectObjects(scene.children, true);
      let foundTarget: any = null;

      for (const hit of intersects) {
        let currentObj: THREE.Object3D | null = hit.object;

        while (currentObj && currentObj !== scene) {
          if (currentObj.userData && (currentObj.userData.gateData || currentObj.userData.doorData)) {
            foundTarget = currentObj.userData.gateData || currentObj.userData.doorData;
            break;
          }
          currentObj = currentObj.parent;
        }

        if (foundTarget) break;
      }

      setTargetedDoor(foundTarget);

      // 6. Interaction Trigger on key [E]
      if (interact && now - lastInteractTimeRef.current > 400) {
        lastInteractTimeRef.current = now;

        if (foundTarget) {
          if (foundTarget.id === "station-kiosk-01") {
            toggleDirectory();
            if (document.pointerLockElement) {
              document.exitPointerLock();
            }
          } else if (foundTarget.isAvailable && foundTarget.destinationUrl) {
            startTransition(
              `Entering ${foundTarget.name}...`,
              foundTarget.destinationUrl
            );
          } else {
            // Unavailable Gate or Lab: Simply show clean "Coming Soon" modal!
            openComingSoon(foundTarget.name, "Under development for upcoming release");
            if (document.pointerLockElement) {
              document.exitPointerLock();
            }
          }
        }
      }

      // 7. Threshold Proximity Auto-Entry
      const allThresholdTargets: Array<{ x: number; z: number; destination: string; message: string; radius?: number }> =
        doorThresholdTargets && doorThresholdTargets.length > 0
          ? doorThresholdTargets
          : doorThresholdTarget
          ? [doorThresholdTarget]
          : [];

      if (allThresholdTargets.length > 0 && !isTransitioning) {
        for (const target of allThresholdTargets) {
          const targetRadius = target.radius ?? 1.8;
          const dist = Math.hypot(pos.x - target.x, pos.z - target.z);
          if (dist < targetRadius) {
            startTransition(target.message, target.destination);
            break;
          }
        }
      }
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
