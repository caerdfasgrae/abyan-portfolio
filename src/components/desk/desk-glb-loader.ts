import {
  BoxGeometry,
  type Group,
  LoadingManager,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  type Object3D,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
} from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { withDeskAssetVersion } from "./desk-asset-version";
import { DESK_PROP_IDS, type DeskPropId } from "./desk-props";
import type { DeskScreenTextures } from "./desk-screen-textures";
import { applyDualLightmapPatch, applyFakeTranslucencyPatch } from "./desk-shaders";

interface DeskManifest {
  bundles?: string[];
}

export interface DeskGlbDynamicRefs {
  vinylDisc?: Object3D | null;
  toneArm?: Object3D | null;
  keyboardKeys?: Object3D | null;
  lampBulbMaterial?: MeshStandardMaterial | null;
  lampShadeInnerMat?: MeshStandardMaterial | null;
  phoneScreenMaterial?: MeshBasicMaterial | null;
  steamAnchor?: Object3D | null;
  screenArisuMesh?: Mesh | null;
  lanternGroup?: Object3D | null;
  lanternBodyMat?: MeshStandardMaterial | null;
  pegboardGroup?: Object3D | null;
}

export interface LoadDeskGlbOptions {
  darkBlendUniform?: { value: number };
  lampBlendUniform?: { value: number };
  sssLampUniform?: { value: number };
  sssLanternUniform?: { value: number };
  sssBotanicalUniform?: { value: number };
  onPropReplaced?: (propId: DeskPropId, nextObj: Object3D, prevObj: Object3D | null) => void;
  onShellLoaded?: (shellRoot: Object3D) => void;
  onDynamicRefs?: (refs: DeskGlbDynamicRefs) => void;
  onBundleLoaded?: (bundle: string) => void;
  onAllLoaded?: () => void;
}

function disposeMaterialTextures(mat: object, protectedTextures: ReadonlySet<Texture>): void {
  for (const val of Object.values(mat)) {
    if (val && typeof val === "object" && "isTexture" in val && val.isTexture) {
      const tex = val as Texture;
      if (!protectedTextures.has(tex)) {
        tex.dispose();
      }
    }
  }
}

function disposeObjectSubtree(obj: Object3D, protectedTextures: ReadonlySet<Texture>): void {
  obj.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.geometry?.dispose();
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of mats) {
      if (!mat) continue;
      disposeMaterialTextures(mat, protectedTextures);
      mat.dispose();
    }
  });
}

function bindScreenTextures(
  scene: Object3D,
  screens: DeskScreenTextures,
  protectedTextures: ReadonlySet<Texture>,
): MeshBasicMaterial | null {
  const screenMap: Record<string, Texture> = {
    SCREEN_ARISU: screens.arisu,
    SCREEN_CELENGAN: screens.celengan,
    SCREEN_AMAZFIT: screens.amazfit,
  };
  let celenganMat: MeshBasicMaterial | null = null;

  scene.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const targetTex = screenMap[node.name];
    if (!targetTex) return;

    targetTex.flipY = true;
    targetTex.colorSpace = SRGBColorSpace;
    targetTex.needsUpdate = true;

    const mats = Array.isArray(node.material) ? node.material : [node.material];
    const clonedMats = mats.map((rawMat) => {
      if (!rawMat || !("map" in rawMat)) return rawMat;
      const mat = typeof rawMat.clone === "function" ? rawMat.clone() : rawMat;
      const prevMap = mat.map as Texture | null | undefined;
      if (prevMap && prevMap !== targetTex && !protectedTextures.has(prevMap)) {
        prevMap.dispose();
      }
      mat.map = targetTex;
      if ("color" in mat && mat.color && typeof mat.color.setHex === "function") {
        mat.color.setHex(node.name === "SCREEN_CELENGAN" ? 0xe0e2df : 0xffffff);
      }
      if ("toneMapped" in mat) {
        mat.toneMapped = true;
      }
      mat.needsUpdate = true;
      if (node.name === "SCREEN_CELENGAN" && mat instanceof MeshBasicMaterial) {
        celenganMat = mat;
      }
      return mat;
    });
    node.material = Array.isArray(node.material) ? clonedMats : clonedMats[0];
  });
  return celenganMat;
}

