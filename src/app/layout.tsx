import type { Metadata } from "next";
import "./globals.css";
import { DesktopOnlyBarrier } from "@/components/common/DesktopOnlyBarrier";

export const metadata: Metadata = {
  title: "OpenLabs Immersive — 3D Virtual Science Laboratory",
  description: "Experience first-person browser-based scientific simulations with authentic equipment and validated chemistry.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <DesktopOnlyBarrier />
        {children}
      </body>
    </html>
  );
}

