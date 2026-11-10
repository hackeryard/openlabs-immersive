"use client";

import React, { useState } from "react";
import {
  X,
  Activity,
  Layers,
  Zap,
  Flame,
  Gauge,
  TrendingUp,
  BarChart2,
  CheckCircle2,
} from "lucide-react";
import { useProjectileStore } from "../store/useProjectileStore";
import { ProjectileEngine } from "../services/ProjectileEngine";

export function TrajectoryInspectorModal() {
  const isInspectorOpen = useProjectileStore((s) => s.isInspectorOpen);
  const closeInspector = useProjectileStore((s) => s.closeInspector);
  const params = useProjectileStore((s) => s.params);
  const activeTrajectory = useProjectileStore((s) => s.activeTrajectory);
  const ghostTrajectory = useProjectileStore((s) => s.ghostTrajectory);

  const [activeTab, setActiveTab] = useState<"trajectory" | "energy" | "kinematics">("trajectory");

  if (!isInspectorOpen) return null;

  const points = activeTrajectory.points;
  const maxRange = Math.max(30, activeTrajectory.actualRange * 1.15, params.targetDistance * 1.1);
  const maxHeight = Math.max(8, activeTrajectory.apexHeight * 1.25);

  // SVG dimensions
  const svgWidth = 640;
  const svgHeight = 260;
  const margin = { top: 20, right: 30, bottom: 35, left: 50 };
  const plotWidth = svgWidth - margin.left - margin.right;
  const plotHeight = svgHeight - margin.top - margin.bottom;

  const scaleX = (x: number) => margin.left + (x / maxRange) * plotWidth;
  const scaleY = (y: number) => margin.top + plotHeight - (y / maxHeight) * plotHeight;

  // Generate SVG path for active trajectory
  const activeSvgPath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${scaleX(p.x).toFixed(1)} ${scaleY(p.y).toFixed(1)}`)
    .join(" ");

  // Generate SVG path for ghost trajectory if present
  const ghostSvgPath = ghostTrajectory
    ? ghostTrajectory.points
        .map((p, idx) => `${idx === 0 ? "M" : "L"} ${scaleX(p.x).toFixed(1)} ${scaleY(p.y).toFixed(1)}`)
        .join(" ")
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-500/10 p-2 text-amber-400">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Kinematics & Trajectory Dynamics Inspector
              </h2>
              <p className="text-xs text-slate-400">
                Analytical and numerical aerodynamic telemetry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={closeInspector}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6 pt-2">
          <button
            onClick={() => setActiveTab("trajectory")}
            className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition ${
              activeTab === "trajectory"
                ? "border-amber-400 text-amber-300"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Trajectory Curve y(x)</span>
          </button>
          <button
            onClick={() => setActiveTab("energy")}
            className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition ${
              activeTab === "energy"
                ? "border-amber-400 text-amber-300"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Energy Conservation</span>
          </button>
          <button
            onClick={() => setActiveTab("kinematics")}
            className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition ${
              activeTab === "kinematics"
                ? "border-amber-400 text-amber-300"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Gauge className="h-3.5 w-3.5" />
            <span>Kinematics Telemetry Table</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === "trajectory" && (
            <div className="space-y-4">
              {/* SVG 2D Trajectory Graph */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-300">
                    Altitude y (meters) vs Horizontal Distance x (meters)
                  </span>
                  <div className="flex items-center gap-4 text-[11px]">
                    <span className="flex items-center gap-1.5 text-sky-400">
                      <span className="h-2 w-2 rounded-full bg-sky-400" />
                      Active Trajectory
                    </span>
                    {ghostSvgPath && (
                      <span className="flex items-center gap-1.5 text-purple-400">
                        <span className="h-2 w-2 rounded-full bg-purple-400" />
                        Reference Ghost Curve
                      </span>
                    )}
                    <span className="flex items-center gap-1.5 text-amber-400">
                      <span className="h-2 w-2 rounded-full bg-amber-400" />
                      Target ({params.targetDistance}m)
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                    className="w-full h-auto select-none"
                  >
                    {/* Grid lines */}
                    {[0, 0.25, 0.5, 0.75, 1.0].map((frac) => {
                      const yVal = frac * maxHeight;
                      const yPos = scaleY(yVal);
                      return (
                        <g key={`y-grid-${frac}`}>
                          <line
                            x1={margin.left}
                            y1={yPos}
                            x2={margin.left + plotWidth}
                            y2={yPos}
                            stroke="#1e293b"
                            strokeDasharray="4 4"
                          />
                          <text
                            x={margin.left - 8}
                            y={yPos + 4}
                            fill="#64748b"
                            fontSize="10"
                            textAnchor="end"
                            fontFamily="monospace"
                          >
                            {yVal.toFixed(0)}m
                          </text>
                        </g>
                      );
                    })}

                    {[0, 0.25, 0.5, 0.75, 1.0].map((frac) => {
                      const xVal = frac * maxRange;
                      const xPos = scaleX(xVal);
                      return (
                        <g key={`x-grid-${frac}`}>
                          <line
                            x1={xPos}
                            y1={margin.top}
                            x2={xPos}
                            y2={margin.top + plotHeight}
                            stroke="#1e293b"
                            strokeDasharray="4 4"
                          />
                          <text
                            x={xPos}
                            y={margin.top + plotHeight + 18}
                            fill="#64748b"
                            fontSize="10"
                            textAnchor="middle"
                            fontFamily="monospace"
                          >
                            {xVal.toFixed(0)}m
                          </text>
                        </g>
                      );
                    })}

                    {/* Ground line */}
                    <line
                      x1={margin.left}
                      y1={scaleY(0)}
                      x2={margin.left + plotWidth}
                      y2={scaleY(0)}
                      stroke="#475569"
                      strokeWidth="2"
                    />

                    {/* Target marker zone on ground */}
                    <rect
                      x={scaleX(params.targetDistance - params.targetRadius)}
                      y={scaleY(0) - 4}
                      width={scaleX(params.targetRadius * 2) - scaleX(0)}
                      height={8}
                      fill="#ef4444"
                      fillOpacity="0.4"
                    />
                    <circle
                      cx={scaleX(params.targetDistance)}
                      cy={scaleY(0)}
                      r={4}
                      fill="#fbbf24"
                    />

                    {/* Ghost Trajectory Curve */}
                    {ghostSvgPath && (
                      <path
                        d={ghostSvgPath}
                        fill="none"
                        stroke="#a855f7"
                        strokeWidth="2"
                        strokeDasharray="5 4"
                        opacity="0.75"
                      />
                    )}

                    {/* Active Trajectory Curve */}
                    <path
                      d={activeSvgPath}
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2.5"
                    />

                    {/* Apex Marker */}
                    <circle
                      cx={scaleX(activeTrajectory.apexDistance)}
                      cy={scaleY(activeTrajectory.apexHeight)}
                      r={5}
                      fill="#38bdf8"
                    />
                    <text
                      x={scaleX(activeTrajectory.apexDistance)}
                      y={scaleY(activeTrajectory.apexHeight) - 8}
                      fill="#38bdf8"
                      fontSize="10"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      Apex ({activeTrajectory.apexHeight}m)
                    </text>

                    {/* Landing Impact Point */}
                    <circle
                      cx={scaleX(activeTrajectory.actualRange)}
                      cy={scaleY(0)}
                      r={5}
                      fill="#ef4444"
                    />
                  </svg>
                </div>
              </div>

              {/* KPI Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <span className="text-[11px] font-medium text-slate-400">Total Range</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-bold text-white">
                      {activeTrajectory.actualRange}
                    </span>
                    <span className="text-xs text-slate-400">m</span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    Ideal vacuum: {activeTrajectory.theoreticalIdealRange}m
                  </span>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <span className="text-[11px] font-medium text-slate-400">Apex Height</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-bold text-sky-400">
                      {activeTrajectory.apexHeight}
                    </span>
                    <span className="text-xs text-slate-400">m</span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    At t = {activeTrajectory.apexTime}s
                  </span>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <span className="text-[11px] font-medium text-slate-400">Time of Flight</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-bold text-amber-400">
                      {activeTrajectory.flightTime}
                    </span>
                    <span className="text-xs text-slate-400">s</span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    Gravity: {params.gravityPreset.name}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <span className="text-[11px] font-medium text-slate-400">Target Accuracy</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-bold text-emerald-400">
                      {activeTrajectory.accuracyScore}%
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    Deviation: {activeTrajectory.targetError.toFixed(2)}m
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "energy" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                <h4 className="text-xs font-semibold text-white mb-2">
                  Mechanical Energy Conservation Across Flight
                </h4>
                <p className="text-xs text-slate-400 mb-4">
                  In vacuum, total mechanical energy (E = KE + PE) remains strictly constant. When
                  aerodynamic air drag is active, total mechanical energy continuously dissipates as
                  thermal heat (W_drag = ∫ F_drag · ds).
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
                    <span className="text-[11px] text-slate-400">Initial Kinetic Energy (KE₀)</span>
                    <p className="mt-1 text-lg font-bold text-sky-400">
                      {points[0] ? points[0].kineticEnergy.toFixed(1) : 0} J
                    </p>
                    <span className="text-[10px] text-slate-500">½ m v₀²</span>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
                    <span className="text-[11px] text-slate-400">Peak Potential Energy (PE_max)</span>
                    <p className="mt-1 text-lg font-bold text-amber-400">
                      {(
                        params.projectilePreset.mass *
                        params.gravityPreset.g *
                        activeTrajectory.apexHeight
                      ).toFixed(1)}{" "}
                      J
                    </p>
                    <span className="text-[10px] text-slate-500">m g H_max</span>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
                    <span className="text-[11px] text-slate-400">Terminal Impact Kinetic Energy</span>
                    <p className="mt-1 text-lg font-bold text-emerald-400">
                      {points.length > 0
                        ? points[points.length - 1].kineticEnergy.toFixed(1)
                        : 0}{" "}
                      J
                    </p>
                    <span className="text-[10px] text-slate-500">½ m v_impact²</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "kinematics" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 bg-slate-900/90 text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Parameter</th>
                      <th className="px-4 py-3 font-semibold">Vacuum Kinematics</th>
                      <th className="px-4 py-3 font-semibold">Active Run (with Drag/Gravity)</th>
                      <th className="px-4 py-3 font-semibold">Variance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Horizontal Range</td>
                      <td className="px-4 py-2.5">{activeTrajectory.theoreticalIdealRange} m</td>
                      <td className="px-4 py-2.5 text-white font-semibold">{activeTrajectory.actualRange} m</td>
                      <td className="px-4 py-2.5 text-amber-400">
                        {(
                          activeTrajectory.actualRange - activeTrajectory.theoreticalIdealRange
                        ).toFixed(2)}{" "}
                        m
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Apex Altitude</td>
                      <td className="px-4 py-2.5">
                        {(
                          params.elevationHeight +
                          Math.pow(params.launchSpeed * Math.sin((params.angleDeg * Math.PI) / 180), 2) /
                            (2 * params.gravityPreset.g)
                        ).toFixed(2)}{" "}
                        m
                      </td>
                      <td className="px-4 py-2.5 text-white font-semibold">{activeTrajectory.apexHeight} m</td>
                      <td className="px-4 py-2.5 text-sky-400">
                        at t = {activeTrajectory.apexTime} s
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Flight Duration</td>
                      <td className="px-4 py-2.5">
                        {ProjectileEngine.getInstance().calculateAnalyticalVacuum(
                          params.launchSpeed,
                          params.angleDeg,
                          params.elevationHeight,
                          params.gravityPreset.g
                        ).flightTime.toFixed(2)}{" "}
                        s
                      </td>
                      <td className="px-4 py-2.5 text-white font-semibold">{activeTrajectory.flightTime} s</td>
                      <td className="px-4 py-2.5 text-slate-400">Total hang-time</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Terminal Speed</td>
                      <td className="px-4 py-2.5">
                        {Math.sqrt(
                          params.launchSpeed * params.launchSpeed +
                            2 * params.gravityPreset.g * params.elevationHeight
                        ).toFixed(2)}{" "}
                        m/s
                      </td>
                      <td className="px-4 py-2.5 text-white font-semibold">
                        {activeTrajectory.impactVelocity.speed} m/s
                      </td>
                      <td className="px-4 py-2.5 text-amber-400">
                        Impact angle: {activeTrajectory.impactVelocity.angleDeg}°
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/80 px-6 py-3">
          <span className="text-xs text-slate-400">
            OpenLabs Kinematics Engine • Numerical RK4 Order 4 Integration
          </span>
          <button
            onClick={closeInspector}
            className="rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
}

