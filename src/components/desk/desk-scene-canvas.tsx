"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping, BoxGeometry, Clock, Color, DirectionalLight, FogExp2,
  HemisphereLight, MathUtils, Mesh, MeshBasicMaterial, type Object3D,
  PCFSoftShadowMap, PerspectiveCamera, PMREMGenerator, PointLight, Raycaster,
  Scene, SpotLight, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from "three";
import type { Locale } from "@/i18n";
import { DESK_PROPS, type DeskPropId } from "./desk-props";
import { createDeskScreenTextures } from "./desk-screen-textures";
import { createProceduralDeskScene } from "./desk-procedural-room";
import { loadOptionalDeskGlbBundles } from "./desk-glb-loader";

export type DeskCameraPreset = "overview" | "workspace" | "lofi" | "window";
export interface DeskSceneCanvasProps {
  locale: Locale; isDark: boolean; lampOn: boolean; rainEnabled: boolean; audioPlaying: boolean;
  selectedPropId: DeskPropId | null; cameraPreset: DeskCameraPreset;
  focusOffsetMode?: "drawer" | "center";
  resetToken: number; figurineNodToken: number;
  onSelectProp: (id: DeskPropId) => void; onHoverProp: (id: DeskPropId | null) => void;
  onModeFallback?: (fallback: boolean) => void;
  onFirstInteraction?: () => void; onLoadProgress?: (pct: number) => void;
}

const PRESETS: Record<DeskCameraPreset, { az: number; pol: number; rad: number; tgt: [number, number, number] }> = {
  overview: { az: 0.12, pol: 1.18, rad: 1.78, tgt: [0.0, 0.25, -0.08] },
  workspace: { az: -0.06, pol: 1.13, rad: 1.16, tgt: [0.04, 0.18, -0.02] },
  lofi: { az: -0.34, pol: 1.16, rad: 1.08, tgt: [-0.42, 0.12, -0.02] },
  window: { az: 0.14, pol: 1.38, rad: 1.18, tgt: [0.0, 0.52, -0.36] },
};
const MIN_AZ = MathUtils.degToRad(-32), MAX_AZ = MathUtils.degToRad(32), MIN_POL = MathUtils.degToRad(58), MAX_POL = MathUtils.degToRad(82);
const THEME_LIGHT = {
  dark: { bg: new Color("#121518"), sky: new Color("#7A99C2"), gnd: new Color("#26221e"), key: new Color("#7A99C2"), rim: new Color("#8ea4bc"), fog: 0.052, hemi: 0.56, keyI: 0.92, rimI: 0.42, lampOn: 4.35, mon: 0.46, lantern: 0.95, exp: 1.05, env: 0.48 },
  light: { bg: new Color("#E9E7E1"), sky: new Color("#EEF3F8"), gnd: new Color("#E6DDD0"), key: new Color("#EEF3F8"), rim: new Color("#d8e0e6"), fog: 0.028, hemi: 1.08, keyI: 1.75, rimI: 0.34, lampOn: 1.2, mon: 0.08, lantern: 0.06, exp: 0.98, env: 0.78 },
};
const FALLBACK_COPY: Record<Locale, { title: string; body: string }> = {
  en: { title: "Calm Static Studio View", body: "Motion or WebGL2 is unavailable here. Use the controls below to inspect every project and artifact." },
  id: { title: "Tampilan Studio Statis", body: "Animasi atau WebGL2 tidak tersedia di perangkat ini. Gunakan kontrol di bawah untuk melihat setiap proyek." },
  ja: { title: "静止スタジオビュー", body: "この環境ではモーションまたはWebGL2が無効です。下の操作バーから各作品をご確認いただけます。" },
};
const ENV_PANELS = [
  [0.18, 2.2, 2.2, -2.5, 1.35, -0.9, "#ffb86b", 2.1],
  [3.8, 2.2, 0.18, 0.4, 1.9, -3.4, "#8fa9c4", 1.65],
  [6.0, 0.18, 6.0, 0, -2.4, 0, "#2b241f", 0.85],
  [5.0, 0.18, 4.0, 0, 3.2, 0.8, "#e6e1d7", 0.8],
] as const;
const NO_LIFT_IDS = new Set<DeskPropId>(["DESK_WINDOW_VALLEY", "DESK_LAMP_WARM", "DESK_FIGURINE_ARISU"]);

