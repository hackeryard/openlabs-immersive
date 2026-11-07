"use client";

import React, { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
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

    // 2. Sync Camera position to player physics body
    const pos = rigidBodyRef.current.translation();
    camera.position.set(pos.x, pos.y + 0.65, pos.z);

    // 3. Fallback respawn if fallen out of bounds
    if (pos.y < -5) {
      rigidBodyRef.current.setTranslation({ x: initialPosition[0], y: initialPosition[1] + 1, z: initialPosition[2] }, true);
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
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

      // 5. Intelligent Raycasting with Wall Occlusion Check
      raycasterRef.current.setFromCamera(centerScreen.current, camera);
      raycasterRef.current.far = 3.5;

      const intersects = raycasterRef.current.intersectObjects(scene.children, true);
      let foundTarget: any = null;
      let foundSurface: any = null;

      const registry = InteractionRegistry.getInstance();

      for (const hit of intersects) {
        let currentObj: THREE.Object3D | null = hit.object;

        // Check for interactable object or station
        while (currentObj && currentObj !== scene) {
          if (currentObj.userData && currentObj.userData.isInteractable) {
            const rawObj = currentObj.userData.interactableObject || registry.get(currentObj.userData.id);
            if (rawObj) {
              foundTarget = {
                ...rawObj,
                distance: parseFloat(hit.distance.toFixed(2)),
              };

              // If it's a surface and face normal points up, record placement surface
              if (rawObj.isPlaceSurface && hit.point && hit.face) {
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

        if (foundTarget) break;
      }

      setTargetedObject(foundTarget);
      setTargetedSurface(foundSurface);

      // 6. Interaction Action Execution on 'E'
      if (interact && Date.now() - lastInteractTimeRef.current > 350) {
        lastInteractTimeRef.current = Date.now();

        const currentHeld = useInteractionStore.getState().heldItem;
        const eqManager = EquipmentManager.getInstance();
        const titrationState = useTitrationStore.getState();
        const simState = useSimulationStore.getState();

        const isTargetingStand = foundTarget?.id === "stand-burette" || foundSurface?.surfaceId === "stand-burette";
        const isTargetingFlask = foundTarget?.id === "flask-conical-250";
        const isTargetingBurette = foundTarget?.id === "burette-50" || isTargetingStand;

        // Action A: Safety Station
        if (foundTarget && foundTarget.id === "station-safety") {
          useInventoryStore.getState().openSafetyModal();
          if (document.pointerLockElement) {
            document.exitPointerLock();
          }
        }
        // Action B: Holding Burette -> Mount to Stand Clamp
        else if (currentHeld && (currentHeld.id === "burette-50" || currentHeld.modelType === "burette") && isTargetingStand) {
          const res = eqManager.mount(currentHeld.id, "stand-burette", "clamp");
          if (res.success) {
            useInteractionStore.getState().setHeldItem(null);
            useInteractionStore.getState().setNotification("Mounted 50 mL Precision Glass Burette into Retort Clamp.");
            if (titrationState.currentStep.step === "apparatus_assembly") {
              titrationState.advanceStep();
            }
          } else {
            useInteractionStore.getState().setNotification(res.message || "Could not mount burette.");
          }
        }
        // Action C: Holding Conical Flask -> Position under Burette on Stand Base
        else if (currentHeld && (currentHeld.id === "flask-conical-250" || currentHeld.modelType === "flask") && isTargetingStand) {
          const res = eqManager.mount(currentHeld.id, "stand-burette", "base");
          if (res.success) {
            useInteractionStore.getState().setHeldItem(null);
            useInteractionStore.getState().setNotification("Positioned Conical Flask onto Ceramic Contrast Base.");
            if (titrationState.currentStep.step === "apparatus_assembly") {
              titrationState.advanceStep();
            }
          } else {
            useInteractionStore.getState().setNotification(res.message || "Could not position flask.");
          }
        }
        // Action D: Holding Pipette or NaOH -> Transfer 25.0 mL NaOH aliquot into Flask
        else if (currentHeld && (currentHeld.id === "pipette-25" || currentHeld.id === "bottle-naoh") && (isTargetingFlask || isTargetingStand)) {
          const ok = simState.pipetteAnalyteToFlask();
          if (ok) {
            useInteractionStore.getState().setNotification("Transferred 25.00 mL NaOH analyte into Conical Flask.");
            if (titrationState.currentStep.step === "pipette_analyte") {
              titrationState.advanceStep();
            }
          }
        }
        // Action E: Holding Phenolphthalein Bottle -> Add 3 drops indicator to Flask
        else if (currentHeld && currentHeld.id === "bottle-phenolphthalein" && (isTargetingFlask || isTargetingStand)) {
          const ok = simState.addIndicatorToFlask("phenolphthalein");
          if (ok) {
            useInteractionStore.getState().setNotification("Added 3 drops Phenolphthalein indicator (solution turns pink).");
            if (titrationState.currentStep.step === "add_indicator") {
              titrationState.advanceStep();
            }
          }
        }
        // Action F: Holding HCl Titrant Bottle -> Fill Burette to 0.00 mL mark
        else if (currentHeld && currentHeld.id === "bottle-hcl" && isTargetingBurette) {
          const ok = simState.fillBuretteWithTitrant();
          if (ok) {
            useInteractionStore.getState().setNotification("Filled Burette to 0.00 mL mark with standardized 0.100 M HCl.");
            if (titrationState.currentStep.step === "fill_burette") {
              titrationState.advanceStep();
            }
          }
        }
        // Action G: Empty hands & targeting Burette/Stand -> Dispense 1 drop (0.05 mL)
        else if (!currentHeld && isTargetingBurette) {
          const buretteMix = simState.vesselMixtures["burette-50"];
          if (!buretteMix || buretteMix.volume <= 0.01) {
            useInteractionStore.getState().setNotification("Burette is empty! Target burette with 0.100 M HCl bottle to fill.");
          } else {
            const ok = simState.dispenseBurette(0.05);
            if (ok) {
              const flaskMix = EquipmentEngine.getInstance().getMixture("flask-conical-250");
              if (flaskMix.pH <= 8.4 && flaskMix.pH >= 6.0) {
                useInteractionStore.getState().setNotification(
                  `✨ Equivalence reached! (pH: ${flaskMix.pH.toFixed(2)}). Permanent faint pink / colorless endpoint. Record final reading [M].`
                );
                if (titrationState.currentStep.step === "titrate_endpoint") {
                  titrationState.advanceStep();
                }
              } else if (flaskMix.pH < 6.0) {
                useInteractionStore.getState().setNotification(
                  `⚠️ Titration overshot (pH: ${flaskMix.pH.toFixed(2)}). Too much acid added.`
                );
                if (titrationState.currentStep.step === "titrate_endpoint") {
                  titrationState.advanceStep();
                }
              } else {
                useInteractionStore.getState().setNotification(
                  `Dispensed 1 drop (0.05 mL HCl). Flask pH: ${flaskMix.pH.toFixed(2)}`
                );
              }
            }
          }
        }
        // Action H: Holding item and targeting valid placement surface
        else if (currentHeld && foundSurface) {
          placeHeldItem();
        }
        // Action I: Empty hands and targeting pickable item
        else if (!currentHeld && foundTarget && foundTarget.isPickable) {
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
        <CapsuleCollider args={[0.45, 0.32]} position={[0, 0, 0]} />
      </RigidBody>

      {/* Render held item in player view */}
      <HeldItemView />
    </>
  );
}