function applyPropContractToSubtree(obj: Object3D, propId: DeskPropId): void {
  obj.userData.propId = propId;
  obj.traverse((child) => {
    child.userData.propId = propId;
    if (child instanceof Mesh) {
      const isScreen = child.name.startsWith("SCREEN_");
      child.castShadow = !isScreen;
      child.receiveShadow = !isScreen;
    }
  });
}

function attachInvisibleHitbox(
  parent: Object3D,
  propId: DeskPropId,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
): void {
  const hit = new Mesh(
    new BoxGeometry(w, h, d),
    new MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 }),
  );
  hit.name = `HITBOX_${propId}`;
  hit.position.set(x, y, z);
  hit.castShadow = false;
  hit.receiveShadow = false;
  hit.userData.propId = propId;
  parent.add(hit);
}

function patchCraftMaterials(
  obj: Object3D,
  nightLm: Texture | null,
  dayLm: Texture | null,
  lampLm: Texture | null,
  aoDeskMap: Texture | null,
  darkBlendUniform: { value: number },
  lampBlendUniform: { value: number },
  sssLampUniform: { value: number },
  sssLanternUniform: { value: number },
  sssBotanicalUniform: { value: number },
): void {
  const patched = new Set<MeshStandardMaterial>();
  obj.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of mats) {
      if (!(mat instanceof MeshStandardMaterial) || patched.has(mat)) continue;
      if (
        (node.name === "SHELL_TABLETOP" || node.name === "SHELL_FELT_MAT")
        && node.geometry.getAttribute("uv1")
        && nightLm
        && dayLm
      ) {
        applyDualLightmapPatch(
          mat,
          nightLm,
          dayLm,
          darkBlendUniform,
          lampLm,
          lampBlendUniform,
          aoDeskMap,
        );
        patched.add(mat);
      } else if (mat.name === "MAT_WASHI_LANTERN") {
        applyFakeTranslucencyPatch(mat, 0xffaa52, sssLanternUniform);
        patched.add(mat);
      } else if (mat.name === "MAT_LAMP_SHADE_EMERALD") {
        applyFakeTranslucencyPatch(mat, 0x3da86e, sssLampUniform);
        patched.add(mat);
      } else if (mat.name === "MAT_SUCCULENT_LEAF") {
        applyFakeTranslucencyPatch(mat, 0x86c27e, sssBotanicalUniform);
        patched.add(mat);
      } else if (mat.name === "MAT_BONSAI_FOLIAGE") {
        applyFakeTranslucencyPatch(mat, 0x62a05e, sssBotanicalUniform);
        patched.add(mat);
      }
    }
  });
}

function extractDynamicRefs(obj: Object3D, phoneScreenMaterial: MeshBasicMaterial | null): DeskGlbDynamicRefs {
  const refs: DeskGlbDynamicRefs = {};
  if (phoneScreenMaterial) refs.phoneScreenMaterial = phoneScreenMaterial;

  obj.traverse((node) => {
    if (node.name === "DESK_VINYL_DISC") refs.vinylDisc = node;
    else if (node.name === "DESK_TONEARM") refs.toneArm = node;
    else if (node.name === "DESK_KEYBOARD_KEYS") refs.keyboardKeys = node;
    else if (node.name === "ANCHOR_MATCHA_STEAM") refs.steamAnchor = node;
    else if (node.name === "SCREEN_ARISU" && node instanceof Mesh) refs.screenArisuMesh = node;
    else if (node.name === "LAMP_BULB_EMISSIVE" && node instanceof Mesh) {
      const m = Array.isArray(node.material) ? node.material[0] : node.material;
      if (m instanceof MeshStandardMaterial) refs.lampBulbMaterial = m;
    } else if (node.name === "LAMP_SHADE_INNER" && node instanceof Mesh) {
      const m = Array.isArray(node.material) ? node.material[0] : node.material;
      if (m instanceof MeshStandardMaterial) refs.lampShadeInnerMat = m;
    }
  });
  return refs;
}

