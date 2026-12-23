"use client";

import { useRef, useState } from "react";

interface DewGlassStageProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Interactive rain-glass depth wrapper for device compositions.
 * Applies subtle 3D perspective tilt (<= 4 deg) and specular dew sheen on hover-capable
 * pointers while remaining completely static under prefers-reduced-motion.
 */
export function DewGlassStage({ children, className = "" }: DewGlassStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });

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

    setTilt({
      rx: (0.5 - ny) * 6.5,
      ry: (nx - 0.5) * 7.5,
      gx: Math.round(nx * 100),
      gy: Math.round(ny * 100),
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: "920px" }}
      className={`relative rounded-3xl p-4 sm:p-6 ${className}`}
    >
      {/* Subtle ambient dew-glass specular reflection following cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-3xl border border-stage-hairline/70 transition-opacity duration-200"
        style={{
          opacity: tilt.active ? 1 : 0.45,
          background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(138, 209, 162, 0.14), rgba(138, 209, 162, 0.03) 45%, transparent 72%)`,
        }}
      />

      <div
        className="relative z-10 transition-transform duration-200 ease-out will-change-transform"
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {children}
      </div>
    </div>
  );
}
