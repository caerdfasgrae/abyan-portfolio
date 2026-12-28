"use client";

import dynamic from "next/dynamic";
import type { DeskCameraPreset, DeskSceneCanvasProps } from "./desk-scene-canvas";

export type { DeskCameraPreset, DeskSceneCanvasProps };

function DeskLoadingSkeleton() {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center bg-canvas px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="mb-4 h-px w-12 bg-matcha/60" aria-hidden="true" />
      <p className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
        Loading Kyoto 3D Studio…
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
