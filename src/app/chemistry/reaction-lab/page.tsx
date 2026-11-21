import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { DesktopOnlyBarrier } from "@/components/common/DesktopOnlyBarrier";

export const metadata: Metadata = {
  title: "Universal Reaction & Synthesis Lab (Lab 104) — OpenLabs Immersive",
  description:
    "Unconstrained 3D chemistry laboratory. Freely pick any elements from the 118-element periodic table or chemical reagents, control precise quantities, and observe authentic thermodynamic reactions.",
};

const ReactionLabRuntime = dynamic(
  () =>
    import("@/features/reaction-lab/components/ReactionLabRuntime").then(
      (mod) => mod.ReactionLabRuntime
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center font-sans">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="mt-5 text-lg font-bold text-white">
          Entering Universal Reaction &amp; Synthesis Laboratory (Lab 104)...
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Loading 3D Apparatus, Bunsen Station, and 118-Element Chemical Dispensary
        </p>
      </div>
    ),
  }
);

export default function ReactionLabPage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Mobile & Tablet Barrier (< 1024px) */}
      <DesktopOnlyBarrier />

      {/* Desktop & Laptop Interactive Runtime (>= 1024px) */}
      <div className="hidden lg:block h-full w-full">
        <ReactionLabRuntime />
      </div>
    </main>
  );
}

