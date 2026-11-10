import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Lab 201: Projectile Motion & Kinematics Ballistics Lab — OpenLabs Immersive",
  description:
    "Calibrate rotary projectile launchers, analyze 2D/3D parabolic trajectories, measure apex height and range, and test quadratic aerodynamic drag across planetary gravity fields in 3D.",
};

const ProjectileRuntime = dynamic(
  () =>
    import("@/features/projectile-motion/components/ProjectileRuntime").then(
      (mod) => mod.ProjectileRuntime
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="mt-5 text-lg font-bold text-white">
          Entering Lab 201: Projectile Motion & Kinematics...
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Initializing 40m Ballistics Range, Rotary Cannon & Aerodynamic Telemetry
        </p>
      </div>
    ),
  }
);

export default function ProjectileMotionPage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <ProjectileRuntime />
    </main>
  );
}

