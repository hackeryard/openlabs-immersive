"use client";

import React, { useRef, useCallback, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { useRouter } from "next/navigation";
import { useReactionLabStore } from "../store/useReactionLabStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { useKeyboardInput } from "@/features/player/hooks/useKeyboardInput";
import { HeldItemView } from "@/features/interaction/components/HeldItemView";

interface ReactionLabPlayerProps {
  initialPosition?: [number, number, number];
  walkSpeed?: number;
  sprintSpeed?: number;
  mouseSensitivity?: number;
}

export function ReactionLabPlayer({
  initialPosition = [0, 1.0, 2.5],
  walkSpeed = 3.8,
  sprintSpeed = 6.2,
  mouseSensitivity = 0.0022,
}: ReactionLabPlayerProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const { camera } = useThree();
  const router = useRouter();
  const isExitingRef = useRef(false);

  const isDispensaryOpen = useReactionLabStore((s) => s.isDispensaryOpen);
  const isNotebookOpen = useReactionLabStore((s) => s.isNotebookOpen);
  const isPresetModalOpen = useReactionLabStore((s) => s.isPresetModalOpen);

  const openDispensary = useReactionLabStore((s) => s.openDispensary);
  const toggleBurnerGas = useReactionLabStore((s) => s.toggleBurnerGas);
  const strikeIgnition = useReactionLabStore((s) => s.strikeIgnition);
  const toggleStirrer = useReactionLabStore((s) => s.toggleStirrer);
  const emptyVessel = useReactionLabStore((s) => s.emptyVessel);
  const pourWater = useReactionLabStore((s) => s.pourWater);

  const setNotification = useInteractionStore((s) => s.setNotification);
  const setTargetedObject = useInteractionStore((s) => s.setTargetedObject);

  const isModalActive = isDispensaryOpen || isNotebookOpen || isPresetModalOpen;
  const keys = useKeyboardInput(!isModalActive);

  // Mouse Look angles
  const pitch = useRef(0);
  const yaw = useRef(0);
  const lastInteractTimeRef = useRef(0);

  // Interactive Target Detection & Actions
  const handleContextAction = useCallback(() => {
    const target = useInteractionStore.getState().targetedObject;
    if (!target) return;

    const id = target.id;

    // 1. Pick up physical item from shelf or bench
    const physicalItems = useReactionLabStore.getState().physicalItems;
    const isPhysicalItem = physicalItems.some((p) => p.id === id);

    if (isPhysicalItem || target.isPickable) {
      useReactionLabStore.getState().pickupPhysicalItem(id);
      return;
    }

    // 2. Doorway exit
    if (id === "door-exit") {
      if (!isExitingRef.current) {
        isExitingRef.current = true;
        setNotification("Exiting to Chemistry Department Hallway...");
        if (document.pointerLockElement) {
          try {
            document.exitPointerLock();
          } catch {}
        }
        setTimeout(() => {
          router.push("/chemistry");
        }, 200);
      }
      return;
    }

    // 3. Reaction Beaker
    if (id === "station-beaker") {
      const held = useInteractionStore.getState().heldItem;
      if (held) {
        useReactionLabStore.getState().pourHeldReagentIntoBeaker();
      } else {
        openDispensary("periodic");
      }
      return;
    }

    // 4. Dispensary & 118-Element Synthesizer
    if (id === "station-synthesizer" || id === "station-dispensary") {
      openDispensary("periodic");
      return;
    }

    // 5. Bunsen Burner Station
    if (id === "station-burner") {
      const burner = useReactionLabStore.getState().burner;
      if (!burner.isGasOn) {
        toggleBurnerGas();
        strikeIgnition();
        setNotification("Turned on gas line and struck flint — Bunsen Burner Ignited!");
      } else if (!burner.isLit) {
        strikeIgnition();
        setNotification("Struck flint — Burner Ignited!");
      } else {
        toggleBurnerGas();
        setNotification("Turned off Bunsen burner gas line.");
      }
      return;
    }

    // 6. Magnetic Stirrer Station
    if (id === "station-stirrer") {
      toggleStirrer();
      const nextOn = !useReactionLabStore.getState().stirrer.isOn;
      setNotification(nextOn ? "Magnetic Stirrer Activated (450 RPM)." : "Magnetic Stirrer Stopped.");
      return;
    }

    // 7. Laboratory Sink
    if (id === "station-sink") {
      emptyVessel();
      setNotification("Emptied and washed reaction beaker with distilled water.");
      return;
    }

    // 8. Wash Bottle
    if (id === "station-washbottle") {
      pourWater(50);
      setNotification("Added 50 mL deionized water from wash bottle.");
      return;
    }
  }, [
    openDispensary,
    toggleBurnerGas,
    strikeIgnition,
    toggleStirrer,
    emptyVessel,
    pourWater,
    setNotification,
    router,
  ]);

  // Mouse Movement
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === null || isModalActive) return;
      yaw.current -= e.movementX * mouseSensitivity;
      pitch.current -= e.movementY * mouseSensitivity;
      pitch.current = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, pitch.current));
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isModalActive, mouseSensitivity]);

  // Mouse Click (Left click to pour held item into beaker)
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (document.pointerLockElement === null || isModalActive) return;
      if (e.button === 0) {
        const held = useInteractionStore.getState().heldItem;
        if (held && rigidBodyRef.current) {
          const pos = rigidBodyRef.current.translation();
          const distToBeaker = Math.hypot(pos.x - 0, pos.z - -0.6);
          if (distToBeaker < 2.4) {
            useReactionLabStore.getState().pourHeldReagentIntoBeaker();
          }
        }
      }
    };

    window.addEventListener("mousedown", handleMouseDown);
    return () => window.removeEventListener("mousedown", handleMouseDown);
  }, [isModalActive]);

  // Action Key listener (E, P, G, Q, Space)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModalActive) return;
      const now = performance.now();

      // [E]: Interact / Pick up
      if (e.key === "e" || e.key === "E") {
        if (now - lastInteractTimeRef.current > 250) {
          lastInteractTimeRef.current = now;
          handleContextAction();
        }
      }

      // [P] or [Space]: Pour held reagent into beaker
      if (e.key === "p" || e.key === "P" || e.key === " ") {
        const held = useInteractionStore.getState().heldItem;
        if (held && rigidBodyRef.current) {
          const pos = rigidBodyRef.current.translation();
          const distToBeaker = Math.hypot(pos.x - 0, pos.z - -0.6);
          if (distToBeaker < 2.4) {
            if (now - lastInteractTimeRef.current > 250) {
              lastInteractTimeRef.current = now;
              useReactionLabStore.getState().pourHeldReagentIntoBeaker();
            }
            return;
          }
        }
        if (e.key === " " && !held) {
          if (now - lastInteractTimeRef.current > 250) {
            lastInteractTimeRef.current = now;
            handleContextAction();
          }
        }
      }

      // [G] or [Q]: Drop or Place Down held item
      if (e.key === "g" || e.key === "G" || e.key === "q" || e.key === "Q") {
        const held = useInteractionStore.getState().heldItem;
        if (held && rigidBodyRef.current) {
          const pos = rigidBodyRef.current.translation();
          const fwdX = -Math.sin(yaw.current);
          const fwdZ = -Math.cos(yaw.current);
          const surfacePos: [number, number, number] = [
            Number((pos.x + fwdX * 0.7).toFixed(2)),
            0.955,
            Number((pos.z + fwdZ * 0.7).toFixed(2)),
          ];
          useReactionLabStore.getState().placePhysicalItem(held.id, surfacePos);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalActive, handleContextAction]);

  // Main 60 FPS Physics Frame Loop
  useFrame((state, delta) => {
    if (!rigidBodyRef.current) return;

    // Tick simulation thermodynamics (heat transfer, cooling, gas dissipation)
    useReactionLabStore.getState().tickSimulation(delta);

    const rb = rigidBodyRef.current;
    const pos = rb.translation();

    // Doorway Auto-Transition Check (Exit at South threshold Z > 5.5)
    if (pos.z > 5.5 && Math.abs(pos.x) < 1.5 && !isExitingRef.current) {
      isExitingRef.current = true;
      setNotification("Exiting to Chemistry Department Hallway...");
      if (document.pointerLockElement) {
        try {
          document.exitPointerLock();
        } catch {}
      }
      setTimeout(() => {
        router.push("/chemistry");
      }, 200);
      return;
    }

    // Camera Rotation
    const cameraRotation = new THREE.Euler(pitch.current, yaw.current, 0, "YXZ");
    camera.quaternion.setFromEuler(cameraRotation);

    // Camera Eye Position (realistic 1.80m standing eye level)
    camera.position.set(pos.x, pos.y + 1.80, pos.z);

    if (isModalActive) {
      rb.setLinvel({ x: 0, y: rb.linvel().y, z: 0 }, true);
      return;
    }

    // Movement Vectors
    const speed = keys.current.sprint ? sprintSpeed : walkSpeed;
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, yaw.current, 0));
    const right = new THREE.Vector3(1, 0, 0).applyEuler(new THREE.Euler(0, yaw.current, 0));

    const moveDir = new THREE.Vector3();
    if (keys.current.forward) moveDir.add(forward);
    if (keys.current.backward) moveDir.sub(forward);
    if (keys.current.right) moveDir.add(right);
    if (keys.current.left) moveDir.sub(right);

    if (moveDir.lengthSq() > 0.001) {
      moveDir.normalize().multiplyScalar(speed);
    }

    const currentVel = rb.linvel();
    rb.setLinvel({ x: moveDir.x, y: currentVel.y, z: moveDir.z }, true);

    // Spatial Proximity Raycast Targeting
    const held = useInteractionStore.getState().heldItem;
    const physicalItems = useReactionLabStore.getState().physicalItems;

    // 1. Central Workbench Beaker Station
    const distToBeaker = Math.hypot(pos.x - 0, pos.z - -0.6);
    // 2. East Chemical Shelf
    const distToShelf = Math.hypot(pos.x - 4.2, pos.z - -0.6);
    // 3. West Lab Sink
    const distToSink = Math.hypot(pos.x - -4.2, pos.z - -0.6);
    // 4. North Synthesizer Console
    const distToSynth = Math.hypot(pos.x - -2.8, pos.z - -5.4);
    // 5. South Exit Door
    const distToExit = Math.hypot(pos.x - 0, pos.z - 5.5);

    // If holding an item and within 2.2m of the reaction beaker, prompt to pour or place
    if (held && distToBeaker < 2.2) {
      setTargetedObject({
        id: "station-beaker",
        name: "500 mL Reaction Beaker & Synthesis Bench",
        type: "workbench",
        category: "reaction",
        description: "Reaction workstation",
        position: [0, 0.95, -0.6],
        isPickable: false,
        actions: [
          { id: "act-pour", type: "use", label: `Pour ${held.name} [Left Click / P]`, key: "Left Click", enabled: true },
          { id: "act-place", type: "place", label: "Place Down [G]", key: "G", enabled: true },
        ],
        distance: distToBeaker,
      });
      return;
    }

    // Check closest unpicked physical item within reach (2.2m)
    let closestPhysicalItem: any = null;
    let minItemDist = 2.2;

    for (const item of physicalItems) {
      if (item.isPickedUp) continue;
      const dx = pos.x - item.currentPosition[0];
      const dy = (pos.y + 1.80) - item.currentPosition[1];
      const dz = pos.z - item.currentPosition[2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < minItemDist) {
        minItemDist = dist;
        closestPhysicalItem = item;
      }
    }

    if (closestPhysicalItem) {
      setTargetedObject({
        id: closestPhysicalItem.id,
        name: closestPhysicalItem.name,
        type: "equipment",
        category: closestPhysicalItem.category,
        description: closestPhysicalItem.description,
        position: closestPhysicalItem.currentPosition,
        isPickable: true,
        actions: [
          {
            id: `pickup-${closestPhysicalItem.id}`,
            type: "pickup",
            label: `Pick up ${closestPhysicalItem.name} [E]`,
            key: "E",
            enabled: true,
          },
        ],
        distance: minItemDist,
      });
      return;
    }

    if (distToBeaker < 2.2) {
      setTargetedObject({
        id: "station-beaker",
        name: "500 mL Reaction Beaker & Synthesis Bench",
        type: "workbench",
        category: "reaction",
        description: "Reaction workstation",
        position: [0, 0.95, -0.6],
        isPickable: false,
        actions: [{ id: "act-beaker", type: "open", label: "Open 118-Element Dispensary [E]", key: "E", enabled: true }],
        distance: distToBeaker,
      });
    } else if (distToSynth < 2.2) {
      setTargetedObject({
        id: "station-synthesizer",
        name: "118-Element Periodic Synthesizer Console",
        type: "workbench",
        category: "reagents",
        description: "Materialize element jars",
        position: [-2.8, 1.8, -5.6],
        isPickable: false,
        actions: [{ id: "act-synth", type: "open", label: "Synthesize Element Specimen Jar [E]", key: "E", enabled: true }],
        distance: distToSynth,
      });
    } else if (distToShelf < 2.0) {
      setTargetedObject({
        id: "station-dispensary",
        name: "Chemical Reagent Dispensary Shelf",
        type: "storage",
        category: "reagents",
        description: "Dispensary shelf",
        position: [4.8, 0.95, -0.6],
        isPickable: false,
        actions: [{ id: "act-shelf", type: "open", label: "Browse 118 Elements & Reagents [E]", key: "E", enabled: true }],
        distance: distToShelf,
      });
    } else if (distToSink < 2.0) {
      setTargetedObject({
        id: "station-sink",
        name: "Laboratory Glassware Wash Sink",
        type: "facility",
        category: "washing",
        description: "Sink",
        position: [-4.8, 0.95, -0.6],
        isPickable: false,
        actions: [{ id: "act-sink", type: "use", label: "Wash & Empty Reaction Beaker [E]", key: "E", enabled: true }],
        distance: distToSink,
      });
    } else if (distToExit < 2.8) {
      setTargetedObject({
        id: "door-exit",
        name: "Exit Door — Chemistry Department Hallway",
        type: "facility",
        category: "exit",
        description: "Exit door",
        position: [0, 1.5, 6],
        isPickable: false,
        actions: [{ id: "act-exit", type: "use", label: "Return to Chemistry Hallway [E]", key: "E", enabled: true }],
        distance: distToExit,
      });
    } else {
      setTargetedObject(null);
    }
  });

  return (
    <>
      <RigidBody
        ref={rigidBodyRef}
        colliders={false}
        position={initialPosition}
        type="dynamic"
        enabledRotations={[false, false, false]}
        mass={72}
        friction={0.2}
        linearDamping={4.0}
      >
        <CapsuleCollider args={[0.60, 0.35]} position={[0, 0.95, 0]} />
      </RigidBody>

      {/* 3D Animated First-Person Hands & Viewmodel */}
      <HeldItemView />
    </>
  );
}

