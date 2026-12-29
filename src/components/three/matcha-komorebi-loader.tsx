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
        <div className="absolute inset-0 bg-canvas/42 sm:bg-canvas/22 dark:bg-canvas/64 sm:dark:bg-canvas/54" />
        <div className="absolute inset-0 bg-gradient-to-r from-canvas/94 via-canvas/64 via-44% to-transparent dark:from-canvas/92 dark:via-canvas/58 dark:via-44% dark:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-canvas/38 via-transparent to-canvas/56 dark:to-canvas/58" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-canvas/72 via-canvas/28 via-36% to-transparent dark:from-canvas/68 dark:via-canvas/24 dark:via-36% dark:to-transparent" />
      </div>
    ),
  },
);

export function MatchaKomorebiLoader({ ariaLabel }: { ariaLabel: string }) {
  return <MatchaKomorebiScene ariaLabel={ariaLabel} />;
}
