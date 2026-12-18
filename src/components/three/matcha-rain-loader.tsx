"use client";

import dynamic from "next/dynamic";
import Image from "next/image";

const MatchaRainScene = dynamic(
  () => import("./matcha-rain-scene").then((mod) => mod.MatchaRainScene),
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
        <div className="absolute inset-0 bg-canvas/46 dark:bg-canvas/70" />
        <div className="absolute inset-0 bg-gradient-to-b from-canvas/76 via-canvas/44 to-canvas/12" />
      </div>
    ),
  },
);

export function MatchaRainLoader({ ariaLabel }: { ariaLabel: string }) {
  return <MatchaRainScene ariaLabel={ariaLabel} />;
}
