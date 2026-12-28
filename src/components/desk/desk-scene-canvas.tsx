"use client";

import { useEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping, Clock, Color, DirectionalLight, FogExp2,
  HemisphereLight, MathUtils, type Object3D, PerspectiveCamera,
  PointLight, Raycaster, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from "three";
import type { Locale } from "@/i18n";
import { DESK_PROPS, type DeskPropId } from "./desk-props";
import { createDeskScreenTextures } from "./desk-screen-textures";
import { createProceduralDeskScene } from "./desk-procedural-room";
import { loadOptionalDeskGlbBundles } from "./desk-glb-loader";

export interface DeskSceneCanvasProps {
  locale: Locale;
  isDark: boolean;
  lampOn: boolean;
  audioPlaying: boolean;
  selectedPropId: DeskPropId | null;
  resetToken: number;
  figurineNodToken: number;
  onSelectProp: (id: DeskPropId) => void;
  onHoverProp: (id: DeskPropId | null) => void;
  onModeFallback?: (fallback: boolean) => void;
}

const DEFAULT_TARGET = new Vector3(0, 0.92, -0.15);
const DEFAULT_AZ = 0.2;
const DEFAULT_POL = 1.24;
const DEFAULT_RAD = 4.15;
const MIN_AZ = MathUtils.degToRad(-32);
const MAX_AZ = MathUtils.degToRad(32);
const MIN_POL = MathUtils.degToRad(58);
const MAX_POL = MathUtils.degToRad(82);
const DARK_BG = new Color("#0d1816");
const LIGHT_BG = new Color("#e7ebe6");

const FALLBACK_COPY: Record<Locale, { title: string; body: string }> = {
  en: { title: "Calm Static Studio View", body: "Motion or WebGL2 is unavailable here. Use the Quick Prop Explorer below to inspect every project and artifact." },
  id: { title: "Tampilan Studio Statis", body: "Animasi atau WebGL2 tidak tersedia di perangkat ini. Gunakan Penjelajah Objek di bawah untuk melihat setiap proyek." },
  ja: { title: "静止スタジオビュー", body: "この環境ではモーションまたはWebGL2が無効です。下のクイックエクスプローラーから各アイテムを確認できます。" },
};

function findPropId(obj: Object3D | null): DeskPropId | null {
  for (let cur = obj; cur; cur = cur.parent) {
    const id = cur.userData?.propId;
    if (typeof id === "string" && id in DESK_PROPS) return id as DeskPropId;
  }
  return null;
}

function writeOrbitPos(az: number, pol: number, rad: number, tgt: Vector3, out: Vector3) {
  const sinP = Math.sin(pol);
  out.set(tgt.x + rad * sinP * Math.sin(az), tgt.y + rad * Math.cos(pol), tgt.z + rad * sinP * Math.cos(az));
}

export function DeskSceneCanvas(props: DeskSceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const triggerFallback = () => { setFallbackActive(true); propsRef.current.onModeFallback?.(true); };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let glOk = false;
    try { glOk = Boolean(document.createElement("canvas").getContext("webgl2", { powerPreference: "low-power" })); } catch { glOk = false; }
    if (reduced || !glOk) { triggerFallback(); return; }
    setFallbackActive(false);
    propsRef.current.onModeFallback?.(false);

    const constrained = window.innerWidth < 768 || (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4);
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: !constrained, alpha: false, powerPreference: "low-power" });
    } catch { triggerFallback(); return; }

    renderer.setPixelRatio(constrained ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:none;cursor:grab";
    canvas.setAttribute("aria-label", "Interactive 3D developer desk scene");
    container.appendChild(canvas);

    const scene = new Scene();
    const fog = new FogExp2(DARK_BG.getHex(), 0.068);
    scene.fog = fog;
    scene.background = DARK_BG.clone();
    const camera = new PerspectiveCamera(42, Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight), 0.1, 40);
    renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), false);

    const hemi = new HemisphereLight("#5c7a8c", "#182420", 0.65);
    const keyDir = new DirectionalLight("#9ab8d4", 0.9);
    keyDir.position.set(2.8, 3.8, -2.2);
    const rimDir = new DirectionalLight("#6f9982", 0.38);
    rimDir.position.set(-3.2, 2.1, 2.6);
    const lamp = new PointLight("#FFB96A", 3.2, 7.5, 1.6);
    lamp.position.set(-1.18, 1.68, -0.35);
    scene.add(hemi, keyDir, rimDir, lamp);

    const screens = createDeskScreenTextures(propsRef.current.isDark);
    const handles = createProceduralDeskScene(screens, propsRef.current.isDark);
    scene.add(handles.root);
    const cleanupGlb = loadOptionalDeskGlbBundles(handles.root, screens);

    const applyLighting = (dark: boolean, lampOn: boolean) => {
      const bg = dark ? DARK_BG : LIGHT_BG;
      if (scene.background instanceof Color) scene.background.copy(bg);
      else scene.background = bg.clone();
      fog.color.copy(bg);
      fog.density = dark ? 0.068 : 0.042;
      hemi.color.set(dark ? "#5c7a8c" : "#f7faf6");
      hemi.groundColor.set(dark ? "#182420" : "#a8b3a6");
      hemi.intensity = dark ? 0.65 : 1.18;
      keyDir.color.set(dark ? "#9ab8d4" : "#fff1d6");
      keyDir.intensity = dark ? 0.9 : 1.72;
      rimDir.color.set(dark ? "#6f9982" : "#c7d8cf");
      rimDir.intensity = dark ? 0.38 : 0.52;
      lamp.intensity = dark ? (lampOn ? 3.2 : 0.08) : lampOn ? 1.1 : 0.0;
      renderer.toneMappingExposure = dark ? 1.08 : 1.02;
      if (handles.windowRainMesh) handles.windowRainMesh.visible = dark;
      handles.setTheme(dark, lampOn);
    };
    applyLighting(propsRef.current.isDark, propsRef.current.lampOn);

    let az = DEFAULT_AZ, pol = DEFAULT_POL, rad = DEFAULT_RAD;
    const goalTarget = DEFAULT_TARGET.clone(), goalCam = new Vector3();
    const curTarget = DEFAULT_TARGET.clone(), curCam = new Vector3();
    let mode: "orbit" | "focus" = "orbit";
    writeOrbitPos(az, pol, rad, DEFAULT_TARGET, curCam);
    camera.position.copy(curCam);
    camera.lookAt(curTarget);

    let lastDark = propsRef.current.isDark, lastLamp = propsRef.current.lampOn;
    let lastSelected = propsRef.current.selectedPropId;
    let lastReset = propsRef.current.resetToken, lastNod = propsRef.current.figurineNodToken;
    let nodTimer = 0;

    const raycaster = new Raycaster();
    const ndc = new Vector2(-10, -10);
    let dragging = false, ptrId: number | null = null, prevX = 0, prevY = 0, travel = 0;
    let hovered: DeskPropId | null = null;

    const updateNdc = (cx: number, cy: number) => {
      const r = canvas.getBoundingClientRect();
      if (r.width && r.height) ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    };
    const pick = () => {
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(handles.interactiveRoots, true)[0];
      return hit ? findPropId(hit.object) : null;
    };
    const setHover = (next: DeskPropId | null) => {
      if (next !== hovered) { hovered = next; propsRef.current.onHoverProp(next); }
      if (!dragging) canvas.style.cursor = next ? "pointer" : "grab";
    };

    const onDown = (e: PointerEvent) => {
      dragging = true; ptrId = e.pointerId; prevX = e.clientX; prevY = e.clientY; travel = 0;
      canvas.setPointerCapture?.(e.pointerId); canvas.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      updateNdc(e.clientX, e.clientY);
      if (dragging && e.pointerId === ptrId) {
        const dx = e.clientX - prevX, dy = e.clientY - prevY;
        prevX = e.clientX; prevY = e.clientY; travel += Math.hypot(dx, dy);
        if (travel >= 6) { mode = "orbit"; goalTarget.copy(DEFAULT_TARGET); }
        az = MathUtils.clamp(az - dx * 0.0052, MIN_AZ, MAX_AZ);
        pol = MathUtils.clamp(pol - dy * 0.0044, MIN_POL, MAX_POL);
        return;
      }
      setHover(pick());
    };
    const onUp = (e: PointerEvent) => {
      const clicked = dragging && e.pointerId === ptrId && travel < 6;
      if (ptrId !== null) { try { canvas.releasePointerCapture?.(ptrId); } catch { /* noop */ } }
      dragging = false; ptrId = null;
      if (clicked) { updateNdc(e.clientX, e.clientY); const p = pick(); if (p) propsRef.current.onSelectProp(p); }
      setHover(pick());
    };
    const onLeave = () => { if (!dragging) setHover(null); };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault(); mode = "orbit"; rad = MathUtils.clamp(rad + e.deltaY * 0.0022, 2.25, 5.5);
    };
    const onContextLost = (e: Event) => { e.preventDefault(); triggerFallback(); };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("webglcontextlost", onContextLost);

    const resizeObs = new ResizeObserver(() => {
      const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
    });
    resizeObs.observe(container);

    let inView = true, visible = document.visibilityState === "visible", rafId: number | null = null, elapsed = 0;
    const clock = new Clock();

    const frame = () => {
      if (!inView || !visible) { rafId = null; return; }
      const dt = Math.min(clock.getDelta(), 0.05); elapsed += dt;
      const latest = propsRef.current;

      if (latest.isDark !== lastDark || latest.lampOn !== lastLamp) {
        lastDark = latest.isDark; lastLamp = latest.lampOn; applyLighting(lastDark, lastLamp);
      }
      if (latest.resetToken !== lastReset) {
        lastReset = latest.resetToken; mode = "orbit";
        az = DEFAULT_AZ; pol = DEFAULT_POL; rad = DEFAULT_RAD; goalTarget.copy(DEFAULT_TARGET);
      }
      if (latest.selectedPropId !== lastSelected) {
        lastSelected = latest.selectedPropId;
        if (lastSelected) {
          const s = DESK_PROPS[lastSelected]; mode = "focus";
          goalTarget.set(s.focusTarget[0], s.focusTarget[1], s.focusTarget[2]);
          goalCam.set(s.cameraPosition[0], s.cameraPosition[1], s.cameraPosition[2]);
        } else { mode = "orbit"; goalTarget.copy(DEFAULT_TARGET); }
      }
      if (latest.figurineNodToken !== lastNod) { lastNod = latest.figurineNodToken; nodTimer = 0.9; }

      const damp = 1 - Math.exp(-5.5 * dt);
      if (mode === "orbit") writeOrbitPos(az, pol, rad, goalTarget, goalCam);
      curTarget.lerp(goalTarget, damp); curCam.lerp(goalCam, damp);
      camera.position.copy(curCam); camera.lookAt(curTarget);

      if (latest.audioPlaying && handles.vinylDisc) handles.vinylDisc.rotation.y += dt * 1.65;
      if (handles.figurineGroup) {
        if (nodTimer > 0) {
          nodTimer = Math.max(0, nodTimer - dt);
          const p = 1 - nodTimer / 0.9;
          handles.figurineGroup.rotation.x = Math.sin(p * Math.PI * 3) * 0.16 * (1 - p);
        } else handles.figurineGroup.rotation.x = 0;
      }

      handles.steamUpdate(dt, elapsed);
      screens.update(elapsed, latest.isDark);
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(frame);
    };

    const startLoop = () => { if (rafId === null && inView && visible) { clock.getDelta(); rafId = window.requestAnimationFrame(frame); } };
    const io = new IntersectionObserver((entries) => { inView = entries[0] ? entries[0].isIntersecting : true; if (inView) startLoop(); }, { threshold: 0.05 });
    io.observe(container);
    const onVis = () => { visible = document.visibilityState === "visible"; if (visible) startLoop(); };
    document.addEventListener("visibilitychange", onVis);
    startLoop();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect(); resizeObs.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      cleanupGlb(); handles.dispose(); screens.dispose(); renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, []);

  const copy = FALLBACK_COPY[props.locale];
  return (
    <div ref={containerRef} className="relative h-full w-full min-h-[420px] select-none overflow-hidden">
      {fallbackActive ? (
        <div className="flex h-full min-h-[420px] w-full flex-col items-center justify-center border border-hairline bg-rail px-6 py-12 text-center" role="status">
          <p className="editorial-kicker mb-3">Phase 2 · Fallback</p>
          <h2 className="font-display text-2xl font-medium text-ink">{copy.title}</h2>
          <p className="mt-2 max-w-md text-sm text-muted">{copy.body}</p>
        </div>
      ) : null}
    </div>
  );
}
