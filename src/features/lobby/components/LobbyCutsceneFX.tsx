"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLobbyStore } from "../store/useLobbyStore";

export function LobbyCutsceneFX() {
  const isCutsceneActive = useLobbyStore((s) => s.isCutsceneActive);
  const cutsceneTime = useLobbyStore((s) => s.cutsceneTime);

  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  // Floating spark particles
  const particles = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 48; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.5 + Math.random() * 2.5;
      const y = 0.2 + Math.random() * 3.5;
      pts.push({
        x: Math.cos(angle) * radius,
        y,
        z: Math.sin(angle) * radius,
        speed: 0.3 + Math.random() * 0.7,
        scale: 0.02 + Math.random() * 0.04,
      });
    }
    return pts;
  }, []);

  useFrame((_, delta) => {
    if (!isCutsceneActive) return;

    // Power ramp up
    const power = Math.min(1.0, cutsceneTime / 3.0);
    const speed = 1.0 + power * 4.0;

    if (ring1Ref.current) {
      ring1Ref.current.rotation.x += delta * 0.8 * speed;
      ring1Ref.current.rotation.y += delta * 1.2 * speed;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * 1.1 * speed;
      ring2Ref.current.rotation.z += delta * 0.9 * speed;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x -= delta * 0.7 * speed;
      ring3Ref.current.rotation.z -= delta * 1.3 * speed;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 2.0 * speed;
      const pulse = 1.0 + Math.sin(cutsceneTime * 8) * 0.12;
      coreRef.current.scale.set(pulse, pulse, pulse);
    }
    if (lightRef.current) {
      lightRef.current.intensity = 2.0 + Math.sin(cutsceneTime * 10) * 1.5 + power * 3.0;
    }
  });

  if (!isCutsceneActive) return null;

  return (
    <group position={[0, 2.2, 0]}>
      {/* Central Glowing Power Core */}
      <mesh ref={coreRef} castShadow>
        <octahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={3.5}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>

      {/* Ring 1 (Cyan - Chemistry) */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[0.7, 0.02, 16, 64]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
      </mesh>

      {/* Ring 2 (Amber - Physics) */}
      <mesh ref={ring2Ref}>
        <torusGeometry args={[0.95, 0.02, 16, 64]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.85} />
      </mesh>

      {/* Ring 3 (Emerald - Biology) */}
      <mesh ref={ring3Ref}>
        <torusGeometry args={[1.2, 0.02, 16, 64]} />
        <meshBasicMaterial color="#10b981" transparent opacity={0.85} />
      </mesh>

      {/* Flare Point Light */}
      <pointLight
        ref={lightRef}
        color="#38bdf8"
        intensity={4}
        distance={14}
      />

      {/* Power Beams Shooting to the 3 Department Gates */}
      {/* North: Chemistry Beam */}
      <mesh position={[0, -2.18, -5.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.35, 11]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} />
      </mesh>
      {/* East: Physics Beam */}
      <mesh position={[5.5, -2.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11, 0.35]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.7} />
      </mesh>
      {/* West: Biology Beam */}
      <mesh position={[-5.5, -2.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11, 0.35]} />
        <meshBasicMaterial color="#10b981" transparent opacity={0.7} />
      </mesh>

      {/* Upward Particle Motes */}
      {particles.map((pt, idx) => (
        <mesh
          key={idx}
          position={[
            pt.x + Math.sin(cutsceneTime * pt.speed + idx) * 0.15,
            (pt.y + cutsceneTime * pt.speed) % 3.5 - 1.5,
            pt.z + Math.cos(cutsceneTime * pt.speed + idx) * 0.15,
          ]}
        >
          <sphereGeometry args={[pt.scale, 8, 8]} />
          <meshBasicMaterial
            color={idx % 3 === 0 ? "#38bdf8" : idx % 3 === 1 ? "#f59e0b" : "#10b981"}
            transparent
            opacity={0.75}
          />
        </mesh>
      ))}
    </group>
  );
}

