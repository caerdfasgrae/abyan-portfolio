"use client";

import { useEffect, useRef } from "react";

/**
 * Zero-rerender ambient gallery spotlight for the Deep-Pine #systems showcase band.
 * Tracks mouse pointer via rAF + CSS variables (--sgx, --sgy, --sgo).
 */
export function GallerySpotlightBand({
  id,
  className = "",
  children,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const stateRef = useRef({ tx: 50, ty: 30, to: 0, cx: 50, cy: 30, co: 0, raf: 0 });

  useEffect(() => {
    const s = stateRef.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);

  const tick = () => {
    const el = ref.current;
    const s = stateRef.current;
    if (!el) return;

    s.cx += (s.tx - s.cx) * 0.12;
    s.cy += (s.ty - s.cy) * 0.12;
    s.co += (s.to - s.co) * 0.12;

    el.style.setProperty("--sgx", `${s.cx.toFixed(1)}%`);
    el.style.setProperty("--sgy", `${s.cy.toFixed(1)}%`);
    el.style.setProperty("--sgo", s.co.toFixed(3));

    if (
      Math.abs(s.tx - s.cx) > 0.1 ||
      Math.abs(s.ty - s.cy) > 0.1 ||
      Math.abs(s.to - s.co) > 0.005
    ) {
      s.raf = requestAnimationFrame(tick);
    } else {
      s.raf = 0;
    }
  };

  const kick = () => {
    if (!stateRef.current.raf) {
      stateRef.current.raf = requestAnimationFrame(tick);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    stateRef.current.tx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    stateRef.current.ty = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    stateRef.current.to = 1;
    kick();
  };

  const handlePointerLeave = () => {
    stateRef.current.to = 0;
    kick();
  };

  return (
    <section
      ref={ref}
      id={id}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`gallery-spotlight-band relative overflow-hidden ${className}`}
    >
      <div aria-hidden="true" className="gallery-spotlight-glow pointer-events-none absolute inset-0" />
      <div className="relative z-10">{children}</div>
    </section>
  );
}
