import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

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
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <ImmersiveRuntime />
    </div>
  );
}

