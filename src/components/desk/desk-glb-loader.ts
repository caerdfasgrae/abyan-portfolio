import {
  type Group,
  LoadingManager,
  Mesh,
  type Object3D,
  SRGBColorSpace,
  type Texture,
} from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DESK_PROP_IDS, type DeskPropId } from "./desk-props";
import type { DeskScreenTextures } from "./desk-screen-textures";

interface DeskManifest {
  bundles?: string[];
}

export interface LoadDeskGlbOptions {
  onPropReplaced?: (propId: DeskPropId, nextObj: Object3D, prevObj: Object3D | null) => void;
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
): void {
  const screenMap: Record<string, Texture> = {
    SCREEN_ARISU: screens.arisu,
    SCREEN_CELENGAN: screens.celengan,
    SCREEN_AMAZFIT: screens.amazfit,
    SCREEN_HANDHELD: screens.handheld,
  };

  scene.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const targetTex = screenMap[node.name];
    if (!targetTex) return;

    // Ensure upright crisp orientation for CanvasTexture on GLB unlit screens (e.g. SCREEN_AMAZFIT)
    targetTex.flipY = true;
    targetTex.colorSpace = SRGBColorSpace;
    targetTex.needsUpdate = true;

    const mats = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of mats) {
      if (!mat || !("map" in mat)) continue;
      const prevMap = mat.map as Texture | null | undefined;
      if (prevMap && prevMap !== targetTex && !protectedTextures.has(prevMap)) {
        prevMap.dispose();
      }
      mat.map = targetTex;
      if ("color" in mat && mat.color && typeof mat.color.setHex === "function") {
        mat.color.setHex(0xffffff);
      }
      mat.needsUpdate = true;
    }
  });
}

function applyPropContractToSubtree(obj: Object3D, propId: DeskPropId): void {
  obj.userData.propId = propId;
  obj.traverse((child) => {
    child.userData.propId = propId;
    if (child instanceof Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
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
  const protectedTextures = new Set<Texture>([
    screens.arisu,
    screens.celengan,
    screens.amazfit,
    screens.handheld,
  ]);

  const controller = new AbortController();
  const manager = new LoadingManager();
  const loadedProps: Object3D[] = [];
  const loadedScenes: Object3D[] = [];
  let dracoLoader: DRACOLoader | null = null;
  let cancelled = false;

  const run = async (): Promise<void> => {
    let manifest: DeskManifest;
    try {
      const res = await fetch("/models/desk/manifest.json", {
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

    const loader = new GLTFLoader(manager);
    dracoLoader = new DRACOLoader(manager);
    dracoLoader.setDecoderPath("/draco/");
    loader.setDRACOLoader(dracoLoader);

    await Promise.allSettled(
      bundles.map(async (bundle) => {
        if (cancelled) return;
        const url = bundle.startsWith("/") ? bundle : `/models/desk/${bundle}`;
        try {
          const gltf = await loader.loadAsync(url);
          if (cancelled) {
            disposeObjectSubtree(gltf.scene, protectedTextures);
            return;
          }
          bindScreenTextures(gltf.scene, screens, protectedTextures);
          replaceMatchingProceduralProps(
            root,
            gltf.scene,
            protectedTextures,
            loadedProps,
            opts.onPropReplaced,
          );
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
  };
}
