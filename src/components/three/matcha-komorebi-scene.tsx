"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  DirectionalLight,
  HemisphereLight,
  OrthographicCamera,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { createCalmBotanicalLeaves } from "./botanical-leaves";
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
        antialias: true,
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
    const darkInit = isDarkNow();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(init.w, init.h, false);
    renderer.setClearColor(0x000000, 0);
    renderer.autoClear = false;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    // Layer 1: Static OrthographicCamera for volumetric Komorebi sunbeams & valley mist
    const bgScene = new Scene();
    const orthoCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const atmosphere = createMatchaKomorebiAtmosphere(bgScene, init.w, init.h, darkInit);

    // Layer 2: 100% static PerspectiveCamera (zero camera sway) for 3D sculpted matcha tea leaves
    const fgScene = new Scene();
    const perspCamera = new PerspectiveCamera(38, init.w / init.h, 0.1, 30);
    perspCamera.position.set(0, 0, 7.6);

    const hemiLight = new HemisphereLight(
      darkInit ? 0xbce8cf : 0xf4f8ec,
      darkInit ? 0x10251c : 0x1d3f29,
      darkInit ? 1.4 : 1.55,
    );
    fgScene.add(hemiLight);

    const rimLight = new DirectionalLight(darkInit ? 0xc2f2d4 : 0xffecb8, darkInit ? 2.0 : 2.25);
    rimLight.position.set(5.5, 3.8, 5.2);
    fgScene.add(rimLight);

    const fillLight = new DirectionalLight(darkInit ? 0x89c4a6 : 0xdbf0e2, darkInit ? 0.95 : 1.05);
    fillLight.position.set(-4.5, 2.5, 5.8);
    fgScene.add(fillLight);

    const leaves = createCalmBotanicalLeaves(fgScene, darkInit);

    const applyLightingTheme = (isDark: boolean) => {
      hemiLight.color.setHex(isDark ? 0xbce8cf : 0xf4f8ec);
      hemiLight.groundColor.setHex(isDark ? 0x10251c : 0x1d3f29);
      hemiLight.intensity = isDark ? 1.4 : 1.55;
      rimLight.color.setHex(isDark ? 0xc2f2d4 : 0xffecb8);
      rimLight.intensity = isDark ? 2.0 : 2.25;
      fillLight.color.setHex(isDark ? 0x89c4a6 : 0xdbf0e2);
      fillLight.intensity = isDark ? 0.95 : 1.05;
    };

    let pointerUvX = 0.74;
    let pointerUvY = 0.56;
    let prevPointerUvX = 0.74;
    let prevPointerUvY = 0.56;
    let hasPrevPointer = false;
    let pointerVelX = 0;
    let pointerVelY = 0;
    let pointerActive = false;
    let currentAspect = init.w / init.h;
    let isVisible = true;
    let contextLost = false;
    let rafId = 0;
    let elapsed = 0;
    let lastTs = 0;

    const resetPointer = () => {
      pointerActive = false;
      hasPrevPointer = false;
      pointerVelX = 0;
      pointerVelY = 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = root.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) {
        resetPointer();
        return;
      }
      const nextUvX = (e.clientX - rect.left) / Math.max(1, rect.width);
      const nextUvY = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
      if (hasPrevPointer) {
        const dx = (nextUvX - prevPointerUvX) * 18;
        const dy = (nextUvY - prevPointerUvY) * 18;
        pointerVelX = Math.max(-1.6, Math.min(1.6, pointerVelX * 0.45 + dx * 0.55));
        pointerVelY = Math.max(-1.6, Math.min(1.6, pointerVelY * 0.45 + dy * 0.55));
      } else {
        hasPrevPointer = true;
      }
      prevPointerUvX = nextUvX;
      prevPointerUvY = nextUvY;
      pointerUvX = nextUvX;
      pointerUvY = nextUvY;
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
      currentAspect = next.w / next.h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(next.w, next.h, false);
      perspCamera.aspect = currentAspect;
      perspCamera.updateProjectionMatrix();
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
      const dark = isDarkNow();
      atmosphere.setTheme(dark);
      leaves.setTheme(dark);
      applyLightingTheme(dark);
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
    document.addEventListener("pointerleave", resetPointer);
    window.addEventListener("blur", resetPointer);
    document.addEventListener("visibilitychange", handleVisibility);

    const animate = (now: number) => {
      if (!isVisible || document.hidden || contextLost) return;
      rafId = requestAnimationFrame(animate);

      const dt = lastTs > 0 ? Math.min((now - lastTs) / 1000, 0.05) : 0.016;
      lastTs = now;
      elapsed += dt;

      const velDecay = Math.exp(-dt * 7.5);
      pointerVelX *= velDecay;
      pointerVelY *= velDecay;
      if (Math.abs(pointerVelX) < 0.002) pointerVelX = 0;
      if (Math.abs(pointerVelY) < 0.002) pointerVelY = 0;

      atmosphere.update(dt, elapsed, pointerUvX, pointerUvY, pointerActive);
      leaves.update(
        dt,
        elapsed,
        pointerUvX * 2 - 1,
        pointerUvY * 2 - 1,
        pointerActive,
        currentAspect,
        pointerVelX,
        pointerVelY,
      );

      renderer.clear();
      renderer.render(bgScene, orthoCamera);
      renderer.clearDepth();
      renderer.render(fgScene, perspCamera);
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
      document.removeEventListener("pointerleave", resetPointer);
      window.removeEventListener("blur", resetPointer);
      document.removeEventListener("visibilitychange", handleVisibility);
      atmosphere.dispose();
      leaves.dispose();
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
      <div className="absolute inset-0 bg-canvas/42 sm:bg-canvas/22 dark:bg-canvas/64 sm:dark:bg-canvas/54" />
      <div className="absolute inset-0 bg-gradient-to-r from-canvas/94 via-canvas/64 via-44% to-transparent dark:from-canvas/92 dark:via-canvas/58 dark:via-44% dark:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-canvas/38 via-transparent to-canvas/56 dark:to-canvas/58" />
      {!motionDisabled ? (
        <div ref={hostRef} className="absolute inset-0 z-10" />
      ) : null}
      {/* Post-canvas soft left-edge veil so drifting leaves stay serene behind Hero text & Proof Strip */}
      <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-canvas/72 via-canvas/28 via-36% to-transparent dark:from-canvas/68 dark:via-canvas/24 dark:via-36% dark:to-transparent" />
    </div>
  );
}
