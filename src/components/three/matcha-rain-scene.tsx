"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface MatchaRainSceneProps {
  caption: string;
  hint: string;
  reducedLabel: string;
}

export function MatchaRainScene({
  caption,
  hint,
  reducedLabel,
}: MatchaRainSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setFallbackMode(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 310;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x132322, 1);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x132322, 0.085);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    camera.position.set(0, 3.1, 6.2);
    camera.lookAt(0, -0.25, 0);

    // 1. Sculptural 3D undulating rain-pond wireframe mesh
    const pondGeometry = new THREE.PlaneGeometry(11.5, 8.5, 42, 30);
    pondGeometry.rotateX(-Math.PI / 2);
    const pondMaterial = new THREE.MeshBasicMaterial({
      color: 0x3a6f52,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const pondMesh = new THREE.Mesh(pondGeometry, pondMaterial);
    pondMesh.position.y = -0.55;
    scene.add(pondMesh);

    const basePositions = new Float32Array(
      (pondGeometry.attributes.position as THREE.BufferAttribute).array.length,
    );
    basePositions.set(
      (pondGeometry.attributes.position as THREE.BufferAttribute).array as Float32Array,
    );

    // 2. Concentric raindrop ripple rings (2 matcha + 1 Tsubaki camellia rose)
    const ringConfigs = [
      { x: -1.5, z: 0.4, phase: 0.0, color: 0x8ad1a2 },
      { x: 1.4, z: -0.6, phase: 0.34, color: 0x8ad1a2 },
      { x: 0.1, z: 1.1, phase: 0.67, color: 0xf2a3b3 },
    ];
    const ringGeometries: THREE.RingGeometry[] = [];
    const ringMaterials: THREE.MeshBasicMaterial[] = [];
    const ringMeshes: THREE.Mesh[] = [];

    for (const cfg of ringConfigs) {
      const rg = new THREE.RingGeometry(0.18, 0.215, 48);
      rg.rotateX(-Math.PI / 2);
      const rm = new THREE.MeshBasicMaterial({
        color: cfg.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(rg, rm);
      mesh.position.set(cfg.x, -0.35, cfg.z);
      scene.add(mesh);
      ringGeometries.push(rg);
      ringMaterials.push(rm);
      ringMeshes.push(mesh);
    }

    // 3. Soft drifting mist particles above the moss pond
    const moteCount = 68;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = ((i * 1.73) % 10) - 5;
      motePos[i * 3 + 1] = ((i * 0.61) % 2.4) - 0.1;
      motePos[i * 3 + 2] = ((i * 2.19) % 7) - 3.5;
    }
    const moteGeometry = new THREE.BufferGeometry();
    moteGeometry.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const moteMaterial = new THREE.PointsMaterial({
      color: 0xd9eee0,
      size: 0.06,
      transparent: true,
      opacity: 0.72,
    });
    const motes = new THREE.Points(moteGeometry, moteMaterial);
    scene.add(motes);

    let pointerX = 0;
    let pointerY = 0;
    let isVisible = true;
    let rafId = 0;
    let elapsed = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };

    const handleResize = () => {
      const nextW = container.clientWidth || 540;
      const nextH = container.clientHeight || 310;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (isVisible) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && !document.hidden) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(animate);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(container);

    container.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    const animate = () => {
      if (!isVisible || document.hidden) return;
      elapsed += 0.014;

      // Gentle camera parallax obeying cursor without disorientation
      camera.position.x += (pointerX * 0.75 - camera.position.x) * 0.04;
      camera.position.y += (3.1 - pointerY * 0.35 - camera.position.y) * 0.04;
      camera.lookAt(0, -0.35, 0);

      // Update rain-pond wave elevation
      const posAttr = pondGeometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePositions[i] ?? 0;
        const bz = basePositions[i + 2] ?? 0;
        const dist = Math.hypot(bx - pointerX * 2.1, bz - pointerY * 1.4);
        arr[i + 1] =
          Math.sin(bx * 0.75 + elapsed * 1.2) * 0.14 +
          Math.cos(bz * 0.85 - elapsed * 0.9) * 0.12 +
          Math.sin(dist * 1.8 - elapsed * 2.6) * 0.07;
      }
      posAttr.needsUpdate = true;

      // Expand & fade concentric raindrop ripples
      ringConfigs.forEach((cfg, idx) => {
        const prog = (elapsed * 0.28 + cfg.phase) % 1;
        const mesh = ringMeshes[idx];
        const mat = ringMaterials[idx];
        if (mesh && mat) {
          const s = 0.7 + prog * 6.2;
          mesh.scale.set(s, s, 1);
          mesh.position.x = cfg.x + pointerX * 0.35;
          mesh.position.z = cfg.z + pointerY * 0.25;
          mat.opacity = (1 - prog) * 0.85;
        }
      });

      motes.rotation.y = elapsed * 0.06;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);

      pondGeometry.dispose();
      pondMaterial.dispose();
      moteGeometry.dispose();
      moteMaterial.dispose();
      ringGeometries.forEach((g) => g.dispose());
      ringMaterials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl bg-stage text-stage-ink">
      {fallbackMode ? (
        <div className="flex h-[260px] flex-col items-center justify-center p-6 text-center sm:h-[300px]">
          <svg
            viewBox="0 0 260 120"
            className="h-28 w-64"
            aria-hidden="true"
          >
            <ellipse cx="130" cy="64" rx="104" ry="34" fill="none" stroke="#8AD1A2" strokeOpacity="0.45" strokeWidth="1.2" />
            <ellipse cx="130" cy="64" rx="68" ry="22" fill="none" stroke="#8AD1A2" strokeOpacity="0.7" strokeWidth="1.4" />
            <ellipse cx="130" cy="64" rx="34" ry="11" fill="none" stroke="#F2A3B3" strokeOpacity="0.85" strokeWidth="1.5" />
          </svg>
          <p className="mt-2 font-mono text-xs text-stage-muted">{reducedLabel}</p>
        </div>
      ) : (
        <div
          ref={containerRef}
          aria-label={caption}
          className="h-[260px] w-full cursor-crosshair sm:h-[310px]"
        />
      )}

      <div className="flex items-center justify-between gap-3 border-t border-stage-hairline px-4 py-2.5 font-mono text-[11px] text-stage-muted">
        <span className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-stage-matcha" aria-hidden="true" />
          <span>{caption}</span>
        </span>
        <span className="hidden sm:inline">{hint}</span>
      </div>
    </div>
  );
}
