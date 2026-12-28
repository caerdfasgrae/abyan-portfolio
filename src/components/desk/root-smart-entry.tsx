"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function RootSmartEntry() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "lite") {
      router.replace("/en");
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hasWebGl2 = false;
    try {
      const c = document.createElement("canvas");
      hasWebGl2 = Boolean(c.getContext("webgl2"));
    } catch {
      hasWebGl2 = false;
    }

    // Primary Heavy Experience: 3D Interactive Desk on WebGL2 devices without reduced-motion
    // Fallback Lite Experience: Matcha & Rain Monograph (/en) for low-capability/no-WebGL devices
    if (hasWebGl2 && !reducedMotion) {
      router.replace("/en/desk");
    } else {
      router.replace("/en");
    }
  }, [router]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#0e1311] px-6 text-center text-[#e6ede8]">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7fa67e]">
        Abyan Nandana Zachary · Matcha &amp; Rain Studio
      </p>
      <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-white">
        Preparing Interactive 3D Desk…
      </h1>
      <p className="mt-2 max-w-md text-xs leading-relaxed text-[#9cb0a4]">
        Entering the flagship 3D Studio Desk experience. Prefer the lightweight editorial monograph?
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/en/desk"
          className="inline-flex min-h-[44px] items-center rounded-full bg-[#7fa67e] px-5 text-xs font-semibold text-[#0d1612]"
        >
          Open 3D Desk (Primary)
        </Link>
        <Link
          href="/en"
          className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 px-5 text-xs font-medium text-[#dce8e0]"
        >
          Open Lite Mode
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
