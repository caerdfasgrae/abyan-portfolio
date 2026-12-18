"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createWindLeafSystem } from "./botanical-leaves";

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
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "default",
      });
    } catch {
      setMotionDisabled(true);
      return;
    }

    const getSize = () => ({
      w: Math.max(320, root.clientWidth || window.innerWidth),
      h: Math.max(280, root.clientHeight || 560),
    });

    const init = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(init.w, init.h, false);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    fgHost.innerHTML = "";
    fgHost.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, init.w / init.h, 0.1, 35);
    camera.position.set(0, 0, 8.6);

    scene.add(new THREE.HemisphereLight(0xf2f7ea, 0x1a3824, 1.45));
    const sunLight = new THREE.DirectionalLight(0xfff0c4, 2.0);
    sunLight.position.set(6.0, 3.2, 5.0);
    scene.add(sunLight);
    const fillLight = new THREE.DirectionalLight(0xd8efe0, 1.05);
    fillLight.position.set(-5.0, 3.5, 6.0);
    scene.add(fillLight);

    const leafSystem = createWindLeafSystem(scene);

    let pointerX = 0;
    let pointerY = 0;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let pointerVelX = 0;
    let pointerVelY = 0;
    let pointerInside = false;
    let isVisible = true;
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
        prevPointerX = nextX;
        prevPointerY = nextY;
        pointerInside = true;
      }
      pointerX = nextX;
      pointerY = nextY;
    };

    const handleResize = () => {
      const next = getSize();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(next.w, next.h, false);
      camera.aspect = next.w / next.h;
      camera.updateProjectionMatrix();
    };

    const handleVisibility = () => {
      if (document.hidden) cancelAnimationFrame(rafId);
      else if (isVisible) {
        lastTs = 0;
        rafId = requestAnimationFrame(animate);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        cancelAnimationFrame(rafId);
        if (isVisible && !document.hidden) {
          lastTs = 0;
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(root);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    const animate = (now: number) => {
      if (!isVisible || document.hidden) return;
      rafId = requestAnimationFrame(animate);

      const dt = lastTs > 0 ? Math.min((now - lastTs) / 1000, 0.05) : 0.016;
      lastTs = now;
      elapsed += dt;

      const rawVx = pointerInside ? (pointerX - prevPointerX) / Math.max(dt, 0.008) : 0;
      const rawVy = pointerInside ? (pointerY - prevPointerY) / Math.max(dt, 0.008) : 0;
      prevPointerX = pointerX;
      prevPointerY = pointerY;

      const velDamp = 1 - Math.exp(-dt * 12);
      pointerVelX += (THREE.MathUtils.clamp(rawVx, -6, 6) - pointerVelX) * velDamp;
      pointerVelY += (THREE.MathUtils.clamp(rawVy, -6, 6) - pointerVelY) * velDamp;

      leafSystem.update(
        dt,
        elapsed,
        pointerInside ? pointerX : 99,
        pointerInside ? pointerY : 99,
        pointerInside ? pointerVelX : 0,
        pointerInside ? pointerVelY : 0,
        0,
        camera.aspect,
      );
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);

      leafSystem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Layer 1: Softly veiled 2D Uji tea plantation strictly inside the Hero section */}
      <Image
        src="/scenes/matcha-valley.webp"
        alt={ariaLabel}
        fill
        priority
        sizes="(min-width: 1024px) calc(100vw - 276px), 100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-canvas/46 dark:bg-canvas/70" />
      <div className="absolute inset-0 bg-gradient-to-b from-canvas/76 via-canvas/44 to-canvas/12" />

      {/* Layer 2: Feather-light 3D wind-swept matcha leaves & cursor breeze wake strictly inside Hero */}
      {!motionDisabled ? (
        <div ref={fgHostRef} className="absolute inset-0 z-20" />
      ) : null}
    </div>
  );
}
