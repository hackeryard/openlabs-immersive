"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { useElectrochemStore } from "../store/useElectrochemStore";
import { ElectrodeType } from "../types";
import { STANDARD_ELECTRODES } from "../data/electrochemData";

export function ElectrochemicalCellMesh() {
  const leftCell = useElectrochemStore((s) => s.leftCell);
  const rightCell = useElectrochemStore((s) => s.rightCell);
  const saltBridge = useElectrochemStore((s) => s.saltBridge);
  const isCircuitSwitchClosed = useElectrochemStore((s) => s.isCircuitSwitchClosed);
  const toggleSaltBridge = useElectrochemStore((s) => s.toggleSaltBridge);
  const toggleCircuitSwitch = useElectrochemStore((s) => s.toggleCircuitSwitch);
  const setLeftElectrode = useElectrochemStore((s) => s.setLeftElectrode);
  const setRightElectrode = useElectrochemStore((s) => s.setRightElectrode);

  // U-Tube Salt Bridge Bezier Curve
  // Spans from Left beaker (X = -0.32) up and across to Right beaker (X = 0.32)
  const saltBridgeCurve = useMemo(() => {
    const curve = new THREE.CurvePath<THREE.Vector3>();
    const p1 = new THREE.Vector3(-0.28, 1.05, -0.6);
    const p2 = new THREE.Vector3(-0.28, 1.22, -0.6);
    const p3 = new THREE.Vector3(0.28, 1.22, -0.6);
    const p4 = new THREE.Vector3(0.28, 1.05, -0.6);

    const leftVert = new THREE.LineCurve3(p1, p2);
    const topHoriz = new THREE.CubicBezierCurve3(
      p2,
      new THREE.Vector3(-0.15, 1.24, -0.6),
      new THREE.Vector3(0.15, 1.24, -0.6),
      p3
    );
    const rightVert = new THREE.LineCurve3(p3, p4);

    curve.add(leftVert);
    curve.add(topHoriz);
    curve.add(rightVert);
    return curve;
  }, []);

  return (
    <group position={[0, 0, 0]}>
      {/* =======================================================================
          1. LEFT HALF-CELL: ANODE BEAKER (X = -0.35m, Z = -0.6m)
          ======================================================================= */}
      <group
        position={[-0.35, 0.952, -0.6]}
        userData={{
          id: "beaker-left-anode",
          name: `Anode Beaker: ${leftCell.electrode?.name || "Zinc"} in ${leftCell.solution?.name || "ZnSO₄"} (${leftCell.concentrationM.toFixed(2)} M)`,
          isInteractable: true,
        }}
      >
        {/* Invisible Raycast Hit Box */}
        <mesh position={[0, 0.12, 0]} visible={false}>
          <cylinderGeometry args={[0.12, 0.12, 0.24, 16]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>

        {/* Borosilicate Glass Beaker Body */}
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.18, 24, 1, true]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transmission={0.92}
            transparent
            roughness={0.08}
            ior={1.5}
            thickness={0.02}
          />
        </mesh>
        {/* Beaker Bottom */}
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.015, 24]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transmission={0.92}
            transparent
            roughness={0.08}
            ior={1.5}
          />
        </mesh>
        {/* Beaker Rim Lip */}
        <mesh position={[0, 0.19, 0]}>
          <torusGeometry args={[0.081, 0.005, 12, 24]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.1} />
        </mesh>

        {/* Aqueous Electrolyte Solution (ZnSO₄) */}
        <mesh position={[0, 0.075, 0]}>
          <cylinderGeometry args={[0.078, 0.078, 0.13, 24]} />
          <meshPhysicalMaterial
            color={leftCell.solution?.colorHex || "#f8fafc"}
            transmission={0.85}
            transparent
            opacity={0.65}
            roughness={0.15}
            ior={1.33}
          />
        </mesh>

        {/* Immersed Metal Electrode Strip (Anode) */}
        {leftCell.electrode && (
          <group position={[0.02, 0.11, 0]} rotation={[0, 0, 0.08]}>
            <mesh castShadow>
              <boxGeometry args={[0.03, 0.16, 0.004]} />
              <meshStandardMaterial
                color={leftCell.electrode.colorHex}
                roughness={0.3}
                metalness={0.8}
              />
            </mesh>
            {/* Alligator Clip at top of electrode */}
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[0.018, 0.025, 0.016]} />
              <meshStandardMaterial color="#090d16" roughness={0.4} metalness={0.5} />
            </mesh>
          </group>
        )}

        {/* Beaker Name Label Plate */}
        <mesh position={[0, 0.02, 0.082]}>
          <planeGeometry args={[0.09, 0.03]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
        </mesh>
      </group>

      {/* =======================================================================
          2. RIGHT HALF-CELL: CATHODE BEAKER (X = +0.35m, Z = -0.6m)
          ======================================================================= */}
      <group
        position={[0.35, 0.952, -0.6]}
        userData={{
          id: "beaker-right-cathode",
          name: `Cathode Beaker: ${rightCell.electrode?.name || "Copper"} in ${rightCell.solution?.name || "CuSO₄"} (${rightCell.concentrationM.toFixed(2)} M)`,
          isInteractable: true,
        }}
      >
        {/* Invisible Raycast Hit Box */}
        <mesh position={[0, 0.12, 0]} visible={false}>
          <cylinderGeometry args={[0.12, 0.12, 0.24, 16]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>

        {/* Borosilicate Glass Beaker Body */}
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.18, 24, 1, true]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transmission={0.92}
            transparent
            roughness={0.08}
            ior={1.5}
            thickness={0.02}
          />
        </mesh>
        {/* Beaker Bottom */}
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.015, 24]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transmission={0.92}
            transparent
            roughness={0.08}
            ior={1.5}
          />
        </mesh>
        {/* Beaker Rim Lip */}
        <mesh position={[0, 0.19, 0]}>
          <torusGeometry args={[0.081, 0.005, 12, 24]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.1} />
        </mesh>

        {/* Aqueous Electrolyte Solution (CuSO₄ — Brilliant Azure Blue) */}
        <mesh position={[0, 0.075, 0]}>
          <cylinderGeometry args={[0.078, 0.078, 0.13, 24]} />
          <meshPhysicalMaterial
            color={rightCell.solution?.colorHex || "#0284c7"}
            transmission={0.7}
            transparent
            opacity={0.85}
            roughness={0.15}
            ior={1.34}
          />
        </mesh>

        {/* Immersed Metal Electrode Strip (Cathode) */}
        {rightCell.electrode && (
          <group position={[-0.02, 0.11, 0]} rotation={[0, 0, -0.08]}>
            <mesh castShadow>
              <boxGeometry args={[0.03, 0.16, 0.004]} />
              <meshStandardMaterial
                color={rightCell.electrode.colorHex}
                roughness={0.35}
                metalness={0.85}
              />
            </mesh>
            {/* Alligator Clip at top of electrode */}
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[0.018, 0.025, 0.016]} />
              <meshStandardMaterial color="#dc2626" roughness={0.4} metalness={0.5} />
            </mesh>
          </group>
        )}

        {/* Beaker Name Label Plate */}
        <mesh position={[0, 0.02, 0.082]}>
          <planeGeometry args={[0.09, 0.03]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
        </mesh>
      </group>

      {/* =======================================================================
          3. INVERTED U-TUBE SALT BRIDGE (KNO₃ AGAR GEL)
          ======================================================================= */}
      {saltBridge.isMounted && (
        <group
          userData={{
            id: "tool-salt-bridge",
            name: `${saltBridge.name} [Mounted — Press E to Remove]`,
            isInteractable: true,
          }}
        >
          {/* Glass U-Tube Outer Shell */}
          <mesh>
            <tubeGeometry args={[saltBridgeCurve, 64, 0.014, 12, false]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transmission={0.9}
              transparent
              roughness={0.1}
              ior={1.48}
            />
          </mesh>
          {/* Internal Agar-Agar Gel with KNO₃ Ions */}
          <mesh>
            <tubeGeometry args={[saltBridgeCurve, 64, 0.011, 8, false]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fef08a"
              emissiveIntensity={0.2}
              transparent
              opacity={0.75}
            />
          </mesh>

          {/* Porous Cotton Plugs at ends */}
          <mesh position={[-0.28, 1.05, -0.6]}>
            <sphereGeometry args={[0.013, 12, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
          <mesh position={[0.28, 1.05, -0.6]}>
            <sphereGeometry args={[0.013, 12, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
        </group>
      )}

      {/* Salt Bridge Stand Holder when dismounted */}
      {!saltBridge.isMounted && (
        <group
          position={[0, 0.952, -0.75]}
          userData={{
            id: "tool-salt-bridge-dismounted",
            name: "Salt Bridge on Stand [Press E to Mount into Beakers]",
            isInteractable: true,
          }}
        >
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.2, 0.02, 0.1]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 0.18, 16]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* =======================================================================
          4. BENCHTOP KNIFE SWITCH (CIRCUIT INTERRUPTER)
          ======================================================================= */}
      <group
        position={[0, 0.952, -0.15]}
        userData={{
          id: "tool-knife-switch",
          name: `Circuit Knife Switch: ${isCircuitSwitchClosed ? "CLOSED (Conducting)" : "OPEN (Interrupted)"} [Press E / T]`,
          isInteractable: true,
        }}
      >
        {/* Porcelain Insulating Base */}
        <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.12, 0.02, 0.16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.1} />
        </mesh>

        {/* Copper Terminal Contacts */}
        <mesh position={[0, 0.025, -0.05]}>
          <boxGeometry args={[0.02, 0.02, 0.02]} />
          <meshStandardMaterial color="#b45309" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.025, 0.05]}>
          <boxGeometry args={[0.02, 0.02, 0.02]} />
          <meshStandardMaterial color="#b45309" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Pivoting Copper Blade with Red Insulated Handle */}
        <group
          position={[0, 0.025, -0.05]}
          rotation={[isCircuitSwitchClosed ? 0 : -Math.PI / 3, 0, 0]}
        >
          {/* Copper Blade */}
          <mesh position={[0, 0.01, 0.05]}>
            <boxGeometry args={[0.008, 0.016, 0.1]} />
            <meshStandardMaterial color="#b45309" roughness={0.25} metalness={0.9} />
          </mesh>
          {/* Red Insulated Handle Knob */}
          <mesh position={[0, 0.025, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.008, 0.006, 0.035, 12]} />
            <meshStandardMaterial color="#dc2626" roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* =======================================================================
          5. ELECTRODE RACK (SPARE METAL STRIPS ON BENCH)
          ======================================================================= */}
      <group position={[-0.85, 0.952, -0.55]}>
        {/* Wooden / Acrylic Stand */}
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[0.32, 0.03, 0.14]} />
          <meshStandardMaterial color="#475569" roughness={0.6} />
        </mesh>

        {/* Electrode Strips in Rack */}
        {(["mg", "al", "zn", "fe", "pb", "cu", "ag"] as ElectrodeType[]).map((type, idx) => {
          const el = STANDARD_ELECTRODES[type];
          const xOffset = -0.12 + idx * 0.04;
          return (
            <group
              key={el.id}
              position={[xOffset, 0.08, 0]}
              userData={{
                id: `rack-electrode-${type}`,
                name: `${el.name} (${el.symbol}) • E° = ${el.standardReductionPotential > 0 ? "+" : ""}${el.standardReductionPotential.toFixed(3)} V`,
                isInteractable: true,
                electrodeData: el,
              }}
            >
              <mesh castShadow>
                <boxGeometry args={[0.02, 0.12, 0.004]} />
                <meshStandardMaterial
                  color={el.colorHex}
                  roughness={0.3}
                  metalness={0.8}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* =======================================================================
          6. REAGENT BOTTLES RACK (ELECTROLYTE SOLUTIONS)
          ======================================================================= */}
      <group position={[0.85, 0.952, -0.55]}>
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[0.34, 0.03, 0.14]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>

        {[
          { id: "bottle-zn", name: "1.0 M ZnSO₄", color: "#f8fafc", x: -0.11 },
          { id: "bottle-cu", name: "1.0 M CuSO₄", color: "#0284c7", x: -0.04 },
          { id: "bottle-ag", name: "1.0 M AgNO₃", color: "#f8fafc", x: 0.04 },
          { id: "bottle-fe", name: "1.0 M FeSO₄", color: "#86efac", x: 0.11 },
        ].map((bottle) => (
          <group
            key={bottle.id}
            position={[bottle.x, 0.08, 0]}
            userData={{
              id: bottle.id,
              name: `Electrolyte Bottle: ${bottle.name}`,
              isInteractable: true,
            }}
          >
            {/* Amber Chemical Glass Bottle */}
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.1, 16]} />
              <meshPhysicalMaterial
                color="#78350f"
                transmission={0.6}
                transparent
                roughness={0.2}
              />
            </mesh>
            {/* Cap */}
            <mesh position={[0, 0.085, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.02, 12]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            {/* White Formula Label */}
            <mesh position={[0, 0.025, 0.026]}>
              <planeGeometry args={[0.035, 0.04]} />
              <meshStandardMaterial color="#ffffff" roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
