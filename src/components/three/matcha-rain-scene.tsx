"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createWindLeafSystem } from "./botanical-leaves";
import { createHeroLivingCanvas } from "./hero-living-canvas";
import { createDewParticleField } from "./mist-reveal-shader";

interface MatchaRainSceneProps {
  ariaLabel: string;
}

function isWebGLSupported(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") || probe.getContext("webgl"));
  } catch {
    return false;
  }
}

export function MatchaRainScene({ ariaLabel }: MatchaRainSceneProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fgHostRef = useRef<HTMLDivElement | null>(null);
  const [motionDisabled, setMotionDisabled] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const fgHost = fgHostRef.current;
    if (!root || !fgHost) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || !isWebGLSupported()) {
      setMotionDisabled(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "default" });
    } catch {
      setMotionDisabled(true);
      return;
    }

    const getSize = () => ({
      w: Math.max(320, root.clientWidth || window.innerWidth),
      h: Math.max(280, root.clientHeight || 560),
    });

    const init = getSize();
    const initialAspect = init.w / init.h;
    const isDarkNow = () => document.documentElement.classList.contains("dark");

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(init.w, init.h, false);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    fgHost.innerHTML = "";
    fgHost.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, initialAspect, 0.1, 35);
    camera.position.set(0, 0, 8.6);

    scene.add(new THREE.HemisphereLight(0xf2f7ea, 0x1a3824, 1.45));
    const sunLight = new THREE.DirectionalLight(0xfff0c4, 2.0);
    sunLight.position.set(6.0, 3.2, 5.0);
    scene.add(sunLight);
    const fillLight = new THREE.DirectionalLight(0xd8efe0, 1.05);
    fillLight.position.set(-5.0, 3.5, 6.0);
    scene.add(fillLight);

    const darkInitial = isDarkNow();
    const livingCanvas = createHeroLivingCanvas(scene, init.w, init.h, darkInitial);
    const leafSystem = createWindLeafSystem(scene);
    const dewField = createDewParticleField(scene, leafSystem.bokehTexture, darkInitial);

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let prevSmoothX = 0;
    let prevSmoothY = 0;
    let pointerVelX = 0;
    let pointerVelY = 0;
    let pointerInside = false;
    let lastScrollY = window.scrollY;
    let scrollVel = 0;
    let scrollProgress = 0;
    let isVisible = true;
    let contextLost = false;
    let rafId = 0;
    let elapsed = 0;
    let lastTs = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) {
        pointerInside = false;
        return;
      }
      const nextX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const nextY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (!pointerInside) {
        smoothX = nextX;
        smoothY = nextY;
        prevSmoothX = nextX;
        prevSmoothY = nextY;
        pointerInside = true;
      }
      pointerX = nextX;
      pointerY = nextY;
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
      const ndcX = uvX * 2 - 1;
      const ndcY = (1 - uvY) * 2 - 1;
      livingCanvas.triggerRipple(uvX, uvY);
      dewField.triggerPulse(ndcX, ndcY, camera.aspect);
    };

    const handleScroll = () => {
      const y = window.scrollY;
      scrollVel = THREE.MathUtils.clamp(scrollVel + (y - lastScrollY) * 2.1, -1600, 1600);
      lastScrollY = y;
      scrollProgress = THREE.MathUtils.clamp(y / Math.max(320, root.clientHeight || window.innerHeight), 0, 1);
    };

    const handleResize = () => {
      const next = getSize();
      const aspect = next.w / next.h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(next.w, next.h, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      livingCanvas.resize(next.w, next.h);
    };

    const handleVisibility = () => {
      if (document.hidden) cancelAnimationFrame(rafId);
      else if (isVisible && !contextLost) {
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
      livingCanvas.setTheme(dark);
      dewField.setTheme(dark);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const observer = new IntersectionObserver(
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
    observer.observe(root);

    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    const animate = (now: number) => {
      if (!isVisible || document.hidden || contextLost) return;
      rafId = requestAnimationFrame(animate);

      const dt = lastTs > 0 ? Math.min((now - lastTs) / 1000, 0.05) : 0.016;
      lastTs = now;
      elapsed += dt;

      const ptrLerp = 1 - Math.exp(-dt * 14);
      smoothX += (pointerX - smoothX) * ptrLerp;
      smoothY += (pointerY - smoothY) * ptrLerp;

      const rawVx = pointerInside ? (smoothX - prevSmoothX) / Math.max(dt, 0.008) : 0;
      const rawVy = pointerInside ? (smoothY - prevSmoothY) / Math.max(dt, 0.008) : 0;
      prevSmoothX = smoothX;
      prevSmoothY = smoothY;

      const velDamp = 1 - Math.exp(-dt * 10);
      pointerVelX += (THREE.MathUtils.clamp(rawVx, -7, 7) - pointerVelX) * velDamp;
      pointerVelY += (THREE.MathUtils.clamp(rawVy, -7, 7) - pointerVelY) * velDamp;
      scrollVel *= Math.exp(-dt * 6.0);

      const camLerp = 1 - Math.exp(-dt * 5.5);
      const targetCamX = pointerInside ? smoothX * 0.24 : 0;
      const targetCamY = (pointerInside ? -smoothY * 0.14 : 0) - scrollProgress * 0.52;
      const targetCamZ = 8.6 - scrollProgress * 0.68;
      camera.position.x += (targetCamX - camera.position.x) * camLerp;
      camera.position.y += (targetCamY - camera.position.y) * camLerp;
      camera.position.z += (targetCamZ - camera.position.z) * camLerp;
      camera.lookAt(0, -scrollProgress * 0.22, 0);

      const px = pointerInside ? smoothX : 99;
      const py = pointerInside ? smoothY : 99;
      const pvx = pointerInside ? pointerVelX : 0;
      const pvy = pointerInside ? pointerVelY : 0;

      livingCanvas.update(dt, elapsed, smoothX * 0.5 + 0.5, 0.5 - smoothY * 0.5, pointerInside, pvx, pvy, scrollProgress);
      dewField.update(dt, elapsed, px, py, pvx, pvy, scrollVel, camera.aspect);
      leafSystem.update(dt, elapsed, px, py, pvx, pvy, scrollVel, camera.aspect);
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      themeObserver.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      livingCanvas.dispose();
      dewField.dispose();
      leafSystem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="no-print pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Instant SSR / LCP & reduced-motion fallback image */}
      <Image
        src="/scenes/matcha-valley.webp"
        alt={ariaLabel}
        fill
        priority
        sizes="(min-width: 1024px) calc(100vw - 276px), 100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-canvas/20 dark:bg-canvas/48" />
      <div className="absolute inset-0 bg-gradient-to-r from-canvas/84 via-canvas/42 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-canvas/48 via-transparent to-canvas/20" />
      {!motionDisabled ? <div ref={fgHostRef} className="absolute inset-0 z-10" /> : null}
    </div>
  );
}
