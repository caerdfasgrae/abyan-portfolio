"use client";

import { useEffect, useRef } from "react";

interface MagneticCtaProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Tactile zero-rerender magnetic pull wrapper for primary CTAs.
 * Gently attracts toward hover-capable mouse pointers (<= 7px) and springs back cleanly.
 */
export function MagneticCta({
  children,
  strength = 2.5,
  className = "",
}: MagneticCtaProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0, rafId: 0 });

  useEffect(() => {
    const s = stateRef.current;
    return () => cancelAnimationFrame(s.rafId);
  }, []);

  const tick = () => {
    const el = innerRef.current;
    const s = stateRef.current;
    if (!el) return;

    s.cx += (s.tx - s.cx) * 0.16;
    s.cy += (s.ty - s.cy) * 0.16;
    el.style.transform = `translate3d(${s.cx.toFixed(2)}px, ${s.cy.toFixed(2)}px, 0)`;

    if (Math.abs(s.tx - s.cx) > 0.05 || Math.abs(s.ty - s.cy) > 0.05) {
      s.rafId = requestAnimationFrame(tick);
    } else {
      el.style.transform = s.tx === 0 && s.ty === 0 ? "" : `translate3d(${s.tx}px, ${s.ty}px, 0)`;
      s.rafId = 0;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !window.matchMedia("(hover: hover) and (pointer: fine)").matches)
    ) {
      return;
    }
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;

    const s = stateRef.current;
    s.tx = Math.max(-strength, Math.min(strength, nx * strength));
    s.ty = Math.max(-strength, Math.min(strength, ny * strength));
    if (!s.rafId) s.rafId = requestAnimationFrame(tick);
  };

  const handlePointerLeave = () => {
    const s = stateRef.current;
    s.tx = 0;
    s.ty = 0;
    if (!s.rafId) s.rafId = requestAnimationFrame(tick);
  };

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`inline-block ${className}`}
    >
      <div ref={innerRef} className="w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
