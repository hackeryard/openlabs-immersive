import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Lab 202: Laser Wave Optics & Diffraction Studio — OpenLabs Immersive",
  description:
    "Explore the wave nature of light in 3D. Tune monochromatic laser wavelengths from 380nm to 750nm, adjust Young's double-slit geometry, observe physical interference fringes, and analyze Fraunhofer diffraction envelopes.",
};

const OpticsRuntime = dynamic(
  () =>
    import("@/features/optics/components/OpticsRuntime").then(
      (mod) => mod.OpticsRuntime
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/20 text-red-400 border border-red-500/30">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="mt-5 text-lg font-bold text-white">
          Entering Lab 202: Laser Optics & Diffraction...
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Initializing Optical Breadboard, Monochromatic Laser & Photographic Screen
        </p>
      </div>
    ),
  }
);

export default function OpticsPage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <OpticsRuntime />
    </main>
  );
}

