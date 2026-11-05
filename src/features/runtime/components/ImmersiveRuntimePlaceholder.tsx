"use client";

import React, { useState } from "react";
import { Box, Play, Monitor, Layers, ShieldCheck, CheckCircle2 } from "lucide-react";

export function ImmersiveRuntimePlaceholder() {
  const [runtimeStatus] = useState<"ready" | "loading">("ready");

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-8 text-center shadow-2xl">
      {/* Visual simulated canvas backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

      <div className="relative z-10 max-w-xl">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-sky-500/30 bg-sky-500/10 text-sky-400 shadow-lg shadow-sky-500/10">
          <Box className="h-10 w-10 animate-pulse" />
        </div>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-300">
          <Monitor className="h-3.5 w-3.5" />
          <span>Client-Only Dynamic 3D Runtime Host</span>
        </div>

        <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
          Acid-Base Titration Laboratory
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          The 3D runtime container is successfully initialized with dynamic client-only rendering (`ssr: false`), strict WebGL hydration protection, and decoupled architecture.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-400 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-200">Three.js & R3F Ready</p>
              <p className="text-[11px] text-slate-400">v0.170.0 + Fiber 8 pinned</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-400 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-200">WASM Rapier Physics</p>
              <p className="text-[11px] text-slate-400">RigidBody collision pipeline</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-400 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-200">Zustand State Store</p>
              <p className="text-[11px] text-slate-400">Decoupled reactive stores</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-400 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-200">Next Phase Target</p>
              <p className="text-[11px] text-slate-400">Phase 2: Walkable Greybox</p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-xl bg-slate-800/80 px-4 py-2 text-xs font-mono text-slate-300 border border-slate-700">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Phase 1 Verification: Runtime Mount Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

