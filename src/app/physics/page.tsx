import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Physics Department Corridor — OpenLabs Immersive",
  description:
    "Explore the Physics Department corridor in 3D. Access advanced kinematics, ballistics ranges, optics benches, and wave dynamics.",
};

const PhysicsLobbyRuntime = dynamic(
  () =>
    import("@/features/physics-lobby/components/PhysicsLobbyRuntime").then(
      (mod) => mod.PhysicsLobbyRuntime
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="mt-5 text-lg font-bold text-white">
          Entering Physics Department...
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Loading 3D Physics Corridor & Research Workstations
        </p>
      </div>
    ),
  }
);

export default function PhysicsDepartmentPage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <PhysicsLobbyRuntime />
    </main>
  );
}

