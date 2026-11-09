import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Flame Test & Atomic Emission Spectroscopy — OpenLabs Immersive",
  description:
    "First-person 3D chemistry laboratory: excite metal cations in Bunsen flames, inspect optical diffraction spectra, and analyze unknown samples.",
};

const FlameTestRuntime = dynamic(
  () =>
    import("@/features/flame-test/components/FlameTestRuntime").then(
      (mod) => mod.FlameTestRuntime
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="mt-5 text-lg font-bold text-white">
          Entering Flame Test Laboratory...
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Initializing Bunsen burner physics, atomic spectral engines, and 3D optical grating
        </p>
      </div>
    ),
  }
);

export default function FlameTestPage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <FlameTestRuntime />
    </main>
  );
}
