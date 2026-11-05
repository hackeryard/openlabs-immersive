"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Uncaught runtime error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <h2 className="text-2xl font-bold text-slate-100">Laboratory Simulation Halted</h2>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        A runtime error occurred in the simulation session.
      </p>
      {error.message && (
        <div className="mt-4 max-w-lg rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-left font-mono text-xs text-rose-300">
          {error.message}
        </div>
      )}
      <button
        onClick={() => reset()}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sky-500"
      >
        <RotateCcw className="h-4 w-4" />
        Restart Laboratory Runtime
      </button>
    </div>
  );
}

