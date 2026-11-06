import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "OpenLabs Virtual Building — 3D Academic Atrium & Laboratories",
  description:
    "Explore the virtual OpenLabs academic building in first-person 3D. Navigate through Chemistry, Physics, and Biology wings and walk directly into interactive laboratory workstations.",
};

// Client-only dynamic import of the 3D Lobby to prevent SSR WebGL errors
const LobbyRuntime = dynamic(
  () =>
    import("@/features/lobby/components/LobbyRuntime").then(
      (mod) => mod.LobbyRuntime
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="mt-5 text-lg font-bold text-white">
          Entering OpenLabs Virtual Building...
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Initializing 3D Grand Atrium, Rapier Physics & Department Wings
        </p>
        <div className="mt-6 flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            Chemistry Wing
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Physics Wing
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Biology Wing
          </span>
        </div>
      </div>
    ),
  }
);

export default function HomePage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <LobbyRuntime />
    </main>
  );
}
