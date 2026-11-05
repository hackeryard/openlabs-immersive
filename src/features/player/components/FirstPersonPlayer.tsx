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
  const { camera, scene } = useThree();

  const isPointerLocked = useRuntimeStore((s) => s.isPointerLocked);
  const isPaused = useRuntimeStore((s) => s.isPaused);
  const setTargetedObject = useRuntimeStore((s) => s.setTargetedObject);
  const openInspection = useRuntimeStore((s) => s.openInspection);

  const keys = useKeyboardInput(!isPaused && isPointerLocked);

  // Rotation angles
  const yawRef = useRef<number>(Math.PI); // Facing negative Z (towards North wall)
  const pitchRef = useRef<number>(0);

  // Raycaster for object interaction
  const raycasterRef = useRef(new THREE.Raycaster());
  const centerScreen = useRef(new THREE.Vector2(0, 0));
  const lastInteractTimeRef = useRef(0);

  // Setup Mouse Look
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isPointerLocked || isPaused) return;

      yawRef.current -= e.movementX * mouseSensitivity;
      pitchRef.current -= e.movementY * mouseSensitivity;

      // Clamp vertical pitch to ~85 degrees up/down
      const maxPitch = Math.PI / 2 - 0.08;
      pitchRef.current = Math.max(-maxPitch, Math.min(maxPitch, pitchRef.current));
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
    };
  }, [isPointerLocked, isPaused, mouseSensitivity]);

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

    // 3. Prevent player from falling out of the world
    if (pos.y < -5) {
      rigidBodyRef.current.setTranslation({ x: initialPosition[0], y: initialPosition[1] + 1, z: initialPosition[2] }, true);
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // 4. Movement handling
    if (isPointerLocked && !isPaused) {
      const { forward, backward, left, right, sprint, interact } = keys.current;

      const speed = sprint ? sprintSpeed : walkSpeed;

      // Forward vector projected on horizontal plane
      const forwardX = -Math.sin(yawRef.current);
      const forwardZ = -Math.cos(yawRef.current);

      // Right vector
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

      // Normalize movement direction
      const len = Math.hypot(moveX, moveZ);
      if (len > 0.001) {
        moveX = (moveX / len) * speed;
        moveZ = (moveZ / len) * speed;
      }

      // Preserve vertical velocity (gravity / floor collision)
      const currentLinvel = rigidBodyRef.current.linvel();
      rigidBodyRef.current.setLinvel({ x: moveX, y: currentLinvel.y, z: moveZ }, true);

      // 5. Interaction Raycasting
      raycasterRef.current.setFromCamera(centerScreen.current, camera);
      raycasterRef.current.far = 3.6; // Reach distance (meters)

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

      if (foundTarget) {
        setTargetedObject(foundTarget);

        // Trigger interaction modal when E is pressed
        if (interact && Date.now() - lastInteractTimeRef.current > 400) {
          lastInteractTimeRef.current = Date.now();
          openInspection(foundTarget);
        }
      } else {
        setTargetedObject(null);
      }
    } else {
      // Damped stop when paused or unlocked
      const currentLinvel = rigidBodyRef.current.linvel();
      rigidBodyRef.current.setLinvel({ x: currentLinvel.x * 0.8, y: currentLinvel.y, z: currentLinvel.z * 0.8 }, true);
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
