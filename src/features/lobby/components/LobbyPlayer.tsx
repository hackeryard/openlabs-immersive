"use client";

import React, { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { useKeyboardInput } from "@/features/player/hooks/useKeyboardInput";
import { useRuntimeStore } from "@/features/runtime/store/useRuntimeStore";
import { useLobbyStore } from "../store/useLobbyStore";
import { LobbyDoor } from "../types";

interface LobbyPlayerProps {
  initialPosition?: [number, number, number];
  walkSpeed?: number;
  sprintSpeed?: number;
  mouseSensitivity?: number;
}

export function LobbyPlayer({
  initialPosition = [0, 1.0, 3.2],
  walkSpeed = 4.2,
  sprintSpeed = 7.0,
  mouseSensitivity = 0.0022,
}: LobbyPlayerProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const { camera, scene, gl } = useThree();

  const isDirectoryOpen = useLobbyStore((s) => s.isDirectoryOpen);
  const inspectedDoor = useLobbyStore((s) => s.inspectedDoor);
  const isTransitioning = useLobbyStore((s) => s.isTransitioning);
  const teleportTarget = useLobbyStore((s) => s.teleportTarget);
  const clearTeleport = useLobbyStore((s) => s.clearTeleport);
  const setTargetedDoor = useLobbyStore((s) => s.setTargetedDoor);
  const setInspectedDoor = useLobbyStore((s) => s.setInspectedDoor);
  const toggleDirectory = useLobbyStore((s) => s.toggleDirectory);
  const startTransition = useLobbyStore((s) => s.startTransition);
  const setPlayerPos = useLobbyStore((s) => s.setPlayerPos);
  const setPlayerHeading = useLobbyStore((s) => s.setPlayerHeading);

  const isModalOpen = isDirectoryOpen || Boolean(inspectedDoor) || isTransitioning;
  const keys = useKeyboardInput(!isModalOpen);

  // Rotation angles
  const yawRef = useRef<number>(Math.PI); // Facing North (-Z)
  const pitchRef = useRef<number>(0);

  // Raycasting
  const raycasterRef = useRef(new THREE.Raycaster());
  const centerScreen = useRef(new THREE.Vector2(0, 0));
  const lastInteractTimeRef = useRef(0);
  const lastHeadingUpdateTimeRef = useRef(0);

  // Handle Mouse Look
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

  // Handle Hotkeys: Tab for Directory, M for Map, Escape to free cursor
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Tab" || e.code === "KeyM") {
        e.preventDefault();
        toggleDirectory();
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
      }

      if (e.code === "Escape") {
        if (useLobbyStore.getState().isDirectoryOpen) {
          useLobbyStore.getState().setIsDirectoryOpen(false);
        } else if (useLobbyStore.getState().inspectedDoor) {
          useLobbyStore.getState().setInspectedDoor(null);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleDirectory]);

  // Handle Teleportation Target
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

  // Per-Frame Physics, Camera, Raycasting, and Proximity Detection
  useFrame(() => {
    if (!rigidBodyRef.current) return;

    // 1. Orient Camera
    camera.rotation.order = "YXZ";
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;

    // 2. Sync Camera position to player physics body
    const pos = rigidBodyRef.current.translation();
    camera.position.set(pos.x, pos.y + 0.65, pos.z);

    // Update store player position periodically (every ~10 frames)
    const now = performance.now();
    if (now - lastHeadingUpdateTimeRef.current > 120) {
      setPlayerPos([pos.x, pos.y, pos.z]);
      setPlayerHeading(yawRef.current);
      lastHeadingUpdateTimeRef.current = now;
    }

    // 3. Fallback respawn if fallen out of bounds
    if (pos.y < -5) {
      rigidBodyRef.current.setTranslation(
        { x: initialPosition[0], y: initialPosition[1] + 1, z: initialPosition[2] },
        true
      );
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // 4. Movement handling if not in modal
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

      // 5. Intelligent Raycasting: Detect doors & kiosks in front of camera
      raycasterRef.current.setFromCamera(centerScreen.current, camera);
      raycasterRef.current.far = 4.0;

      const intersects = raycasterRef.current.intersectObjects(scene.children, true);
      let foundDoor: LobbyDoor | null = null;

      for (const hit of intersects) {
        let currentObj: THREE.Object3D | null = hit.object;

        while (currentObj && currentObj !== scene) {
          if (currentObj.userData && currentObj.userData.doorData) {
            foundDoor = currentObj.userData.doorData as LobbyDoor;
            break;
          }
          currentObj = currentObj.parent;
        }

        if (foundDoor) break;
      }

      setTargetedDoor(foundDoor);

      // 6. Interaction Trigger on key [E]
      if (interact && now - lastInteractTimeRef.current > 400) {
        lastInteractTimeRef.current = now;

        if (foundDoor) {
          if (foundDoor.id === "station-kiosk-01") {
            toggleDirectory();
            if (document.pointerLockElement) {
              document.exitPointerLock();
            }
          } else if (foundDoor.destinationUrl && foundDoor.status === "active") {
            startTransition(
              `Entering ${foundDoor.name}... Preparing laboratory workstation.`,
              foundDoor.destinationUrl
            );
          } else {
            setInspectedDoor(foundDoor);
            if (document.pointerLockElement) {
              document.exitPointerLock();
            }
          }
        }
      }

      // 7. Threshold Walk-Through Proximity for Door 101 (Acid-Base Titration)
      // If player walks directly to Door 101 threshold (within 1.8m and moving forward)
      const distToTitrationDoor = Math.hypot(pos.x - 0, pos.z - (-20));
      if (distToTitrationDoor < 2.0 && forward && !isTransitioning) {
        startTransition(
          "Entering Acid-Base Titration Laboratory... Initializing virtual apparatus.",
          "/chemistry/titration"
        );
      }
    }
  });

  return (
    <RigidBody
      ref={rigidBodyRef}
      colliders={false}
      mass={75}
      type="dynamic"
      position={initialPosition}
      enabledRotations={[false, false, false]}
      linearDamping={0.8}
    >
      <CapsuleCollider args={[0.55, 0.35]} position={[0, 0.9, 0]} />
    </RigidBody>
  );
}

