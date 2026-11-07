import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, Loader2, FlaskConical } from "lucide-react";

export const metadata: Metadata = {
  title: "Acid-Base Titration Lab — OpenLabs Immersive",
  description: "First-person interactive 3D acid-base titration laboratory experience.",
};

// Client-only dynamic loading for 3D runtime to prevent SSR WebGL canvas errors
const ImmersiveRuntime = dynamic(
  () =>
    import("@/features/runtime/components/ImmersiveRuntime").then(
      (mod) => mod.ImmersiveRuntime
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-950 p-8 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-sky-400" />
        <p className="mt-4 text-sm font-medium text-slate-300">
          Loading 3D Canvas & Physics Modules...
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Initializing WebGL context and client-only assets
        </p>
      </div>
    ),
  }
);

export default function TitrationLabPage() {
  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      {/* Top HUD Bar */}
      <header className="flex h-14 items-center justify-between border-b border-slate-800 bg-slate-900/50 px-6 backdrop-blur">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Lobby</span>
          </Link>
          <div className="h-4 w-px bg-slate-800" />
          <Link
            href="/chemistry"
            className="text-xs text-slate-400 hover:text-slate-200"
          >
            Chemistry Hub
          </Link>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-sky-400" />
            <span className="text-sm font-semibold text-white">
              Acid-Base Titration Workstation
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-mono font-medium text-sky-400">
            Runtime v0.1.0
          </span>
        </div>
      </header>

      {/* Main Simulation Viewport */}
      <main className="flex-1 p-4 lg:p-6">
        <ImmersiveRuntime />
      </main>
    </div>
  );
}

