import Link from "next/link";
import { FlaskConical, Atom, Compass, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100">
      {/* Background radial glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[120px]" />
        <div className="absolute top-1/2 left-1/4 h-[350px] w-[500px] rounded-full bg-emerald-500/10 blur-[100px]" />
      </div>

      {/* Navigation */}
      <header className="relative z-10 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600/20 text-sky-400 border border-sky-500/30">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">OpenLabs</span>
              <span className="ml-1.5 rounded-md bg-sky-500/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-sky-300 border border-sky-500/30">
                Immersive
              </span>
            </div>
          </div>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link
              href="/chemistry"
              className="text-slate-300 transition hover:text-white"
            >
              Chemistry
            </Link>
            <a
              href="https://openlabs.org.in"
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 transition hover:text-slate-200"
            >
              Main OpenLabs &rarr;
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 mx-auto max-w-7xl px-6 py-20 lg:py-28">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Interactive First-Person 3D Science Laboratory</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl text-white">
            Real science in a <br />
            <span className="bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
              first-person 3D world
            </span>
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-slate-300">
            Step directly into an authentic virtual laboratory. Walk between workstations, inspect real reagents, assemble glass apparatus, and conduct quantitative experiments with physics and validated chemical reactions.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/chemistry/titration"
              className="inline-flex items-center gap-2.5 rounded-xl bg-sky-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/25 transition hover:bg-sky-400"
            >
              <span>Enter Titration Lab</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/chemistry"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-5 py-3.5 text-sm font-medium text-slate-200 backdrop-blur transition hover:border-slate-600 hover:bg-slate-800"
            >
              <Compass className="h-4 w-4 text-slate-400" />
              <span>Explore Chemistry Hub</span>
            </Link>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="mt-24 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400">
              <FlaskConical className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">Authentic Lab Equipment</h3>
            <p className="mt-2 text-sm text-slate-400">
              Inspect, pick up, mount, and operate volumetric flasks, burettes, pipettes, and clamps with realistic physical constraints.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <Atom className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">Validated Chemical Simulation</h3>
            <p className="mt-2 text-sm text-slate-400">
              Decoupled stoichiometric simulation engine maintains true molar concentrations, reaction equilibria, and pH transitions.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">Continuous OpenLabs Identity</h3>
            <p className="mt-2 text-sm text-slate-400">
              Seamless single sign-on across the OpenLabs ecosystem, tracking student lab progress, experimental reports, and XP milestones.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

