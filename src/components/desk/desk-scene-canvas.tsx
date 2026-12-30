"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping, BoxGeometry, Clock, Color, DirectionalLight, EquirectangularReflectionMapping, FogExp2,
  HalfFloatType, HemisphereLight, MathUtils, Mesh, MeshBasicMaterial, type MeshStandardMaterial, type Object3D,
  PCFSoftShadowMap, PerspectiveCamera, PMREMGenerator, PointLight, Raycaster,
  Scene, SpotLight, SRGBColorSpace, type Texture, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import type { Locale } from "@/i18n";
import { withDeskAssetVersion } from "./desk-asset-version";
import { loadOptionalDeskGlbBundles } from "./desk-glb-loader";
import { createProceduralDeskScene } from "./desk-procedural-room";
import { DESK_PROPS, type DeskPropId } from "./desk-props";
import {
  type CelenganScreenTab,
  createDeskScreenTextures,
  type MonitorTabId as ScreenMonitorTabId,
  type WatchScreenMode,
} from "./desk-screen-textures";

export type MonitorTabId = ScreenMonitorTabId;

export interface MonitorScreenBounds {
  left: number;
  top: number;
  width: number;
  height: number;
  ready: boolean;
}

export type DeskCameraPreset = "overview" | "workspace" | "lofi" | "window";

export interface DeskSceneCanvasProps {
  locale: Locale; isDark: boolean; lampOn: boolean; lanternOn: boolean; rainEnabled: boolean; audioPlaying: boolean;
  selectedPropId: DeskPropId | null; cameraPreset: DeskCameraPreset;
  focusOffsetMode?: "drawer" | "center";
  resetToken: number; figurineNodToken: number;
  lanternTapToken: number; keyboardTapToken: number;
  watchMode: WatchScreenMode;
  celenganTab: CelenganScreenTab;
  celenganBonus: number;
  celenganPulseToken: number;
  monitorTab?: MonitorTabId;
  overlayOpen?: boolean;
  drawerOpen?: boolean;
  pauseRender?: boolean;
  showHotspots?: boolean;
  discoveredProps?: ReadonlySet<DeskPropId>;
  zoomAction?: { token: number; delta: number };
  onMonitorScreenBounds?: (bounds: MonitorScreenBounds | null) => void;
  onSelectProp: (id: DeskPropId) => void; onHoverProp: (id: DeskPropId | null) => void;
  onDismissFocus?: () => void;
  onKeyThock?: () => void;
  onGlbsReady?: () => void;
  onModeFallback?: (fallback: boolean) => void;
  onFirstInteraction?: () => void; onLoadProgress?: (pct: number) => void;
}

const PRESETS: Record<DeskCameraPreset, { az: number; pol: number; rad: number; tgt: [number, number, number] }> = {
  overview: { az: 0.12, pol: 1.18, rad: 1.78, tgt: [0.0, 0.25, -0.08] },
  workspace: { az: -0.06, pol: 1.13, rad: 1.16, tgt: [0.04, 0.18, -0.02] },
  lofi: { az: -0.34, pol: 1.16, rad: 1.08, tgt: [-0.42, 0.12, -0.02] },
  window: { az: 0.14, pol: 1.38, rad: 1.18, tgt: [0.0, 0.52, -0.36] },
};
const MIN_POL = MathUtils.degToRad(58), MAX_POL = MathUtils.degToRad(82);

const HOTSPOT_IDS: readonly DeskPropId[] = [
  "DESK_MONITOR_ARISU",
  "DESK_WALL_PORTRAIT",
  "DESK_PHONE_CELENGAN",
  "DESK_WATCH_AMAZFIT",
  "DESK_PLAQUE_PEDAS",
  "DESK_FIGURINE_ARISU",
  "DESK_NOTEBOOK_CV",
  "DESK_MATCHA_CHAWAN",
  "DESK_TURNTABLE_LOFI",
  "DESK_WALL_PEGBOARD",
  "DESK_WASHI_LANTERN",
];

// Calibrated physical light intensities (balanced with Cycles indirect GI + multiplicative AO so turntable/matcha never blow out)
const THEME_LIGHT = {
  dark: { bg: new Color("#121518"), sky: new Color("#7A99C2"), gnd: new Color("#26221e"), key: new Color("#7A99C2"), rim: new Color("#8ea4bc"), fog: 0.048, hemi: 0.52, keyI: 0.78, rimI: 0.38, lampOn: 2.45, mon: 0.42, lantern: 0.68, portrait: 0.62, exp: 1.00, env: 0.54 },
  light: { bg: new Color("#E9E7E1"), sky: new Color("#EEF3F8"), gnd: new Color("#E6DDD0"), key: new Color("#EEF3F8"), rim: new Color("#d8e0e6"), fog: 0.025, hemi: 1.02, keyI: 1.65, rimI: 0.32, lampOn: 0.95, mon: 0.08, lantern: 0.05, portrait: 0.1, exp: 0.96, env: 0.76 },
};

const FALLBACK_COPY: Record<Locale, { kicker: string; title: string; body: string }> = {
  en: {
    kicker: "Static Desk View",
    title: "3D Desk Paused",
    body: "Reduced motion is enabled or WebGL2 is unavailable here. Use the controls below to check every project and detail.",
  },
  id: {
    kicker: "Tampilan Meja Statis",
    title: "Meja 3D Dijeda",
    body: "Animasi minimal aktif atau WebGL2 belum tersedia di perangkat ini. Kamu tetap bisa buka semua proyek lewat tombol di bawah.",
  },
  ja: {
    kicker: "静止デスクビュー",
    title: "3Dデスクを一時停止中",
    body: "視差効果の軽減が有効、またはWebGL2非対応の環境です。下の操作バーからすべての作品を確認できます。",
  },
};

const ENV_PANELS = [
  [0.18, 2.2, 2.2, -2.5, 1.35, -0.9, "#ffb86b", 1.35],
  [3.8, 2.2, 0.18, 0.4, 1.9, -3.4, "#8fa9c4", 1.45],
  [6.0, 0.18, 6.0, 0, -2.4, 0, "#2b241f", 0.80],
  [5.0, 0.18, 4.0, 0, 3.2, 0.8, "#e6e1d7", 0.72],
] as const;

const NO_LIFT_IDS = new Set<DeskPropId>([
  "DESK_WINDOW_VALLEY",
  "DESK_LAMP_WARM",
  "DESK_FIGURINE_ARISU",
  "DESK_WALL_PORTRAIT",
  "DESK_WALL_PEGBOARD",
  "DESK_WASHI_LANTERN",
]);

const NO_HALO_IDS = new Set<DeskPropId>([
  "DESK_WINDOW_VALLEY",
  "DESK_WALL_PORTRAIT",
  "DESK_WALL_PEGBOARD",
  "DESK_WASHI_LANTERN",
]);

const PROP_HALO_RADIUS: Record<DeskPropId, number> = {
  DESK_MONITOR_ARISU: 0.24,
  DESK_PHONE_CELENGAN: 0.105,
  DESK_WATCH_AMAZFIT: 0.085,
  DESK_MATCHA_CHAWAN: 0.125,
  DESK_TURNTABLE_LOFI: 0.245,
  DESK_FIGURINE_ARISU: 0.105,
  DESK_PLAQUE_PEDAS: 0.12,
  DESK_NOTEBOOK_CV: 0.225,
  DESK_LAMP_WARM: 0.145,
  DESK_WINDOW_VALLEY: 0.18,
  DESK_WALL_PORTRAIT: 0.18,
  DESK_WALL_PEGBOARD: 0.18,
  DESK_WASHI_LANTERN: 0.16,
};

