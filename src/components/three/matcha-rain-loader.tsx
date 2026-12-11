"use client";

import dynamic from "next/dynamic";

const MatchaRainScene = dynamic(
  () => import("./matcha-rain-scene").then((mod) => mod.MatchaRainScene),
  {
    ssr: false,
    loading: () => (
      <div className="overflow-hidden rounded-2xl bg-stage">
        <div className="flex h-[260px] items-center justify-center sm:h-[310px]">
          <div className="h-16 w-40 rounded-full border border-stage-matcha/35" />
        </div>
        <div className="border-t border-stage-hairline px-4 py-2.5 font-mono text-[11px] text-stage-muted">
          Three.js WebGL
        </div>
      </div>
    ),
  },
);

export function MatchaRainLoader({
  caption,
  hint,
  reducedLabel,
}: {
  caption: string;
  hint: string;
  reducedLabel: string;
}) {
  return (
    <MatchaRainScene
      caption={caption}
      hint={hint}
      reducedLabel={reducedLabel}
    />
  );
}
