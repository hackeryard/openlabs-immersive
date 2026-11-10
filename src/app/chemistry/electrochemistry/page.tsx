import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Electrochemistry & Galvanic Cells Lab (Lab 103) — OpenLabs Immersive",
  description:
    "Explore standard electrode reduction potentials, Daniell voltaic cells, salt bridge ion flow, and Nernst equation dynamics in first-person 3D.",
};

const ElectrochemRuntime = dynamic(
  () =>
    import(
      "@/features/electrochemistry/components/ElectrochemRuntime"
    ).then((mod) => mod.ElectrochemRuntime),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="mt-5 text-lg font-bold text-white">
          Entering Electrochemistry & Galvanic Cells Lab...
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Loading 3D Electrochemical Workstation, Precision Multimeter & Daniell Cells
        </p>
      </div>
    ),
  }
);

export default function ElectrochemistryPage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <ElectrochemRuntime />
    </main>
  );
}

