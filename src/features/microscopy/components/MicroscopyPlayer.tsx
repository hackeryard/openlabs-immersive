"use client";

import React, { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { useRouter } from "next/navigation";
import { HeldItemView } from "@/features/interaction/components/HeldItemView";

interface MicroscopyPlayerProps {
  initialPosition?: [number, number, number];
  onThresholdExit?: () => void;
}

export function MicroscopyPlayer({
  initialPosition = [0, 1.0, 1.8],
  onThresholdExit,
}: MicroscopyPlayerProps) {
  const router = useRouter();
  const rbRef = useRef<RapierRigidBody>(null);
  const { camera } = useThree();

  const keys = useRef<{ [key: string]: boolean }>({});
  const euler = useRef(new THREE.Euler(0, Math.PI, 0, "YXZ"));
  const hasExited = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement) {
        const movementX = e.movementX || 0;
        const movementY = e.movementY || 0;

        euler.current.y -= movementX * 0.0022;
        euler.current.x -= movementY * 0.0022;
        euler.current.x = Math.max(-Math.PI / 2.3, Math.min(Math.PI / 2.3, euler.current.x));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  useFrame(() => {
    if (!rbRef.current) return;

    // Camera rotation update
    camera.quaternion.setFromEuler(euler.current);

    const pos = rbRef.current.translation();
    camera.position.set(pos.x, pos.y + 1.80, pos.z);

    // Doorway threshold detection (Exit at south wall z >= 4.2)
    if (!hasExited.current && pos.z >= 4.2 && Math.abs(pos.x) <= 1.5) {
      hasExited.current = true;
      if (onThresholdExit) {
        onThresholdExit();
      } else {
        router.push("/biology");
      }
      return;
    }

    // Walking locomotion
    const moveSpeed = 4.2;
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, euler.current.y, 0));
    const right = new THREE.Vector3(1, 0, 0).applyEuler(new THREE.Euler(0, euler.current.y, 0));

    const direction = new THREE.Vector3();
    if (keys.current["KeyW"] || keys.current["ArrowUp"]) direction.add(forward);
    if (keys.current["KeyS"] || keys.current["ArrowDown"]) direction.sub(forward);
    if (keys.current["KeyD"] || keys.current["ArrowRight"]) direction.add(right);
    if (keys.current["KeyA"] || keys.current["ArrowLeft"]) direction.sub(right);

    if (direction.lengthSq() > 0) {
      direction.normalize().multiplyScalar(moveSpeed);
    }

    const currentVel = rbRef.current.linvel();
    rbRef.current.setLinvel(
      {
        x: direction.x,
        y: currentVel.y,
        z: direction.z,
      },
      true
    );
  });

  return (
    <>
      <RigidBody
        ref={rbRef}
        type="dynamic"
        colliders={false}
        position={initialPosition}
        enabledRotations={[false, false, false]}
        mass={75}
        friction={0.2}
        linearDamping={0.5}
      >
        <CapsuleCollider args={[0.60, 0.35]} position={[0, 0.95, 0]} />
      </RigidBody>
      <HeldItemView />
    </>
  );
}

