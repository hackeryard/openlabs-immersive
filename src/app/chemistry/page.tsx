import Link from "next/link";
import { FlaskConical, ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";

export default function ChemistryHubPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/40 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to OpenLabs Immersive</span>
          </Link>
          <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
            Chemistry Division
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Chemistry Laboratory Stations
          </h1>
          <p className="mt-3 text-slate-400">
            Select an interactive 3D laboratory bench to begin an experimental simulation session.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {/* Active Station: Acid-Base Titration */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-sky-500/40 bg-gradient-to-b from-sky-950/30 to-slate-900/60 p-6 shadow-xl shadow-sky-950/20">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
                  <FlaskConical className="h-6 w-6" />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Phase 1 Ready
                </span>
              </div>

              <h2 className="mt-5 text-xl font-bold text-white">Acid-Base Titration</h2>
              <p className="mt-2 text-sm text-slate-300">
                Quantitative volumetric analysis using precision burettes, conical flasks, indicators (phenolphthalein & methyl orange), and dynamic pH equilibrium detection.
              </p>

              <div className="mt-6 flex flex-wrap gap-2 text-xs">
                <span className="rounded-md bg-slate-800 px-2.5 py-1 text-slate-300">Volumetric Glassware</span>
                <span className="rounded-md bg-slate-800 px-2.5 py-1 text-slate-300">Dropwise Control</span>
                <span className="rounded-md bg-slate-800 px-2.5 py-1 text-slate-300">pH Equivalence Curve</span>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-800/80">
              <Link
                href="/chemistry/titration"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                <span>Enter Titration Station</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Upcoming Station: Reaction Calorimetry */}
          <div className="relative flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/30 p-6 opacity-75">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-slate-400">
                  <Clock className="h-6 w-6" />
                </div>
                <span className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-0.5 text-xs font-medium text-slate-400">
                  Upcoming Module
                </span>
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-300">Reaction Calorimetry & Enthalpy</h2>
              <p className="mt-2 text-sm text-slate-400">
                Measure heat of neutralization and thermodynamic state changes with insulated Dewar calorimeters and precision digital thermal probes.
              </p>

              <div className="mt-6 flex flex-wrap gap-2 text-xs">
                <span className="rounded-md bg-slate-800/60 px-2.5 py-1 text-slate-400">Thermodynamics</span>
                <span className="rounded-md bg-slate-800/60 px-2.5 py-1 text-slate-400">Thermal Equilibrium</span>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-800/80">
              <button
                disabled
                className="w-full cursor-not-allowed rounded-xl bg-slate-800/60 px-4 py-3 text-sm font-medium text-slate-500"
              >
                In Development
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

