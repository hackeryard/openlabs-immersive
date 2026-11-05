import { Loader2 } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center">
      <div className="relative mb-6 flex items-center justify-center">
        <div className="h-16 w-16 animate-ping rounded-full bg-sky-500/20" />
        <Loader2 className="absolute h-8 w-8 animate-spin text-sky-400" />
      </div>
      <h2 className="text-xl font-semibold text-slate-100">Initializing Laboratory Environment</h2>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        Preparing 3D runtime, physics simulation, and scientific instruments...
      </p>
    </div>
  );
}

