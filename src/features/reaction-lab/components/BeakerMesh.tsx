"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useReactionLabStore } from "../store/useReactionLabStore";

interface BeakerMeshProps {
  position?: [number, number, number];
}

export function BeakerMesh({ position = [0, 0.95, 0] }: BeakerMeshProps) {
  const liquidRef = useRef<THREE.Mesh>(null);
  const stirBarRef = useRef<THREE.Mesh>(null);
  const bubblesRef = useRef<THREE.Points>(null);
  const steamRef = useRef<THREE.Points>(null);
  const flameGlowRef = useRef<THREE.PointLight>(null);

  const vessel = useReactionLabStore((s) => s.vessel);
  const stirrer = useReactionLabStore((s) => s.stirrer);

  const maxLiquidHeight = 0.28; // 500 mL level
  const liquidHeight = useMemo(() => {
    const fraction = Math.min(1.0, Math.max(0.02, vessel.totalVolumeMl / 500));
    return vessel.totalVolumeMl === 0 ? 0 : fraction * maxLiquidHeight;
  }, [vessel.totalVolumeMl]);

  const liquidY = liquidHeight / 2;

  // Liquid color
  const liquidColor = useMemo(() => new THREE.Color(vessel.liquidColor), [vessel.liquidColor]);

  // Precipitate color
  const precipitateColor = useMemo(
    () => (vessel.precipitate ? new THREE.Color(vessel.precipitate.hexColor) : new THREE.Color("#ffffff")),
    [vessel.precipitate]
  );

  // Bubble Particles Setup
  const bubbleParticles = useMemo(() => {
    const count = 35;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 0.16; // X
      positions[i * 3 + 1] = Math.random() * maxLiquidHeight; // Y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.16; // Z
      speeds[i] = 0.15 + Math.random() * 0.35;
    }
    return { positions, speeds, count };
  }, []);

  // Steam/Smoke Particles Setup
  const steamParticles = useMemo(() => {
    const count = 40;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 0.14;
      positions[i * 3 + 1] = 0.3 + Math.random() * 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.14;
      speeds[i] = 0.2 + Math.random() * 0.4;
    }
    return { positions, speeds, count };
  }, []);

  // Animate stir bar, bubbles, steam
  useFrame((_, delta) => {
    // Magnetic stir bar spinning
    if (stirBarRef.current && stirrer.isOn) {
      stirBarRef.current.rotation.y += (stirrer.rpm / 60) * Math.PI * 2 * delta;
    }

    // Animate rising bubbles when effervescing
    if (bubblesRef.current && vessel.effervescence > 0.05 && vessel.totalVolumeMl > 0) {
      const posAttr = bubblesRef.current.geometry.attributes.position;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < bubbleParticles.count; i++) {
        arr[i * 3 + 1] += bubbleParticles.speeds[i] * delta * vessel.effervescence;
        if (arr[i * 3 + 1] > liquidHeight) {
          arr[i * 3 + 1] = 0.01;
          arr[i * 3 + 0] = (Math.random() - 0.5) * 0.16;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 0.16;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Animate steam / smoke
    if (steamRef.current && vessel.smokeIntensity > 0.05) {
      const posAttr = steamRef.current.geometry.attributes.position;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < steamParticles.count; i++) {
        arr[i * 3 + 1] += steamParticles.speeds[i] * delta;
        arr[i * 3 + 0] += (Math.random() - 0.5) * 0.05 * delta;
        arr[i * 3 + 2] += (Math.random() - 0.5) * 0.05 * delta;
        if (arr[i * 3 + 1] > 0.85) {
          arr[i * 3 + 1] = 0.3;
          arr[i * 3 + 0] = (Math.random() - 0.5) * 0.12;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 0.12;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Flame flicker
    if (flameGlowRef.current && vessel.flameIntensity > 0) {
      flameGlowRef.current.intensity = vessel.flameIntensity * (3.5 + Math.sin(Date.now() * 0.02) * 1.5);
    }
  });

  return (
    <group position={position}>
      {/* 1. Glass Beaker Cylinder (500 mL) */}
      {/* Outer Wall */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.32, 32, 1, true]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={0.92}
          opacity={0.35}
          transparent
          roughness={0.06}
          ior={1.52}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Beaker Flat Bottom */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.11, 32]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={0.9}
          opacity={0.4}
          transparent
          roughness={0.06}
          ior={1.52}
        />
      </mesh>

      {/* Beaker Lip / Pouring Spout Ring */}
      <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.112, 0.007, 16, 32]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} />
      </mesh>

      {/* Beaker White Measurement Graduation Markings */}
      {[0.08, 0.14, 0.20, 0.26].map((y, idx) => (
        <mesh key={`grad-${idx}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.1105, 0.112, 24, 1, 0, Math.PI * 0.35]} />
          <meshBasicMaterial color="#ffffff" opacity={0.65} transparent side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* 2. Dynamic Liquid Column */}
      {vessel.totalVolumeMl > 0 && liquidHeight > 0 && (
        <group position={[0, 0.006, 0]}>
          <mesh ref={liquidRef} position={[0, liquidY, 0]}>
            <cylinderGeometry args={[0.106, 0.106, liquidHeight, 32]} />
            <meshStandardMaterial
              color={liquidColor}
              roughness={0.08}
              metalness={0.02}
              transparent
              opacity={0.88}
            />
          </mesh>

          {/* Meniscus Top Surface */}
          <mesh position={[0, liquidHeight, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.106, 32]} />
            <meshStandardMaterial
              color={liquidColor}
              roughness={0.05}
              metalness={0.05}
              transparent
              opacity={0.92}
            />
          </mesh>
        </group>
      )}

      {/* 3. Precipitate Solid Layer at Beaker Bottom */}
      {vessel.precipitate && (
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.104, 0.104, 0.016, 32]} />
          <meshStandardMaterial
            color={precipitateColor}
            roughness={0.6}
            metalness={0.1}
          />
        </mesh>
      )}

      {/* 4. Teflon Magnetic Stir Bar */}
      <mesh ref={stirBarRef} position={[0, 0.015, 0]}>
        <capsuleGeometry args={[0.008, 0.05, 8, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} />
      </mesh>

      {/* 5. Effervescent Bubbles (Points) */}
      {vessel.effervescence > 0.05 && vessel.totalVolumeMl > 0 && (
        <points ref={bubblesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[bubbleParticles.positions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.012}
            color="#ffffff"
            transparent
            opacity={0.8}
            sizeAttenuation
          />
        </points>
      )}

      {/* 6. Rising Steam / Smoke */}
      {vessel.smokeIntensity > 0.05 && (
        <points ref={steamRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[steamParticles.positions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.035}
            color="#e2e8f0"
            transparent
            opacity={Math.min(0.65, vessel.smokeIntensity * 0.7)}
            sizeAttenuation
          />
        </points>
      )}

      {/* 7. Vigorous Reaction Flame / Flash Light */}
      {vessel.flameIntensity > 0 && (
        <pointLight
          ref={flameGlowRef}
          position={[0, 0.25, 0]}
          color="#f59e0b"
          intensity={vessel.flameIntensity * 4.0}
          distance={4.0}
        />
      )}
    </group>
  );
}

