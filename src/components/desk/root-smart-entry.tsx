"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function RootSmartEntry() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    if (mode === "3d" || mode === "desk") {
      router.replace("/en/desk");
      return;
    }

    // Default Entry: Lightweight editorial monograph (/en) so portfolio info is visible immediately
    router.replace("/en");
  }, [router]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#0e1311] px-6 text-center text-[#e6ede8]">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7fa67e]">
        Abyan Nandana Zachary · Matcha &amp; Rain Studio
      </p>
      <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-white">
        Opening Portfolio…
      </h1>
      <p className="mt-2 max-w-md text-xs leading-relaxed text-[#9cb0a4]">
        Loading the editorial monograph so information is ready right away. You can also explore the interactive 3D Studio Desk anytime.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/en"
          className="inline-flex min-h-[44px] items-center rounded-full bg-[#7fa67e] px-5 text-xs font-semibold text-[#0d1612]"
        >
          Open Portfolio (Lite)
        </Link>
        <Link
          href="/en/desk"
          className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 px-5 text-xs font-medium text-[#dce8e0]"
        >
          Open 3D Desk
        </Link>
        <Link
          href="/en/resume"
          className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 px-5 text-xs font-medium text-[#dce8e0]"
        >
          Resume (A4)
        </Link>
      </div>
    </main>
  );
}