const PEDESTAL_SHIMMER_NAMES = new Set([
  "MAT_PEDESTAL_ICY_GLOW",
  "MAT_PEDESTAL_CONSTELLATION_DISC",
  "MAT_ARISU_HALO_CRYSTAL_ICE",
]);

function findPropId(obj: Object3D | null): DeskPropId | null {
  for (let cur = obj; cur; cur = cur.parent) {
    const id = cur.userData?.propId;
    if (typeof id === "string" && id in DESK_PROPS) return id as DeskPropId;
  }
  return null;
}

function findPropRoot(roots: Object3D[], id: DeskPropId | null): Object3D | null {
  return id ? (roots.find((r) => r.userData?.propId === id) ?? null) : null;
}

function collectPedestalGlowMaterials(obj: Object3D | null): Array<{ mat: MeshStandardMaterial; base: number }> {
  if (!obj) return [];
  const seen = new Set<MeshStandardMaterial>();
  const out: Array<{ mat: MeshStandardMaterial; base: number }> = [];
  obj.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of mats) {
      if (!mat || !("emissiveIntensity" in mat)) continue;
      const stdMat = mat as MeshStandardMaterial;
      if (PEDESTAL_SHIMMER_NAMES.has(stdMat.name) && !seen.has(stdMat)) {
        seen.add(stdMat);
        out.push({ mat: stdMat, base: stdMat.emissiveIntensity ?? 1 });
      }
    }
  });
  return out;
}

function writeOrbitPos(az: number, pol: number, rad: number, tgt: Vector3, out: Vector3) {
  const s = Math.sin(pol);
  out.set(tgt.x + rad * s * Math.sin(az), tgt.y + rad * Math.cos(pol), tgt.z + rad * s * Math.cos(az));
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
  return {
    texture: envRT.texture,
    dispose: () => { envRT.dispose(); pmrem.dispose(); geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); },
  };
}

function createCinemaRig(scene: Scene, res: number) {
  // Softer falloff (decay=2.0, penumbra=0.82) & tighter frustum (+87% shadow texel density at zero GPU cost)
  const lamp = new SpotLight("#FFB86B", 2.45, 2.8, Math.PI * 0.36, 0.82, 2.0);
  lamp.position.set(-0.46, 0.29, -0.22); lamp.target.position.set(-0.2, 0, 0.02);
  lamp.castShadow = true; lamp.shadow.mapSize.set(res, res); lamp.shadow.bias = -0.0004; lamp.shadow.normalBias = 0.014;
  Object.assign(lamp.shadow.camera, { near: 0.08, far: 2.6 });

  const key = new DirectionalLight("#7A99C2", 0.88);
  key.position.set(0.55, 1.3, -1.75); key.target.position.set(0, 0.06, 0);
  key.castShadow = true; key.shadow.mapSize.set(res, res); key.shadow.bias = -0.00035; key.shadow.normalBias = 0.014;
  Object.assign(key.shadow.camera, { left: -0.95, right: 0.95, top: 0.85, bottom: -0.85, near: 0.2, far: 5.0 });

  const rim = new DirectionalLight("#8ea4bc", 0.38);
  rim.position.set(-1.6, 1.35, 1.4); rim.target.position.set(0, 0.12, -0.08);
  const monitor = new PointLight("#7fa67e", 0.42, 1.0, 2); monitor.position.set(-0.08, 0.24, 0.06);
  const lantern = new PointLight("#ffb86b", 0.68, 2.3, 1.8); lantern.position.set(0.84, 0.66, -0.14);
  const portrait = new PointLight("#ffd399", 0.62, 0.95, 2); portrait.position.set(-0.98, 0.92, -0.18);
  const hemi = new HemisphereLight("#7A99C2", "#26221e", 0.52);
  scene.add(hemi, key, key.target, rim, rim.target, lamp, lamp.target, monitor, lantern, portrait);
  return { lamp, key, rim, monitor, lantern, portrait, hemi };
}

