"use client";

import React, { useRef, useEffect, useCallback } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { useRouter } from "next/navigation";
import { useElectrochemStore } from "../store/useElectrochemStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { useKeyboardInput } from "@/features/player/hooks/useKeyboardInput";
import { HeldItemView } from "@/features/interaction/components/HeldItemView";

interface ElectrochemPlayerProps {
  initialPosition?: [number, number, number];
  walkSpeed?: number;
  sprintSpeed?: number;
  mouseSensitivity?: number;
}

export function ElectrochemPlayer({
  initialPosition = [0, 1.0, 2.5],
  walkSpeed = 3.8,
  sprintSpeed = 6.2,
  mouseSensitivity = 0.0022,
}: ElectrochemPlayerProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const { camera, scene } = useThree();
  const router = useRouter();
  const isExitingRef = useRef(false);

  // Electrochemistry Store
  const toggleCircuitSwitch = useElectrochemStore((s) => s.toggleCircuitSwitch);
  const toggleSaltBridge = useElectrochemStore((s) => s.toggleSaltBridge);
  const toggleMultimeterPower = useElectrochemStore((s) => s.toggleMultimeterPower);
  const setLeftElectrode = useElectrochemStore((s) => s.setLeftElectrode);
  const setRightElectrode = useElectrochemStore((s) => s.setRightElectrode);
  const isNernstModalOpen = useElectrochemStore((s) => s.isNernstModalOpen);
  const openNernstModal = useElectrochemStore((s) => s.openNernstModal);
  const closeNernstModal = useElectrochemStore((s) => s.closeNernstModal);
  const isReportModalOpen = useElectrochemStore((s) => s.isReportModalOpen);
  const openReportModal = useElectrochemStore((s) => s.openReportModal);
  const closeReportModal = useElectrochemStore((s) => s.closeReportModal);
  const toggleGuide = useElectrochemStore((s) => s.toggleGuide);

  const equipAllPPE = useInventoryStore((s) => s.equipAllPPE);
  const setNotification = useInteractionStore((s) => s.setNotification);
  const setTargetedObject = useInteractionStore((s) => s.setTargetedObject);

  const isModalActive = isNernstModalOpen || isReportModalOpen;
  const keys = useKeyboardInput(!isModalActive);

  // Mouse Look angles
  const pitch = useRef(0);
  const yaw = useRef(0);
  const raycaster = useRef(new THREE.Raycaster());
  const lastInteractTimeRef = useRef(0);

  // Contextual Action Handler on [E] or [Space]
  const handleContextAction = useCallback(() => {
    const target = useInteractionStore.getState().targetedObject;
    if (!target) return;

    const id = target.id;

    if (id === "station-safety") {
      equipAllPPE();
      setNotification("Equipped Chemical Barrier Lab Coat, Goggles, and Nitrile Gloves.");
      if (useElectrochemStore.getState().currentStep.step === "safety_ppe") {
        useElectrochemStore.getState().advanceStep();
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
    } else if (id === "tool-knife-switch") {
      toggleCircuitSwitch();
      const isClosed = useElectrochemStore.getState().isCircuitSwitchClosed;
      setNotification(
        isClosed
          ? "Closed knife switch: Circuit connected! Live voltage flow active."
          : "Opened knife switch: Circuit interrupted (0.000 V)."
      );
    } else if (id === "tool-salt-bridge" || id === "tool-salt-bridge-dismounted") {
      toggleSaltBridge();
      const isMounted = useElectrochemStore.getState().saltBridge.isMounted;
      setNotification(
        isMounted
          ? "Mounted KNO₃ agar salt bridge between beakers: Internal circuit complete."
          : "Removed salt bridge: Ion bridge interrupted (0.000 V)."
      );
    } else if (id === "apparatus-multimeter") {
      toggleMultimeterPower();
      const isPowered = useElectrochemStore.getState().multimeter.isPowered;
      setNotification(
        isPowered
          ? "Turned ON Digital Benchtop Multimeter (DC 2.000 V range)."
          : "Turned OFF Digital Multimeter."
      );
    } else if (id.startsWith("rack-electrode-")) {
      const type = id.replace("rack-electrode-", "") as any;
      // Cycle: if left already has it, set to right, else set left
      const currentLeft = useElectrochemStore.getState().leftCell.electrode?.type;
      if (currentLeft === type) {
        setRightElectrode(type);
        setNotification(`Equipped ${type.toUpperCase()} metal strip to Cathode (Right Beaker).`);
      } else {
        setLeftElectrode(type);
        setNotification(`Equipped ${type.toUpperCase()} metal strip to Anode (Left Beaker).`);
      }
    } else if (id === "beaker-left-anode" || id === "beaker-right-cathode") {
      openNernstModal();
      setNotification("Opened Nernst Concentration Inspector.");
    }
  }, [
    equipAllPPE,
    openNernstModal,
    router,
    setLeftElectrode,
    setNotification,
    setRightElectrode,
    toggleCircuitSwitch,
    toggleMultimeterPower,
    toggleSaltBridge,
  ]);

  // Mouse Look when pointer locked
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!document.pointerLockElement) return;

      yaw.current -= e.movementX * mouseSensitivity;
      pitch.current -= e.movementY * mouseSensitivity;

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
      } else if (e.code === "KeyN") {
        if (useElectrochemStore.getState().isNernstModalOpen) {
          closeNernstModal();
        } else {
          openNernstModal();
          if (document.pointerLockElement) {
            try {
              document.exitPointerLock();
            } catch {}
          }
        }
      } else if (e.code === "KeyT") {
        toggleCircuitSwitch();
        const isClosed = useElectrochemStore.getState().isCircuitSwitchClosed;
        setNotification(
          isClosed
            ? "Closed Knife Switch: Circuit conducting."
            : "Opened Knife Switch: Circuit interrupted."
        );
      } else if (e.code === "KeyR") {
        if (useElectrochemStore.getState().isReportModalOpen) {
          closeReportModal();
        } else {
          openReportModal();
          if (document.pointerLockElement) {
            try {
              document.exitPointerLock();
            } catch {}
          }
        }
      } else if (e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight") {
        e.preventDefault();
        if (document.pointerLockElement) {
          try {
            document.exitPointerLock();
          } catch {}
        }
      } else if (e.code === "Escape") {
        if (useElectrochemStore.getState().isNernstModalOpen) {
          closeNernstModal();
        }
        if (useElectrochemStore.getState().isReportModalOpen) {
          closeReportModal();
        }
        if (useElectrochemStore.getState().isGuideOpen) {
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
    closeNernstModal,
    closeReportModal,
    openNernstModal,
    openReportModal,
    setNotification,
    toggleCircuitSwitch,
    toggleGuide,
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
      // Damped stop when modal is open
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

