import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-400">
        <Compass className="h-8 w-8" />
      </div>
      <h2 className="text-3xl font-bold tracking-tight text-slate-100">404 — Area Not Found</h2>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        The laboratory station or module you requested does not exist or has been relocated.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Laboratory Hub
      </Link>
    </div>
  );
}

