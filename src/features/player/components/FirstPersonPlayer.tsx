"use client";

import React, { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { useRouter } from "next/navigation";
import { useKeyboardInput } from "../hooks/useKeyboardInput";
import { useRuntimeStore } from "@/features/runtime/store/useRuntimeStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { InteractionRegistry } from "@/features/interaction/services/InteractionRegistry";
import { HeldItemView } from "@/features/interaction/components/HeldItemView";
import { useSimulationStore } from "@/features/simulation/store/useSimulationStore";
import { EquipmentManager } from "@/features/inventory/services/EquipmentManager";
import { EquipmentEngine } from "@/features/simulation/engines/EquipmentEngine";
import { useTitrationStore } from "@/features/titration/store/useTitrationStore";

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
  const router = useRouter();
  const isExitingRef = useRef(false);

  const isPointerLocked = useRuntimeStore((s) => s.isPointerLocked);
  const isHoldingFreeKey = useRuntimeStore((s) => s.isHoldingFreeKey);
  const setIsHoldingFreeKey = useRuntimeStore((s) => s.setIsHoldingFreeKey);

  const inspectedObject = useInteractionStore((s) => s.inspectedObject);
  const heldItem = useInteractionStore((s) => s.heldItem);
  const setTargetedObject = useInteractionStore((s) => s.setTargetedObject);
  const setTargetedSurface = useInteractionStore((s) => s.setTargetedSurface);
  const pickup = useInteractionStore((s) => s.pickup);
  const placeHeldItem = useInteractionStore((s) => s.placeHeldItem);
  const inspect = useInteractionStore((s) => s.inspect);

  const keys = useKeyboardInput(!inspectedObject);

  // Rotation angles
  const yawRef = useRef<number>(Math.PI); // Facing North (-Z)
  const pitchRef = useRef<number>(0);

  // Raycasting
  const raycasterRef = useRef(new THREE.Raycaster());
  const centerScreen = useRef(new THREE.Vector2(0, 0));
  const lastInteractTimeRef = useRef(0);
  const lastDispenseTimeRef = useRef(0);

  // Mouse Look when pointer locked
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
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

  // Hold Alt to Free Cursor listener
  useEffect(() => {
    const domElement = gl.domElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight") {
        e.preventDefault();
        setIsHoldingFreeKey(true);
        if (document.pointerLockElement) {
          try {
            document.exitPointerLock();
          } catch {}
        }
      } else if (e.key === "Escape" || e.code === "Escape") {
        const titr = useTitrationStore.getState();
        if (titr.isGuideOpen) {
          titr.setGuideOpen(false);
        }
        setIsHoldingFreeKey(true);
        if (document.pointerLockElement) {
          try {
            document.exitPointerLock();
          } catch {}
        }
      }

      // Hotkey 'Q' to Mount or Place Held Item
      if (e.code === "KeyQ" || e.key === "q" || e.key === "Q") {
        useInteractionStore.getState().placeHeldItem();
      }

      // Hotkey 'U' to Unmount Apparatus from Retort Stand
      if (e.code === "KeyU" || e.key === "u" || e.key === "U") {
        useInteractionStore.getState().unmountTargeted();
      }

      // Hotkey 'Space' for Chemical Reagent Delivery
      if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        useInteractionStore.getState().deliverReagent();
      }

      // Hotkey 'G' to Toggle Lab Protocol Guide
      if (e.code === "KeyG" || e.key === "g" || e.key === "G") {
        const titrationState = useTitrationStore.getState();
        titrationState.toggleGuide();
        if (!titrationState.isGuideOpen && document.pointerLockElement) {
          try {
            document.exitPointerLock();
          } catch {}
        }
      }

      // Hotkey 'M' for Meniscus Magnifier Reader
      if (e.code === "KeyM" || e.key === "m" || e.key === "M") {
        const titrationState = useTitrationStore.getState();
        titrationState.openMeniscusReader(
          titrationState.currentStep.step === "final_reading" ? "final" : "initial"
        );
      }

      // Hotkey 'C' for Stoichiometric Calculation Workbench
      if (e.code === "KeyC" || e.key === "c" || e.key === "C") {
        const titrationState = useTitrationStore.getState();
        titrationState.openCalculationModal();
      }

      // Hotkey 'I' for Inventory Drawer
      if (e.code === "KeyI" || e.key === "i" || e.key === "I") {
        const invState = useInventoryStore.getState();
        invState.toggleInventory();
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
      }

      // Hotkey 'R' to Rotate Held Item
      if (e.code === "KeyR" || e.key === "r" || e.key === "R") {
        const held = useInteractionStore.getState().heldItem;
        if (held) {
          useInventoryStore.getState().rotateHeldItem(Math.PI / 4);
        }
      }

      // Hotkey 'T' to Toggle Burette Stopcock Flow
      if (e.code === "KeyT" || e.key === "t" || e.key === "T") {
        const sim = useSimulationStore.getState();
        const isOpen = sim.toggleStopcock();
        useInteractionStore.getState().setNotification(
          isOpen ? "Burette Stopcock Opened: Dispensing titrant" : "Burette Stopcock Closed"
        );
      }

      // Hotkey 'F' for inspection or Safety modal
      if (
        (e.key === "KeyF" || e.code === "KeyF" || e.key === "f") &&
        !useInteractionStore.getState().inspectedObject &&
        !useInventoryStore.getState().isSafetyModalOpen
      ) {
        const target = useInteractionStore.getState().targetedObject;
        if (target) {
          if (target.id === "station-safety") {
            useInventoryStore.getState().openSafetyModal();
            if (document.pointerLockElement) {
              document.exitPointerLock();
            }
          } else {
            inspect(target);
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" ||
        e.code === "Escape" ||
        e.key === "Alt" ||
        e.code === "AltLeft" ||
        e.code === "AltRight"
      ) {
        if (e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight") {
          e.preventDefault();
        }
        setIsHoldingFreeKey(false);
        const hasOpenModal =
          Boolean(useInteractionStore.getState().inspectedObject) ||
          useInventoryStore.getState().isSafetyModalOpen ||
          useInventoryStore.getState().isInventoryOpen;

        if (!hasOpenModal) {
          try {
            domElement.requestPointerLock();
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
  }, [gl, setIsHoldingFreeKey, inspect]);

  // Frame update: Camera position & orientation, physics velocity, raycasting
  useFrame(() => {
    if (!rigidBodyRef.current) return;

    // 1. Orient Camera
    camera.rotation.order = "YXZ";
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;

    // 2. Sync Camera position to player physics body (realistic adult eye level at 1.80m)
    const pos = rigidBodyRef.current.translation();
    camera.position.set(pos.x, pos.y + 1.80, pos.z);

    // 3. Fallback respawn if fallen out of bounds
    if (pos.y < -5) {
      rigidBodyRef.current.setTranslation({ x: initialPosition[0], y: initialPosition[1] + 1, z: initialPosition[2] }, true);
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // Doorway Threshold Auto-Exit: When player walks directly into south exit doorway
    if (pos.z >= 4.7 && Math.abs(pos.x) <= 1.3 && !isExitingRef.current) {
      isExitingRef.current = true;
      useInteractionStore.getState().setNotification("Exiting to Chemistry Hallway...");
      if (document.pointerLockElement) {
        try {
          document.exitPointerLock();
        } catch {}
      }
      router.push("/chemistry");
      return;
    }

    // 4. Movement handling
    const isModalOpen =
      Boolean(inspectedObject) ||
      useInventoryStore.getState().isSafetyModalOpen ||
      useInventoryStore.getState().isInventoryOpen;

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

      // 5. Intelligent Raycasting with Object Priority
      raycasterRef.current.setFromCamera(centerScreen.current, camera);
      raycasterRef.current.far = 4.0;

      const intersects = raycasterRef.current.intersectObjects(scene.children, true);
      let foundTarget: any = null;
      let foundSurface: any = null;

      const registry = InteractionRegistry.getInstance();
      const candidates: Array<{ obj: any; hit: THREE.Intersection }> = [];

      for (const hit of intersects) {
        let currentObj: THREE.Object3D | null = hit.object;

        while (currentObj && currentObj !== scene) {
          if (currentObj.userData && currentObj.userData.isInteractable) {
            const rawObj = currentObj.userData.interactableObject || registry.get(currentObj.userData.id);
            if (rawObj) {
              candidates.push({
                obj: {
                  ...rawObj,
                  distance: parseFloat(hit.distance.toFixed(2)),
                },
                hit,
              });

              // Record valid upward-facing placement surface
              if (rawObj.isPlaceSurface && hit.point && hit.face && !foundSurface) {
                const normal = hit.face.normal.clone().applyQuaternion(hit.object.getWorldQuaternion(new THREE.Quaternion()));
                if (normal.y > 0.6) {
                  foundSurface = {
                    surfaceId: rawObj.id,
                    surfaceName: rawObj.name,
                    position: [hit.point.x, hit.point.y, hit.point.z] as [number, number, number],
                    normal: [normal.x, normal.y, normal.z] as [number, number, number],
                  };
                }
              }
            }
            break;
          }
          currentObj = currentObj.parent;
        }
      }

      // Priority: Specific apparatus, reagents, or pickable items take priority over giant furniture
      if (candidates.length > 0) {
        const itemCandidate = candidates.find(
          (c) =>
            c.obj.type === "glassware" ||
            c.obj.type === "chemical" ||
            c.obj.id === "stand-burette" ||
            c.obj.id === "tile-contrast" ||
            c.obj.isPickable
        );
        foundTarget = itemCandidate ? itemCandidate.obj : candidates[0].obj;
      }

      setTargetedObject(foundTarget);
      setTargetedSurface(foundSurface);

      // 6. Contextual Interaction on 'E'
      if (interact && Date.now() - lastInteractTimeRef.current > 350) {
        lastInteractTimeRef.current = Date.now();

        const intStore = useInteractionStore.getState();
        const currentHeld = intStore.heldItem;
        const isTargetingStand =
          foundTarget?.id === "stand-burette" ||
          foundTarget?.id === "tile-contrast" ||
          foundSurface?.surfaceId === "stand-burette" ||
          (foundSurface?.surfaceId === "station-titration" &&
            foundSurface.position &&
            Math.hypot(foundSurface.position[0], foundSurface.position[2] - (-0.6)) < 0.65);
        const isTargetingBurette = foundTarget?.id === "burette-50" || isTargetingStand;
        const isTargetingFlask = foundTarget?.id === "flask-conical-250" || isTargetingStand;

        if (foundTarget && foundTarget.id === "door-exit") {
          if (!isExitingRef.current) {
            isExitingRef.current = true;
            useInteractionStore.getState().setNotification("Exiting to Chemistry Hallway...");
            if (document.pointerLockElement) {
              try {
                document.exitPointerLock();
              } catch {}
            }
            setTimeout(() => {
              router.push("/chemistry");
            }, 200);
          }
        } else if (foundTarget && foundTarget.id === "station-safety") {
          useInventoryStore.getState().openSafetyModal();
          if (document.pointerLockElement) {
            document.exitPointerLock();
          }
        }
        // If holding burette or flask and aiming at stand -> Mount it!
        else if (currentHeld && (currentHeld.modelType === "burette" || currentHeld.modelType === "flask") && isTargetingStand) {
          intStore.placeHeldItem();
        }
        // If holding a chemical reagent and aiming at appropriate vessel -> Deliver it!
        else if (
          currentHeld &&
          (currentHeld.id === "bottle-phenolphthalein" ||
            currentHeld.id === "bottle-hcl" ||
            currentHeld.id === "pipette-25" ||
            currentHeld.id === "bottle-naoh") &&
          (isTargetingFlask || isTargetingBurette)
        ) {
          intStore.deliverReagent();
        }
        // If holding an item and aiming at a surface -> Place it!
        else if (currentHeld && foundSurface) {
          intStore.placeHeldItem();
        }
        // If empty-handed and aiming at burette or stand with burette -> Dispense 1 drop!
        else if (!currentHeld && isTargetingBurette && useInventoryStore.getState().mountedApparatus["burette-50"]) {
          intStore.dispenseDrop();
        }
        // If empty-handed and aiming at unmounted pickable item -> Pick it up!
        else if (!currentHeld && foundTarget && foundTarget.isPickable && !useInventoryStore.getState().mountedApparatus[foundTarget.id]) {
          pickup(foundTarget.id);
        }
      }
    } else {
      // Damped stop when inspection modal is open
      const currentLinvel = rigidBodyRef.current.linvel();
      rigidBodyRef.current.setLinvel({ x: currentLinvel.x * 0.5, y: currentLinvel.y, z: currentLinvel.z * 0.5 }, true);
      setTargetedObject(null);
      setTargetedSurface(null);
    }
    // 7. Continuous Burette titrant dispensing when stopcock valve is open
    if (useSimulationStore.getState().isStopcockOpen && Date.now() - lastDispenseTimeRef.current > 150) {
      lastDispenseTimeRef.current = Date.now();
      const sim = useSimulationStore.getState();
      const buretteMix = sim.vesselMixtures["burette-50"];
      if (!buretteMix || buretteMix.volume <= 0.01) {
        sim.toggleStopcock();
        useInteractionStore.getState().setNotification("Burette is empty! Stopcock closed automatically.");
      } else {
        const ok = sim.dispenseBurette(0.05);
        if (ok) {
          const flaskMix = EquipmentEngine.getInstance().getMixture("flask-conical-250");
          const titr = useTitrationStore.getState();
          if (flaskMix.pH <= 8.4 && flaskMix.pH >= 6.0) {
            sim.toggleStopcock();
            useInteractionStore.getState().setNotification(
              `✨ Equivalence reached! (pH: ${flaskMix.pH.toFixed(2)}). Color changed to colorless. Record final reading [M].`
            );
            if (titr.currentStep.step === "titrate_endpoint") {
              titr.advanceStep();
            }
          } else if (flaskMix.pH < 6.0) {
            sim.toggleStopcock();
            useInteractionStore.getState().setNotification(
              `⚠️ Titration overshot (pH: ${flaskMix.pH.toFixed(2)}). Too much acid added.`
            );
            if (titr.currentStep.step === "titrate_endpoint") {
              titr.advanceStep();
            }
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
        type="dynamic"
        position={initialPosition}
        enabledRotations={[false, false, false]}
        mass={75}
        linearDamping={4}
      >
        <CapsuleCollider args={[0.60, 0.35]} position={[0, 0.95, 0]} />
      </RigidBody>

      {/* Render held item in player view */}
      <HeldItemView />
    </>
  );
}
