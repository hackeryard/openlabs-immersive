import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Chemistry Department Lobby — OpenLabs Immersive",
  description:
    "Explore the Chemistry Department hallway in 3D. Walk to experimental workstations including Acid-Base Titration.",
};

const ChemistryLobbyRuntime = dynamic(
  () =>
    import("@/features/chemistry-lobby/components/ChemistryLobbyRuntime").then(
      (mod) => mod.ChemistryLobbyRuntime
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="mt-5 text-lg font-bold text-white">
          Entering Chemistry Department...
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Loading 3D Chemistry Hallway & Laboratory Workstations
        </p>
      </div>
    ),
  }
);

export default function ChemistryDepartmentPage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <ChemistryLobbyRuntime />
    </main>
  );
}