export function DeskSceneCanvas(props: DeskSceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const tooltipTextRef = useRef<HTMLSpanElement | null>(null);
  const hotspotRefs = useRef<Map<DeskPropId, HTMLButtonElement>>(new Map());
  const propsRef = useRef(props); propsRef.current = props;
  const resumeLoopRef = useRef<(() => void) | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    if (!props.pauseRender) resumeLoopRef.current?.();
  }, [props.pauseRender]);

  useEffect(() => {
    const container = containerRef.current; if (!container) return;
    const triggerFallback = () => { setFallbackActive(true); propsRef.current.onModeFallback?.(true); propsRef.current.onLoadProgress?.(100); };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let glOk = false;
    try { glOk = Boolean(document.createElement("canvas").getContext("webgl2", { powerPreference: "low-power" })); } catch { glOk = false; }
    if (reduced || !glOk) { triggerFallback(); return; }
    setFallbackActive(false); propsRef.current.onModeFallback?.(false);
    propsRef.current.onLoadProgress?.(20);

    const lowPowerHardware = typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4;
    let renderer: WebGLRenderer;
    try { renderer = new WebGLRenderer({ antialias: !lowPowerHardware, alpha: false, powerPreference: "high-performance" }); } catch { triggerFallback(); return; }
    let activeDpr = Math.min(window.devicePixelRatio || 1, lowPowerHardware ? 1.25 : 1.75);
    renderer.setPixelRatio(activeDpr);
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

    // Async real Cycles pre-baked studio HDRIs via Three.js r188 HDRLoader
    let envNightTex: Texture | null = null;
    let envDayTex: Texture | null = null;
    let envDisposed = false;
    const hdrLoader = new HDRLoader();
    const applyStudioEnv = (dark: boolean) => {
      const target = dark ? envNightTex : envDayTex;
      if (target) scene.environment = target;
    };
    void Promise.allSettled([
      hdrLoader.loadAsync(withDeskAssetVersion("/textures/desk/env-midnight.hdr")),
      hdrLoader.loadAsync(withDeskAssetVersion("/textures/desk/env-morning.hdr")),
    ]).then(([nRes, dRes]) => {
      if (envDisposed) {
        if (nRes.status === "fulfilled") nRes.value.dispose();
        if (dRes.status === "fulfilled") dRes.value.dispose();
        return;
      }
      if (nRes.status === "fulfilled") {
        nRes.value.mapping = EquirectangularReflectionMapping;
        envNightTex = nRes.value;
      }
      if (dRes.status === "fulfilled") {
        dRes.value.mapping = EquirectangularReflectionMapping;
        envDayTex = dRes.value;
      }
      applyStudioEnv(propsRef.current.isDark);
    });

    const initW = Math.max(1, container.clientWidth), initH = Math.max(1, container.clientHeight);
    const camera = new PerspectiveCamera(37, initW / initH, 0.08, 25);
    let viewW = initW, viewH = initH, curViewOffsetX = 0;

    // Selective Emissive Bloom calibrated so ONLY bulb filament, LEDs & Arisu halo gently bloom (never wood/vinyl)
    let bloomEnabled = !lowPowerHardware && window.innerWidth >= 768;
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let composerRT: WebGLRenderTarget | null = null;
    if (bloomEnabled) {
      try {
        composerRT = new WebGLRenderTarget(initW, initH, { type: HalfFloatType, samples: 4 });
        composer = new EffectComposer(renderer, composerRT);
        composer.setPixelRatio(activeDpr);
        composer.setSize(initW, initH);
        composer.addPass(new RenderPass(scene, camera));
        bloomPass = new UnrealBloomPass(new Vector2(initW, initH), 0.09, 0.32, 1.55);
        composer.addPass(bloomPass);
        composer.addPass(new OutputPass());
      } catch {
        bloomEnabled = false;
        composer = null;
      }
    }

    let portraitFactor = 0, portraitOrbitScale = 1, portraitFocusScale = 1, maxAz = MathUtils.degToRad(34);
    const syncResponsiveCamera = (w: number, h: number) => {
      viewW = w; viewH = h;
      const aspect = Math.max(0.35, w / Math.max(1, h));
      portraitFactor = aspect < 1.0 ? MathUtils.clamp((1.0 - aspect) / 0.54, 0, 1) : 0;
      camera.aspect = aspect;
      camera.fov = MathUtils.lerp(37, 46, portraitFactor);
      portraitOrbitScale = MathUtils.lerp(1.0, 1.10, portraitFactor);
      portraitFocusScale = MathUtils.lerp(1.0, 1.12, portraitFactor);
      maxAz = MathUtils.degToRad(portraitFactor > 0.2 ? 44 : 34);
      if (Math.abs(curViewOffsetX) > 0.5) {
        camera.setViewOffset(viewW, viewH, curViewOffsetX, 0, viewW, viewH);
      } else {
        camera.clearViewOffset();
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      composer?.setSize(w, h);
    };
    syncResponsiveCamera(initW, initH);

    const rig = createCinemaRig(scene, lowPowerHardware ? 512 : 1024);
    const screens = createDeskScreenTextures(propsRef.current.isDark, propsRef.current.locale);
    screens.setAnisotropy?.(renderer.capabilities.getMaxAnisotropy());
    screens.setState({
      watchMode: propsRef.current.watchMode,
      celenganTab: propsRef.current.celenganTab,
      celenganBonus: propsRef.current.celenganBonus,
      monitorTab: propsRef.current.monitorTab ?? "overview",
      locale: propsRef.current.locale,
    });
    const handles = createProceduralDeskScene(screens, propsRef.current.isDark);
    scene.add(handles.root);
    propsRef.current.onLoadProgress?.(70);

    let screenArisuMesh: Mesh | null = null;
    const findScreenArisu = (): Mesh | null => {
      const found = handles.root.getObjectByName("SCREEN_ARISU");
      return found instanceof Mesh ? found : null;
    };
    screenArisuMesh = findScreenArisu();

    const darkBlendUniform = { value: propsRef.current.isDark ? 1 : 0 };
    const lampBlendUniform = { value: propsRef.current.lampOn ? (propsRef.current.isDark ? 1.0 : 0.22) : 0.0 };
    const sssLampUniform = { value: propsRef.current.lampOn ? (propsRef.current.isDark ? 0.22 : 0.06) : 0.0 };
    const sssLanternUniform = { value: propsRef.current.lanternOn ? (propsRef.current.isDark ? 0.14 : 0.03) : 0.0 };
    const sssBotanicalUniform = { value: propsRef.current.isDark ? 0.14 : 0.28 };
    let keyPressTimer = 0;
    let glbBundlesLoaded = 0;

    let figBaseY = handles.figurineGroup ? handles.figurineGroup.position.y : 0;
    let figBaseRotX = handles.figurineGroup ? handles.figurineGroup.rotation.x : 0;
    let figBaseRotY = handles.figurineGroup ? handles.figurineGroup.rotation.y : -0.35;
    const figBaseScale = handles.figurineGroup ? handles.figurineGroup.scale.clone() : new Vector3(1, 1, 1);
    let pedestalGlowMats = collectPedestalGlowMaterials(handles.figurineGroup);
    const baseTransforms = new Map<DeskPropId, { y: number; sx: number; sy: number; sz: number }>();
    for (const r of handles.interactiveRoots) {
      const id = findPropId(r);
      if (id && !NO_LIFT_IDS.has(id)) {
        baseTransforms.set(id, { y: r.position.y, sx: r.scale.x, sy: r.scale.y, sz: r.scale.z });
      }
    }

    const cleanupGlb = loadOptionalDeskGlbBundles(handles.root, screens, {
      darkBlendUniform,
      lampBlendUniform,
      sssLampUniform,
      sssLanternUniform,
      sssBotanicalUniform,
      onShellLoaded: () => {
        handles.hideProceduralShellForGlb();
      },
      onPropReplaced: (propId, nextObj, prevObj) => {
        const idx = handles.interactiveRoots.findIndex((r) => r === prevObj || findPropId(r) === propId);
        if (idx >= 0) handles.interactiveRoots[idx] = nextObj;
        else handles.interactiveRoots.push(nextObj);

        if (!NO_LIFT_IDS.has(propId)) {
          baseTransforms.set(propId, {
            y: nextObj.position.y,
            sx: nextObj.scale.x,
            sy: nextObj.scale.y,
            sz: nextObj.scale.z,
          });
        }
        if (propId === "DESK_FIGURINE_ARISU") {
          handles.figurineGroup = nextObj;
          figBaseY = nextObj.position.y;
          figBaseRotX = nextObj.rotation.x;
          figBaseRotY = nextObj.rotation.y;
          figBaseScale.copy(nextObj.scale);
          pedestalGlowMats = collectPedestalGlowMaterials(nextObj);
        }
      },
      onDynamicRefs: (refs) => {
        if (refs.vinylDisc) handles.vinylDisc = refs.vinylDisc;
        if (refs.toneArm) handles.toneArm = refs.toneArm;
        if (refs.keyboardKeys) handles.keyboardKeys = refs.keyboardKeys;
        if (refs.phoneScreenMaterial) handles.phoneScreenMaterial = refs.phoneScreenMaterial;
        if (refs.screenArisuMesh) screenArisuMesh = refs.screenArisuMesh;
        if (refs.lampBulbMaterial || refs.lampShadeInnerMat) {
          handles.rebindLampMaterials(refs.lampBulbMaterial ?? null, refs.lampShadeInnerMat ?? null);
        }
        if (refs.lanternGroup || refs.lanternBodyMat) {
          handles.rebindLantern(refs.lanternGroup ?? null, refs.lanternBodyMat ?? null);
        }
        if (refs.steamAnchor) handles.rebindSteamAnchor(refs.steamAnchor);
      },
      onBundleLoaded: () => {
        glbBundlesLoaded += 1;
        propsRef.current.onLoadProgress?.(Math.min(94, 74 + glbBundlesLoaded * 4));
      },
      onAllLoaded: () => {
        screenArisuMesh = findScreenArisu();
        container.dataset.glbsReady = "true";
        container.dataset.v6Ready = "true";
        propsRef.current.onLoadProgress?.(100);
        propsRef.current.onGlbsReady?.();
      },
    });

    const lerpLights = (dark: boolean, lampOn: boolean, lanternOn: boolean, rainEnabled: boolean, a: number, aLamp: number) => {
      const t = dark ? THEME_LIGHT.dark : THEME_LIGHT.light;
      const targetKey = dark && rainEnabled ? 0.56 : t.keyI;
      bgColor.lerp(t.bg, a); fog.color.copy(bgColor); fog.density = MathUtils.lerp(fog.density, t.fog, a);
      rig.hemi.color.lerp(t.sky, a); rig.hemi.groundColor.lerp(t.gnd, a); rig.hemi.intensity = MathUtils.lerp(rig.hemi.intensity, t.hemi, a);
      rig.key.color.lerp(t.key, a); rig.key.intensity = MathUtils.lerp(rig.key.intensity, targetKey, a);
      rig.rim.color.lerp(t.rim, a); rig.rim.intensity = MathUtils.lerp(rig.rim.intensity, t.rimI, a);
      rig.lamp.intensity = MathUtils.lerp(rig.lamp.intensity, lampOn ? t.lampOn : 0, aLamp);
      rig.monitor.intensity = MathUtils.lerp(rig.monitor.intensity, t.mon, a);
      rig.lantern.intensity = MathUtils.lerp(rig.lantern.intensity, lanternOn ? t.lantern : 0, aLamp);
      rig.portrait.intensity = MathUtils.lerp(rig.portrait.intensity, t.portrait, a);
      renderer.toneMappingExposure = MathUtils.lerp(renderer.toneMappingExposure, t.exp, a);
      scene.environmentIntensity = MathUtils.lerp(scene.environmentIntensity, t.env, a);
    };
    handles.setTheme(propsRef.current.isDark, propsRef.current.lampOn, propsRef.current.rainEnabled);
    lerpLights(propsRef.current.isDark, propsRef.current.lampOn, propsRef.current.lanternOn, propsRef.current.rainEnabled, 1, 1);

    const initP = PRESETS[propsRef.current.cameraPreset];
    let az = initP.az, pol = initP.pol, rad = initP.rad, mode: "orbit" | "focus" = "orbit";
    const presetTarget = new Vector3(initP.tgt[0], initP.tgt[1], initP.tgt[2]);
    const panOffset = new Vector3();
    const goalTarget = presetTarget.clone(), goalCam = new Vector3(), curTarget = presetTarget.clone(), curCam = new Vector3();
    const orbitTarget = new Vector3(), fwd = new Vector3();
    orbitTarget.copy(presetTarget);
    orbitTarget.y += 0.02 * portraitFactor;
    writeOrbitPos(az, pol, (rad + 0.34) * portraitOrbitScale, orbitTarget, curCam);
    camera.position.copy(curCam); camera.lookAt(curTarget);
    propsRef.current.onLoadProgress?.(74);

    let lastDark = propsRef.current.isDark, lastLamp = propsRef.current.lampOn, lastRain = propsRef.current.rainEnabled;
    let lastPreset = propsRef.current.cameraPreset, lastSelected: DeskPropId | null = null, lastOffsetMode = propsRef.current.focusOffsetMode ?? "drawer";
    let lastReset = propsRef.current.resetToken, lastNod = propsRef.current.figurineNodToken, nodTimer = 0, interacted = false;
    let lastLanternTap = propsRef.current.lanternTapToken, lastKeyboardTap = propsRef.current.keyboardTapToken;
    let lastZoomToken = propsRef.current.zoomAction?.token ?? 0;
    let lastWatchMode = propsRef.current.watchMode, lastCelenganTab = propsRef.current.celenganTab, lastCelenganBonus = propsRef.current.celenganBonus;
    let lastCelenganPulse = propsRef.current.celenganPulseToken, lastLocale = propsRef.current.locale;
    let lastMonitorTab: MonitorTabId = propsRef.current.monitorTab ?? "overview";
    let lastEmittedBounds: MonitorScreenBounds | null = null;
    const cornerVecs = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];

    const raycaster = new Raycaster(), ndc = new Vector2(-10, -10), projVec = new Vector3();
    let dragging = false, ptrId: number | null = null, prevX = 0, prevY = 0, travel = 0, hovered: DeskPropId | null = null;
    let pointerIsMouse = false, ptrNormX = 0, ptrNormY = 0, parAz = 0, parPol = 0;
    let ringOp = 0, ringScale = 0.24, tipOp = 0, tipX = -999, tipY = -999, lastTipText = "", firstFrameDone = false;

    const markInteracted = () => { if (!interacted) { interacted = true; propsRef.current.onFirstInteraction?.(); } };
    const applyFocusGoal = (id: DeskPropId, offsetMode: "drawer" | "center") => {
      const s = DESK_PROPS[id]; mode = "focus";
      goalTarget.set(s.focusTarget[0], s.focusTarget[1], s.focusTarget[2]);
      goalCam.set(s.cameraPosition[0], s.cameraPosition[1], s.cameraPosition[2]);
      if (portraitFocusScale > 1.01) {
        fwd.subVectors(goalCam, goalTarget);
        goalCam.copy(goalTarget).addScaledVector(fwd, portraitFocusScale);
      }
      if (offsetMode === "drawer" && viewW < 768) {
        fwd.subVectors(goalTarget, goalCam);
        const d = Math.max(0.35, fwd.length());
        goalTarget.y -= d * 0.16;
      }
    };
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
      if (next !== hovered) {
        hovered = next;
        handles.setPortraitHover(next === "DESK_WALL_PORTRAIT");
        propsRef.current.onHoverProp(next);
      }
      if (!dragging) {
        if (propsRef.current.overlayOpen) canvas.style.cursor = "default";
        else if (propsRef.current.selectedPropId === "DESK_MONITOR_ARISU") canvas.style.cursor = "zoom-out";
        else canvas.style.cursor = next ? "pointer" : "grab";
      }
    };
    const activeTouchPoints = new Map<number, { x: number; y: number }>();
    let pinchStartDist = 0, pinchStartRad = 0, pinchedThisGesture = false;
    let lastMidX = 0, lastMidY = 0;
    let lastTapTime = 0, lastTapX = 0, lastTapY = 0;
    const getPinchInfo = () => {
      const pts = Array.from(activeTouchPoints.values());
      if (pts.length < 2) return { dist: 0, mx: 0, my: 0 };
      const p0 = pts[0]!, p1 = pts[1]!;
      return {
        dist: Math.hypot(p1.x - p0.x, p1.y - p0.y),
        mx: (p0.x + p1.x) * 0.5,
        my: (p0.y + p1.y) * 0.5,
      };
    };
    const ac = new AbortController(), sig = { signal: ac.signal };
    canvas.addEventListener("pointerdown", (e) => {
      if (propsRef.current.overlayOpen) return;
      pointerIsMouse = e.pointerType === "mouse";
      if (e.pointerType === "touch") {
        activeTouchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouchPoints.size === 2) {
          const info = getPinchInfo();
          pinchStartDist = Math.max(12, info.dist);
          pinchStartRad = rad;
          lastMidX = info.mx;
          lastMidY = info.my;
          pinchedThisGesture = true;
          dragging = false;
          ptrId = null;
          return;
        }
        if (activeTouchPoints.size === 1) pinchedThisGesture = false;
      }
      dragging = true; ptrId = e.pointerId; prevX = e.clientX; prevY = e.clientY; travel = 0;
      canvas.setPointerCapture?.(e.pointerId); canvas.style.cursor = "grabbing";
    }, sig);
    canvas.addEventListener("pointermove", (e) => {
      if (propsRef.current.overlayOpen) { setHover(null); return; }
      pointerIsMouse = e.pointerType === "mouse"; updateNdc(e.clientX, e.clientY);
      if (pointerIsMouse) { ptrNormX = MathUtils.clamp(ndc.x, -1, 1); ptrNormY = MathUtils.clamp(ndc.y, -1, 1); }
      if (e.pointerType === "touch" && activeTouchPoints.has(e.pointerId)) {
        activeTouchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouchPoints.size >= 2 && pinchStartDist > 0) {
          const info = getPinchInfo();
          const currentDist = Math.max(12, info.dist);
          const dx = info.mx - lastMidX;
          const dy = info.my - lastMidY;
          lastMidX = info.mx;
          lastMidY = info.my;
          mode = "orbit"; goalTarget.copy(presetTarget); markInteracted();
          rad = MathUtils.clamp(pinchStartRad * (pinchStartDist / currentDist), 0.58, 2.25);
          panOffset.x = MathUtils.clamp(panOffset.x - dx * 0.0016, -0.55, 0.55);
          panOffset.y = MathUtils.clamp(panOffset.y + dy * 0.0016, -0.14, 0.34);
          return;
        }
      }
      if (dragging && e.pointerId === ptrId) {
        if (propsRef.current.selectedPropId === "DESK_MONITOR_ARISU") return;
        const dx = e.clientX - prevX, dy = e.clientY - prevY; prevX = e.clientX; prevY = e.clientY; travel += Math.hypot(dx, dy);
        const slop = e.pointerType === "touch" ? 12 : 6;
        if (travel >= slop) { mode = "orbit"; goalTarget.copy(presetTarget); markInteracted(); }
        az = MathUtils.clamp(az - dx * 0.0046, -maxAz, maxAz); pol = MathUtils.clamp(pol - dy * 0.0038, MIN_POL, MAX_POL); return;
      }
      if (propsRef.current.selectedPropId === "DESK_MONITOR_ARISU") {
        setHover(null);
        return;
      }
      if (pointerIsMouse) setHover(pick());
    }, sig);
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        activeTouchPoints.delete(e.pointerId);
        if (activeTouchPoints.size < 2) pinchStartDist = 0;
      }
      const tapThreshold = e.pointerType === "touch" ? 12 : 6;
      const clicked = dragging && e.pointerId === ptrId && travel < tapThreshold && !pinchedThisGesture && !propsRef.current.overlayOpen;
      if (ptrId !== null && e.pointerId === ptrId) { try { canvas.releasePointerCapture?.(ptrId); } catch { /* noop */ } }
      if (e.pointerId === ptrId) { dragging = false; ptrId = null; }
      if (activeTouchPoints.size === 0) pinchedThisGesture = false;
      if (clicked) {
        // Bug Fix #1: Clicking outside zoomed 3D monitor exits monitor focus instead of toggling window theme/weather!
        if (propsRef.current.selectedPropId === "DESK_MONITOR_ARISU") {
          propsRef.current.onDismissFocus?.();
          setHover(null);
          return;
        }
        updateNdc(e.clientX, e.clientY);
        const p = pick();
        if (p) {
          if (propsRef.current.selectedPropId !== null && p === "DESK_WINDOW_VALLEY") {
            propsRef.current.onDismissFocus?.();
          } else {
            markInteracted();
            if (p === "DESK_MONITOR_ARISU") {
              keyPressTimer = 0.22;
              propsRef.current.onKeyThock?.();
            }
            propsRef.current.onSelectProp(p);
          }
        } else {
          const now = performance.now();
          if (now - lastTapTime < 280 && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 24) {
            const ov = PRESETS.overview;
            az = ov.az; pol = ov.pol; rad = ov.rad;
            panOffset.set(0, 0, 0);
            presetTarget.set(ov.tgt[0], ov.tgt[1], ov.tgt[2]);
            mode = "orbit";
            goalTarget.copy(presetTarget);
            lastTapTime = 0;
          } else {
            lastTapTime = now;
            lastTapX = e.clientX;
            lastTapY = e.clientY;
          }
        }
      }
      setHover(pointerIsMouse && propsRef.current.selectedPropId !== "DESK_MONITOR_ARISU" ? pick() : null);
    };
    canvas.addEventListener("pointerup", onUp, sig); canvas.addEventListener("pointercancel", onUp, sig);
    canvas.addEventListener("pointerleave", () => { ptrNormX = 0; ptrNormY = 0; if (!dragging) setHover(null); }, sig);
    canvas.addEventListener("wheel", (e) => {
      if (propsRef.current.overlayOpen || propsRef.current.selectedPropId === "DESK_MONITOR_ARISU") return;
      e.preventDefault(); mode = "orbit"; goalTarget.copy(presetTarget); markInteracted();
      rad = MathUtils.clamp(rad + e.deltaY * 0.0014, 0.58, 2.25);
    }, { passive: false, signal: ac.signal });
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); triggerFallback(); }, sig);
    const resizeObs = new ResizeObserver(() => {
      const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
      if (w <= 1 || h <= 1) return;
      syncResponsiveCamera(w, h);
      if (lastSelected) applyFocusGoal(lastSelected, lastOffsetMode);
    });
    resizeObs.observe(container);

    let inView = true, visible = document.visibilityState === "visible", rafId: number | null = null, elapsed = 0;
    let govFrames = 0, govAccumDt = 0, avgFps = 60;
    const clock = new Clock();

    const frame = () => {
      if (!inView || !visible || propsRef.current.pauseRender) { rafId = null; return; }
      const dt = Math.min(clock.getDelta(), 0.05); elapsed += dt;

      govFrames += 1;
      govAccumDt += dt;
      if (govFrames >= 60) {
        avgFps = govFrames / Math.max(0.001, govAccumDt);
        if (avgFps < 46 && activeDpr > 1.05) {
          activeDpr = Math.max(1.0, activeDpr - 0.25);
          renderer.setPixelRatio(activeDpr);
          composer?.setPixelRatio(activeDpr);
        } else if (avgFps < 40 && bloomEnabled) {
          bloomEnabled = false;
        }
        govFrames = 0;
        govAccumDt = 0;
      }

      const latest = propsRef.current;
      const curOffset = latest.focusOffsetMode ?? "drawer";
      const nextMonitorTab: MonitorTabId = latest.monitorTab ?? "overview";

      if (latest.isDark !== lastDark || latest.lampOn !== lastLamp || latest.rainEnabled !== lastRain) {
        lastDark = latest.isDark; lastLamp = latest.lampOn; lastRain = latest.rainEnabled;
        handles.setTheme(lastDark, lastLamp, lastRain);
        applyStudioEnv(lastDark);
      }
      if (latest.resetToken !== lastReset || latest.cameraPreset !== lastPreset) {
        lastReset = latest.resetToken; lastPreset = latest.cameraPreset;
        const p = PRESETS[lastPreset]; az = p.az; pol = p.pol; rad = p.rad; panOffset.set(0, 0, 0); presetTarget.set(p.tgt[0], p.tgt[1], p.tgt[2]); mode = "orbit"; goalTarget.copy(presetTarget);
      }
      if (latest.zoomAction && latest.zoomAction.token !== lastZoomToken) {
        lastZoomToken = latest.zoomAction.token;
        mode = "orbit";
        goalTarget.copy(presetTarget);
        rad = MathUtils.clamp(rad + latest.zoomAction.delta, 0.58, 2.25);
        markInteracted();
      }
      if (latest.lanternTapToken !== lastLanternTap) {
        lastLanternTap = latest.lanternTapToken;
        handles.triggerLanternImpulse();
      }
      if (latest.keyboardTapToken !== lastKeyboardTap) {
        lastKeyboardTap = latest.keyboardTapToken;
        keyPressTimer = 0.16;
      }
      if (latest.selectedPropId !== lastSelected || curOffset !== lastOffsetMode) {
        lastSelected = latest.selectedPropId; lastOffsetMode = curOffset;
        if (lastSelected) applyFocusGoal(lastSelected, curOffset);
        else { mode = "orbit"; goalTarget.copy(presetTarget); }
      }
      if (latest.figurineNodToken !== lastNod) { lastNod = latest.figurineNodToken; nodTimer = 1.1; }
      if (
        latest.watchMode !== lastWatchMode
        || latest.celenganTab !== lastCelenganTab
        || latest.celenganBonus !== lastCelenganBonus
        || nextMonitorTab !== lastMonitorTab
        || latest.locale !== lastLocale
      ) {
        lastWatchMode = latest.watchMode;
        lastCelenganTab = latest.celenganTab;
        lastCelenganBonus = latest.celenganBonus;
        lastMonitorTab = nextMonitorTab;
        lastLocale = latest.locale;
        screens.setState({
          watchMode: lastWatchMode,
          celenganTab: lastCelenganTab,
          celenganBonus: lastCelenganBonus,
          monitorTab: lastMonitorTab,
          locale: lastLocale,
        });
      }
      if (latest.celenganPulseToken !== lastCelenganPulse) {
        lastCelenganPulse = latest.celenganPulseToken;
        screens.triggerCelenganPulse();
      }

      lerpLights(lastDark, lastLamp, latest.lanternOn, lastRain, 1 - Math.exp(-4.2 * dt), 1 - Math.exp(-15 * dt));
      darkBlendUniform.value = MathUtils.lerp(darkBlendUniform.value, lastDark ? 1 : 0, 1 - Math.exp(-3.8 * dt));
      lampBlendUniform.value = MathUtils.lerp(lampBlendUniform.value, lastLamp ? (lastDark ? 1.0 : 0.22) : 0.0, 1 - Math.exp(-14 * dt));
      sssLampUniform.value = MathUtils.lerp(sssLampUniform.value, lastLamp ? (lastDark ? 0.20 : 0.06) : 0.0, 1 - Math.exp(-12 * dt));
      sssLanternUniform.value = MathUtils.lerp(sssLanternUniform.value, latest.lanternOn ? (lastDark ? 0.14 : 0.03) : 0.0, 1 - Math.exp(-6.0 * dt));
      sssBotanicalUniform.value = MathUtils.lerp(sssBotanicalUniform.value, lastDark ? 0.14 : 0.28, 1 - Math.exp(-4.0 * dt));
      if (bloomPass) {
        bloomPass.strength = MathUtils.lerp(bloomPass.strength, lastDark ? 0.09 : 0.02, 1 - Math.exp(-4.0 * dt));
      }

      const idlePar = mode === "orbit" && !dragging && pointerIsMouse && !latest.overlayOpen, pd = 1 - Math.exp(-4.5 * dt);
      parAz = MathUtils.lerp(parAz, idlePar ? -ptrNormX * 0.022 : 0, pd); parPol = MathUtils.lerp(parPol, idlePar ? -ptrNormY * 0.014 : 0, pd);
      if (mode === "orbit") {
        orbitTarget.copy(goalTarget).add(panOffset);
        orbitTarget.y += 0.02 * portraitFactor;
        writeOrbitPos(
          az + parAz,
          MathUtils.clamp(pol + parPol, MIN_POL - 0.02, MAX_POL + 0.02),
          rad * portraitOrbitScale,
          orbitTarget,
          goalCam,
        );
      }
      const damp = 1 - Math.exp(-5.0 * dt);
      curTarget.lerp(mode === "orbit" ? orbitTarget : goalTarget, damp);
      curCam.lerp(goalCam, damp);

      const drawerVisible = mode === "focus" && lastSelected !== null && lastSelected !== "DESK_MONITOR_ARISU" && curOffset === "drawer" && viewW >= 768;
      const drawerWidthPx = Math.min(420, Math.round(viewW * 0.36));
      const targetOffsetX = drawerVisible ? Math.round(drawerWidthPx * 0.5) : 0;
      const nextOffsetX = MathUtils.lerp(curViewOffsetX, targetOffsetX, damp);
      if (Math.abs(nextOffsetX - curViewOffsetX) > 0.15) {
        curViewOffsetX = nextOffsetX;
        if (Math.abs(curViewOffsetX) > 0.5) {
          camera.setViewOffset(viewW, viewH, curViewOffsetX, 0, viewW, viewH);
        } else {
          curViewOffsetX = 0;
          camera.clearViewOffset();
        }
        camera.updateProjectionMatrix();
      }

      camera.position.copy(curCam); camera.lookAt(curTarget);
      camera.updateMatrixWorld();

      // Emit live 2D screen-space bounding rect of SCREEN_ARISU when zoomed into 3D monitor
      if (latest.onMonitorScreenBounds) {
        if (lastSelected === "DESK_MONITOR_ARISU" && mode === "focus") {
          if (!screenArisuMesh || !screenArisuMesh.parent) screenArisuMesh = findScreenArisu();
          if (screenArisuMesh) {
            const geo = screenArisuMesh.geometry;
            if (!geo.boundingBox) geo.computeBoundingBox();
            const bb = geo.boundingBox;
            if (bb) {
              screenArisuMesh.updateWorldMatrix(true, false);
              const zFace = bb.max.z;
              cornerVecs[0]!.set(bb.min.x, bb.min.y, zFace);
              cornerVecs[1]!.set(bb.max.x, bb.min.y, zFace);
              cornerVecs[2]!.set(bb.max.x, bb.max.y, zFace);
              cornerVecs[3]!.set(bb.min.x, bb.max.y, zFace);

              let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
              for (const c of cornerVecs) {
                c.applyMatrix4(screenArisuMesh.matrixWorld).project(camera);
                const px = (c.x * 0.5 + 0.5) * viewW;
                const py = (-c.y * 0.5 + 0.5) * viewH;
                if (px < minX) minX = px;
                if (px > maxX) maxX = px;
                if (py < minY) minY = py;
                if (py > maxY) maxY = py;
              }
              const left = Math.max(0, minX);
              const top = Math.max(0, minY);
              const width = Math.max(0, Math.min(viewW, maxX) - left);
              const height = Math.max(0, Math.min(viewH, maxY) - top);
              const ready = curCam.distanceTo(goalCam) < 0.085 && curTarget.distanceTo(goalTarget) < 0.032;
              const prev = lastEmittedBounds;
              const changed = !prev
                || prev.ready !== ready
                || Math.abs(prev.left - left) > 0.75
                || Math.abs(prev.top - top) > 0.75
                || Math.abs(prev.width - width) > 0.75
                || Math.abs(prev.height - height) > 0.75;
              if (changed && width > 40 && height > 30) {
                const nextBounds: MonitorScreenBounds = { left, top, width, height, ready };
                lastEmittedBounds = nextBounds;
                latest.onMonitorScreenBounds(nextBounds);
              }
            }
          }
        } else if (lastEmittedBounds !== null) {
          lastEmittedBounds = null;
          latest.onMonitorScreenBounds(null);
        }
      }

      const liftDamp = 1 - Math.exp(-12 * dt);
      for (const [id, base] of baseTransforms) {
        const obj = findPropRoot(handles.interactiveRoots, id); if (!obj) continue;
        const active = hovered === id && !dragging && !(id === "DESK_MONITOR_ARISU" && lastSelected === "DESK_MONITOR_ARISU");
        obj.position.y = MathUtils.lerp(obj.position.y, base.y + (active ? 0.004 : 0), liftDamp);
        const s = active ? 1.022 : 1;
        obj.scale.set(
          MathUtils.lerp(obj.scale.x, base.sx * s, liftDamp),
          MathUtils.lerp(obj.scale.y, base.sy * s, liftDamp),
          MathUtils.lerp(obj.scale.z, base.sz * s, liftDamp),
        );
      }

      if (handles.hoverRing) {
        const ringId = hovered ?? latest.selectedPropId;
        const showRing = ringId !== null && !NO_HALO_IDS.has(ringId);
        if (showRing) {
          const propObj = findPropRoot(handles.interactiveRoots, ringId);
          const ft = DESK_PROPS[ringId].focusTarget;
          const targetX = propObj ? propObj.position.x : ft[0];
          const targetZ = propObj ? propObj.position.z : ft[2];
          const targetDiam = (PROP_HALO_RADIUS[ringId] ?? 0.14) * 2;
          const rd = ringOp < 0.02 ? 1 : 1 - Math.exp(-12 * dt);
          handles.hoverRing.position.set(
            MathUtils.lerp(handles.hoverRing.position.x, targetX, rd),
            0.0022,
            MathUtils.lerp(handles.hoverRing.position.z, targetZ, rd),
          );
          ringScale = MathUtils.lerp(ringScale, targetDiam, rd);
          const pulse = 1 + Math.sin(elapsed * 2.4) * 0.025;
          handles.hoverRing.scale.set(ringScale * pulse, ringScale * pulse, 1);
        }
        ringOp = MathUtils.lerp(ringOp, showRing ? (lastDark ? 0.66 : 0.42) : 0, 1 - Math.exp(-10 * dt));
        handles.hoverRing.visible = ringOp > 0.01;
        if (handles.hoverRing.visible && !Array.isArray(handles.hoverRing.material)) {
          handles.hoverRing.material.opacity = ringOp;
        }
      }

      // Subtle mechanical keyboard spring press micro-physics
      if (handles.keyboardKeys) {
        if (keyPressTimer > 0) {
          keyPressTimer = Math.max(0, keyPressTimer - dt);
          const kp = 1 - keyPressTimer / 0.22;
          handles.keyboardKeys.position.y = -Math.sin(kp * Math.PI) * 0.0022;
        } else {
          handles.keyboardKeys.position.y = MathUtils.lerp(handles.keyboardKeys.position.y, 0, Math.min(1, dt * 16));
        }
      }

      if (latest.audioPlaying && handles.vinylDisc) handles.vinylDisc.rotation.y += dt * 1.65;

      if (handles.figurineGroup) {
        const b = Math.sin(elapsed * 2.0);
        if (nodTimer > 0) {
          nodTimer = Math.max(0, nodTimer - dt);
          const p = 1 - nodTimer / 1.1;
          const decay = 1 - p;
          const bounce = Math.sin(p * Math.PI * 2.5) * decay;
          handles.figurineGroup.scale.set(
            figBaseScale.x * (1 - bounce * 0.01),
            figBaseScale.y * (1 + Math.abs(bounce) * 0.022),
            figBaseScale.z * (1 - bounce * 0.01),
          );
          handles.figurineGroup.rotation.x = figBaseRotX + Math.sin(p * Math.PI * 2) * 0.018 * decay;
          handles.figurineGroup.position.y = figBaseY + Math.max(0, Math.sin(p * Math.PI * 2)) * 0.0025 * decay;
          const shimmer = Math.sin(p * Math.PI) * 1.1;
          for (const entry of pedestalGlowMats) {
            entry.mat.emissiveIntensity = entry.base + shimmer;
          }
        } else {
          handles.figurineGroup.scale.set(
            figBaseScale.x * (1 - b * 0.0035),
            figBaseScale.y * (1 + b * 0.0065),
            figBaseScale.z * (1 - b * 0.0035),
          );
          handles.figurineGroup.rotation.x = MathUtils.lerp(handles.figurineGroup.rotation.x, figBaseRotX, Math.min(1, dt * 8));
          const gazeYaw = pointerIsMouse && !dragging ? MathUtils.clamp(ptrNormX * 0.085, -0.09, 0.09) : 0;
          handles.figurineGroup.rotation.y = MathUtils.lerp(handles.figurineGroup.rotation.y, figBaseRotY + gazeYaw, Math.min(1, dt * 4.5));
          handles.figurineGroup.position.y = MathUtils.lerp(handles.figurineGroup.position.y, figBaseY, Math.min(1, dt * 10));
          for (const entry of pedestalGlowMats) {
            entry.mat.emissiveIntensity = MathUtils.lerp(entry.mat.emissiveIntensity, entry.base, Math.min(1, dt * 6));
          }
        }
      }

      handles.update(dt, elapsed, latest.isDark, latest.lampOn, latest.audioPlaying, latest.rainEnabled, latest.lanternOn);
      screens.update(elapsed, dt, latest.isDark);
      if (bloomEnabled && composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
      if (!firstFrameDone) { firstFrameDone = true; propsRef.current.onLoadProgress?.(78); }

      // Zero-rerender Hotspot Pins projection update
      const hotspotsVisible = Boolean(latest.showHotspots && !latest.overlayOpen && lastSelected === null);
      for (const hid of HOTSPOT_IDS) {
        const el = hotspotRefs.current.get(hid);
        if (!el) continue;
        if (!hotspotsVisible) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }
        const ft = DESK_PROPS[hid].focusTarget;
        const yOff = hid === "DESK_MONITOR_ARISU" ? 0.185 : hid === "DESK_WALL_PORTRAIT" ? -0.02 : hid === "DESK_WALL_PEGBOARD" ? 0.0 : 0.075;
        const xOff = hid === "DESK_MONITOR_ARISU" ? 0.24 : hid === "DESK_WALL_PEGBOARD" ? -0.09 : 0;
        projVec.set(ft[0] + xOff, ft[1] + yOff, ft[2]).project(camera);
        if (projVec.z < -1 || projVec.z > 1) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }
        const px = (projVec.x * 0.5 + 0.5) * viewW;
        const py = (-projVec.y * 0.5 + 0.5) * viewH;
        const inBounds = px > 24 && px < viewW - 44 && py > 68 && py < viewH - 92;
        if (!inBounds) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }
        const isHoveredPin = hovered === hid;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${isHoveredPin ? 1.18 : 1})`;
        el.style.opacity = isHoveredPin ? "1" : "0.78";
        el.style.pointerEvents = "auto";
      }

      if (typeof window !== "undefined") {
        let focusedScreenX: number | null = null;
        if (lastSelected) {
          const ft = DESK_PROPS[lastSelected].focusTarget;
          projVec.set(ft[0], ft[1], ft[2]).project(camera);
          focusedScreenX = Math.round((projVec.x * 0.5 + 0.5) * viewW);
        }
        (window as Window & { __DESK_V6_TELEMETRY__?: Record<string, unknown> }).__DESK_V6_TELEMETRY__ = {
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          geometries: renderer.info.memory.geometries,
          textures: renderer.info.memory.textures,
          avgFps: Math.round(avgFps),
          dpr: activeDpr,
          bloomEnabled,
          viewOffsetX: Math.round(curViewOffsetX),
          focusedPropId: lastSelected,
          focusedScreenX,
        };
      }

      const tipEl = tooltipRef.current, tipTextEl = tooltipTextRef.current;
      if (tipEl && tipTextEl) {
        let showTip = false;
        if (hovered && pointerIsMouse && !dragging && !latest.overlayOpen && lastSelected === null) {
          const ft = DESK_PROPS[hovered].focusTarget; projVec.set(ft[0], ft[1] + 0.11, ft[2]).project(camera);
          if (projVec.z >= -1 && projVec.z <= 1) {
            showTip = true;
            const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight), td = tipOp < 0.02 ? 1 : 1 - Math.exp(-16 * dt);
            tipX = MathUtils.lerp(tipX, MathUtils.clamp((projVec.x * 0.5 + 0.5) * w, 88, Math.max(88, w - 88)), td);
            tipY = MathUtils.lerp(tipY, MathUtils.clamp((-projVec.y * 0.5 + 0.5) * h, 68, Math.max(68, h - 110)), td);
            const txt = DESK_PROPS[hovered].label[latest.locale]; if (txt !== lastTipText) { lastTipText = txt; tipTextEl.textContent = txt; }
          }
        }
        tipOp = MathUtils.lerp(tipOp, showTip ? 1 : 0, 1 - Math.exp(-14 * dt));
        tipEl.style.opacity = tipOp > 0.01 ? tipOp.toFixed(3) : "0";
        if (tipOp > 0.01) tipEl.style.transform = `translate3d(${tipX.toFixed(1)}px, ${tipY.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
      rafId = window.requestAnimationFrame(frame);
    };

    const startLoop = () => { if (rafId === null && inView && visible && !propsRef.current.pauseRender) { clock.getDelta(); rafId = window.requestAnimationFrame(frame); } };
    resumeLoopRef.current = startLoop;
    const io = new IntersectionObserver((e) => { inView = e[0] ? e[0].isIntersecting : true; if (inView) startLoop(); }, { threshold: 0.05 });
    io.observe(container);
    document.addEventListener("visibilitychange", () => { visible = document.visibilityState === "visible"; if (visible) startLoop(); }, sig);
    startLoop();

    return () => {
      resumeLoopRef.current = null;
      envDisposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ac.abort(); io.disconnect(); resizeObs.disconnect(); scene.environment = null;
      envNightTex?.dispose(); envDayTex?.dispose();
      bloomPass?.dispose(); composer?.dispose(); composerRT?.dispose();
      cleanupGlb(); handles.dispose(); screens.dispose(); studioEnv.dispose(); renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, []);

  const copy = FALLBACK_COPY[props.locale];
  return (
    <div ref={containerRef} className="relative h-full w-full select-none overflow-hidden">
      {/* Zero-rerender Interactive Hotspot Pins */}
      {HOTSPOT_IDS.map((hid) => {
        const spec = DESK_PROPS[hid];
        const discovered = Boolean(props.discoveredProps?.has(hid));
        return (
          <button
            key={hid}
            ref={(node) => {
              if (node) hotspotRefs.current.set(hid, node);
              else hotspotRefs.current.delete(hid);
            }}
            type="button"
            aria-label={spec.label[props.locale]}
            title={spec.label[props.locale]}
            onClick={(e) => {
              e.stopPropagation();
              propsRef.current.onFirstInteraction?.();
              propsRef.current.onSelectProp(hid);
            }}
            style={{ opacity: 0, pointerEvents: "none", transform: "translate3d(-999px, -999px, 0)" }}
            className={`absolute top-0 left-0 z-10 inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border backdrop-blur-sm transition-[opacity,border-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] ${
              discovered
                ? "border-[var(--desk-border)] bg-[var(--desk-panel)]/70"
                : "border-[var(--desk-matcha)]/85 bg-[var(--desk-panel)]/85"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-[6px] w-[6px] rounded-full ${
                discovered ? "bg-[var(--desk-muted)]" : "bg-[var(--desk-matcha)]"
              }`}
            />
          </button>
        );
      })}
      <div ref={tooltipRef} aria-hidden="true" style={{ opacity: 0, transform: "translate3d(-999px, -999px, 0)" }} className="pointer-events-none absolute top-0 left-0 z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--desk-ink)] backdrop-blur-md will-change-transform">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--desk-matcha)]" /><span ref={tooltipTextRef} />
      </div>
      {fallbackActive ? (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[var(--desk-bg)] px-6 py-12 text-center transition-[padding] duration-300 ${
            props.drawerOpen ? "md:pr-[464px]" : ""
          }`}
          role="status"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={withDeskAssetVersion("/scenes/desk-studio-preview.webp")}
              alt=""
              width={1280}
              height={800}
              decoding="async"
              className="h-full w-full scale-105 object-cover object-center opacity-25 blur-md"
            />
            <div className="absolute inset-0 bg-[var(--desk-bg)]/84" />
          </div>
          <div className="relative z-10 flex max-w-lg flex-col items-center">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--desk-matcha)]">{copy.kicker}</p>
            <h2 className="font-display text-2xl font-medium text-[var(--desk-ink)]">{copy.title}</h2>
            <p className="mt-2 max-w-md text-sm text-[var(--desk-muted)]">{copy.body}</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <Link
                href={`/${props.locale}`}
                className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--desk-matcha)] px-5 text-xs font-medium text-[var(--desk-on-matcha)] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
              >
                {props.locale === "ja" ? "ライトモードへ切替" : props.locale === "id" ? "Pindah ke Mode Ringan" : "Switch to Lite Mode"}
              </Link>
              <a href="mailto:abyannz2003@gmail.com" className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]">abyannz2003@gmail.com</a>
              <a href="https://github.com/caerdfasgrae" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]">GitHub</a>
              <a href="https://linkedin.com/in/abyannandanaz" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]">LinkedIn</a>
              <a href="/llms.txt" className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]">/llms.txt</a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
