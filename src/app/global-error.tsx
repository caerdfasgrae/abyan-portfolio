"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const CHUNK_RELOAD_KEY = "abyan-chunk-reload";
const CHUNK_RELOAD_WINDOW_MS = 15_000;

function isChunkLoadError(error: Error): boolean {
  const msg = error?.message ?? "";
  return (
    error?.name === "ChunkLoadError" ||
    /Loading chunk|CSS_CHUNK_LOAD_FAILED|dynamically imported module/i.test(msg)
  );
}

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    if (!isChunkLoadError(error)) return;
    try {
      const last = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? "0");
      const now = Date.now();
      if (!last || now - last > CHUNK_RELOAD_WINDOW_MS) {
        sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
        setReloading(true);
        window.location.reload();
      }
    } catch {
      // sessionStorage may be unavailable; user can click reload
    }
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body className="min-h-dvh bg-[#121518] text-[#ece9e2] antialiased">
        <main className="flex min-h-dvh w-full flex-col items-center justify-center px-6 py-12 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7fa67e]">
            {reloading ? "Updating Studio Assets" : "Recovery Mode"}
          </p>
          <h1 className="mt-2 font-serif text-2xl font-medium">
            {reloading ? "Refreshing to the latest version…" : "Unable to load this view"}
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#9ca3a8]">
            {reloading
              ? "A new deployment is live. Reloading automatically to fetch updated scripts."
              : "A client-side error occurred while loading the page. Reloading usually resolves it immediately."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#7fa67e] px-5 text-xs font-medium text-[#121518] transition-opacity duration-150 hover:opacity-90"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 px-5 text-xs font-medium text-[#ece9e2] transition-colors duration-150 hover:border-[#7fa67e]"
            >
              Reload Page
            </button>
            <Link
              href="/en"
              className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 px-5 font-mono text-[11px] text-[#9ca3a8] transition-colors duration-150 hover:border-[#7fa67e] hover:text-[#ece9e2]"
            >
              Open Lite Mode
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
