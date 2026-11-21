"use client";

import React, { useState, useEffect } from "react";
import { Monitor, Copy, Check, Sparkles, ExternalLink } from "lucide-react";

export function DesktopOnlyBarrier() {
  const [copied, setCopied] = useState(false);
  const [currentUrl, setCurrentUrl] = useState("");
  const [screenWidth, setScreenWidth] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentUrl(window.location.href);
      setScreenWidth(window.innerWidth);

      const handleResize = () => {
        setScreenWidth(window.innerWidth);
      };

      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  const handleCopyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(currentUrl || window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      aria-live="polite"
      className="flex lg:hidden fixed inset-0 z-[999999] flex-col items-center justify-center bg-slate-950 p-6 text-center select-none font-sans overflow-y-auto"
    >
      {/* Background ambient radial gradients */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_35%,rgba(168,85,247,0.12),transparent_70%)]" />
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_75%,rgba(56,189,248,0.08),transparent_70%)]" />

      <div className="relative z-10 flex max-w-md flex-col items-center">
        {/* Animated Device Icon */}
        <div className="relative mb-6">
          <div className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-purple-600 to-sky-500 opacity-30 blur-xl animate-pulse" />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-purple-500/30 bg-slate-900/90 shadow-2xl backdrop-blur-xl">
            <Monitor className="h-10 w-10 text-purple-400" />
          </div>
        </div>

        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-1 text-xs font-bold text-purple-300 shadow-sm mb-3">
          <Sparkles className="h-3.5 w-3.5 text-purple-400 animate-spin" />
          <span>Desktop &amp; Laptop Experience Only</span>
        </div>

        {/* Main Title */}
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-3">
          Please Open on Desktop or Laptop
        </h1>

        {/* Description */}
        <p className="text-sm leading-relaxed text-slate-300 mb-6">
          OpenLabs Immersive virtual 3D laboratories require a physical keyboard
          (<strong className="text-purple-300">WASD spatial movement</strong>, sprint, apparatus interactions) and{" "}
          <strong className="text-sky-300">pointer-lock mouse navigation</strong> that are not supported on mobile phones or tablets.
        </p>

        {/* Telemetry Info Card */}
        <div className="w-full rounded-2xl border border-slate-800 bg-slate-900/80 p-4 mb-6 shadow-xl backdrop-blur-md text-left text-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span>Minimum Screen Width:</span>
            <span className="font-mono font-bold text-slate-200">1024 px (Desktop)</span>
          </div>
          {screenWidth !== null && (
            <div className="flex items-center justify-between text-slate-400">
              <span>Your Screen Width:</span>
              <span className="font-mono font-bold text-amber-400">{screenWidth} px (Mobile / Tablet)</span>
            </div>
          )}
          <div className="flex items-center justify-between text-slate-400">
            <span>Required Hardware:</span>
            <span className="font-mono font-bold text-slate-200">Keyboard + Mouse / Trackpad</span>
          </div>
        </div>

        {/* Copy Link to Clipboard Button */}
        <div className="flex flex-col sm:flex-row w-full items-center gap-3">
          <button
            onClick={handleCopyLink}
            className="flex w-full sm:w-auto flex-1 items-center justify-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-500 px-5 py-3 text-xs font-black text-white shadow-lg shadow-purple-600/30 transition hover:scale-102 active:scale-98"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-300" />
                <span>Link Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Lab Link to Share</span>
              </>
            )}
          </button>

          <a
            href="https://openlabs.org.in"
            className="flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 px-4 py-3 text-xs font-bold text-slate-300 hover:text-white transition"
          >
            <span>OpenLabs Portal</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </a>
        </div>

        {/* Footer Note */}
        <p className="mt-8 text-[11px] text-slate-500">
          OpenLabs Immersive • Universal Laboratory Runtime • WebGL &amp; Rapier Physics Engine
        </p>
      </div>
    </div>
  );
}

