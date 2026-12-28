import { type Group, Mesh, type Object3D } from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DESK_PROP_IDS, type DeskPropId } from "./desk-props";
import type { DeskScreenTextures } from "./desk-screen-textures";

interface DeskManifest {
  bundles?: string[];
}

function disposeObjectSubtree(obj: Object3D): void {
  obj.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.geometry?.dispose();
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of mats) {
      mat?.dispose();
    }
  });
}

function bindScreenTextures(scene: Object3D, screens: DeskScreenTextures): void {
  const screenMap: Record<string, DeskScreenTextures[keyof Omit<DeskScreenTextures, "update" | "dispose">]> = {
    SCREEN_ARISU: screens.arisu,
    SCREEN_CELENGAN: screens.celengan,
    SCREEN_AMAZFIT: screens.amazfit,
    SCREEN_HANDHELD: screens.handheld,
  };

  scene.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const targetTex = screenMap[node.name];
    if (!targetTex) return;
    const mat = node.material;
    if (mat && "map" in mat) {
      mat.map = targetTex;
      mat.needsUpdate = true;
    }
  });
}

function replaceMatchingProceduralProps(root: Group, gltfScene: Group): void {
  const propSet = new Set<string>(DESK_PROP_IDS);
  const incoming: Object3D[] = [];

  gltfScene.traverse((node) => {
    if (propSet.has(node.name)) {
      node.userData.propId = node.name as DeskPropId;
      incoming.push(node);
    }
  });

  for (const nextObj of incoming) {
    const existing = root.getObjectByName(nextObj.name);
    if (existing && existing.parent) {
      const parent = existing.parent;
      parent.remove(existing);
      disposeObjectSubtree(existing);
    }
    root.add(nextObj);
  }
}

export function loadOptionalDeskGlbBundles(
  root: Group,
  screens: DeskScreenTextures,
  onBundleLoaded?: (bundle: string) => void,
): () => void {
  const controller = new AbortController();
  const loadedRoots: Object3D[] = [];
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
    if (bundles.length === 0 || cancelled) return;

    const loader = new GLTFLoader();
    dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/");
    loader.setDRACOLoader(dracoLoader);

    for (const bundle of bundles) {
      if (cancelled) break;
      const url = bundle.startsWith("/") ? bundle : `/models/desk/${bundle}`;
      try {
        const gltf = await loader.loadAsync(url);
        if (cancelled) {
          disposeObjectSubtree(gltf.scene);
          break;
        }
        bindScreenTextures(gltf.scene, screens);
        replaceMatchingProceduralProps(root, gltf.scene);
        loadedRoots.push(gltf.scene);
        onBundleLoaded?.(bundle);
      } catch {
        // Keep procedural fallback silently if a bundle fails to load
      }
    }
  };

  void run();

  return () => {
    cancelled = true;
    controller.abort();
    dracoLoader?.dispose();
    dracoLoader = null;
    for (const obj of loadedRoots) {
      disposeObjectSubtree(obj);
    }
    loadedRoots.length = 0;
  };
}
