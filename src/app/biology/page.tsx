import { Metadata } from "next";
import { BiologyLobbyRuntime } from "@/features/biology-lobby/components/BiologyLobbyRuntime";

export const metadata: Metadata = {
  title: "Department of Biology & Life Sciences | OpenLabs Immersive",
  description: "Explore the Biology and Life Sciences wing of OpenLabs, featuring cellular microscopy, cytological analysis, and advanced bioscience suites.",
};

export default function BiologyPage() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950">
      <BiologyLobbyRuntime />
    </main>
  );
}