function replaceMatchingProceduralProps(
  root: Group,
  gltfScene: Group,
  protectedTextures: ReadonlySet<Texture>,
  loadedProps: Object3D[],
  onPropReplaced?: LoadDeskGlbOptions["onPropReplaced"],
): void {
  const propSet = new Set<string>(DESK_PROP_IDS);
  const incoming: Array<{ propId: DeskPropId; node: Object3D }> = [];

  gltfScene.traverse((node) => {
    if (propSet.has(node.name)) {
      incoming.push({ propId: node.name as DeskPropId, node });
    }
  });

  for (const { propId, node: nextObj } of incoming) {
    applyPropContractToSubtree(nextObj, propId);
    if (propId === "DESK_WATCH_AMAZFIT") {
      attachInvisibleHitbox(nextObj, propId, 0.085, 0.085, 0.095, 0, 0.04, 0);
    } else if (propId === "DESK_NOTEBOOK_CV") {
      attachInvisibleHitbox(nextObj, propId, 0.26, 0.045, 0.21, 0, 0.02, 0.01);
    }
    const existing = root.getObjectByName(propId) ?? null;
    const targetParent = existing?.parent ?? root;
    if (existing && existing.parent) {
      existing.parent.remove(existing);
      disposeObjectSubtree(existing, protectedTextures);
    }
    targetParent.add(nextObj);
    loadedProps.push(nextObj);
    onPropReplaced?.(propId, nextObj, existing);
  }
}

