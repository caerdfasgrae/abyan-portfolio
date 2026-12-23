"use client";

import dynamic from "next/dynamic";
import Image from "next/image";

const MatchaKomorebiScene = dynamic(
  () => import("./matcha-komorebi-scene").then((mod) => mod.MatchaKomorebiScene),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="no-print pointer-events-none absolute inset-0 overflow-hidden"
      >
        <Image
          src="/scenes/matcha-valley.webp"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) calc(100vw - 276px), 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-canvas/20 dark:bg-canvas/58" />
        <div className="absolute inset-0 bg-gradient-to-r from-canvas/88 via-canvas/48 to-transparent dark:from-canvas/90 dark:via-canvas/56 dark:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-canvas/40 via-transparent to-canvas/20" />
      </div>
    ),
  },
);

export function MatchaKomorebiLoader({ ariaLabel }: { ariaLabel: string }) {
  return <MatchaKomorebiScene ariaLabel={ariaLabel} />;
}
