"use client";

import React, { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RigidBody, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { useRouter } from "next/navigation";
import { useFlameTestStore } from "../store/useFlameTestStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";

const SPEED = 4.0;

export function FlameTestPlayer() {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const { camera, scene } = useThree();
  const router = useRouter();
  const isExitingRef = useRef(false);

  // Stores
  const burner = useFlameTestStore((s) => s.burner);
  const wireLoop = useFlameTestStore((s) => s.wireLoop);
  const isLoopInFlame = useFlameTestStore((s) => s.isLoopInFlame);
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
  const isSpectroscopeOpen = useFlameTestStore((s) => s.isSpectroscopeOpen);
  const toggleGuide = useFlameTestStore((s) => s.toggleGuide);

  const equipAllPPE = useInventoryStore((s) => s.equipAllPPE);
  const setNotification = useInteractionStore((s) => s.setNotification);
  const setTargetedObject = useInteractionStore((s) => s.setTargetedObject);

  // Movement input
  const keys = useRef<{ [key: string]: boolean }>({});
  const raycaster = useRef(new THREE.Raycaster());

  // Mouse Look angles
  const pitch = useRef(0);
  const yaw = useRef(0);

  // Contextual action when pressing [E] or [Space]
  const handleContextAction = React.useCallback(() => {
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
        // Place loop into flame
        const ok = insertLoopIntoFlame();
        if (ok) {
          const salt = useFlameTestStore.getState().wireLoop.coatedSalt;
          setNotification(
            salt
              ? `Inserted loop: Atomic excitation producing ${salt.flameName}!`
              : "Inserted clean loop into flame (no color flare)."
          );
        } else {
          setNotification("Burner is not lit! Press [Space] to ignite.");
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

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;

      // Global hotkeys
      if (e.code === "KeyG") {
        toggleGuide();
      } else if (e.code === "KeyS") {
        if (isSpectroscopeOpen) {
          closeSpectroscope();
        } else {
          openSpectroscope();
        }
      } else if (e.code === "KeyC") {
        toggleCobaltGlass();
        setNotification(
          useFlameTestStore.getState().isCobaltGlassEquipped
            ? "Cobalt Blue Glass equipped (absorbing yellow Na wavelengths)."
            : "Cobalt Blue Glass lowered."
        );
      } else if (e.code === "KeyT") {
        toggleAirCollar();
        setNotification(
          useFlameTestStore.getState().burner.airCollar === "open"
            ? "Rotated air collar: OPEN (Roaring Blue 1500°C Oxidizing Flame)."
            : "Rotated air collar: CLOSED (Safety Yellow 800°C Luminous Flame)."
        );
      } else if (e.code === "Space" || e.code === "KeyE") {
        handleContextAction();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement) {
        yaw.current -= e.movementX * 0.002;
        pitch.current -= e.movementY * 0.002;
        pitch.current = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, pitch.current));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    document.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      document.removeEventListener("mousemove", handleMouseMove);
    };
  }, [
    isSpectroscopeOpen,
    toggleGuide,
    openSpectroscope,
    closeSpectroscope,
    toggleCobaltGlass,
    toggleAirCollar,
    handleContextAction,
    setNotification,
  ]);

  // Physics frame & raycaster
  useFrame(() => {
    if (!rigidBodyRef.current) return;

    // 1. Camera orientation
    camera.rotation.order = "YXZ";
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;

    // 2. Player translation
    const pos = rigidBodyRef.current.translation();
    camera.position.set(pos.x, pos.y + 0.8, pos.z);

    // Doorway Threshold Auto-Exit: When player walks directly into south exit doorway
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

    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      yaw.current
    );
    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      yaw.current
    );

    const moveDir = new THREE.Vector3(0, 0, 0);
    if (keys.current["KeyW"]) moveDir.add(forward);
    if (keys.current["KeyS"]) moveDir.sub(forward);
    if (keys.current["KeyD"]) moveDir.add(right);
    if (keys.current["KeyA"]) moveDir.sub(right);

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize().multiplyScalar(SPEED);
    }

    const currentVel = rigidBodyRef.current.linvel();
    rigidBodyRef.current.setLinvel(
      { x: moveDir.x, y: currentVel.y, z: moveDir.z },
      true
    );

    // 3. Crosshair raycast targeting
    raycaster.current.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = raycaster.current.intersectObjects(scene.children, true);

    let foundTarget: any = null;
    for (const hit of hits) {
      if (hit.distance > 3.8) continue;

      let obj: THREE.Object3D | null = hit.object;
      while (obj) {
        if (obj.userData?.isInteractable) {
          foundTarget = {
            id: obj.userData.id,
            name: obj.userData.name || obj.userData.id,
            distance: hit.distance,
          };
          break;
        }
        obj = obj.parent;
      }
      if (foundTarget) break;
    }

    setTargetedObject(foundTarget);
  });

  return (
    <RigidBody
      ref={rigidBodyRef}
      colliders={false}
      type="dynamic"
      position={[0, 0.9, 1.8]}
      enabledRotations={[false, false, false]}
      linearDamping={1.0}
    >
      <capsuleGeometry args={[0.3, 1.2]} />
    </RigidBody>
  );
}
