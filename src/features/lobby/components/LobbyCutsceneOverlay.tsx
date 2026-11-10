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
  Terminal,
  Crosshair,
  ShieldAlert,
  Zap,
} from "lucide-react";
import { useLobbyStore } from "../store/useLobbyStore";
import { cutsceneAudio } from "../services/cutsceneAudio";

export function LobbyCutsceneOverlay() {
  const isCutsceneActive = useLobbyStore((s) => s.isCutsceneActive);
  const cutsceneTime = useLobbyStore((s) => s.cutsceneTime);
  const stopCutscene = useLobbyStore((s) => s.stopCutscene);

  const [isMuted, setIsMuted] = useState(false);
  const [typedTitle, setTypedTitle] = useState("");
  const [typedSubtitle, setTypedSubtitle] = useState("");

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

  // Determine current narrative script based on time
  const currentPhase = useMemo(() => {
    if (cutsceneTime < 3.8) {
      return {
        id: 1,
        code: "PHASE 01 // REACTOR IGNITION",
        title: "CORE POWER ONLINE",
        subtitle: "Power distribution grid locked • Calibrating optical & physical simulation arrays...",
        status: "STANDBY • CHARGING",
        color: "text-sky-400",
        borderColor: "border-sky-500/40",
        bgColor: "bg-sky-500/10",
      };
    } else if (cutsceneTime < 8.2) {
      return {
        id: 2,
        code: "PHASE 02 // RESEARCH DIVISIONS ACTIVE",
        title: "3 WINGS SYNCHRONIZED",
        subtitle: "Chemistry (Titration, Spectroscopy, Redox) • Physics (Ballistics, Optics, Induction) • Biology (Cytology, Microscopy)",
        status: "ONLINE • 7 LABS ACTIVE",
        color: "text-amber-400",
        borderColor: "border-amber-500/40",
        bgColor: "bg-amber-500/10",
      };
    } else if (cutsceneTime < 12.0) {
      return {
        id: 3,
        code: "PHASE 03 // INSTITUTIONAL CLEARANCE",
        title: "OPENLABS VIRTUAL INSTITUTE",
        subtitle: "Where fundamental curiosity meets real-time 3D physics. Hypothesize, test, and discover.",
        status: "CLEARANCE GRANTED • LEVEL 5",
        color: "text-emerald-400",
        borderColor: "border-emerald-500/40",
        bgColor: "bg-emerald-500/10",
      };
    } else {
      return {
        id: 4,
        code: "PHASE 04 // AVATAR SYSTEM READY",
        title: "TAKE CONTROL OF YOUR AVATAR",
        subtitle: "Walk through any department gate to enter active workstations.",
        status: "SYSTEMS ENGAGED",
        color: "text-sky-400",
        borderColor: "border-sky-500/40",
        bgColor: "bg-sky-500/10",
      };
    }
  }, [cutsceneTime]);

  // Typewriter effect animation
  useEffect(() => {
    if (!isCutsceneActive) {
      setTypedTitle("");
      setTypedSubtitle("");
      return;
    }

    const titleTarget = currentPhase.title;
    const subTarget = currentPhase.subtitle;

    let titleIdx = 0;
    let subIdx = 0;

    const interval = setInterval(() => {
      let progressed = false;

      if (titleIdx < titleTarget.length) {
        titleIdx += 2;
        setTypedTitle(titleTarget.slice(0, titleIdx));
        progressed = true;
      } else if (subIdx < subTarget.length) {
        subIdx += 3;
        setTypedSubtitle(subTarget.slice(0, subIdx));
        progressed = true;
      }

      if (progressed) {
        cutsceneAudio.playTypewriterClick();
      } else {
        clearInterval(interval);
      }
    }, 24);

    return () => clearInterval(interval);
  }, [isCutsceneActive, currentPhase.id, currentPhase.title, currentPhase.subtitle]);

  if (!isCutsceneActive) return null;

  const totalDuration = 14.5;
  const progressPercent = Math.min(100, Math.round((cutsceneTime / totalDuration) * 100));

  // Timecode calculation
  const frames = Math.floor((cutsceneTime % 1) * 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(cutsceneTime % 60)
    .toString()
    .padStart(2, "0");

  return (
    <div
      onClick={stopCutscene}
      className="pointer-events-auto fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none font-sans cursor-pointer"
    >
      {/* Subtle CRT Scanline & Grain Texture */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.45)_100%)] z-10" />

      {/* ========================================================
          1. TOP CINEMATIC ANAMORPHIC LETTERBOX BAR
         ======================================================== */}
      <div className="relative z-20 flex h-20 w-full items-center justify-between border-b border-slate-800/80 bg-slate-950 px-8 shadow-2xl">
        <div className="flex items-center gap-4">
          {/* Recording Badge */}
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
            </span>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-rose-400">
              REC ● 60 FPS
            </span>
          </div>

          <div className="hidden h-4 w-px bg-slate-800 sm:block" />

          {/* Timecode & Telemetry */}
          <div className="hidden items-center gap-3 font-mono text-xs text-slate-400 sm:flex">
            <span className="text-white font-bold">TC 00:00:{seconds}:{frames}</span>
            <span>•</span>
            <span className="text-slate-400">OPENLABS GRAND ATRIUM [37.42° N, 122.08° W]</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleMute();
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 text-slate-300 transition hover:border-slate-700 hover:text-white"
            title={isMuted ? "Unmute audio" : "Mute audio"}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              stopCutscene();
            }}
            className="group flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2 text-xs font-bold text-white shadow-xl transition hover:border-sky-400 hover:bg-slate-800 active:scale-95"
          >
            <span>Skip Tour</span>
            <kbd className="hidden rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 group-hover:text-sky-300 sm:inline-block">
              SPACE
            </kbd>
            <FastForward className="h-3.5 w-3.5 text-sky-400 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>

      {/* ========================================================
          2. CENTER SCREEN SCI-FI HUD & TYPEWRITER OVERLAYS
         ======================================================== */}
      <div className="relative z-20 flex flex-1 flex-col items-center justify-center p-6 text-center">
        {/* Phase 1: Reactor Core Power-Up Reticle */}
        {currentPhase.id === 1 && (
          <div className="flex flex-col items-center animate-in fade-in zoom-in-95 duration-300">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-sky-400/40 animate-spin" />
              <div className="h-14 w-14 rounded-full border border-sky-400/60 flex items-center justify-center bg-sky-950/40 backdrop-blur">
                <Zap className="h-6 w-6 text-sky-400 animate-pulse" />
              </div>
            </div>
            <span className="mt-4 font-mono text-xs uppercase tracking-widest text-sky-400 font-bold">
              REACTOR CORE INITIALIZING
            </span>
          </div>
        )}

        {/* Phase 2: Target Acquisition Badges for the 3 Wings */}
        {currentPhase.id === 2 && (
          <div className="flex flex-wrap items-center justify-center gap-3 animate-in fade-in zoom-in-95 duration-300 mb-6">
            <div className="flex items-center gap-2 rounded-2xl border border-sky-500/50 bg-slate-950/85 px-4 py-2.5 shadow-2xl backdrop-blur-md">
              <Crosshair className="h-4 w-4 text-sky-400 animate-spin" />
              <div className="text-left">
                <span className="block font-mono text-[10px] text-sky-400 font-bold">GATE 01 [NORTH]</span>
                <span className="text-xs font-bold text-white">CHEMISTRY DEPARTMENT</span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-amber-500/50 bg-slate-950/85 px-4 py-2.5 shadow-2xl backdrop-blur-md">
              <Atom className="h-4 w-4 text-amber-400 animate-pulse" />
              <div className="text-left">
                <span className="block font-mono text-[10px] text-amber-400 font-bold">GATE 02 [EAST]</span>
                <span className="text-xs font-bold text-white">PHYSICS DEPARTMENT</span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/50 bg-slate-950/85 px-4 py-2.5 shadow-2xl backdrop-blur-md">
              <Dna className="h-4 w-4 text-emerald-400 animate-pulse" />
              <div className="text-left">
                <span className="block font-mono text-[10px] text-emerald-400 font-bold">GATE 03 [WEST]</span>
                <span className="text-xs font-bold text-white">BIOLOGY & LIFE SCIENCES</span>
              </div>
            </div>
          </div>
        )}

        {/* Phase 3: Monumental Brand Title Sequence */}
        {currentPhase.id === 3 && (
          <div className="mb-4 flex flex-col items-center animate-in fade-in zoom-in-95 duration-500">
            <div className="relative">
              <h1 className="font-mono text-5xl sm:text-7xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400 drop-shadow-[0_0_35px_rgba(56,189,248,0.6)]">
                OPENLABS
              </h1>
            </div>
            <p className="mt-1 font-mono text-xs sm:text-sm font-bold tracking-widest uppercase text-slate-300">
              IMMERSIVE 3D VIRTUAL SCIENCE INSTITUTE
            </p>
          </div>
        )}

        {/* Typewriter Terminal Display Card */}
        <div className="mt-4 w-full max-w-2xl rounded-2xl border border-slate-800/90 bg-slate-950/85 p-6 shadow-2xl backdrop-blur-md text-left">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-slate-400" />
              <span className={`font-mono text-xs font-bold uppercase tracking-wider ${currentPhase.color}`}>
                {currentPhase.code}
              </span>
            </div>
            <span className="font-mono text-[10px] rounded bg-slate-900 px-2 py-0.5 text-slate-400 border border-slate-800">
              {currentPhase.status}
            </span>
          </div>

          {/* Typewriter Title */}
          <h2 className="mt-3 font-mono text-xl sm:text-2xl font-black text-white">
            {typedTitle}
            {typedTitle.length < currentPhase.title.length && (
              <span className="inline-block animate-pulse text-sky-400 ml-1">_</span>
            )}
          </h2>

          {/* Typewriter Subtitle */}
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300 font-mono">
            {typedSubtitle}
            {typedTitle.length >= currentPhase.title.length &&
              typedSubtitle.length < currentPhase.subtitle.length && (
                <span className="inline-block animate-pulse text-emerald-400 ml-1">█</span>
              )}
          </p>

          <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>PRESS SPACE OR CLICK ANYWHERE TO TAKE CONTROL</span>
            <span>AVATAR READY ➔</span>
          </div>
        </div>
      </div>

      {/* ========================================================
          3. BOTTOM CINEMATIC TIMELINE & CHAPTER TRACKER
         ======================================================== */}
      <div className="relative z-20 flex h-20 w-full items-center justify-between border-t border-slate-800/80 bg-slate-950 px-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <Sparkles className="h-4 w-4 text-sky-400" />
          <span className="text-xs font-semibold text-slate-300">
            CINEMASCOPE 2.39:1 • ANAMORPHIC WIDE
          </span>
        </div>

        {/* 4-Chapter Sequence Tracker */}
        <div className="hidden sm:flex items-center gap-6 text-[11px] font-mono text-slate-400">
          <span className={cutsceneTime < 3.8 ? "text-sky-400 font-bold" : "text-slate-600"}>
            01. IGNITION
          </span>
          <span className={cutsceneTime >= 3.8 && cutsceneTime < 8.2 ? "text-amber-400 font-bold" : "text-slate-600"}>
            02. WINGS RECON
          </span>
          <span className={cutsceneTime >= 8.2 && cutsceneTime < 12.0 ? "text-emerald-400 font-bold" : "text-slate-600"}>
            03. OPENLABS HERO
          </span>
          <span className={cutsceneTime >= 12.0 ? "text-sky-400 font-bold" : "text-slate-600"}>
            04. AVATAR HANDOVER
          </span>
        </div>

        {/* Thin Timeline Progress Bar */}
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
