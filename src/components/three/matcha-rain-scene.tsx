"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createCurvedTeaLeafGeometry, createMidribGeometry } from "./tea-leaf-geometry";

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

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 310;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x132322, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x132322, 0.075);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 35);
    camera.position.set(0, 0.2, 6.4);

    // Warm botanical studio lighting
    const hemiLight = new THREE.HemisphereLight(0xd9f2e1, 0x0d1b1a, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7e6, 1.85);
    keyLight.position.set(4.5, 5.5, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8ad1a2, 1.15);
    rimLight.position.set(-4.0, -2.5, -3.0);
    scene.add(rimLight);

    // Shared geometries (disposed cleanly on unmount)
    const leafGeom = createCurvedTeaLeafGeometry(1.18, 0.46);
    const petalGeom = createCurvedTeaLeafGeometry(0.58, 0.42);
    const midribGeom = createMidribGeometry(1.12);

    const matchaMaterials = [
      new THREE.MeshStandardMaterial({
        color: 0x3f8459,
        roughness: 0.48,
        metalness: 0.04,
        side: THREE.DoubleSide,
      }),
      new THREE.MeshStandardMaterial({
        color: 0x62aa7a,
        roughness: 0.42,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
      new THREE.MeshStandardMaterial({
        color: 0x8ad1a2,
        roughness: 0.38,
        metalness: 0.04,
        side: THREE.DoubleSide,
      }),
      new THREE.MeshStandardMaterial({
        color: 0x2a6142,
        roughness: 0.55,
        metalness: 0.03,
        side: THREE.DoubleSide,
      }),
    ];

    const camelliaMaterial = new THREE.MeshStandardMaterial({
      color: 0xe697a8,
      roughness: 0.45,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    const veinMaterial = new THREE.LineBasicMaterial({
      color: 0xcbe9d4,
      transparent: true,
      opacity: 0.45,
    });

    interface FloatingLeaf {
      group: THREE.Group;
      baseX: number;
      baseY: number;
      baseZ: number;
      speed: number;
      phase: number;
      spinX: number;
      spinY: number;
      spinZ: number;
      driftAmp: number;
    }

    const leaves: FloatingLeaf[] = [];
    const totalItems = 18;

    for (let i = 0; i < totalItems; i++) {
      const isPetal = i === 4 || i === 13;
      const group = new THREE.Group();
      const mesh = new THREE.Mesh(
        isPetal ? petalGeom : leafGeom,
        isPetal
          ? camelliaMaterial
          : (matchaMaterials[i % matchaMaterials.length] ?? matchaMaterials[0]),
      );
      group.add(mesh);

      if (!isPetal) {
        const vein = new THREE.Line(midribGeom, veinMaterial);
        group.add(vein);
      }

      // Deterministic golden-angle spread across the frame so layout always looks composed
      const col = (i / (totalItems - 1)) * 2 - 1;
      const baseX = col * 3.8 + Math.sin(i * 2.3) * 0.65;
      const baseY = Math.cos(i * 1.9) * 1.35 + (i % 3 - 1) * 0.25;
      const baseZ = Math.sin(i * 1.37) * 2.1 - 0.5;
      const scale = isPetal ? 0.85 : 0.72 + ((i * 37) % 10) * 0.065;

      group.position.set(baseX, baseY, baseZ);
      group.scale.setScalar(scale);
      group.rotation.set(i * 0.7, i * 1.1, i * 0.5);
      scene.add(group);

      leaves.push({
        group,
        baseX,
        baseY,
        baseZ,
        speed: 0.45 + (i % 5) * 0.11,
        phase: i * 0.92,
        spinX: 0.22 + (i % 3) * 0.09,
        spinY: 0.35 + (i % 4) * 0.08,
        spinZ: 0.16 + (i % 3) * 0.07,
        driftAmp: 0.22 + (i % 4) * 0.08,
      });
    }

    // Fine ceremonial matcha dust motes catching light
    const moteCount = 72;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = ((i * 1.97) % 9.6) - 4.8;
      motePos[i * 3 + 1] = ((i * 1.13) % 4.2) - 2.1;
      motePos[i * 3 + 2] = ((i * 1.61) % 5.4) - 2.7;
    }
    const moteGeom = new THREE.BufferGeometry();
    moteGeom.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xb7e4c7,
      size: 0.055,
      transparent: true,
      opacity: 0.55,
    });
    const motes = new THREE.Points(moteGeom, moteMat);
    scene.add(motes);

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let isVisible = true;
    let rafId = 0;
    let elapsed = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };

    const handleResize = () => {
      const nextW = container.clientWidth || 560;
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
      elapsed += 0.012;

      smoothX += (pointerX - smoothX) * 0.045;
      smoothY += (pointerY - smoothY) * 0.045;

      camera.position.x = smoothX * 0.65;
      camera.position.y = 0.2 - smoothY * 0.4;
      camera.lookAt(0, 0, 0);

      for (const item of leaves) {
        const t = elapsed * item.speed + item.phase;
        item.group.position.x = item.baseX + Math.sin(t * 0.85) * item.driftAmp + smoothX * 0.35;
        item.group.position.y = item.baseY + Math.cos(t) * item.driftAmp - smoothY * 0.22;
        item.group.position.z = item.baseZ + Math.sin(t * 0.6) * 0.2;

        item.group.rotation.x = Math.sin(t * item.spinX) * 0.75 + smoothY * 0.35;
        item.group.rotation.y = t * item.spinY + smoothX * 0.5;
        item.group.rotation.z = Math.cos(t * item.spinZ) * 0.55;
      }

      motes.rotation.y = elapsed * 0.05 + smoothX * 0.15;
      motes.position.y = Math.sin(elapsed * 0.4) * 0.12;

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

      leafGeom.dispose();
      petalGeom.dispose();
      midribGeom.dispose();
      moteGeom.dispose();
      matchaMaterials.forEach((m) => m.dispose());
      camelliaMaterial.dispose();
      veinMaterial.dispose();
      moteMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl bg-stage text-stage-ink">
      {fallbackMode ? (
        <div className="flex h-[260px] flex-col items-center justify-center p-6 text-center sm:h-[300px]">
          <svg viewBox="0 0 260 120" className="h-28 w-64" aria-hidden="true">
            <path d="M55 82 C75 38, 128 28, 175 44 C150 86, 98 96, 55 82 Z" fill="#62AA7A" fillOpacity="0.82" />
            <path d="M58 81 C100 66, 140 55, 172 45" stroke="#CBE9D4" strokeWidth="1.2" fill="none" />
            <path d="M126 92 C142 62, 180 56, 212 66 C194 94, 156 102, 126 92 Z" fill="#8AD1A2" fillOpacity="0.7" />
            <circle cx="195" cy="36" r="6" fill="#F2A3B3" fillOpacity="0.85" />
          </svg>
          <p className="mt-2 font-mono text-xs text-stage-muted">{reducedLabel}</p>
        </div>
      ) : (
        <div
          ref={containerRef}
          aria-label={caption}
          className="h-[260px] w-full cursor-grab sm:h-[320px]"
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
