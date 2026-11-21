import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Lab 203: Electromagnetic Induction & Faraday's Law — OpenLabs Immersive",
  description:
    "Experience Faraday's Law and Lenz's Law in 3D. Plunge permanent magnets through multi-turn copper coils, insert soft iron cores, observe galvanometer directional deflections, spin AC dynamos, and illuminate filament bulbs.",
};

const ElectromagnetismRuntime = dynamic(
  () =>
    import("@/features/electromagnetism/components/ElectromagnetismRuntime").then(
      (mod) => mod.ElectromagnetismRuntime
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="mt-5 text-lg font-bold text-white">
          Entering Lab 203: Electromagnetic Induction...
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Initializing Multi-Turn Solenoids, Neodymium Magnet, Galvanometer & AC Dynamo
        </p>
      </div>
    ),
  }
);

export default function ElectromagnetismPage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <ElectromagnetismRuntime />
    </main>
  );
}