export function loadOptionalDeskGlbBundles(
  root: Group,
  screens: DeskScreenTextures,
  options?: LoadDeskGlbOptions | ((bundle: string) => void),
): () => void {
  const opts: LoadDeskGlbOptions = typeof options === "function"
    ? { onBundleLoaded: options }
    : (options ?? {});
  const darkBlendUniform = opts.darkBlendUniform ?? { value: 1 };
  const lampBlendUniform = opts.lampBlendUniform ?? { value: 1 };
  const sssLampUniform = opts.sssLampUniform ?? { value: 0.24 };
  const sssLanternUniform = opts.sssLanternUniform ?? { value: 0.24 };
  const sssBotanicalUniform = opts.sssBotanicalUniform ?? { value: 0.22 };

  const protectedTextures = new Set<Texture>([
    screens.arisu,
    screens.celengan,
    screens.amazfit,
  ]);

  const controller = new AbortController();
  const manager = new LoadingManager();
  const loadedProps: Object3D[] = [];
  const loadedScenes: Object3D[] = [];
  const ownedTextures: Texture[] = [];
  let dracoLoader: DRACOLoader | null = null;
  let cancelled = false;

  const loadUv1Texture = async (url: string, isSrgb: boolean): Promise<Texture | null> => {
    try {
      const tex = await new TextureLoader().loadAsync(url);
      if (cancelled) {
        tex.dispose();
        return null;
      }
      tex.flipY = false;
      tex.channel = 1;
      tex.colorSpace = isSrgb ? SRGBColorSpace : NoColorSpace;
      tex.needsUpdate = true;
      ownedTextures.push(tex);
      protectedTextures.add(tex);
      return tex;
    } catch {
      return null;
    }
  };

  const run = async (): Promise<void> => {
    let manifest: DeskManifest;
    try {
      const res = await fetch(withDeskAssetVersion("/models/desk/manifest.json"), {
        signal: controller.signal,
        cache: "no-store",
      });
      if (!res.ok) return;
      manifest = (await res.json()) as DeskManifest;
    } catch {
      return;
    }

    const bundles = Array.isArray(manifest.bundles)
      ? manifest.bundles.filter((b): b is string => typeof b === "string" && b.trim().length > 0)
      : [];
    if (bundles.length === 0 || cancelled) {
      if (!cancelled) opts.onAllLoaded?.();
      return;
    }

    const [nightLm, dayLm, lampLm, aoDeskMap] = await Promise.all([
      loadUv1Texture(withDeskAssetVersion("/textures/desk/lightmap-midnight.webp"), true),
      loadUv1Texture(withDeskAssetVersion("/textures/desk/lightmap-morning.webp"), true),
      loadUv1Texture(withDeskAssetVersion("/textures/desk/lightmap-lamp.webp"), true),
      loadUv1Texture(withDeskAssetVersion("/textures/desk/ao-desk.webp"), false),
    ]);

    const loader = new GLTFLoader(manager);
    dracoLoader = new DRACOLoader(manager);
    dracoLoader.setDecoderPath("/draco/");
    loader.setDRACOLoader(dracoLoader);
    loader.setMeshoptDecoder(MeshoptDecoder);

    await Promise.allSettled(
      bundles.map(async (bundle) => {
        if (cancelled) return;
        const rawUrl = bundle.startsWith("/") ? bundle : `/models/desk/${bundle}`;
        const url = withDeskAssetVersion(rawUrl);
        try {
          const gltf = await loader.loadAsync(url);
          if (cancelled) {
            disposeObjectSubtree(gltf.scene, protectedTextures);
            return;
          }
          const phoneMat = bindScreenTextures(gltf.scene, screens, protectedTextures);
          patchCraftMaterials(
            gltf.scene,
            nightLm,
            dayLm,
            lampLm,
            aoDeskMap,
            darkBlendUniform,
            lampBlendUniform,
            sssLampUniform,
            sssLanternUniform,
            sssBotanicalUniform,
          );

          let shellLanternGroup: Object3D | null = null;
          let shellLanternMat: MeshStandardMaterial | null = null;
          let shellPegboardGroup: Object3D | null = null;

          const shellNode = gltf.scene.getObjectByName("DESK_STUDIO_SHELL_V6");
          if (shellNode) {
            shellNode.traverse((c) => {
              if (c instanceof Mesh) {
                c.castShadow = c.name !== "SHELL_FELT_MAT";
                c.receiveShadow = true;
              }
            });
            root.add(shellNode);
            loadedProps.push(shellNode);
            opts.onShellLoaded?.(shellNode);

            const pegboard = shellNode.getObjectByName("DESK_WALL_PEGBOARD");
            if (pegboard) {
              applyPropContractToSubtree(pegboard, "DESK_WALL_PEGBOARD");
              attachInvisibleHitbox(pegboard, "DESK_WALL_PEGBOARD", 0.38, 0.34, 0.09, 0, 0, 0.03);
              shellPegboardGroup = pegboard;
              opts.onPropReplaced?.("DESK_WALL_PEGBOARD", pegboard, null);
            }

            const lantern = shellNode.getObjectByName("DESK_WASHI_LANTERN");
            if (lantern) {
              applyPropContractToSubtree(lantern, "DESK_WASHI_LANTERN");
              attachInvisibleHitbox(lantern, "DESK_WASHI_LANTERN", 0.22, 0.28, 0.22, 0, 0, 0);
              shellLanternGroup = lantern;
              const bodyNode = lantern.getObjectByName("LANTERN_WASHI_BODY");
              if (bodyNode instanceof Mesh) {
                const raw = Array.isArray(bodyNode.material) ? bodyNode.material[0] : bodyNode.material;
                if (raw instanceof MeshStandardMaterial) {
                  raw.emissive.setHex(0xe89a4a);
                  raw.emissiveIntensity = 0.78;
                  raw.needsUpdate = true;
                  shellLanternMat = raw;
                }
              }
              opts.onPropReplaced?.("DESK_WASHI_LANTERN", lantern, null);
            }
          }

          replaceMatchingProceduralProps(
            root,
            gltf.scene,
            protectedTextures,
            loadedProps,
            opts.onPropReplaced,
          );

          const refs = extractDynamicRefs(root, phoneMat);
          if (shellLanternGroup) refs.lanternGroup = shellLanternGroup;
          if (shellLanternMat) refs.lanternBodyMat = shellLanternMat;
          if (shellPegboardGroup) refs.pegboardGroup = shellPegboardGroup;
          if (Object.keys(refs).length > 0) {
            opts.onDynamicRefs?.(refs);
          }

          loadedScenes.push(gltf.scene);
          opts.onBundleLoaded?.(bundle);
        } catch {
          // Keep procedural fallback silently if a bundle fails to load
        }
      }),
    );
    if (!cancelled) opts.onAllLoaded?.();
  };

  void run();

  return () => {
    cancelled = true;
    controller.abort();
    if (typeof (manager as LoadingManager & { abort?: () => void }).abort === "function") {
      (manager as LoadingManager & { abort?: () => void }).abort?.();
    }
    dracoLoader?.dispose();
    dracoLoader = null;
    for (const propObj of loadedProps) {
      propObj.parent?.remove(propObj);
      disposeObjectSubtree(propObj, protectedTextures);
    }
    loadedProps.length = 0;
    for (const sceneObj of loadedScenes) {
      disposeObjectSubtree(sceneObj, protectedTextures);
    }
    loadedScenes.length = 0;
    for (const tex of ownedTextures) {
      tex.dispose();
    }
    ownedTextures.length = 0;
  };
}