function findPropId(obj: Object3D | null): DeskPropId | null {
  for (let cur = obj; cur; cur = cur.parent) { const id = cur.userData?.propId; if (typeof id === "string" && id in DESK_PROPS) return id as DeskPropId; }
  return null;
}
function findPropRoot(roots: Object3D[], id: DeskPropId | null): Object3D | null {
  return id ? (roots.find((r) => r.userData?.propId === id) ?? null) : null;
}
function writeOrbitPos(az: number, pol: number, rad: number, tgt: Vector3, out: Vector3) {
  const s = Math.sin(pol); out.set(tgt.x + rad * s * Math.sin(az), tgt.y + rad * Math.cos(pol), tgt.z + rad * s * Math.cos(az));
}
function bakeStudioEnvironment(renderer: WebGLRenderer) {
  const pmrem = new PMREMGenerator(renderer), envScene = new Scene();
  envScene.background = new Color("#121518");
  const geos: BoxGeometry[] = [], mats: MeshBasicMaterial[] = [];
  for (const [w, h, d, x, y, z, hex, gain] of ENV_PANELS) {
    const g = new BoxGeometry(w, h, d), m = new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(gain) }), mesh = new Mesh(g, m);
    mesh.position.set(x, y, z); envScene.add(mesh); geos.push(g); mats.push(m);
  }
  const envRT = pmrem.fromScene(envScene, 0.04);
  return { texture: envRT.texture, dispose: () => { envRT.dispose(); pmrem.dispose(); geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); } };
}
function createCinemaRig(scene: Scene, res: number) {
  const lamp = new SpotLight("#FFB86B", 4.35, 2.8, Math.PI * 0.36, 0.72, 1.6);
  lamp.position.set(-0.46, 0.29, -0.22); lamp.target.position.set(-0.2, 0, 0.02);
  lamp.castShadow = true; lamp.shadow.mapSize.set(res, res); lamp.shadow.bias = -0.0005; lamp.shadow.normalBias = 0.016;
  Object.assign(lamp.shadow.camera, { near: 0.08, far: 2.8 });
  const key = new DirectionalLight("#7A99C2", 0.92);
  key.position.set(0.55, 1.3, -1.75); key.target.position.set(0, 0.06, 0);
  key.castShadow = true; key.shadow.mapSize.set(res, res); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.016;
  Object.assign(key.shadow.camera, { left: -1.3, right: 1.3, top: 1.1, bottom: -1.1, near: 0.2, far: 5.5 });
  const rim = new DirectionalLight("#8ea4bc", 0.42);
  rim.position.set(-1.6, 1.35, 1.4); rim.target.position.set(0, 0.12, -0.08);
  const monitor = new PointLight("#7fa67e", 0.46, 1.0, 2); monitor.position.set(-0.08, 0.24, 0.06);
  const lantern = new PointLight("#ffb86b", 0.95, 2.3, 1.8); lantern.position.set(0.76, 0.78, -0.18);
  const hemi = new HemisphereLight("#7A99C2", "#26221e", 0.56);
  scene.add(hemi, key, key.target, rim, rim.target, lamp, lamp.target, monitor, lantern);
  return { lamp, key, rim, monitor, lantern, hemi };
}

