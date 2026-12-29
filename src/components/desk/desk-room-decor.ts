import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture,
  CylinderGeometry, DoubleSide, Euler, Group, InstancedMesh, LatheGeometry, LineBasicMaterial,
  LineSegments, type Material, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, Quaternion, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace,
  TextureLoader, TorusGeometry, Vector2, Vector3,
} from "three";
import { withDeskAssetVersion } from "./desk-asset-version";
import type { ResourceTracker } from "./desk-procedural-props";
import {
  applyFakeTranslucencyPatch, createDustMotesSystem, createSkyBackdropMaterial,
  createVolumetricShaftMaterial, createWindowRainGlassMaterial,
} from "./desk-shaders";
import type { DeskProceduralTextures } from "./desk-textures";

export interface StudioRoomDecorHandles {
  group: Group;
  windowGroup: Group;
  wallPortraitGroup: Group;
  pegboardGroup: Group;
  lanternGroup: Group;
  lanternGlowMat: SpriteMaterial;
  lanternShadeMat: MeshStandardMaterial;
  windowRainMesh: LineSegments;
  hideProceduralPegboardAndLantern?: () => void;
  setPortraitHover?: (hovered: boolean) => void;
  update: (
    dt: number,
    elapsed: number,
    darkBlend: number,
    rainBlend: number,
    rainActive: boolean,
    lanternOn: boolean,
  ) => void;
  setTheme: (isDark: boolean, rainEnabled: boolean) => void;
  dispose: () => void;
}

const noopRay = () => {};

function addBox(
  parent: Group, t: ResourceTracker, w: number, h: number, d: number,
  mat: Material, x: number, y: number, z: number, cast = false, receive = true,
): Mesh {
  const m = new Mesh(t.geo(new BoxGeometry(w, h, d)), mat);
  m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = receive;
  parent.add(m); return m;
}

function makeValleyAlphaMap(t: ResourceTracker): CanvasTexture {
  const c = document.createElement("canvas"); c.width = 4; c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, "#000000"); g.addColorStop(0.22, "#000000");
    g.addColorStop(0.36, "#ffffff"); g.addColorStop(1, "#ffffff");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 4, 64);
  }
  const tex = new CanvasTexture(c); tex.needsUpdate = true; return t.tex(tex);
}

/** Curved lance-shaped bamboo leaf blade with clean UVs for veined leaf texture. */
function createBambooLeafGeo(t: ResourceTracker): BufferGeometry {
  const pts: number[] = [];
  const uvs: number[] = [];
  const segs = 6;
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs;
    const x0 = u0 * 0.145, x1 = u1 * 0.145;
    const y0 = 0.010 * u0 - 0.036 * u0 * u0, y1 = 0.010 * u1 - 0.036 * u1 * u1;
    const z0 = 0.012 * Math.sin(u0 * Math.PI), z1 = 0.012 * Math.sin(u1 * Math.PI);
    const w0 = 0.014 * Math.sin(Math.pow(u0, 0.70) * Math.PI);
    const w1 = 0.014 * Math.sin(Math.pow(u1, 0.70) * Math.PI);
    pts.push(
      x0, y0 - w0, z0, x1, y1 - w1, z1, x1, y1 + w1, z1,
      x0, y0 - w0, z0, x1, y1 + w1, z1, x0, y0 + w0, z0,
    );
    uvs.push(
      u0, 0.0, u1, 0.0, u1, 1.0,
      u0, 0.0, u1, 1.0, u0, 1.0,
    );
  }
  const geo = t.geo(new BufferGeometry());
  geo.setAttribute("position", new BufferAttribute(new Float32Array(pts), 3));
  geo.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geo.computeVertexNormals();
  return geo;
}

/** Segmented tapered organic bamboo culm with swollen nodal knuckles and subtle natural bow (height = 2.70m). */
function createSegmentedBambooCulmGeo(t: ResourceTracker, baseRadius: number, height: number, bowX: number): BufferGeometry {
  const pts: Vector2[] = [];
  const internodes = 8;
  const stepsPerNode = 5;
  const totalSteps = internodes * stepsPerNode;
  for (let i = 0; i <= totalSteps; i++) {
    const frac = i / totalSteps;
    const y = frac * height;
    const taper = 1.0 - frac * 0.34;
    const nodePhase = (i % stepsPerNode) / stepsPerNode;
    // Slight concave waist mid-internode + crisp swollen knuckle ridge at each node boundary
    const waist = 1.0 - 0.04 * Math.sin(nodePhase * Math.PI);
    const knuckle = nodePhase === 0 && i > 0 && i < totalSteps ? 1.13 : (nodePhase === 0.2 || nodePhase === 0.8 ? 1.025 : 1.0);
    pts.push(new Vector2(baseRadius * taper * waist * knuckle, y));
  }
  const geo = new LatheGeometry(pts, 12);
  // Apply gentle organic bow along height so stalks never look like rigid geometric pipes
  const pos = geo.attributes.position;
  if (pos) {
    for (let i = 0; i < pos.count; i++) {
      const py = pos.getY(i);
      const u = py / height;
      pos.setX(i, pos.getX(i) + Math.sin(u * Math.PI) * bowX);
    }
    geo.computeVertexNormals();
  }
  return t.geo(geo);
}

