"use client";

import dynamic from "next/dynamic";
import { MatchaTerraceFallback } from "./matcha-terrace-fallback";

const MatchaTerraceScene = dynamic(
  () => import("./matcha-terrace-scene").then((mod) => mod.MatchaTerraceScene),
  {
    ssr: false,
    loading: () => <MatchaTerraceFallback />,
  },
);

export function MatchaTerraceLoader({ ariaLabel }: { ariaLabel: string }) {
  return <MatchaTerraceScene ariaLabel={ariaLabel} />;
}
