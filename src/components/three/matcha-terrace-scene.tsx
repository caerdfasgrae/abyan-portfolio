"use client";

import { useEffect, useRef, useState } from "react";
import { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { MatchaTerraceFallback } from "./matcha-terrace-fallback";
import { createMatchaTerraceSurface } from "./matcha-terrace-shader";

interface MatchaTerraceSceneProps {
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

function positionStaticCamera(camera: PerspectiveCamera, aspect: number) {
  // Dual-axis frustum fit frames ~78% of the stage with generous feathered breathing room on all 4 sides.
  // Camera remains completely static during pointer & scroll events (zero vestibular motion).
  const vFovRad = (camera.fov * Math.PI) / 180;
  const tanHalfV = Math.tan(vFovRad * 0.5);
  const tanHalfH = tanHalfV * Math.max(0.55, aspect);

  const distForWidth = 2.75 / tanHalfH;
  const distForHeight = 2.15 / tanHalfV;
  const dist = Math.max(distForWidth, distForHeight);

  // Sculptural 3/4 isometric-oblique architectural angle (displays sweeping twin ridges + valley saddle)
  camera.position.set(dist * 0.36, dist * 0.58, dist * 0.72);
  camera.lookAt(0, 0.05, 0);
}

export function MatchaTerraceScene({ ariaLabel }: MatchaTerraceSceneProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const host = hostRef.current;
    if (!root || !host) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || !isWebGL2Supported()) {
      setFallbackMode(true);
      return;
    }

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const isConstrainedDevice =
      window.innerWidth < 768 ||
      (typeof navigator !== "undefined" &&
        typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 4);
    const maxDpr = isConstrainedDevice ? 1.0 : 1.5;

    const getSize = () => ({
      w: Math.max(240, root.clientWidth || 360),
      h: Math.max(220, root.clientHeight || 300),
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
    const camera = new PerspectiveCamera(32, init.w / init.h, 0.1, 60);
    positionStaticCamera(camera, init.w / init.h);

    const terrace = createMatchaTerraceSurface(scene, isDarkNow(), isConstrainedDevice);

    let pointerUvX = 0.5;
    let pointerUvY = 0.5;
    let pointerActive = false;
    let isVisible = true;
    let contextLost = false;
    let rafId = 0;
    let elapsed = 0;
    let lastTs = 0;

    const toStageUv = (clientX: number, clientY: number) => {
      const rect = root.getBoundingClientRect();
      const uvX = (clientX - rect.left) / Math.max(1, rect.width);
      const uvY = 1 - (clientY - rect.top) / Math.max(1, rect.height);
      return { uvX, uvY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const { uvX, uvY } = toStageUv(e.clientX, e.clientY);
      pointerUvX = uvX;
      pointerUvY = uvY;
      pointerActive = true;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const { uvX, uvY } = toStageUv(e.clientX, e.clientY);
      pointerUvX = uvX;
      pointerUvY = uvY;
      terrace.triggerRipple(uvX, uvY);
    };

    const handleResize = () => {
      const next = getSize();
      const aspect = next.w / next.h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(next.w, next.h, false);
      camera.aspect = aspect;
      positionStaticCamera(camera, aspect);
      camera.updateProjectionMatrix();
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
      setFallbackMode(true);
    };

    const themeObserver = new MutationObserver(() => {
      terrace.setTheme(isDarkNow());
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
    root.addEventListener("pointermove", handlePointerMove, { passive: true });
    root.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    root.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    const animate = (now: number) => {
      if (!isVisible || document.hidden || contextLost) return;
      rafId = requestAnimationFrame(animate);

      const dt = lastTs > 0 ? Math.min((now - lastTs) / 1000, 0.05) : 0.016;
      lastTs = now;
      elapsed += dt;

      terrace.update(dt, elapsed, pointerUvX, pointerUvY, pointerActive);
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      root.removeEventListener("pointermove", handlePointerMove);
      root.removeEventListener("pointerleave", handlePointerLeave);
      root.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("visibilitychange", handleVisibility);
      terrace.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={ariaLabel}
      className="no-print relative h-full w-full cursor-pointer select-none overflow-hidden"
    >
      {fallbackMode ? (
        <MatchaTerraceFallback />
      ) : (
        <div ref={hostRef} className="h-full w-full" />
      )}
    </div>
  );
}
