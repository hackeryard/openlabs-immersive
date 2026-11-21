import { Metadata } from "next";
import { MicroscopyRuntime } from "@/features/microscopy/components/MicroscopyRuntime";

export const metadata: Metadata = {
  title: "Lab 301: Cellular Microscopy & Cytology Workstation | OpenLabs Immersive",
  description: "Examine stained plant and animal cells under high-power optical magnification. Calibrate Abbe condenser, coaxial micrometers, oil immersion, and view through the binocular eyepiece.",
};

export default function MicroscopyPage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950">
      <MicroscopyRuntime />
    </main>
  );
}

