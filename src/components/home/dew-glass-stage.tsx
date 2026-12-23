"use client";

import { useEffect, useRef } from "react";

interface DewGlassStageProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Zero-rerender flat specular rain-glass stage for interactive device previews.
 * Drives smooth rAF-interpolated CSS custom properties (--gx, --gy, --go) for a calm
 * matcha light sheen without tilting interactive buttons underneath the pointer.
 */
export function DewGlassStage({ children, className = "" }: DewGlassStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    targetGx: 50,
    targetGy: 35,
    targetGo: 0,
    curGx: 50,
    curGy: 35,
    curGo: 0,
    rafId: 0,
  });

  useEffect(() => {
    const state = stateRef.current;
    return () => {
      cancelAnimationFrame(state.rafId);
    };
  }, []);

  const stepAnimation = () => {
    const el = stageRef.current;
    const s = stateRef.current;
    if (!el) return;

    const lerp = 0.14;
    s.curGx += (s.targetGx - s.curGx) * lerp;
    s.curGy += (s.targetGy - s.curGy) * lerp;
    s.curGo += (s.targetGo - s.curGo) * lerp;

    el.style.setProperty("--gx", `${s.curGx.toFixed(1)}%`);
    el.style.setProperty("--gy", `${s.curGy.toFixed(1)}%`);
    el.style.setProperty("--go", s.curGo.toFixed(3));

    const settled =
      Math.abs(s.targetGx - s.curGx) < 0.08 &&
      Math.abs(s.targetGy - s.curGy) < 0.08 &&
      Math.abs(s.targetGo - s.curGo) < 0.005;

    if (!settled) {
      s.rafId = requestAnimationFrame(stepAnimation);
    } else {
      s.rafId = 0;
    }
  };

  const kickLoop = () => {
    if (!stateRef.current.rafId) {
      stateRef.current.rafId = requestAnimationFrame(stepAnimation);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);

    const s = stateRef.current;
    s.targetGx = nx * 100;
    s.targetGy = ny * 100;
    s.targetGo = 1;
    kickLoop();
  };

  const handlePointerLeave = () => {
    const s = stateRef.current;
    s.targetGo = 0;
    kickLoop();
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`dew-glass-stage relative rounded-3xl p-5 sm:p-7 ${className}`}
    >
      {/* Interactive rain-glass specular sheen & hairline glow (zero tilt wobble) */}
      <div
        aria-hidden="true"
        className="dew-glass-sheen pointer-events-none absolute inset-0 rounded-3xl border border-stage-hairline/80"
      />
      <div
        aria-hidden="true"
        className="dew-glass-rim pointer-events-none absolute inset-0 rounded-3xl"
      />

      <div className="relative z-10">{children}</div>
    </div>
  );
}
