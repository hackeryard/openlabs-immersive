"use client";

import React, { useRef, useEffect, useCallback } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { useRouter } from "next/navigation";
import { useFlameTestStore } from "../store/useFlameTestStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { useKeyboardInput } from "@/features/player/hooks/useKeyboardInput";
import { HeldItemView } from "@/features/interaction/components/HeldItemView";

interface FlameTestPlayerProps {
  initialPosition?: [number, number, number];
  walkSpeed?: number;
  sprintSpeed?: number;
  mouseSensitivity?: number;
}

export function FlameTestPlayer({
  initialPosition = [0, 1.0, 2.5],
  walkSpeed = 3.8,
  sprintSpeed = 6.2,
  mouseSensitivity = 0.0022,
}: FlameTestPlayerProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const { camera, scene, gl } = useThree();
  const router = useRouter();
  const isExitingRef = useRef(false);

  // Stores
  const burner = useFlameTestStore((s) => s.burner);
  const wireLoop = useFlameTestStore((s) => s.wireLoop);
  const isLoopInFlame = useFlameTestStore((s) => s.isLoopInFlame);
  const isSpectroscopeOpen = useFlameTestStore((s) => s.isSpectroscopeOpen);
  const isReportModalOpen = useFlameTestStore((s) => s.isReportModalOpen);
  const isGuideOpen = useFlameTestStore((s) => s.isGuideOpen);

  const toggleGasValve = useFlameTestStore((s) => s.toggleGasValve);
  const strikeIgnition = useFlameTestStore((s) => s.strikeIgnition);
  const toggleAirCollar = useFlameTestStore((s) => s.toggleAirCollar);
  const cleanLoopInHCL = useFlameTestStore((s) => s.cleanLoopInHCL);
  const coatLoopWithSalt = useFlameTestStore((s) => s.coatLoopWithSalt);
  const insertLoopIntoFlame = useFlameTestStore((s) => s.insertLoopIntoFlame);
  const removeLoopFromFlame = useFlameTestStore((s) => s.removeLoopFromFlame);
  const toggleCobaltGlass = useFlameTestStore((s) => s.toggleCobaltGlass);
  const openSpectroscope = useFlameTestStore((s) => s.openSpectroscope);
  const closeSpectroscope = useFlameTestStore((s) => s.closeSpectroscope);
  const toggleGuide = useFlameTestStore((s) => s.toggleGuide);
  const closeReportModal = useFlameTestStore((s) => s.closeReportModal);

  const equipAllPPE = useInventoryStore((s) => s.equipAllPPE);
  const setNotification = useInteractionStore((s) => s.setNotification);
  const setTargetedObject = useInteractionStore((s) => s.setTargetedObject);

  const isModalActive = isSpectroscopeOpen || isReportModalOpen;
  const keys = useKeyboardInput(!isModalActive);

  // Mouse Look angles
  const pitch = useRef(0);
  const yaw = useRef(0);
  const raycaster = useRef(new THREE.Raycaster());
  const lastInteractTimeRef = useRef(0);

  // Contextual action when pressing [E] or [Space]
  const handleContextAction = useCallback(() => {
    const target = useInteractionStore.getState().targetedObject;
    if (!target) return;

    const id = target.id;

    if (id === "station-safety") {
      equipAllPPE();
      setNotification("Equipped Flame-Retardant Lab Coat, Goggles, and Barrier Gloves.");
      if (useFlameTestStore.getState().currentStep.step === "safety_ppe") {
        useFlameTestStore.getState().advanceStep();
      }
    } else if (id === "door-exit") {
      if (!isExitingRef.current) {
        isExitingRef.current = true;
        setNotification("Exiting to Chemistry Hallway...");
        if (document.pointerLockElement) {
          try {
            document.exitPointerLock();
          } catch {}
        }
        setTimeout(() => {
          router.push("/chemistry");
        }, 200);
      }
    } else if (id === "apparatus-burner") {
      const currentBurner = useFlameTestStore.getState().burner;
      if (!currentBurner.isLit) {
        toggleGasValve();
        strikeIgnition();
        setNotification("Turned on gas valve and struck flint lighter — Burner Ignited!");
      } else if (isLoopInFlame) {
        removeLoopFromFlame();
        setNotification("Removed wire loop from flame.");
      } else {
        const ok = insertLoopIntoFlame();
        if (ok) {
          const salt = useFlameTestStore.getState().wireLoop.coatedSalt;
          setNotification(
            salt
              ? `Inserted loop: Atomic excitation producing ${salt.flameName}!`
              : "Inserted clean loop into flame (no color flare)."
          );
        } else {
          setNotification("Burner is not lit! Press [Space] or [E] to ignite.");
        }
      }
    } else if (id === "beaker-hcl") {
      cleanLoopInHCL();
      setNotification("Cleaned nichrome wire loop in concentrated 6M HCl.");
    } else if (id === "tool-cobalt-glass") {
      toggleCobaltGlass();
      setNotification(
        useFlameTestStore.getState().isCobaltGlassEquipped
          ? "Held up Cobalt Blue Glass plate."
          : "Lowered Cobalt Blue Glass plate."
      );
    } else if (id.startsWith("dish-")) {
      const ok = coatLoopWithSalt(id);
      if (ok) {
        const salt = useFlameTestStore.getState().wireLoop.coatedSalt;
        setNotification(`Coated wire loop with ${salt?.name || "crystal salt"}.`);
      }
    }
  }, [
    cleanLoopInHCL,
    coatLoopWithSalt,
    equipAllPPE,
    insertLoopIntoFlame,
    isLoopInFlame,
    removeLoopFromFlame,
    router,
    setNotification,
    strikeIgnition,
    toggleCobaltGlass,
    toggleGasValve,
  ]);

  // Mouse Look when pointer locked
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!document.pointerLockElement) return;

      yaw.current -= e.movementX * mouseSensitivity;
      pitch.current -= e.movementY * mouseSensitivity;

      // Clamp vertical pitch to ~82 degrees
      const maxPitch = Math.PI / 2 - 0.12;
      pitch.current = Math.max(-maxPitch, Math.min(maxPitch, pitch.current));
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
    };
  }, [mouseSensitivity]);

  // Hotkeys & Modal Key Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      if (e.code === "KeyG") {
        toggleGuide();
      } else if (e.code === "KeyP" || e.code === "KeyV") {
        if (useFlameTestStore.getState().isSpectroscopeOpen) {
          closeSpectroscope();
        } else {
          openSpectroscope();
          if (document.pointerLockElement) {
            try {
              document.exitPointerLock();
            } catch {}
          }
        }
      } else if (e.code === "KeyC") {
        toggleCobaltGlass();
        setNotification(
          useFlameTestStore.getState().isCobaltGlassEquipped
            ? "Cobalt Blue Glass equipped (absorbing yellow Na emission)."
            : "Cobalt Blue Glass lowered."
        );
      } else if (e.code === "KeyT") {
        toggleAirCollar();
        setNotification(
          useFlameTestStore.getState().burner.airCollar === "open"
            ? "Rotated air collar: OPEN (Roaring Blue 1500°C Oxidizing Flame)."
            : "Rotated air collar: CLOSED (Safety Yellow 800°C Luminous Flame)."
        );
      } else if (e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight") {
        e.preventDefault();
        if (document.pointerLockElement) {
          try {
            document.exitPointerLock();
          } catch {}
        }
      } else if (e.code === "Escape") {
        if (useFlameTestStore.getState().isSpectroscopeOpen) {
          closeSpectroscope();
        }
        if (useFlameTestStore.getState().isReportModalOpen) {
          closeReportModal();
        }
        if (useFlameTestStore.getState().isGuideOpen) {
          toggleGuide();
        }
        if (document.pointerLockElement) {
          try {
            document.exitPointerLock();
          } catch {}
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    toggleGuide,
    openSpectroscope,
    closeSpectroscope,
    toggleCobaltGlass,
    toggleAirCollar,
    closeReportModal,
    setNotification,
  ]);

  // Physics frame & raycaster
  useFrame(() => {
    if (!rigidBodyRef.current) return;

    // 1. Camera orientation
    camera.rotation.order = "YXZ";
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;
    camera.rotation.z = 0;

    // 2. Player translation sync (eye level at realistic 1.80m height)
    const pos = rigidBodyRef.current.translation();
    camera.position.set(pos.x, pos.y + 1.80, pos.z);

    // 3. Fallback respawn if fallen out of bounds
    if (pos.y < -5) {
      rigidBodyRef.current.setTranslation(
        { x: initialPosition[0], y: initialPosition[1] + 1, z: initialPosition[2] },
        true
      );
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // 4. Doorway Threshold Auto-Exit: When player walks directly into south doorway
    if (pos.z >= 5.3 && Math.abs(pos.x) <= 1.3 && !isExitingRef.current) {
      isExitingRef.current = true;
      setNotification("Exiting to Chemistry Hallway...");
      if (document.pointerLockElement) {
        try {
          document.exitPointerLock();
        } catch {}
      }
      router.push("/chemistry");
      return;
    }

    // 5. Movement handling
    if (!isModalActive) {
      const { forward, backward, left, right, sprint, interact } = keys.current;
      const speed = sprint ? sprintSpeed : walkSpeed;

      const forwardX = -Math.sin(yaw.current);
      const forwardZ = -Math.cos(yaw.current);
      const rightX = Math.cos(yaw.current);
      const rightZ = -Math.sin(yaw.current);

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

      const currentVel = rigidBodyRef.current.linvel();
      rigidBodyRef.current.setLinvel({ x: moveX, y: currentVel.y, z: moveZ }, true);

      // 6. Crosshair raycast targeting
      raycaster.current.setFromCamera(new THREE.Vector2(0, 0), camera);
      const hits = raycaster.current.intersectObjects(scene.children, true);

      let foundTarget: any = null;
      for (const hit of hits) {
        if (hit.distance > 3.8) continue;

        let obj: THREE.Object3D | null = hit.object;
        while (obj && obj !== scene) {
          if (obj.userData?.isInteractable) {
            foundTarget = {
              id: obj.userData.id,
              name: obj.userData.name || obj.userData.id,
              distance: parseFloat(hit.distance.toFixed(2)),
            };
            break;
          }
          obj = obj.parent;
        }
        if (foundTarget) break;
      }

      setTargetedObject(foundTarget);

      // 7. Contextual Interaction on [E]
      const now = Date.now();
      if (interact && now - lastInteractTimeRef.current > 350) {
        lastInteractTimeRef.current = now;
        handleContextAction();
      }
    } else {
      // Damped stop when inspection modal is open
      const currentVel = rigidBodyRef.current.linvel();
      rigidBodyRef.current.setLinvel(
        { x: currentVel.x * 0.5, y: currentVel.y, z: currentVel.z * 0.5 },
        true
      );
      setTargetedObject(null);
    }
  });

  return (
    <>
      <RigidBody
        ref={rigidBodyRef}
        colliders={false}
        type="dynamic"
        position={initialPosition}
        enabledRotations={[false, false, false]}
        mass={75}
        linearDamping={4}
      >
        <CapsuleCollider args={[0.60, 0.35]} position={[0, 0.95, 0]} />
      </RigidBody>
      <HeldItemView />
    </>
  );
}