export function DeskSceneCanvas(props: DeskSceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const tooltipTextRef = useRef<HTMLSpanElement | null>(null);
  const propsRef = useRef(props); propsRef.current = props;
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = containerRef.current; if (!container) return;
    const triggerFallback = () => { setFallbackActive(true); propsRef.current.onModeFallback?.(true); propsRef.current.onLoadProgress?.(100); };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let glOk = false;
    try { glOk = Boolean(document.createElement("canvas").getContext("webgl2", { powerPreference: "low-power" })); } catch { glOk = false; }
    if (reduced || !glOk) { triggerFallback(); return; }
    setFallbackActive(false); propsRef.current.onModeFallback?.(false);
    propsRef.current.onLoadProgress?.(20);

    const constrained = window.innerWidth < 768 || (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4);
    let renderer: WebGLRenderer;
    try { renderer = new WebGLRenderer({ antialias: !constrained, alpha: false, powerPreference: "low-power" }); } catch { triggerFallback(); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, constrained ? 1.25 : 1.5));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
    renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping;
    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:none;cursor:grab";
    canvas.setAttribute(
      "aria-label",
      propsRef.current.locale === "ja"
        ? "インタラクティブ3Dデスクシーン"
        : propsRef.current.locale === "id"
          ? "Meja kerja 3D interaktif"
          : "Interactive 3D developer desk scene",
    );
    container.appendChild(canvas);
    propsRef.current.onLoadProgress?.(45);

    const scene = new Scene(), studioEnv = bakeStudioEnvironment(renderer);
    scene.environment = studioEnv.texture;
    const bgColor = (propsRef.current.isDark ? THEME_LIGHT.dark.bg : THEME_LIGHT.light.bg).clone();
    const fog = new FogExp2(bgColor.getHex(), propsRef.current.isDark ? THEME_LIGHT.dark.fog : THEME_LIGHT.light.fog);
    scene.fog = fog; scene.background = bgColor;
    const camera = new PerspectiveCamera(37, Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight), 0.08, 25);
    renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), false);

    const rig = createCinemaRig(scene, constrained ? 512 : 1024);
    const screens = createDeskScreenTextures(propsRef.current.isDark);
    const handles = createProceduralDeskScene(screens, propsRef.current.isDark);
    scene.add(handles.root);
    propsRef.current.onLoadProgress?.(70);
    const cleanupGlb = loadOptionalDeskGlbBundles(handles.root, screens);
    const figBaseY = handles.figurineGroup ? handles.figurineGroup.position.y : 0;
    const baseTransforms = new Map<DeskPropId, { y: number; sx: number; sy: number; sz: number }>();
    for (const r of handles.interactiveRoots) {
      const id = findPropId(r);
      if (id && !NO_LIFT_IDS.has(id)) baseTransforms.set(id, { y: r.position.y, sx: r.scale.x, sy: r.scale.y, sz: r.scale.z });
    }

    const lerpLights = (dark: boolean, lampOn: boolean, a: number, aLamp: number) => {
      const t = dark ? THEME_LIGHT.dark : THEME_LIGHT.light;
      bgColor.lerp(t.bg, a); fog.color.copy(bgColor); fog.density = MathUtils.lerp(fog.density, t.fog, a);
      rig.hemi.color.lerp(t.sky, a); rig.hemi.groundColor.lerp(t.gnd, a); rig.hemi.intensity = MathUtils.lerp(rig.hemi.intensity, t.hemi, a);
      rig.key.color.lerp(t.key, a); rig.key.intensity = MathUtils.lerp(rig.key.intensity, t.keyI, a);
      rig.rim.color.lerp(t.rim, a); rig.rim.intensity = MathUtils.lerp(rig.rim.intensity, t.rimI, a);
      rig.lamp.intensity = MathUtils.lerp(rig.lamp.intensity, lampOn ? t.lampOn : 0, aLamp);
      rig.monitor.intensity = MathUtils.lerp(rig.monitor.intensity, t.mon, a); rig.lantern.intensity = MathUtils.lerp(rig.lantern.intensity, t.lantern, a);
      renderer.toneMappingExposure = MathUtils.lerp(renderer.toneMappingExposure, t.exp, a);
      scene.environmentIntensity = MathUtils.lerp(scene.environmentIntensity, t.env, a);
    };
    handles.setTheme(propsRef.current.isDark, propsRef.current.lampOn, propsRef.current.rainEnabled);
    lerpLights(propsRef.current.isDark, propsRef.current.lampOn, 1, 1);

    const initP = PRESETS[propsRef.current.cameraPreset];
    let az = initP.az, pol = initP.pol, rad = initP.rad, mode: "orbit" | "focus" = "orbit";
    const presetTarget = new Vector3(initP.tgt[0], initP.tgt[1], initP.tgt[2]);
    const goalTarget = presetTarget.clone(), goalCam = new Vector3(), curTarget = presetTarget.clone(), curCam = new Vector3();
    const fwd = new Vector3(), right = new Vector3(), worldUp = new Vector3(0, 1, 0);
    writeOrbitPos(az, pol, rad + 0.34, presetTarget, curCam);
    camera.position.copy(curCam); camera.lookAt(curTarget);
    propsRef.current.onLoadProgress?.(90);

    let lastDark = propsRef.current.isDark, lastLamp = propsRef.current.lampOn, lastRain = propsRef.current.rainEnabled;
    let lastPreset = propsRef.current.cameraPreset, lastSelected: DeskPropId | null = null, lastOffsetMode = propsRef.current.focusOffsetMode ?? "drawer";
    let lastReset = propsRef.current.resetToken, lastNod = propsRef.current.figurineNodToken, nodTimer = 0, interacted = false;
    const raycaster = new Raycaster(), ndc = new Vector2(-10, -10), projVec = new Vector3();
    let dragging = false, ptrId: number | null = null, prevX = 0, prevY = 0, travel = 0, hovered: DeskPropId | null = null;
    let pointerIsMouse = false, ptrNormX = 0, ptrNormY = 0, parAz = 0, parPol = 0;
    let ringOp = 0, tipOp = 0, tipX = -999, tipY = -999, lastTipText = "", firstFrameDone = false;

    const markInteracted = () => { if (!interacted) { interacted = true; propsRef.current.onFirstInteraction?.(); } };
    const applyFocusGoal = (id: DeskPropId, offsetMode: "drawer" | "center") => {
      const s = DESK_PROPS[id]; mode = "focus";
      goalTarget.set(s.focusTarget[0], s.focusTarget[1], s.focusTarget[2]);
      goalCam.set(s.cameraPosition[0], s.cameraPosition[1], s.cameraPosition[2]);
      if (offsetMode === "drawer") {
        fwd.subVectors(goalTarget, goalCam); const d = Math.max(0.35, fwd.length()); fwd.normalize();
        if (window.innerWidth >= 768) {
          right.crossVectors(fwd, worldUp).normalize();
          goalTarget.addScaledVector(right, d * 0.22); goalCam.addScaledVector(right, d * 0.08);
        } else { goalTarget.y -= d * 0.14; }
      }
    };
    const updateNdc = (cx: number, cy: number) => {
      const r = canvas.getBoundingClientRect(); if (r.width && r.height) ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    };
    const pick = () => { raycaster.setFromCamera(ndc, camera); const hit = raycaster.intersectObjects(handles.interactiveRoots, true)[0]; return hit ? findPropId(hit.object) : null; };
    const setHover = (next: DeskPropId | null) => { if (next !== hovered) { hovered = next; propsRef.current.onHoverProp(next); } if (!dragging) canvas.style.cursor = next ? "pointer" : "grab"; };
    const ac = new AbortController(), sig = { signal: ac.signal };
    canvas.addEventListener("pointerdown", (e) => {
      pointerIsMouse = e.pointerType === "mouse"; dragging = true; ptrId = e.pointerId; prevX = e.clientX; prevY = e.clientY; travel = 0;
      canvas.setPointerCapture?.(e.pointerId); canvas.style.cursor = "grabbing";
    }, sig);
    canvas.addEventListener("pointermove", (e) => {
      pointerIsMouse = e.pointerType === "mouse"; updateNdc(e.clientX, e.clientY);
      if (pointerIsMouse) { ptrNormX = MathUtils.clamp(ndc.x, -1, 1); ptrNormY = MathUtils.clamp(ndc.y, -1, 1); }
      if (dragging && e.pointerId === ptrId) {
        const dx = e.clientX - prevX, dy = e.clientY - prevY; prevX = e.clientX; prevY = e.clientY; travel += Math.hypot(dx, dy);
        if (travel >= 6) { mode = "orbit"; goalTarget.copy(presetTarget); markInteracted(); }
        az = MathUtils.clamp(az - dx * 0.0046, MIN_AZ, MAX_AZ); pol = MathUtils.clamp(pol - dy * 0.0038, MIN_POL, MAX_POL); return;
      }
      if (pointerIsMouse) setHover(pick());
    }, sig);
    const onUp = (e: PointerEvent) => {
      const clicked = dragging && e.pointerId === ptrId && travel < 6;
      if (ptrId !== null) { try { canvas.releasePointerCapture?.(ptrId); } catch { /* noop */ } }
      dragging = false; ptrId = null;
      if (clicked) { updateNdc(e.clientX, e.clientY); const p = pick(); if (p) { markInteracted(); propsRef.current.onSelectProp(p); } }
      setHover(pointerIsMouse ? pick() : null);
    };
    canvas.addEventListener("pointerup", onUp, sig); canvas.addEventListener("pointercancel", onUp, sig);
    canvas.addEventListener("pointerleave", () => { ptrNormX = 0; ptrNormY = 0; if (!dragging) setHover(null); }, sig);
    canvas.addEventListener("wheel", (e) => { e.preventDefault(); mode = "orbit"; goalTarget.copy(presetTarget); markInteracted(); rad = MathUtils.clamp(rad + e.deltaY * 0.0014, 0.85, 2.35); }, { passive: false, signal: ac.signal });
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); triggerFallback(); }, sig);
    const resizeObs = new ResizeObserver(() => {
      const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
      if (lastSelected) applyFocusGoal(lastSelected, lastOffsetMode);
    });
    resizeObs.observe(container);

    let inView = true, visible = document.visibilityState === "visible", rafId: number | null = null, elapsed = 0;
    const clock = new Clock();
    const frame = () => {
      if (!inView || !visible) { rafId = null; return; }
      const dt = Math.min(clock.getDelta(), 0.05); elapsed += dt;
      const latest = propsRef.current;
      const curOffset = latest.focusOffsetMode ?? "drawer";
      if (latest.isDark !== lastDark || latest.lampOn !== lastLamp || latest.rainEnabled !== lastRain) {
        lastDark = latest.isDark; lastLamp = latest.lampOn; lastRain = latest.rainEnabled;
        handles.setTheme(lastDark, lastLamp, lastRain);
      }
      if (latest.resetToken !== lastReset || latest.cameraPreset !== lastPreset) {
        lastReset = latest.resetToken; lastPreset = latest.cameraPreset;
        const p = PRESETS[lastPreset]; az = p.az; pol = p.pol; rad = p.rad; presetTarget.set(p.tgt[0], p.tgt[1], p.tgt[2]); mode = "orbit"; goalTarget.copy(presetTarget);
      }
      if (latest.selectedPropId !== lastSelected || curOffset !== lastOffsetMode) {
        lastSelected = latest.selectedPropId; lastOffsetMode = curOffset;
        if (lastSelected) applyFocusGoal(lastSelected, curOffset);
        else { mode = "orbit"; goalTarget.copy(presetTarget); }
      }
      if (latest.figurineNodToken !== lastNod) { lastNod = latest.figurineNodToken; nodTimer = 0.9; }

      lerpLights(lastDark, lastLamp, 1 - Math.exp(-4.2 * dt), 1 - Math.exp(-15 * dt));
      const idlePar = mode === "orbit" && !dragging && pointerIsMouse, pd = 1 - Math.exp(-4.5 * dt);
      parAz = MathUtils.lerp(parAz, idlePar ? -ptrNormX * 0.022 : 0, pd); parPol = MathUtils.lerp(parPol, idlePar ? -ptrNormY * 0.014 : 0, pd);
      if (mode === "orbit") writeOrbitPos(az + parAz, MathUtils.clamp(pol + parPol, MIN_POL - 0.02, MAX_POL + 0.02), rad, goalTarget, goalCam);
      const damp = 1 - Math.exp(-5.0 * dt);
      curTarget.lerp(goalTarget, damp); curCam.lerp(goalCam, damp); camera.position.copy(curCam); camera.lookAt(curTarget);

      const liftDamp = 1 - Math.exp(-12 * dt);
      for (const [id, base] of baseTransforms) {
        const obj = findPropRoot(handles.interactiveRoots, id); if (!obj) continue;
        const active = hovered === id && !dragging;
        obj.position.y = MathUtils.lerp(obj.position.y, base.y + (active ? 0.004 : 0), liftDamp);
        const s = active ? 1.025 : 1;
        obj.scale.set(MathUtils.lerp(obj.scale.x, base.sx * s, liftDamp), MathUtils.lerp(obj.scale.y, base.sy * s, liftDamp), MathUtils.lerp(obj.scale.z, base.sz * s, liftDamp));
      }

      if (handles.hoverRing) {
        const ringId = hovered ?? latest.selectedPropId, showRing = ringId !== null && ringId !== "DESK_WINDOW_VALLEY";
        if (showRing) {
          const ft = DESK_PROPS[ringId].focusTarget, rd = ringOp < 0.02 ? 1 : 1 - Math.exp(-12 * dt);
          handles.hoverRing.position.set(MathUtils.lerp(handles.hoverRing.position.x, ft[0], rd), 0.004, MathUtils.lerp(handles.hoverRing.position.z, ft[2], rd));
        }
        ringOp = MathUtils.lerp(ringOp, showRing ? 0.72 : 0, 1 - Math.exp(-10 * dt));
        handles.hoverRing.visible = ringOp > 0.01;
        if (handles.hoverRing.visible) { handles.hoverRing.rotation.z += dt * 0.55; if (!Array.isArray(handles.hoverRing.material)) handles.hoverRing.material.opacity = ringOp; }
      }
      if (latest.audioPlaying && handles.vinylDisc) handles.vinylDisc.rotation.y += dt * 1.65;
      if (handles.figurineGroup) {
        const b = Math.sin(elapsed * 2.1); handles.figurineGroup.scale.set(1 - b * 0.01, 1 + b * 0.018, 1 - b * 0.01);
        if (nodTimer > 0) {
          nodTimer = Math.max(0, nodTimer - dt); const p = 1 - nodTimer / 0.9;
          handles.figurineGroup.rotation.x = Math.sin(p * Math.PI * 3) * 0.18 * (1 - p);
          handles.figurineGroup.position.y = figBaseY + Math.abs(Math.sin(p * Math.PI * 2)) * 0.012 * (1 - p);
        } else { handles.figurineGroup.rotation.x = MathUtils.lerp(handles.figurineGroup.rotation.x, 0, Math.min(1, dt * 8)); handles.figurineGroup.position.y = figBaseY + Math.max(0, b) * 0.0025; }
      }

      handles.update(dt, elapsed, latest.isDark, latest.lampOn, latest.audioPlaying, latest.rainEnabled);
      screens.update(elapsed, latest.isDark);
      renderer.render(scene, camera);
      if (!firstFrameDone) { firstFrameDone = true; propsRef.current.onLoadProgress?.(100); }

      const tipEl = tooltipRef.current, tipTextEl = tooltipTextRef.current;
      if (tipEl && tipTextEl) {
        let showTip = false;
        if (hovered && pointerIsMouse && !dragging) {
          const ft = DESK_PROPS[hovered].focusTarget; projVec.set(ft[0], ft[1] + 0.11, ft[2]).project(camera);
          if (projVec.z >= -1 && projVec.z <= 1) {
            showTip = true;
            const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight), td = tipOp < 0.02 ? 1 : 1 - Math.exp(-16 * dt);
            tipX = MathUtils.lerp(tipX, MathUtils.clamp((projVec.x * 0.5 + 0.5) * w, 88, Math.max(88, w - 88)), td);
            tipY = MathUtils.lerp(tipY, MathUtils.clamp((-projVec.y * 0.5 + 0.5) * h, 68, Math.max(68, h - 96)), td);
            const txt = DESK_PROPS[hovered].label[latest.locale]; if (txt !== lastTipText) { lastTipText = txt; tipTextEl.textContent = txt; }
          }
        }
        tipOp = MathUtils.lerp(tipOp, showTip ? 1 : 0, 1 - Math.exp(-14 * dt));
        tipEl.style.opacity = tipOp > 0.01 ? tipOp.toFixed(3) : "0";
        if (tipOp > 0.01) tipEl.style.transform = `translate3d(${tipX.toFixed(1)}px, ${tipY.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
      rafId = window.requestAnimationFrame(frame);
    };

    const startLoop = () => { if (rafId === null && inView && visible) { clock.getDelta(); rafId = window.requestAnimationFrame(frame); } };
    const io = new IntersectionObserver((e) => { inView = e[0] ? e[0].isIntersecting : true; if (inView) startLoop(); }, { threshold: 0.05 });
    io.observe(container);
    document.addEventListener("visibilitychange", () => { visible = document.visibilityState === "visible"; if (visible) startLoop(); }, sig);
    startLoop();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ac.abort(); io.disconnect(); resizeObs.disconnect(); scene.environment = null;
      cleanupGlb(); handles.dispose(); screens.dispose(); studioEnv.dispose(); renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, []);

  const copy = FALLBACK_COPY[props.locale];
  return (
    <div ref={containerRef} className="relative h-full w-full select-none overflow-hidden">
      <div ref={tooltipRef} aria-hidden="true" style={{ opacity: 0, transform: "translate3d(-999px, -999px, 0)" }} className="pointer-events-none absolute top-0 left-0 z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--desk-ink)] backdrop-blur-md will-change-transform">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--desk-matcha)]" /><span ref={tooltipTextRef} />
      </div>
      {fallbackActive ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--desk-bg)] px-6 py-12 text-center" role="status">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--desk-matcha)]">Static Studio Fallback</p>
          <h2 className="font-display text-2xl font-medium text-[var(--desk-ink)]">{copy.title}</h2>
          <p className="mt-2 max-w-md text-sm text-[var(--desk-muted)]">{copy.body}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <Link
              href={`/${props.locale}`}
              className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--desk-matcha)] px-5 text-xs font-medium text-[var(--desk-on-matcha)] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
            >
              {props.locale === "ja" ? "ライトモードへ切替" : props.locale === "id" ? "Pindah ke Mode Ringan" : "Switch to Lite Mode"}
            </Link>
            <a href="mailto:abyannz2003@gmail.com" className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--desk-border)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]">abyannz2003@gmail.com</a>
            <a href="https://github.com/caerdfasgrae" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--desk-border)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]">GitHub</a>
            <a href="https://linkedin.com/in/abyannandanaz" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--desk-border)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]">LinkedIn</a>
            <a href="/llms.txt" className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--desk-border)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]">/llms.txt</a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
