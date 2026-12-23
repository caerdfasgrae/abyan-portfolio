"use client";

import { useEffect, useRef } from "react";

interface DewGlassStageProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Zero-rerender 3D rain-glass depth stage for device compositions.
 * Drives smooth rAF-interpolated CSS custom properties (--rx, --ry, --gx, --gy, --go, --sc)
 * for unmistakable 3D tilt (+/-8.5deg) and specular glass refraction on mouse hover,
 * while remaining completely static under prefers-reduced-motion.
 */
export function DewGlassStage({ children, className = "" }: DewGlassStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    targetRx: 0,
    targetRy: 0,
    targetGx: 50,
    targetGy: 35,
    targetGo: 0,
    targetSc: 1,
    curRx: 0,
    curRy: 0,
    curGx: 50,
    curGy: 35,
    curGo: 0,
    curSc: 1,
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
    s.curRx += (s.targetRx - s.curRx) * lerp;
    s.curRy += (s.targetRy - s.curRy) * lerp;
    s.curGx += (s.targetGx - s.curGx) * lerp;
    s.curGy += (s.targetGy - s.curGy) * lerp;
    s.curGo += (s.targetGo - s.curGo) * lerp;
    s.curSc += (s.targetSc - s.curSc) * lerp;

    el.style.setProperty("--rx", `${s.curRx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${s.curRy.toFixed(2)}deg`);
    el.style.setProperty("--gx", `${s.curGx.toFixed(1)}%`);
    el.style.setProperty("--gy", `${s.curGy.toFixed(1)}%`);
    el.style.setProperty("--go", s.curGo.toFixed(3));
    el.style.setProperty("--sc", s.curSc.toFixed(4));

    const settled =
      Math.abs(s.targetRx - s.curRx) < 0.03 &&
      Math.abs(s.targetRy - s.curRy) < 0.03 &&
      Math.abs(s.targetGo - s.curGo) < 0.005 &&
      Math.abs(s.targetSc - s.curSc) < 0.0005;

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
    s.targetRx = (0.5 - ny) * 17;
    s.targetRy = (nx - 0.5) * 17;
    s.targetGx = nx * 100;
    s.targetGy = ny * 100;
    s.targetGo = 1;
    s.targetSc = 1.022;
    kickLoop();
  };

  const handlePointerLeave = () => {
    const s = stateRef.current;
    s.targetRx = 0;
    s.targetRy = 0;
    s.targetGo = 0;
    s.targetSc = 1;
    kickLoop();
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`dew-glass-stage relative rounded-3xl p-5 sm:p-7 ${className}`}
    >
      {/* Interactive rain-glass specular sheen & border refraction rim */}
      <div
        aria-hidden="true"
        className="dew-glass-sheen pointer-events-none absolute inset-0 rounded-3xl border border-stage-hairline/80"
      />
      <div
        aria-hidden="true"
        className="dew-glass-rim pointer-events-none absolute inset-0 rounded-3xl"
      />

      <div className="dew-glass-inner relative z-10 will-change-transform">
        {children}
      </div>
    </div>
  );
}
