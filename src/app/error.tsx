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

export default function AppError({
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
      // sessionStorage may be unavailable; let user manually reload
    }
  }, [error]);

  return (
    <main className="desk-studio-theme flex min-h-dvh w-full flex-col items-center justify-center bg-[var(--desk-bg)] px-6 py-12 text-center text-[var(--desk-ink)]">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--desk-matcha)]">
        {reloading ? "Updating Studio Assets" : "Client Recovery"}
      </p>
      <h1 className="mt-2 font-display text-2xl font-medium tracking-[-0.02em]">
        {reloading ? "Refreshing to the latest version…" : "Something interrupted this page"}
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--desk-muted)]">
        {reloading
          ? "A newer deployment was detected. Reloading automatically to load fresh scripts."
          : "A temporary client error occurred (often after a fresh deployment). Try again or reload the page."}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--desk-matcha)] px-5 text-xs font-medium text-[var(--desk-on-matcha)] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
        >
          Try Again
        </button>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--desk-border)] px-5 text-xs font-medium text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
        >
          Reload Page
        </button>
        <Link
          href="/en"
          className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--desk-border)] px-5 font-mono text-[11px] text-[var(--desk-muted)] transition-colors duration-150 hover:border-[var(--desk-matcha)] hover:text-[var(--desk-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
        >
          Open Lite Mode
        </Link>
      </div>
    </main>
  );
}
