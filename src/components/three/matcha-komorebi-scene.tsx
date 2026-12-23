"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { OrthographicCamera, Scene, WebGLRenderer } from "three";
import { createMatchaKomorebiAtmosphere } from "./matcha-komorebi-shader";

interface MatchaKomorebiSceneProps {
  ariaLabel: string;
}

function isWebGL2Supported(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2"));
  } catch {
    return false;
  }
}

export function MatchaKomorebiScene({ ariaLabel }: MatchaKomorebiSceneProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [motionDisabled, setMotionDisabled] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const host = hostRef.current;
    if (!root || !host) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || !isWebGL2Supported()) {
      setMotionDisabled(true);
      return;
    }

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setMotionDisabled(true);
      return;
    }

    const isConstrainedDevice =
      window.innerWidth < 768 ||
      (typeof navigator !== "undefined" &&
        typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 4);
    const maxDpr = isConstrainedDevice ? 1.0 : 1.5;

    const getSize = () => ({
      w: Math.max(320, root.clientWidth || window.innerWidth),
      h: Math.max(280, root.clientHeight || 560),
    });

    const init = getSize();
    const isDarkNow = () => document.documentElement.classList.contains("dark");

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(init.w, init.h, false);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    // 100% static orthographic camera — zero perspective sway or zoom conflict
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const atmosphere = createMatchaKomorebiAtmosphere(
      scene,
      init.w,
      init.h,
      isDarkNow(),
    );

    let pointerUvX = 0.74;
    let pointerUvY = 0.56;
    let pointerActive = false;
    let isVisible = true;
    let contextLost = false;
    let rafId = 0;
    let elapsed = 0;
    let lastTs = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = root.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) {
        pointerActive = false;
        return;
      }
      pointerUvX = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointerUvY = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
      pointerActive = true;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, [role='button']")) return;
      const rect = root.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) return;

      const uvX = (e.clientX - rect.left) / Math.max(1, rect.width);
      const uvY = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
      atmosphere.triggerLightPulse(uvX, uvY);
    };

    const handleResize = () => {
      const next = getSize();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(next.w, next.h, false);
      atmosphere.resize(next.w, next.h);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (isVisible && !contextLost) {
        lastTs = 0;
        rafId = requestAnimationFrame(animate);
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(rafId);
      setMotionDisabled(true);
    };

    const themeObserver = new MutationObserver(() => {
      atmosphere.setTheme(isDarkNow());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        cancelAnimationFrame(rafId);
        if (isVisible && !document.hidden && !contextLost) {
          lastTs = 0;
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(root);

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(root);

    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    const animate = (now: number) => {
      if (!isVisible || document.hidden || contextLost) return;
      rafId = requestAnimationFrame(animate);

      const dt = lastTs > 0 ? Math.min((now - lastTs) / 1000, 0.05) : 0.016;
      lastTs = now;
      elapsed += dt;

      atmosphere.update(dt, elapsed, pointerUvX, pointerUvY, pointerActive);
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("visibilitychange", handleVisibility);
      atmosphere.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* 100% Geometrically Still Full-Bleed Ciwidey Matcha Valley Backdrop */}
      <Image
        src="/scenes/matcha-valley.webp"
        alt={ariaLabel}
        fill
        priority
        sizes="(min-width: 1024px) calc(100vw - 276px), 100vw"
        className="object-cover"
      />
      {/* Theme mood grading & left-column AAA typography readability veil */}
      <div className="absolute inset-0 bg-canvas/20 dark:bg-canvas/58" />
      <div className="absolute inset-0 bg-gradient-to-r from-canvas/88 via-canvas/48 to-transparent dark:from-canvas/90 dark:via-canvas/56 dark:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-canvas/40 via-transparent to-canvas/20" />
      {!motionDisabled ? (
        <div ref={hostRef} className="absolute inset-0 z-10" />
      ) : null}
    </div>
  );
}
