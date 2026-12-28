"use client";

import dynamic from "next/dynamic";
import type { DeskSceneCanvasProps } from "./desk-scene-canvas";

function DeskLoadingSkeleton() {
  return (
    <div
      className="flex h-full min-h-[420px] w-full flex-col items-center justify-center border border-hairline bg-rail px-6 py-12 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="mb-4 h-px w-12 bg-matcha/60" aria-hidden="true" />
      <p className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
        Loading 3D Desk Studio…
      </p>
      <p className="mt-2 font-mono text-[11px] text-muted/80">
        Midnight Lo-Fi · Morning Mist
      </p>
    </div>
  );
}

const DynamicDeskSceneCanvas = dynamic<DeskSceneCanvasProps>(
  () => import("./desk-scene-canvas").then((mod) => mod.DeskSceneCanvas),
  {
    ssr: false,
    loading: () => <DeskLoadingSkeleton />,
  },
);

export function DeskSceneLoader(props: DeskSceneCanvasProps) {
  return <DynamicDeskSceneCanvas {...props} />;
}
