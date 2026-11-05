"use client";

import React, { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { useKeyboardInput } from "../hooks/useKeyboardInput";
import { useRuntimeStore } from "@/features/runtime/store/useRuntimeStore";

interface FirstPersonPlayerProps {
  initialPosition?: [number, number, number];
  walkSpeed?: number;
  sprintSpeed?: number;
  mouseSensitivity?: number;
}

export function FirstPersonPlayer({
  initialPosition = [0, 1.0, 3.2],
  walkSpeed = 3.6,
  sprintSpeed = 6.2,
  mouseSensitivity = 0.0022,
}: FirstPersonPlayerProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const { camera, scene, gl } = useThree();

  const isPointerLocked = useRuntimeStore((s) => s.isPointerLocked);
  const isHoldingFreeKey = useRuntimeStore((s) => s.isHoldingFreeKey);
  const activeInspection = useRuntimeStore((s) => s.activeInspection);
  const setTargetedObject = useRuntimeStore((s) => s.setTargetedObject);
  const openInspection = useRuntimeStore((s) => s.openInspection);
  const setIsHoldingFreeKey = useRuntimeStore((s) => s.setIsHoldingFreeKey);

  const keys = useKeyboardInput(!activeInspection);

  // Rotation angles
  const yawRef = useRef<number>(Math.PI); // Facing North (-Z)
  const pitchRef = useRef<number>(0);

  // Raycasting
  const raycasterRef = useRef(new THREE.Raycaster());
  const centerScreen = useRef(new THREE.Vector2(0, 0));
  const lastInteractTimeRef = useRef(0);

  // Mouse Look when pointer locked
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Rotate camera only when pointer is locked and not holding the free-cursor key
      if (!document.pointerLockElement) return;

      yawRef.current -= e.movementX * mouseSensitivity;
      pitchRef.current -= e.movementY * mouseSensitivity;

      // Clamp vertical pitch to ~83 degrees
      const maxPitch = Math.PI / 2 - 0.12;
      pitchRef.current = Math.max(-maxPitch, Math.min(maxPitch, pitchRef.current));
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
    };
  }, [mouseSensitivity]);

  // Hold Esc (or Alt) to Free Cursor listener
  useEffect(() => {
    const domElement = gl.domElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.code === "Escape" || e.key === "Alt") {
        setIsHoldingFreeKey(true);
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.code === "Escape" || e.key === "Alt") {
        setIsHoldingFreeKey(false);
        // If not inspecting, immediately re-lock cursor back into first-person look
        if (!useRuntimeStore.getState().activeInspection) {
          try {
            domElement.requestPointerLock();
          } catch {
            // Ignored if browser cooldown applies; canvas click will re-lock immediately
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gl, setIsHoldingFreeKey]);

  // Frame update: Camera position & orientation, physics velocity, raycasting
  useFrame(() => {
    if (!rigidBodyRef.current) return;

    // 1. Orient Camera
    camera.rotation.order = "YXZ";
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;

    // 2. Sync Camera position to player physics body (eye height offset ~0.65m above collider center)
    const pos = rigidBodyRef.current.translation();
    camera.position.set(pos.x, pos.y + 0.65, pos.z);

    // 3. Fallback respawn if fallen out of bounds
    if (pos.y < -5) {
      rigidBodyRef.current.setTranslation({ x: initialPosition[0], y: initialPosition[1] + 1, z: initialPosition[2] }, true);
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // 4. Movement handling
    if (!activeInspection) {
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

      // 5. Raycasting forward from camera
      raycasterRef.current.setFromCamera(centerScreen.current, camera);
      raycasterRef.current.far = 3.8;

      const intersects = raycasterRef.current.intersectObjects(scene.children, true);
      let foundTarget: any = null;

      for (const hit of intersects) {
        let currentObj: THREE.Object3D | null = hit.object;
        while (currentObj && currentObj !== scene) {
          if (currentObj.userData && currentObj.userData.isInteractable) {
            foundTarget = {
              id: currentObj.userData.id || currentObj.uuid,
              name: currentObj.userData.name || "Laboratory Station",
              category: currentObj.userData.category || "Equipment",
              actionPrompt: currentObj.userData.actionPrompt || "Inspect",
              description: currentObj.userData.description || "",
              items: currentObj.userData.items || [],
              distance: parseFloat(hit.distance.toFixed(2)),
            };
            break;
          }
          currentObj = currentObj.parent;
        }
        if (foundTarget) break;
      }

      setTargetedObject(foundTarget);

      // Trigger inspection on E press
      if (interact && foundTarget && Date.now() - lastInteractTimeRef.current > 350) {
        lastInteractTimeRef.current = Date.now();
        openInspection(foundTarget);
      }
    } else {
      // Damped stop when inspection modal is open
      const currentLinvel = rigidBodyRef.current.linvel();
      rigidBodyRef.current.setLinvel({ x: currentLinvel.x * 0.5, y: currentLinvel.y, z: currentLinvel.z * 0.5 }, true);
      setTargetedObject(null);
    }
  });

  return (
    <RigidBody
      ref={rigidBodyRef}
      colliders={false}
      type="dynamic"
      position={initialPosition}
      enabledRotations={[false, false, false]}
      mass={75}
      linearDamping={4}
    >
      <CapsuleCollider args={[0.45, 0.32]} position={[0, 0, 0]} />
    </RigidBody>
  );
}