interface LeafInstanceBinding {
  stalkIndex: number;
  localMatrix: Matrix4;
  bucket: 0 | 1;
  instanceIndex: number;
}

export function buildStudioRoomDecor(
  textures: DeskProceduralTextures, t: ResourceTracker, initialDark: boolean,
): StudioRoomDecorHandles {
  const group = new Group();
  group.name = "MATCHA_STUDIO_ROOM";

  const wallMat = t.mat(new MeshStandardMaterial({
    color: initialDark ? 0x1a1e22 : 0xe9e7e1,
    map: textures.plasterMap,
    bumpMap: textures.plasterBump,
    bumpScale: 0.0045,
    roughness: 0.94,
    metalness: 0.0,
  }));
  const ceilingMat = t.mat(new MeshStandardMaterial({
    color: initialDark ? 0x14181b : 0xdedad2,
    map: textures.plasterMap,
    bumpMap: textures.plasterBump,
    bumpScale: 0.0035,
    roughness: 0.96,
    metalness: 0.0,
  }));
  const cedarMat = t.mat(new MeshStandardMaterial({
    color: 0x4b382b, map: textures.woodMap, bumpMap: textures.woodBump, bumpScale: 0.0035, roughness: 0.76, metalness: 0.0,
  }));
  const darkWoodMat = t.mat(new MeshStandardMaterial({
    color: 0x2b241f, map: textures.woodMap, bumpMap: textures.woodBump, bumpScale: 0.0045, roughness: 0.80, metalness: 0.0,
  }));
  const floorMat = t.mat(new MeshStandardMaterial({
    color: initialDark ? 0x3b3129 : 0x9b856e, map: textures.woodMap, bumpMap: textures.woodBump, bumpScale: 0.005, roughness: 0.8, metalness: 0.0,
  }));
  const brassMat = t.mat(new MeshStandardMaterial({ color: 0xcba05c, roughness: 0.28, metalness: 0.86 }));
  const ceramicMat = t.mat(new MeshStandardMaterial({ color: 0x334d42, roughness: 0.38, metalness: 0.06 }));
  const leafMat = t.mat(new MeshStandardMaterial({ color: 0x3e6b4a, roughness: 0.76, metalness: 0.0, side: DoubleSide }));
  const hpMat = t.mat(new MeshStandardMaterial({ color: 0x1e2226, roughness: 0.38, metalness: 0.4 }));
  const washiSideMat = t.mat(new MeshStandardMaterial({
    color: 0xf4ecda, emissive: 0xffd7a3, emissiveIntensity: initialDark ? 0.12 : 0.05, transparent: true, opacity: 0.82, roughness: 0.9,
  }));

  // 1. ENCLOSED STUDIO SHELL (5.2m back wall w/ recessed alcove, side returns, ceiling, floorboards)
  const shell: Array<[number, number, number, Material, number, number, number, boolean, boolean]> = [
    [1.95, 2.8, 0.18, wallMat, -1.625, 0.55, -0.45, true, true], [1.95, 2.8, 0.18, wallMat, 1.625, 0.55, -0.45, true, true],
    [1.3, 0.865, 0.18, wallMat, 0, -0.4175, -0.45, false, true], [1.3, 1.085, 0.18, wallMat, 0, 1.4075, -0.45, false, true],
    [0.1, 2.5, 4.16, wallMat, -1.65, 0.45, 1.59, false, true], [0.1, 2.5, 4.16, wallMat, 1.65, 0.45, 1.59, false, true],
    [3.4, 2.5, 0.1, wallMat, 0, 0.45, 3.66, false, false], [3.5, 0.08, 4.26, ceilingMat, 0, 1.64, 1.59, false, false],
    [0.96, 0.76, 0.025, darkWoodMat, -1.14, -0.36, -0.352, false, true], [0.96, 0.76, 0.025, darkWoodMat, 1.14, -0.36, -0.352, false, true],
    [0.025, 0.76, 4.05, darkWoodMat, -1.59, -0.36, 1.56, false, true], [0.025, 0.76, 4.05, darkWoodMat, 1.59, -0.36, 1.56, false, true],
    [0.09, 2.4, 0.09, cedarMat, -1.61, 0.45, -0.36, false, true], [0.09, 2.4, 0.09, cedarMat, 1.61, 0.45, -0.36, false, true],
  ];
  for (const [w, h, d, m, x, y, z, c, r] of shell) addBox(group, t, w, h, d, m, x, y, z, c, r);
  for (const rz of [-0.18, 0.42, 1.02, 1.62]) addBox(group, t, 3.26, 0.075, 0.075, cedarMat, 0, 1.56, rz, false, false);

  const floor = new Mesh(t.geo(new PlaneGeometry(3.6, 4.3)), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.74, 1.56); floor.receiveShadow = true; group.add(floor);
  addBox(group, t, 1.82, 0.008, 1.24, t.mat(new MeshStandardMaterial({ color: 0x1d2b28, roughness: 0.88 })), 0, -0.736, 0.06, false, true);
  addBox(group, t, 1.72, 0.01, 1.14, t.mat(new MeshStandardMaterial({ color: 0x9fa37c, roughness: 0.92 })), 0, -0.734, 0.06, false, true);

  // 2. LEFT WALL STORY CORNER (Interactive Portrait w/ gallery light, floating cedar shelves, LED strip, matcha tin)
  const wallPortraitGroup = new Group();
  wallPortraitGroup.name = "DESK_WALL_PORTRAIT";
  wallPortraitGroup.userData.propId = "DESK_WALL_PORTRAIT";
  wallPortraitGroup.position.set(-0.96, 0.635, -0.348);
  addBox(wallPortraitGroup, t, 0.30, 0.39, 0.02, cedarMat, 0, 0, 0, true, true);
  const portraitMatBacking = t.mat(new MeshStandardMaterial({ color: 0xe6dfd2, roughness: 0.88, metalness: 0.0 }));
  addBox(wallPortraitGroup, t, 0.268, 0.358, 0.004, portraitMatBacking, 0, 0, 0.01, false, true);
  const posterMat = t.mat(new MeshStandardMaterial({
    map: textures.studioPoster,
    roughness: 0.52,
    metalness: 0.0,
    emissive: 0xffe4bc,
    emissiveIntensity: 0.02,
  }));
  const posterArt = new Mesh(t.geo(new PlaneGeometry(0.256, 0.344)), posterMat);
  posterArt.position.set(0, 0, 0.013);
  wallPortraitGroup.add(posterArt);
  // Slim brass gallery picture light above frame
  addBox(wallPortraitGroup, t, 0.022, 0.012, 0.056, brassMat, 0, 0.214, 0.022, false, false);
  const galleryTubeMat = t.mat(new MeshStandardMaterial({
    color: 0xfff0d0,
    emissive: 0xffd59a,
    emissiveIntensity: initialDark ? 1.35 : 0.12,
    roughness: 0.28,
  }));
  const galleryTube = new Mesh(t.geo(new CylinderGeometry(0.006, 0.006, 0.18, 12)), galleryTubeMat);
  galleryTube.rotation.z = Math.PI / 2;
  galleryTube.position.set(0, 0.214, 0.052);
  wallPortraitGroup.add(galleryTube);
  // Invisible padded raycast hitbox for effortless desktop/mobile clicking
  const portraitHitbox = new Mesh(
    t.geo(new BoxGeometry(0.38, 0.48, 0.05)),
    t.mat(new MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 })),
  );
  portraitHitbox.position.set(0, 0.01, 0.02);
  wallPortraitGroup.add(portraitHitbox);
  wallPortraitGroup.traverse((child) => {
    child.userData.propId = "DESK_WALL_PORTRAIT";
  });
  group.add(wallPortraitGroup);

  addBox(group, t, 0.52, 0.022, 0.145, cedarMat, -1.0, 0.28, -0.285, true, true);
  const ledStripMat = t.mat(new MeshStandardMaterial({ color: 0xffd79e, emissive: 0xffb96a, emissiveIntensity: initialDark ? 1.75 : 0.22, roughness: 0.3 }));
  addBox(group, t, 0.44, 0.006, 0.012, ledStripMat, -1.0, 0.266, -0.32, false, false);
  const tin = new Mesh(t.geo(new CylinderGeometry(0.028, 0.028, 0.072, 20)), ceramicMat); tin.position.set(-0.92, 0.328, -0.275); tin.castShadow = true; group.add(tin);
  const tinLid = new Mesh(t.geo(new CylinderGeometry(0.029, 0.029, 0.012, 20)), brassMat); tinLid.position.set(-0.92, 0.368, -0.275); group.add(tinLid);

  // Procedural fallback group hidden automatically once studio-craft-shell.glb loads (pegboard, lantern, bonsai, books, succulent)
  const procShellFallback = new Group();
  procShellFallback.name = "DESK_PROC_SHELL_FALLBACK";
  group.add(procShellFallback);

  for (const [bx, by, bw, bh, col] of [[-1.18, 0.355, 0.026, 0.13, 0x2f5a47], [-1.15, 0.36, 0.024, 0.14, 0xd8c8ac], [-1.12, 0.35, 0.028, 0.12, 0xb5533f], [-1.08, 0.355, 0.024, 0.13, 0x2d3f4d]] as const) {
    addBox(procShellFallback, t, bw, bh, 0.095, t.mat(new MeshStandardMaterial({ color: col, roughness: 0.82 })), bx, by, -0.28, true, true);
  }
  addBox(procShellFallback, t, 0.022, 0.125, 0.092, t.mat(new MeshStandardMaterial({ color: 0x6f8c76, roughness: 0.8 })), -1.03, 0.35, -0.28, true, true).rotation.z = 0.28;
  const pot = new Mesh(t.geo(new CylinderGeometry(0.038, 0.028, 0.05, 16)), t.mat(new MeshStandardMaterial({ color: 0xa45d42, roughness: 0.78 })));
  pot.position.set(-0.82, 0.316, -0.275); pot.castShadow = true; procShellFallback.add(pot);
  const trunk = new Mesh(t.geo(new CylinderGeometry(0.005, 0.009, 0.072, 8)), darkWoodMat); trunk.position.set(-0.82, 0.365, -0.275); trunk.rotation.z = 0.18; procShellFallback.add(trunk);
  const leafGeo = t.geo(new SphereGeometry(0.026, 10, 8));
  for (const [lx, ly, lz, sx] of [[-0.84, 0.405, -0.275, 1.3], [-0.8, 0.42, -0.265, 1.1], [-0.81, 0.39, -0.295, 1.2]] as const) {
    const f = new Mesh(leafGeo, leafMat); f.position.set(lx, ly, lz); f.scale.set(sx, 0.65, 0.95); procShellFallback.add(f);
  }

  addBox(group, t, 0.2, 0.022, 0.6, cedarMat, -1.5, 0.56, 0.08, false, true);
  addBox(group, t, 0.12, 0.032, 0.17, t.mat(new MeshStandardMaterial({ color: 0xd9cdb6, roughness: 0.84 })), -1.49, 0.588, 0.02, false, true);
  addBox(group, t, 0.11, 0.028, 0.16, t.mat(new MeshStandardMaterial({ color: 0x3b5949, roughness: 0.84 })), -1.49, 0.618, 0.03, false, true);

  // 3. RIGHT WALL STORY CORNER (Procedural fallback replaced by studio-craft-shell.glb)
  const pegboardGroup = new Group();
  pegboardGroup.name = "DESK_WALL_PEGBOARD";
  pegboardGroup.userData.propId = "DESK_WALL_PEGBOARD";
  addBox(pegboardGroup, t, 0.36, 0.32, 0.014, t.mat(new MeshStandardMaterial({ color: 0xd8c3a3, roughness: 0.74 })), 1.03, 0.27, -0.35, false, true);
  addBox(pegboardGroup, t, 0.13, 0.155, 0.006, t.mat(new MeshStandardMaterial({ color: 0xf6f0e3, roughness: 0.88 })), 1.11, 0.295, -0.34, false, true);
  addBox(pegboardGroup, t, 0.13, 0.022, 0.008, t.mat(new MeshStandardMaterial({ color: 0xb64a3d, roughness: 0.7 })), 1.11, 0.362, -0.339, false, false);
  const peg = new Mesh(t.geo(new CylinderGeometry(0.006, 0.006, 0.038, 10)), cedarMat);
  peg.rotation.x = Math.PI / 2; peg.position.set(0.945, 0.325, -0.326); pegboardGroup.add(peg);
  const hpBand = new Mesh(t.geo(new TorusGeometry(0.042, 0.0065, 8, 22, Math.PI)), hpMat);
  hpBand.position.set(0.945, 0.282, -0.318); pegboardGroup.add(hpBand);
  for (const hx of [0.903, 0.987]) {
    const cup = new Mesh(t.geo(new CylinderGeometry(0.02, 0.02, 0.016, 16)), hpMat);
    cup.rotation.z = Math.PI / 2; cup.position.set(hx, 0.268, -0.318); pegboardGroup.add(cup);
  }
  pegboardGroup.traverse((c) => { c.userData.propId = "DESK_WALL_PEGBOARD"; });
  procShellFallback.add(pegboardGroup);

  const lanternPivot = new Group();
  lanternPivot.name = "DESK_WASHI_LANTERN";
  lanternPivot.userData.propId = "DESK_WASHI_LANTERN";
  lanternPivot.position.set(0.84, 1.56, -0.14);
  const cord = new Mesh(t.geo(new CylinderGeometry(0.003, 0.003, 0.78, 8)), hpMat); cord.position.y = -0.39; lanternPivot.add(cord);
  const lanternShadeMat = t.mat(new MeshStandardMaterial({ color: 0xf2e3c8, emissive: 0xe89a4a, emissiveIntensity: initialDark ? 0.78 : 0.1, roughness: 0.88 }));
  const lanternBody = new Mesh(t.geo(new SphereGeometry(0.095, 22, 16)), lanternShadeMat);
  lanternBody.scale.set(0.9, 1.32, 0.9); lanternBody.position.y = -0.9; lanternPivot.add(lanternBody);
  for (const ry of [-0.774, -1.026]) {
    const cap = new Mesh(t.geo(new CylinderGeometry(0.04, 0.04, 0.015, 18)), darkWoodMat); cap.position.y = ry; lanternPivot.add(cap);
  }
  lanternPivot.traverse((c) => { c.userData.propId = "DESK_WASHI_LANTERN"; });
  procShellFallback.add(lanternPivot);
  const lanternGlowMat = t.mat(new SpriteMaterial({ map: textures.softGlow, color: 0xffb363, transparent: true, opacity: initialDark ? 0.28 : 0.03, blending: AdditiveBlending, depthWrite: false }));
  const lanternGlow = new Sprite(lanternGlowMat); lanternGlow.position.set(0.84, 0.66, -0.14); lanternGlow.scale.set(0.42, 0.48, 1); lanternGlow.raycast = noopRay;
  group.add(lanternGlow);

  // 4. RECESSED WINDOW ALCOVE & TIGHTENED ARCHITECTURAL CEDAR MULLIONS (DESK_WINDOW_VALLEY)
  const windowGroup = new Group(); windowGroup.name = "DESK_WINDOW_VALLEY";
  windowGroup.userData.propId = "DESK_WINDOW_VALLEY"; windowGroup.position.set(0, 0.44, -0.36);
  // Tightened outer windowsill depth (0.23 -> 0.16, dark textured cedar drip edge) eliminates washed-out exterior ledge gap!
  const frameSpecs: Array<[number, number, number, Material, number, number, number, boolean]> = [
    [1.38, 0.036, 0.16, darkWoodMat, 0, -0.425, -0.045, true],
    [1.38, 0.010, 0.045, cedarMat, 0, -0.409, 0.022, false],   // Chamfered indoor sill lip highlight
    [1.34, 0.04, 0.18, cedarMat, 0, 0.425, -0.07, false],
    [0.04, 0.86, 0.18, cedarMat, -0.65, 0, -0.07, true],
    [0.04, 0.86, 0.18, cedarMat, 0.65, 0, -0.07, true],
    [0.018, 0.82, 0.028, cedarMat, 0, 0, -0.02, true],
    [0.026, 0.82, 0.010, darkWoodMat, 0, 0, -0.010, false],    // Stepped center mullion molding
    [1.26, 0.015, 0.026, cedarMat, 0, -0.08, -0.02, true],
    [1.26, 0.022, 0.008, darkWoodMat, 0, -0.08, -0.011, false],// Stepped transom molding
    [0.012, 0.82, 0.02, cedarMat, -0.55, 0, -0.02, false],
    [0.012, 0.82, 0.02, cedarMat, 0.55, 0, -0.02, false],
    [0.085, 0.81, 0.004, washiSideMat, -0.595, 0, -0.022, false],
    [0.085, 0.81, 0.004, washiSideMat, 0.595, 0, -0.022, false],
  ];
  for (const [w, h, d, m, x, y, z, c] of frameSpecs) addBox(windowGroup, t, w, h, d, m, x, y, z, c, true);

  // Fallback procedural windowsill succulent (hidden once studio-craft-shell.glb loads sculpted Echeveria pot)
  const sillFallback = new Group();
  sillFallback.position.set(0, 0.44, -0.36);
  const sillPot = new Mesh(t.geo(new CylinderGeometry(0.026, 0.02, 0.036, 14)), ceramicMat);
  sillPot.position.set(-0.48, -0.39, -0.01); sillPot.castShadow = true; sillFallback.add(sillPot);
  const succGeo = t.geo(new SphereGeometry(0.012, 8, 6));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, p = new Mesh(succGeo, leafMat);
    p.position.set(-0.48 + Math.cos(a) * 0.014, -0.368, -0.01 + Math.sin(a) * 0.014); p.scale.set(1.2, 0.55, 0.75); sillFallback.add(p);
  }
  procShellFallback.add(sillFallback);

  const rainGlassMat = t.mat(createWindowRainGlassMaterial(initialDark));
  const glassPane = new Mesh(t.geo(new PlaneGeometry(1.24, 0.8)), rainGlassMat);
  glassPane.name = "WINDOW_GLASS_PANE"; glassPane.position.set(0, 0, -0.032); windowGroup.add(glassPane);

  // 5. GROUNDED EXTERIOR: Roof Eaves & Continuous Deep-Rooted 2-Layer Bamboo + Instanced Leaves
  // (No raised grey planter slab inside window sightline; stalks extend continuously from world Y=-1.25 to +1.45 behind the dark cedar sill!)
  const exterior = new Group(); exterior.position.set(0, 0.44, -0.36);
  const eaves = addBox(exterior, t, 2.2, 0.06, 0.42, darkWoodMat, 0, 0.62, -0.44, false, false);
  eaves.rotation.x = 0.24; eaves.raycast = noopRay;

  const bambooGroups: Array<{ group: Group; baseLean: number; phase: number }> = [];
  const bambooLeafSss = { value: initialDark ? 0.16 : 0.40 };
  const bambooCulmMatFg = t.mat(new MeshStandardMaterial({
    color: 0xffffff,
    map: textures.bambooCulmMap,
    bumpMap: textures.bambooCulmBump,
    bumpScale: 0.005,
    roughness: 0.50,
    metalness: 0.02,
  }));
  const bambooCulmMatBg = t.mat(new MeshStandardMaterial({
    color: 0xa4baa9,
    map: textures.bambooCulmMap,
    bumpMap: textures.bambooCulmBump,
    bumpScale: 0.003,
    roughness: 0.58,
    metalness: 0.0,
  }));
  const bambooTwigMat = t.mat(new MeshStandardMaterial({ color: 0x355436, roughness: 0.72 }));
  const bambooLeafMatA = t.mat(new MeshStandardMaterial({
    color: 0xb8d8b6, map: textures.bambooLeafMap, roughness: 0.72, side: DoubleSide,
  }));
  const bambooLeafMatB = t.mat(new MeshStandardMaterial({
    color: 0xd8f0d0, map: textures.bambooLeafMap, roughness: 0.68, side: DoubleSide,
  }));
  applyFakeTranslucencyPatch(bambooLeafMatA, 0x6ea862, bambooLeafSss);
  applyFakeTranslucencyPatch(bambooLeafMatB, 0x8cc77a, bambooLeafSss);

  // Continuous deep-rooted 2-layer parallax stalks: stalk.y = -1.69 (world Y = -1.25), height = 2.70m (world -1.25..+1.45!)
  const stalkSpecs: Array<{ x: number; z: number; lean: number; rad: number; bow: number; fg: boolean; phase: number }> = [
    // 4 Foreground culms framing left & right window panes
    { x: -0.56, z: -0.42, lean:  0.026, rad: 0.0175, bow:  0.026, fg: true,  phase: 0.0 },
    { x: -0.47, z: -0.45, lean: -0.020, rad: 0.0155, bow: -0.020, fg: true,  phase: 1.4 },
    { x:  0.50, z: -0.43, lean: -0.024, rad: 0.0168, bow: -0.024, fg: true,  phase: 2.7 },
    { x:  0.59, z: -0.41, lean:  0.022, rad: 0.0152, bow:  0.018, fg: true,  phase: 4.1 },
    // 3 Thinner mid-ground parallax culms deeper in exterior garden
    { x: -0.37, z: -0.64, lean:  0.018, rad: 0.0115, bow:  0.016, fg: false, phase: 0.9 },
    { x:  0.34, z: -0.66, lean: -0.016, rad: 0.0110, bow: -0.014, fg: false, phase: 2.1 },
    { x:  0.65, z: -0.60, lean:  0.015, rad: 0.0120, bow:  0.014, fg: false, phase: 3.5 },
  ];

  const twigGeo = t.geo(new CylinderGeometry(0.0010, 0.0020, 0.092, 6));
  const frondSpecs: Array<[number, number, number, number]> = [
    [-0.22,  0.28,  0.22, 1.05],
    [-0.48, -0.22, -0.18, 0.96],
    [-0.74,  0.38,  0.14, 0.88],
    [ 0.10, -0.30, -0.16, 0.84],
    [-0.36,  0.06,  0.08, 0.92],
  ];

  const leafBindings: LeafInstanceBinding[] = [];
  const tmpPos = new Vector3();
  const tmpQuat = new Quaternion();
  const tmpScale = new Vector3();
  const tmpEuler = new Euler();
  let countBucket0 = 0;
  let countBucket1 = 0;

  for (let si = 0; si < stalkSpecs.length; si++) {
    const sp = stalkSpecs[si];
    if (!sp) continue;
    const stalk = new Group();
    const dir = sp.x < 0 ? 1 : -1;
    // Deep-rooted at world Y = 0.44 - 1.69 = -1.25m so NO camera preset can ever see a bottom end!
    stalk.position.set(sp.x, -1.69, sp.z);
    stalk.rotation.z = sp.lean;

    const culmGeo = createSegmentedBambooCulmGeo(t, sp.rad, 2.70, sp.bow);
    const culm = new Mesh(culmGeo, sp.fg ? bambooCulmMatFg : bambooCulmMatBg);
    culm.raycast = noopRay;
    stalk.add(culm);

    // Leaf-bearing knuckles aligned to actual 2.70m/8 internode joints (world Y = +0.44, +0.78, +1.05)
    const nodeYs = sp.fg ? [1.69, 2.025, 2.30] : [1.76, 2.08];
    for (let ni = 0; ni < nodeYs.length; ni++) {
      const ny = nodeYs[ni] ?? 1.85;
      const bowOff = Math.sin((ny / 2.70) * Math.PI) * sp.bow;
      const twig = new Mesh(twigGeo, bambooTwigMat);
      twig.position.set(bowOff + dir * 0.036, ny + 0.022, -0.004);
      twig.rotation.z = -dir * 0.95;
      twig.raycast = noopRay;
      stalk.add(twig);

      const leafCount = sp.fg ? frondSpecs.length : 3;
      for (let fi = 0; fi < leafCount; fi++) {
        const fspec = frondSpecs[fi];
        if (!fspec) continue;
        const [rz, ry, rx, sc] = fspec;
        const scaleFac = sc * (sp.fg ? 1.0 : 0.78);
        tmpPos.set(bowOff + dir * (0.018 + (fi % 3) * 0.020), ny + 0.012 + (fi % 2) * 0.022, (fi - 2.0) * 0.009);
        tmpEuler.set(rx, ry * dir, rz * dir);
        tmpQuat.setFromEuler(tmpEuler);
        tmpScale.set(dir * scaleFac, scaleFac, scaleFac);
        const localMat = new Matrix4().compose(tmpPos, tmpQuat, tmpScale);
        const bucket: 0 | 1 = ((si + ni + fi) % 2 === 0 ? 0 : 1);
        const instIdx = bucket === 0 ? countBucket0++ : countBucket1++;
        leafBindings.push({ stalkIndex: si, localMatrix: localMat, bucket, instanceIndex: instIdx });
      }
    }

    exterior.add(stalk);
    bambooGroups.push({ group: stalk, baseLean: sp.lean, phase: sp.phase });
  }

  // Strictly 2 InstancedMesh draw calls for ALL ~90 veined bamboo leaves across all 7 stalks!
  const bambooLeafGeo = createBambooLeafGeo(t);
  const leafInstA = new InstancedMesh(bambooLeafGeo, bambooLeafMatA, Math.max(1, countBucket0));
  const leafInstB = new InstancedMesh(bambooLeafGeo, bambooLeafMatB, Math.max(1, countBucket1));
  leafInstA.name = "BAMBOO_LEAVES_INST_A";
  leafInstB.name = "BAMBOO_LEAVES_INST_B";
  leafInstA.frustumCulled = false;
  leafInstB.frustumCulled = false;
  leafInstA.raycast = noopRay;
  leafInstB.raycast = noopRay;
  exterior.add(leafInstA, leafInstB);

  const tmpCombined = new Matrix4();
  const syncBambooLeafInstances = () => {
    for (let i = 0; i < bambooGroups.length; i++) {
      bambooGroups[i]?.group.updateMatrix();
    }
    for (let i = 0; i < leafBindings.length; i++) {
      const b = leafBindings[i];
      if (!b) continue;
      const stalk = bambooGroups[b.stalkIndex]?.group;
      if (!stalk) continue;
      tmpCombined.multiplyMatrices(stalk.matrix, b.localMatrix);
      if (b.bucket === 0) leafInstA.setMatrixAt(b.instanceIndex, tmpCombined);
      else leafInstB.setMatrixAt(b.instanceIndex, tmpCombined);
    }
    leafInstA.instanceMatrix.needsUpdate = true;
    leafInstB.instanceMatrix.needsUpdate = true;
  };
  syncBambooLeafInstances();

  const rainCount = 44;
  const rainPositions = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (i / rainCount - 0.5) * 1.24 + ((i * 37) % 13) * 0.004, ry = ((i * 53) % 100) / 100 * 0.84 - 0.42;
    const rz = -0.24 - (i % 4) * 0.06, len = 0.06 + (i % 4) * 0.02, idx = i * 6;
    rainPositions[idx] = rx; rainPositions[idx + 1] = ry; rainPositions[idx + 2] = rz;
    rainPositions[idx + 3] = rx - 0.016; rainPositions[idx + 4] = ry - len; rainPositions[idx + 5] = rz;
  }
  const rainGeo = t.geo(new BufferGeometry());
  rainGeo.setAttribute("position", new BufferAttribute(rainPositions, 3));
  const windowRainMesh = new LineSegments(rainGeo, t.mat(new LineBasicMaterial({ color: 0xbadbef, transparent: true, opacity: 0.44 })));
  windowRainMesh.name = "WINDOW_RAIN_STREAKS"; windowRainMesh.visible = initialDark; windowRainMesh.raycast = noopRay;
  exterior.add(windowRainMesh);

  // Mid exterior (Z = -2.2): Curved Matcha Valley arc + twinkling distant foothill lights
  const valleyMat = t.mat(new MeshBasicMaterial({
    color: initialDark ? 0x5d7a78 : 0xffffff, alphaMap: makeValleyAlphaMap(t), transparent: true, depthWrite: false, side: DoubleSide, fog: false,
  }));
  const valleyArc = new Mesh(t.geo(new CylinderGeometry(2.4, 2.4, 2.35, 36, 1, true, Math.PI * 0.62, Math.PI * 0.76)), valleyMat);
  valleyArc.position.set(0, -0.52, 0.56); valleyArc.raycast = noopRay; exterior.add(valleyArc);

  let disposed = false;
  new TextureLoader().load("/scenes/matcha-valley.webp", (loaded) => {
    if (disposed) { loaded.dispose(); return; }
    loaded.colorSpace = SRGBColorSpace; t.tex(loaded);
    valleyMat.map = loaded; valleyMat.needsUpdate = true;
  }, undefined, () => {});
  new TextureLoader().load(withDeskAssetVersion("/textures/desk/abyan-wall-portrait.webp"), (loaded) => {
    if (disposed) { loaded.dispose(); return; }
    loaded.colorSpace = SRGBColorSpace;
    loaded.anisotropy = 4;
    t.tex(loaded);
    posterMat.map = loaded; posterMat.needsUpdate = true;
  }, undefined, () => {});

  const valleyLights: Array<{ mat: SpriteMaterial; seed: number }> = [];
  for (let i = 0; i < 12; i++) {
    const sm = t.mat(new SpriteMaterial({ map: textures.softGlow, color: i % 3 === 0 ? 0xffd28a : 0xffb764, transparent: true, opacity: initialDark ? 0.55 : 0, blending: AdditiveBlending, depthWrite: false, fog: false }));
    const sp = new Sprite(sm), sz = 0.036 + (i % 3) * 0.012;
    sp.position.set(-0.95 + i * 0.175 + ((i * 19) % 5) * 0.02, -0.46 + ((i * 29) % 7) * 0.03, -1.72);
    sp.scale.set(sz, sz, 1); sp.raycast = noopRay; exterior.add(sp);
    valleyLights.push({ mat: sm, seed: i * 1.37 });
  }

  // Far exterior (Z = -4.2): Celestial sky shader + Volumetric shafts + Dust motes
  const skyMat = t.mat(createSkyBackdropMaterial(initialDark));
  const skyMesh = new Mesh(t.geo(new PlaneGeometry(8.8, 4.6)), skyMat);
  skyMesh.position.set(0, -0.24, -3.84); skyMesh.raycast = noopRay; exterior.add(skyMesh);

  const shaftMat = t.mat(createVolumetricShaftMaterial(initialDark));
  const shaftGeo = t.geo(new PlaneGeometry(0.48, 1.18));
  for (const sx of [-0.22, 0.05, 0.32]) {
    const shaft = new Mesh(shaftGeo, shaftMat);
    shaft.position.set(sx, 0.36, -0.08); shaft.rotation.set(-0.68, -0.18, 0.24);
    shaft.renderOrder = 2; shaft.raycast = noopRay; group.add(shaft);
  }
  const dust = createDustMotesSystem(t, initialDark);
  group.add(dust.points, windowGroup, exterior);

  let portraitHovered = false;

  const setTheme = (isDark: boolean, rainEnabled: boolean): void => {
    wallMat.color.setHex(isDark ? 0x1a1e22 : 0xe9e7e1); ceilingMat.color.setHex(isDark ? 0x14181b : 0xdedad2);
    floorMat.color.setHex(isDark ? 0x3b3129 : 0x9b856e); valleyMat.color.setHex(isDark ? 0x567372 : 0xffffff);
    ledStripMat.emissiveIntensity = isDark ? 1.65 : 0.20;
    galleryTubeMat.emissiveIntensity = isDark ? 1.35 : 0.12;
    washiSideMat.emissiveIntensity = isDark ? 0.12 : 0.05;
    windowRainMesh.visible = rainEnabled;
  };

  const update = (
    dt: number,
    elapsed: number,
    darkBlend: number,
    rainBlend: number,
    rainActive: boolean,
    lanternOn: boolean,
  ): void => {
    bambooLeafSss.value = 0.40 - darkBlend * 0.24;
    for (const mat of [rainGlassMat, skyMat, shaftMat, dust.material]) {
      if (mat.uniforms.uTime) mat.uniforms.uTime.value = elapsed;
      if (mat.uniforms.uDark) mat.uniforms.uDark.value = darkBlend;
    }
    if (rainGlassMat.uniforms.uRain) rainGlassMat.uniforms.uRain.value = rainBlend;
    if (shaftMat.uniforms.uRain) shaftMat.uniforms.uRain.value = rainBlend;
    posterMat.emissiveIntensity += ((portraitHovered ? 0.18 : 0.02) - posterMat.emissiveIntensity) * (1 - Math.exp(-10 * dt));

    const targetShade = lanternOn ? (0.10 + darkBlend * 0.68) : 0.02;
    const targetGlow = lanternOn ? (0.03 + darkBlend * 0.25) : 0.0;
    lanternShadeMat.emissiveIntensity += (targetShade - lanternShadeMat.emissiveIntensity) * (1 - Math.exp(-9 * dt));
    lanternGlowMat.opacity += (targetGlow - lanternGlowMat.opacity) * (1 - Math.exp(-9 * dt));
    lanternGlow.visible = lanternGlowMat.opacity > 0.006;

    lanternPivot.rotation.set(Math.cos(elapsed * 0.55) * 0.008, 0, Math.sin(elapsed * 0.72) * 0.014);

    // Gentle deep-rooted sway (0.010 rad from Y = -1.25 ground pivot) + synced InstancedMesh leaves
    for (let i = 0; i < bambooGroups.length; i++) {
      const bg = bambooGroups[i];
      if (!bg) continue;
      bg.group.rotation.z = bg.baseLean + Math.sin(elapsed * 0.88 + bg.phase) * 0.010;
    }
    syncBambooLeafInstances();

    for (const vl of valleyLights) vl.mat.opacity = darkBlend * (0.34 + 0.26 * Math.sin(elapsed * 1.4 + vl.seed));
    if (rainActive && windowRainMesh.visible) {
      const attr = rainGeo.getAttribute("position");
      if (attr instanceof BufferAttribute) {
        const arr = attr.array as Float32Array;
        for (let i = 0; i < rainCount; i++) {
          const idx = i * 6, dy = dt * (1.0 + (i % 3) * 0.24);
          arr[idx + 1] = (arr[idx + 1] ?? 0) - dy;
          arr[idx + 4] = (arr[idx + 4] ?? 0) - dy;
          if ((arr[idx + 4] ?? 0) < -0.44) {
            arr[idx + 1] = 0.44; arr[idx + 4] = 0.44 - (0.06 + (i % 4) * 0.02);
          }
        }
        attr.needsUpdate = true;
      }
    }
  };

  return {
    group,
    windowGroup,
    wallPortraitGroup,
    pegboardGroup,
    lanternGroup: lanternPivot,
    lanternGlowMat,
    lanternShadeMat,
    windowRainMesh,
    hideProceduralPegboardAndLantern: () => { procShellFallback.visible = false; },
    setPortraitHover: (hovered: boolean) => { portraitHovered = hovered; },
    update,
    setTheme,
    dispose: () => { disposed = true; },
  };
}
