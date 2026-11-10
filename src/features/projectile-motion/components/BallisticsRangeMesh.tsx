"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { useProjectileStore } from "../store/useProjectileStore";

// Numbered distance plaque texture generator
function createDistanceMarkerTexture(meters: number): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 120);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 44px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${meters}m`, 128, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// 3D Parabolic Curve from Points
function TrajectoryCurveMesh({
  points,
  color,
  opacity = 0.85,
  lineWidth = 0.04,
}: {
  points: Array<{ x: number; y: number; z: number }>;
  color: string;
  opacity?: number;
  lineWidth?: number;
}) {
  const curveObject = useMemo(() => {
    if (points.length < 2) return null;
    const vectors = points.map((p) => new THREE.Vector3(p.x, p.y, p.z));
    const curve = new THREE.CatmullRomCurve3(vectors, false, "chordal");
    const geometry = new THREE.TubeGeometry(curve, Math.min(120, points.length * 2), lineWidth, 8, false);
    return geometry;
  }, [points, lineWidth]);

  if (!curveObject) return null;

  return (
    <mesh geometry={curveObject}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.6}
        roughness={0.2}
        metalness={0.5}
        transparent
        opacity={opacity}
      />
    </mesh>
  );
}

export function BallisticsRangeMesh() {
  const targetDistance = useProjectileStore((s) => s.params.targetDistance);
  const activeTrajectory = useProjectileStore((s) => s.activeTrajectory);
  const ghostTrajectory = useProjectileStore((s) => s.ghostTrajectory);
  const showTrajectoryArc = useProjectileStore((s) => s.showTrajectoryArc);
  const showGhostArc = useProjectileStore((s) => s.showGhostArc);
  const showTargetRing = useProjectileStore((s) => s.showTargetRing);
  const lastImpactPoint = useProjectileStore((s) => s.lastImpactPoint);

  // Distance marker plaques every 5 meters
  const distanceMarkers = useMemo(() => {
    return [5, 10, 15, 20, 25, 30, 35, 40].map((dist) => ({
      dist,
      texture: createDistanceMarkerTexture(dist),
    }));
  }, []);

  return (
    <group>
      {/* ========================================================
          1. BALLISTICS TEST RANGE FLOOR RUNWAY
         ======================================================== */}
      {/* High-durability ballistic asphalt / epoxy track */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0, 0]} receiveShadow>
        <planeGeometry args={[44, 9]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Centerline ballistic guidance track */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0.003, 0]}>
        <planeGeometry args={[44, 0.15]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>

      {/* Lateral Range Boundary Rails */}
      <mesh position={[20, 0.15, 4.4]}>
        <boxGeometry args={[44, 0.3, 0.1]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[20, 0.15, -4.4]}>
        <boxGeometry args={[44, 0.3, 0.1]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* 1-Meter Graduation Lines */}
      {Array.from({ length: 41 }, (_, i) => i).map((dist) => {
        const isMajor = dist % 5 === 0;
        return (
          <mesh
            key={`range-tick-${dist}`}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[dist, 0.004, 0]}
          >
            <planeGeometry args={[isMajor ? 0.08 : 0.03, isMajor ? 3.6 : 1.4]} />
            <meshBasicMaterial color={isMajor ? "#f59e0b" : "#475569"} />
          </mesh>
        );
      })}

      {/* 5-Meter Major Plaques on floor */}
      {distanceMarkers.map(({ dist, texture }) => (
        <group key={`dist-plaque-${dist}`} position={[dist, 0.006, 2.4]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.9, 0.45]} />
            {texture ? (
              <meshBasicMaterial map={texture} />
            ) : (
              <meshBasicMaterial color="#f59e0b" />
            )}
          </mesh>
        </group>
      ))}

      {/* ========================================================
          2. IMPACT SAND PIT (FAR END OF RANGE: 38m - 44m)
         ======================================================== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[41, 0.005, 0]}>
        <planeGeometry args={[6, 8.4]} />
        <meshStandardMaterial color="#d97706" roughness={0.9} />
      </mesh>

      {/* Sand Pit Wooden Retaining Lip */}
      <mesh position={[38, 0.08, 0]}>
        <boxGeometry args={[0.15, 0.16, 8.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>

      {/* ========================================================
          3. MOVABLE TARGET RING PLATFORM (AT targetDistance)
         ======================================================== */}
      {showTargetRing && (
        <group position={[targetDistance, 0.01, 0]}>
          {/* Target Base Disc */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.5, 36]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
          {/* Ring 2 (Red outer ring) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.001]}>
            <ringGeometry args={[1.0, 1.4, 32]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          {/* Ring 3 (White mid ring) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.002]}>
            <ringGeometry args={[0.65, 0.95, 32]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* Ring 4 (Red inner ring) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.003]}>
            <ringGeometry args={[0.35, 0.6, 32]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          {/* Ring 5 (Golden Bullseye Core) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.004]}>
            <circleGeometry args={[0.35, 24]} />
            <meshBasicMaterial color="#fbbf24" />
          </mesh>

          {/* Vertical Target Beacon Flag Post */}
          <group position={[0, 0, 1.6]}>
            <mesh position={[0, 1.2, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 2.4, 12]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
            </mesh>
            {/* Target Flag Badge */}
            <mesh position={[0.25, 2.1, 0]}>
              <boxGeometry args={[0.5, 0.35, 0.02]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
            {/* Pulsing Target LED Beacon */}
            <mesh position={[0, 2.45, 0]}>
              <sphereGeometry args={[0.06, 16, 16]} />
              <meshBasicMaterial color="#f59e0b" />
            </mesh>
            <pointLight position={[0, 2.45, 0]} color="#f59e0b" intensity={1.5} distance={3} />
          </group>
        </group>
      )}

      {/* ========================================================
          4. 3D TRAJECTORY PARABOLIC CURVES
         ======================================================== */}
      {/* Active Trajectory Ribbon */}
      {showTrajectoryArc && activeTrajectory.points.length > 1 && (
        <TrajectoryCurveMesh
          points={activeTrajectory.points}
          color="#38bdf8"
          opacity={0.9}
          lineWidth={0.035}
        />
      )}

      {/* Reference Ghost Trajectory Ribbon (e.g. Vacuum baseline) */}
      {showGhostArc && ghostTrajectory && ghostTrajectory.points.length > 1 && (
        <TrajectoryCurveMesh
          points={ghostTrajectory.points}
          color="#a855f7"
          opacity={0.45}
          lineWidth={0.02}
        />
      )}

      {/* ========================================================
          5. APEX ALTITUDE CROSSHAIR BEACON
         ======================================================== */}
      {activeTrajectory.apexHeight > 0.5 && (
        <group position={[activeTrajectory.apexDistance, activeTrajectory.apexHeight, 0]}>
          {/* Floating Apex Sphere Ring */}
          <mesh>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <pointLight color="#38bdf8" intensity={1.5} distance={4} />

          {/* Vertical Drop Line to Ground */}
          <mesh position={[0, -activeTrajectory.apexHeight / 2, 0]}>
            <cylinderGeometry args={[0.008, 0.008, activeTrajectory.apexHeight, 8]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.4} />
          </mesh>
        </group>
      )}

      {/* ========================================================
          6. LAST IMPACT LANDING PIN & SCORE PUFF
         ======================================================== */}
      {lastImpactPoint && (
        <group position={[lastImpactPoint[0], 0, 0]}>
          {/* Ground Marker Plaque */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
            <ringGeometry args={[0.1, 0.45, 24]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          {/* Marker Vertical Pin */}
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.9, 12]} />
            <meshStandardMaterial color="#ffffff" metalness={0.9} />
          </mesh>
          {/* Pin Head Flag */}
          <mesh position={[0, 0.9, 0]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <pointLight position={[0, 0.9, 0]} color="#ef4444" intensity={2.0} distance={3} />
        </group>
      )}
    </group>
  );
}

