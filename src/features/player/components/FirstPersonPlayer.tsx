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
  mouseSensitivity = 0.003,
}: FirstPersonPlayerProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const { camera, scene, gl } = useThree();

  const activeInspection = useRuntimeStore((s) => s.activeInspection);
  const setTargetedObject = useRuntimeStore((s) => s.setTargetedObject);
  const openInspection = useRuntimeStore((s) => s.openInspection);
  const setIsDraggingLook = useRuntimeStore((s) => s.setIsDraggingLook);

  const keys = useKeyboardInput(!activeInspection);

  // Rotation angles
  const yawRef = useRef<number>(Math.PI); // Facing North (-Z)
  const pitchRef = useRef<number>(0);

  // Drag-to-look tracking
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const dragDistanceRef = useRef(0);

  // Raycasting
  const raycasterRef = useRef(new THREE.Raycaster());
  const centerScreen = useRef(new THREE.Vector2(0, 0));
  const mouseScreen = useRef(new THREE.Vector2(0, 0));
  const lastInteractTimeRef = useRef(0);
  const currentTargetRef = useRef<any>(null);

  // Mouse drag-to-look handlers (Right-click or Left-click drag)
  useEffect(() => {
    const domElement = gl.domElement;

    const handlePointerDown = (e: PointerEvent) => {
      // Allow drag on left (button 0) or right (button 2) click
      if (e.button !== 0 && e.button !== 2) return;
      if (useRuntimeStore.getState().activeInspection) return;

      isDraggingRef.current = true;
      dragDistanceRef.current = 0;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      setIsDraggingLook(true);
    };

    const handlePointerMove = (e: PointerEvent) => {
      // Calculate normalized mouse coords for hover raycasting
      const rect = domElement.getBoundingClientRect();
      mouseScreen.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseScreen.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (!isDraggingRef.current) return;

      const deltaX = e.clientX - lastPointerRef.current.x;
      const deltaY = e.clientY - lastPointerRef.current.y;
      dragDistanceRef.current += Math.hypot(deltaX, deltaY);

      yawRef.current -= deltaX * mouseSensitivity;
      pitchRef.current -= deltaY * mouseSensitivity;

      // Clamp vertical pitch to ~83 degrees
      const maxPitch = Math.PI / 2 - 0.12;
      pitchRef.current = Math.max(-maxPitch, Math.min(maxPitch, pitchRef.current));

      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;

      // If user simply clicked without significant drag (< 6px movement) on an interactable station, trigger inspection
      if (dragDistanceRef.current < 6 && currentTargetRef.current) {
        openInspection(currentTargetRef.current);
      }

      isDraggingRef.current = false;
      setIsDraggingLook(false);
    };

    const handleContextMenu = (e: MouseEvent) => {
      // Suppress right-click context menu inside canvas to enable seamless right-drag look
      e.preventDefault();
    };

    domElement.addEventListener("pointerdown", handlePointerDown);
    domElement.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      domElement.removeEventListener("pointerdown", handlePointerDown);
      domElement.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [gl, mouseSensitivity, openInspection, setIsDraggingLook]);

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

    // 3. Fallback respawn if fallen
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

      // 5. Raycasting (center of screen or hovered pointer within 3.8m reach)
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

      currentTargetRef.current = foundTarget;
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
