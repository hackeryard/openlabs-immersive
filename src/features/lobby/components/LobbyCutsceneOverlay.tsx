"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  Sparkles,
  Volume2,
  VolumeX,
  FastForward,
  Radio,
  Compass,
  Atom,
  Flame,
  Dna,
} from "lucide-react";
import { useLobbyStore } from "../store/useLobbyStore";
import { cutsceneAudio } from "../services/cutsceneAudio";

export function LobbyCutsceneOverlay() {
  const isCutsceneActive = useLobbyStore((s) => s.isCutsceneActive);
  const cutsceneTime = useLobbyStore((s) => s.cutsceneTime);
  const stopCutscene = useLobbyStore((s) => s.stopCutscene);

  const [isMuted, setIsMuted] = useState(false);
  const [displayedTitle, setDisplayedTitle] = useState("");
  const [displayedSubtitle, setDisplayedSubtitle] = useState("");
  const lastCharCountRef = useRef(0);

  // Keyboard shortcut listener to skip (Space or Escape)
  useEffect(() => {
    if (!isCutsceneActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Escape" || e.key === " ") {
        e.preventDefault();
        stopCutscene();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCutsceneActive, stopCutscene]);

  // Handle ambient sound loop
  useEffect(() => {
    if (isCutsceneActive) {
      cutsceneAudio.startAmbientDrone();
    } else {
      cutsceneAudio.stopAmbientDrone();
    }

    return () => {
      cutsceneAudio.stopAmbientDrone();
    };
  }, [isCutsceneActive]);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    cutsceneAudio.setMuted(next);
  };

  // Determine current narrative script
  const currentScript = useMemo(() => {
    if (cutsceneTime < 4.5) {
      return {
        badge: "SYSTEM INITIATED // OPENLABS VIRTUAL INSTITUTE",
        badgeColor: "text-sky-400 border-sky-500/30 bg-sky-500/10",
        title: "WELCOME TO OPENLABS",
        subtitle:
          "An open-access 3D virtual environment for next-generation experimental sciences.",
        phase: 1,
      };
    } else if (cutsceneTime < 9.5) {
      return {
        badge: "CAMPUS ARCHITECTURE // 3 ACTIVE DIVISIONS",
        badgeColor: "text-amber-400 border-amber-500/30 bg-amber-500/10",
        title: "CHEMISTRY • PHYSICS • BIOLOGY",
        subtitle:
          "Explore full 3D workstations: Titration, Flame Spectroscopy, Electrochemistry, Projectile Ballistics, Laser Wave Optics, Faraday Induction, and Cellular Microscopy.",
        phase: 2,
      };
    } else {
      return {
        badge: "RESEARCH PROTOCOL ACTIVE // 2026 EDITION",
        badgeColor: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
        title: "THE LAB IS YOURS TO EXPLORE",
        subtitle:
          "Walk freely through any department portal. Form hypotheses, calibrate parameters, and test reality.",
        phase: 3,
      };
    }
  }, [cutsceneTime]);

  // Typewriter effect animation
  useEffect(() => {
    if (!isCutsceneActive) {
      setDisplayedTitle("");
      setDisplayedSubtitle("");
      lastCharCountRef.current = 0;
      return;
    }

    const titleTarget = currentScript.title;
    const subTarget = currentScript.subtitle;

    let titleIdx = 0;
    let subIdx = 0;

    const interval = setInterval(() => {
      let madeProgress = false;

      if (titleIdx < titleTarget.length) {
        titleIdx += 2;
        setDisplayedTitle(titleTarget.slice(0, titleIdx));
        madeProgress = true;
      } else if (subIdx < subTarget.length) {
        subIdx += 3;
        setDisplayedSubtitle(subTarget.slice(0, subIdx));
        madeProgress = true;
      }

      if (madeProgress) {
        // Soft audio typewriter click
        cutsceneAudio.playTypewriterClick();
      } else {
        clearInterval(interval);
      }
    }, 28);

    return () => clearInterval(interval);
  }, [isCutsceneActive, currentScript.phase, currentScript.title, currentScript.subtitle]);

  if (!isCutsceneActive) return null;

  const totalDuration = 14.5;
  const progressPercent = Math.min(100, Math.round((cutsceneTime / totalDuration) * 100));

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none font-sans">
      {/* ========================================================
          1. TOP CINEMATIC LETTERBOX BAR
         ======================================================== */}
      <div className="relative flex h-20 w-full items-center justify-between border-b border-slate-800/80 bg-slate-950 px-8 shadow-2xl">
        {/* Telemetry Indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
            </span>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-rose-400">
              ORBITAL CAM • 60 FPS
            </span>
          </div>

          <div className="hidden h-4 w-px bg-slate-800 sm:block" />

          <div className="hidden items-center gap-2 text-xs font-mono text-slate-400 sm:flex">
            <Radio className="h-3.5 w-3.5 text-sky-400" />
            <span>OPENLABS GRAND ATRIUM // ELEVATION 6.8m</span>
          </div>
        </div>

        {/* Action Controls: Audio & Skip */}
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            onClick={toggleMute}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 text-slate-300 transition hover:border-slate-700 hover:text-white"
            title={isMuted ? "Unmute audio" : "Mute audio"}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            onClick={stopCutscene}
            className="group flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2 text-xs font-bold text-white shadow-xl transition hover:border-sky-400 hover:bg-slate-800 active:scale-95"
          >
            <span>Skip Intro</span>
            <kbd className="hidden rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 group-hover:text-sky-300 sm:inline-block">
              SPACE
            </kbd>
            <FastForward className="h-3.5 w-3.5 text-sky-400 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>

      {/* ========================================================
          2. CENTER CINEMATIC VIGNETTE & FOCUS LABELS
         ======================================================== */}
      <div className="relative flex flex-1 flex-col justify-end p-8 sm:p-14">
        {/* Active Department Spotlight Badge based on phase */}
        {currentScript.phase === 2 && (
          <div className="mb-4 flex flex-wrap items-center gap-2 animate-in fade-in duration-300">
            <div className="flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-950/80 px-3.5 py-1 text-xs font-bold text-sky-300 backdrop-blur">
              <FlaskConicalIcon className="h-3.5 w-3.5 text-sky-400" />
              <span>CHEMISTRY WING [NORTH]</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-950/80 px-3.5 py-1 text-xs font-bold text-amber-300 backdrop-blur">
              <Atom className="h-3.5 w-3.5 text-amber-400" />
              <span>PHYSICS WING [EAST]</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/80 px-3.5 py-1 text-xs font-bold text-emerald-300 backdrop-blur">
              <Dna className="h-3.5 w-3.5 text-emerald-400" />
              <span>BIOLOGY WING [WEST]</span>
            </div>
          </div>
        )}

        {/* Narrative Typewriter Box */}
        <div className="max-w-3xl rounded-2xl border border-slate-800/90 bg-slate-950/85 p-6 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider ${currentScript.badgeColor}`}
            >
              {currentScript.badge}
            </span>
          </div>

          {/* Big Typewriter Title */}
          <h1 className="mt-3 font-mono text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {displayedTitle}
            {displayedTitle.length < currentScript.title.length && (
              <span className="inline-block animate-pulse text-sky-400 font-bold ml-1">
                _
              </span>
            )}
          </h1>

          {/* Typewriter Subtitle */}
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-300 font-medium">
            {displayedSubtitle}
            {displayedTitle.length >= currentScript.title.length &&
              displayedSubtitle.length < currentScript.subtitle.length && (
                <span className="inline-block animate-pulse text-emerald-400 font-bold ml-1">
                  |
                </span>
              )}
          </p>
        </div>
      </div>

      {/* ========================================================
          3. BOTTOM CINEMATIC LETTERBOX BAR & PROGRESS METER
         ======================================================== */}
      <div className="relative flex h-20 w-full items-center justify-between border-t border-slate-800/80 bg-slate-950 px-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <Sparkles className="h-4 w-4 text-sky-400" />
          <span className="text-xs font-semibold text-slate-400">
            OpenLabs 3D Virtual Science Institute
          </span>
        </div>

        {/* Thin Cinematic Timeline Bar */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate-500">
            {Math.floor(cutsceneTime)}s / {Math.floor(totalDuration)}s
          </span>
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-emerald-400 transition-all duration-100"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function FlaskConicalIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
      <path d="M8.5 2h7" />
      <path d="M7 16h10" />
    </svg>
  );
}
