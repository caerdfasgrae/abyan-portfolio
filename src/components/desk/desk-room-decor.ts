import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture,
  CylinderGeometry, DoubleSide, Group, LineBasicMaterial, LineSegments,
  type Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry,
  SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, TorusGeometry,
} from "three";
import type { ResourceTracker } from "./desk-procedural-props";
import {
  applyFakeTranslucencyPatch, createDustMotesSystem, createSkyBackdropMaterial,
  createVolumetricShaftMaterial, createWindowRainGlassMaterial,
} from "./desk-shaders";
import type { DeskProceduralTextures } from "./desk-textures";

export interface StudioRoomDecorHandles {
  group: Group;
  windowGroup: Group;
  windowRainMesh: LineSegments;
  hideProceduralPegboardAndLantern?: () => void;
  update: (dt: number, elapsed: number, darkBlend: number, rainBlend: number, rainActive: boolean) => void;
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

function createBambooLeafGeo(t: ResourceTracker): BufferGeometry {
  const pts: number[] = [];
  for (let i = 0; i < 5; i++) {
    const u0 = i / 5, u1 = (i + 1) / 5;
    const x0 = u0 * 0.132, x1 = u1 * 0.132;
    const y0 = 0.008 * u0 - 0.032 * u0 * u0, y1 = 0.008 * u1 - 0.032 * u1 * u1;
    const z0 = 0.011 * Math.sin(u0 * Math.PI), z1 = 0.011 * Math.sin(u1 * Math.PI);
    const w0 = 0.0125 * Math.sin(Math.pow(u0, 0.72) * Math.PI), w1 = 0.0125 * Math.sin(Math.pow(u1, 0.72) * Math.PI);
    pts.push(x0, y0 - w0, z0, x1, y1 - w1, z1, x1, y1 + w1, z1, x0, y0 - w0, z0, x1, y1 + w1, z1, x0, y0 + w0, z0);
  }
  const geo = t.geo(new BufferGeometry());
  geo.setAttribute("position", new BufferAttribute(new Float32Array(pts), 3));
  geo.computeVertexNormals(); return geo;
}

export function buildStudioRoomDecor(
  textures: DeskProceduralTextures, t: ResourceTracker, initialDark: boolean,
): StudioRoomDecorHandles {
  const group = new Group();
  group.name = "MATCHA_STUDIO_ROOM";

  const wallMat = t.mat(new MeshStandardMaterial({ color: initialDark ? 0x1a1e22 : 0xe9e7e1, map: textures.plasterMap, roughness: 0.94, metalness: 0.0 }));
  const ceilingMat = t.mat(new MeshStandardMaterial({ color: initialDark ? 0x14181b : 0xdedad2, map: textures.plasterMap, roughness: 0.96, metalness: 0.0 }));
  const cedarMat = t.mat(new MeshStandardMaterial({ color: 0x4b382b, map: textures.woodMap, roughness: 0.78, metalness: 0.0 }));
  const darkWoodMat = t.mat(new MeshStandardMaterial({ color: 0x2b241f, map: textures.woodMap, bumpMap: textures.woodBump, bumpScale: 0.004, roughness: 0.82, metalness: 0.0 }));
  const floorMat = t.mat(new MeshStandardMaterial({ color: initialDark ? 0x3b3129 : 0x9b856e, map: textures.woodMap, bumpMap: textures.woodBump, bumpScale: 0.005, roughness: 0.8, metalness: 0.0 }));
  const brassMat = t.mat(new MeshStandardMaterial({ color: 0xcba05c, roughness: 0.3, metalness: 0.84 }));
  const ceramicMat = t.mat(new MeshStandardMaterial({ color: 0x334d42, roughness: 0.38, metalness: 0.06 }));
  const leafMat = t.mat(new MeshStandardMaterial({ color: 0x3e6b4a, roughness: 0.76, metalness: 0.0, side: DoubleSide }));
  const hpMat = t.mat(new MeshStandardMaterial({ color: 0x1e2226, roughness: 0.38, metalness: 0.4 }));
  const washiSideMat = t.mat(new MeshStandardMaterial({
    color: 0xf4ecda, emissive: 0xffd7a3, emissiveIntensity: initialDark ? 0.12 : 0.05, transparent: true, opacity: 0.82, roughness: 0.9,
  }));

  // 1. ENCLOSED STUDIO SHELL (5.2m back wall w/ 0.18m recessed alcove, side returns, ceiling, floorboards)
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

  // 2. LEFT WALL STORY CORNER (Matcha & Rain poster, floating cedar shelves, LED strip, books, matcha tin, bonsai)
  addBox(group, t, 0.34, 0.45, 0.018, cedarMat, -1.02, 0.62, -0.35, true, true);
  const posterArt = new Mesh(t.geo(new PlaneGeometry(0.295, 0.395)), t.mat(new MeshStandardMaterial({ map: textures.studioPoster, roughness: 0.84, metalness: 0.0 })));
  posterArt.position.set(-1.02, 0.62, -0.339); group.add(posterArt);
  addBox(group, t, 0.52, 0.022, 0.145, cedarMat, -1.0, 0.28, -0.285, true, true);
  const ledStripMat = t.mat(new MeshStandardMaterial({ color: 0xffd79e, emissive: 0xffb96a, emissiveIntensity: initialDark ? 2.1 : 0.28, roughness: 0.3 }));
  addBox(group, t, 0.44, 0.006, 0.012, ledStripMat, -1.0, 0.266, -0.32, false, false);
  for (const [bx, by, bw, bh, col] of [[-1.18, 0.355, 0.026, 0.13, 0x2f5a47], [-1.15, 0.36, 0.024, 0.14, 0xd8c8ac], [-1.12, 0.35, 0.028, 0.12, 0xb5533f], [-1.08, 0.355, 0.024, 0.13, 0x2d3f4d]] as const) {
    addBox(group, t, bw, bh, 0.095, t.mat(new MeshStandardMaterial({ color: col, roughness: 0.82 })), bx, by, -0.28, true, true);
  }
  addBox(group, t, 0.022, 0.125, 0.092, t.mat(new MeshStandardMaterial({ color: 0x6f8c76, roughness: 0.8 })), -1.03, 0.35, -0.28, true, true).rotation.z = 0.28;
  const tin = new Mesh(t.geo(new CylinderGeometry(0.028, 0.028, 0.072, 18)), ceramicMat); tin.position.set(-0.92, 0.328, -0.275); tin.castShadow = true; group.add(tin);
  const tinLid = new Mesh(t.geo(new CylinderGeometry(0.029, 0.029, 0.012, 18)), brassMat); tinLid.position.set(-0.92, 0.368, -0.275); group.add(tinLid);
  const pot = new Mesh(t.geo(new CylinderGeometry(0.038, 0.028, 0.05, 16)), t.mat(new MeshStandardMaterial({ color: 0xa45d42, roughness: 0.78 })));
  pot.position.set(-0.82, 0.316, -0.275); pot.castShadow = true; group.add(pot);
  const trunk = new Mesh(t.geo(new CylinderGeometry(0.005, 0.009, 0.072, 8)), darkWoodMat); trunk.position.set(-0.82, 0.365, -0.275); trunk.rotation.z = 0.18; group.add(trunk);
  const leafGeo = t.geo(new SphereGeometry(0.026, 10, 8));
  for (const [lx, ly, lz, sx] of [[-0.84, 0.405, -0.275, 1.3], [-0.8, 0.42, -0.265, 1.1], [-0.81, 0.39, -0.295, 1.2]] as const) {
    const f = new Mesh(leafGeo, leafMat); f.position.set(lx, ly, lz); f.scale.set(sx, 0.65, 0.95); group.add(f);
  }
  addBox(group, t, 0.2, 0.022, 0.6, cedarMat, -1.5, 0.56, 0.08, false, true);
  addBox(group, t, 0.12, 0.032, 0.17, t.mat(new MeshStandardMaterial({ color: 0xd9cdb6, roughness: 0.84 })), -1.49, 0.588, 0.02, false, true);
  addBox(group, t, 0.11, 0.028, 0.16, t.mat(new MeshStandardMaterial({ color: 0x3b5949, roughness: 0.84 })), -1.49, 0.618, 0.03, false, true);

  // 3. RIGHT WALL STORY CORNER (Fallback pegboard & lantern — replaced cleanly by studio-craft-shell.glb)
  const procRightWall = new Group();
  procRightWall.name = "DESK_PROC_RIGHT_WALL";
  group.add(procRightWall);

  addBox(procRightWall, t, 0.36, 0.32, 0.014, t.mat(new MeshStandardMaterial({ color: 0xd8c3a3, roughness: 0.74 })), 1.03, 0.27, -0.35, false, true);
  addBox(procRightWall, t, 0.13, 0.155, 0.006, t.mat(new MeshStandardMaterial({ color: 0xf6f0e3, roughness: 0.88 })), 1.11, 0.295, -0.34, false, true);
  addBox(procRightWall, t, 0.13, 0.022, 0.008, t.mat(new MeshStandardMaterial({ color: 0xb64a3d, roughness: 0.7 })), 1.11, 0.362, -0.339, false, false);
  const peg = new Mesh(t.geo(new CylinderGeometry(0.006, 0.006, 0.038, 10)), cedarMat);
  peg.rotation.x = Math.PI / 2; peg.position.set(0.945, 0.325, -0.326); procRightWall.add(peg);
  const hpBand = new Mesh(t.geo(new TorusGeometry(0.042, 0.0065, 8, 22, Math.PI)), hpMat);
  hpBand.position.set(0.945, 0.282, -0.318); procRightWall.add(hpBand);
  for (const hx of [0.903, 0.987]) {
    const cup = new Mesh(t.geo(new CylinderGeometry(0.02, 0.02, 0.016, 16)), hpMat);
    cup.rotation.z = Math.PI / 2; cup.position.set(hx, 0.268, -0.318); procRightWall.add(cup);
  }
  const lanternPivot = new Group(); lanternPivot.position.set(0.84, 1.56, -0.14);
  const cord = new Mesh(t.geo(new CylinderGeometry(0.003, 0.003, 0.78, 8)), hpMat); cord.position.y = -0.39; lanternPivot.add(cord);
  const lanternShadeMat = t.mat(new MeshStandardMaterial({ color: 0xf7ecd8, emissive: 0xffa654, emissiveIntensity: initialDark ? 1.55 : 0.16, roughness: 0.85 }));
  const lanternBody = new Mesh(t.geo(new SphereGeometry(0.095, 22, 16)), lanternShadeMat);
  lanternBody.scale.set(0.9, 1.32, 0.9); lanternBody.position.y = -0.9; lanternPivot.add(lanternBody);
  for (const ry of [-0.774, -1.026]) {
    const cap = new Mesh(t.geo(new CylinderGeometry(0.04, 0.04, 0.015, 18)), darkWoodMat); cap.position.y = ry; lanternPivot.add(cap);
  }
  procRightWall.add(lanternPivot);
  // Keep warm ambient lantern glow sprite on main group so GLB washi lantern gets the soft halo too
  const lanternGlowMat = t.mat(new SpriteMaterial({ map: textures.softGlow, color: 0xffb363, transparent: true, opacity: initialDark ? 0.44 : 0.05, blending: AdditiveBlending, depthWrite: false }));
  const lanternGlow = new Sprite(lanternGlowMat); lanternGlow.position.set(0.84, 0.66, -0.14); lanternGlow.scale.set(0.42, 0.48, 1); lanternGlow.raycast = noopRay;
  group.add(lanternGlow);

  // 4. RECESSED WINDOW ALCOVE & 4-LAYER PARALLAX EXTERIOR (DESK_WINDOW_VALLEY)
  const windowGroup = new Group(); windowGroup.name = "DESK_WINDOW_VALLEY";
  windowGroup.userData.propId = "DESK_WINDOW_VALLEY"; windowGroup.position.set(0, 0.44, -0.36);
  const frameSpecs: Array<[number, number, number, Material, number, number, number, boolean]> = [
    [1.38, 0.036, 0.23, cedarMat, 0, -0.425, -0.065, true], [1.34, 0.04, 0.2, cedarMat, 0, 0.425, -0.08, false],
    [0.04, 0.86, 0.2, cedarMat, -0.65, 0, -0.08, true], [0.04, 0.86, 0.2, cedarMat, 0.65, 0, -0.08, true],
    [0.018, 0.82, 0.026, cedarMat, 0, 0, -0.02, true], [1.26, 0.014, 0.024, cedarMat, 0, -0.08, -0.02, true],
    [0.012, 0.82, 0.02, cedarMat, -0.55, 0, -0.02, false], [0.012, 0.82, 0.02, cedarMat, 0.55, 0, -0.02, false],
    [0.085, 0.81, 0.004, washiSideMat, -0.595, 0, -0.022, false], [0.085, 0.81, 0.004, washiSideMat, 0.595, 0, -0.022, false],
  ];
  for (const [w, h, d, m, x, y, z, c] of frameSpecs) addBox(windowGroup, t, w, h, d, m, x, y, z, c, true);
  const sillPot = new Mesh(t.geo(new CylinderGeometry(0.026, 0.02, 0.036, 14)), ceramicMat);
  sillPot.position.set(-0.48, -0.39, -0.01); sillPot.castShadow = true; windowGroup.add(sillPot);
  const succGeo = t.geo(new SphereGeometry(0.012, 8, 6));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, p = new Mesh(succGeo, leafMat);
    p.position.set(-0.48 + Math.cos(a) * 0.014, -0.368, -0.01 + Math.sin(a) * 0.014); p.scale.set(1.2, 0.55, 0.75); windowGroup.add(p);
  }
  const rainGlassMat = t.mat(createWindowRainGlassMaterial(initialDark));
  const glassPane = new Mesh(t.geo(new PlaneGeometry(1.24, 0.8)), rainGlassMat);
  glassPane.name = "WINDOW_GLASS_PANE"; glassPane.position.set(0, 0, -0.032); windowGroup.add(glassPane);

  // Near exterior (Z = -0.78): Roof eaves, swaying tapered 3D bamboo fronds, 3D slanted rain streaks
  const exterior = new Group(); exterior.position.set(0, 0.44, -0.36);
  const eaves = addBox(exterior, t, 2.2, 0.06, 0.42, darkWoodMat, 0, 0.62, -0.44, false, false);
  eaves.rotation.x = 0.24; eaves.raycast = noopRay;

  const bambooGroups: Group[] = [];
  const bambooLeafSss = { value: initialDark ? 0.18 : 0.42 };
  const bambooMat = t.mat(new MeshStandardMaterial({ color: 0x3e6240, roughness: 0.62 }));
  const bambooLeafMatA = t.mat(new MeshStandardMaterial({ color: 0x31563b, roughness: 0.78, side: DoubleSide }));
  const bambooLeafMatB = t.mat(new MeshStandardMaterial({ color: 0x416d49, roughness: 0.76, side: DoubleSide }));
  applyFakeTranslucencyPatch(bambooLeafMatA, 0x6ea862, bambooLeafSss);
  applyFakeTranslucencyPatch(bambooLeafMatB, 0x8cc77a, bambooLeafSss);
  const bambooLeafGeo = createBambooLeafGeo(t);
  const nodeGeo = t.geo(new CylinderGeometry(0.0155, 0.0155, 0.007, 8));
  const frondSpecs: Array<[number, number, number, number]> = [
    [-0.18, 0.24, 0.22, 1.05], [-0.46, -0.18, -0.2, 0.94], [-0.78, 0.32, 0.14, 0.86], [0.12, -0.28, -0.16, 0.82],
  ];
  for (const [bx, lean] of [[-0.56, 0.06], [-0.48, -0.04], [0.51, -0.06], [0.6, 0.05]] as const) {
    const stalk = new Group();
    const dir = bx < 0 ? 1 : -1;
    stalk.position.set(bx, -0.48, -0.42); stalk.rotation.z = lean;
    const culm = new Mesh(t.geo(new CylinderGeometry(0.012, 0.016, 1.25, 8)), bambooMat);
    culm.position.y = 0.62; culm.raycast = noopRay; stalk.add(culm);
    for (let ni = 0; ni < 3; ni++) {
      const ny = 0.44 + ni * 0.25;
      const ring = new Mesh(nodeGeo, darkWoodMat); ring.position.y = ny; ring.raycast = noopRay; stalk.add(ring);
      for (let fi = 0; fi < frondSpecs.length; fi++) {
        const spec = frondSpecs[fi];
        if (!spec) continue;
        const [rz, ry, rx, sc] = spec;
        const blade = new Mesh(bambooLeafGeo, (ni + fi) % 2 === 0 ? bambooLeafMatA : bambooLeafMatB);
        blade.position.set(dir * 0.01, ny + (fi % 2) * 0.015, (fi - 1.5) * 0.008);
        blade.scale.set(dir * sc, sc, sc);
        blade.rotation.set(rx, ry * dir, rz * dir);
        blade.raycast = noopRay; stalk.add(blade);
      }
    }
    exterior.add(stalk); bambooGroups.push(stalk);
  }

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

  const setTheme = (isDark: boolean, rainEnabled: boolean): void => {
    wallMat.color.setHex(isDark ? 0x1a1e22 : 0xe9e7e1); ceilingMat.color.setHex(isDark ? 0x14181b : 0xdedad2);
    floorMat.color.setHex(isDark ? 0x3b3129 : 0x9b856e); valleyMat.color.setHex(isDark ? 0x567372 : 0xffffff);
    ledStripMat.emissiveIntensity = isDark ? 1.85 : 0.22; lanternShadeMat.emissiveIntensity = isDark ? 1.35 : 0.14;
    lanternGlowMat.opacity = isDark ? 0.42 : 0.05; washiSideMat.emissiveIntensity = isDark ? 0.12 : 0.05;
    windowRainMesh.visible = rainEnabled;
  };

  const update = (dt: number, elapsed: number, darkBlend: number, rainBlend: number, rainActive: boolean): void => {
    bambooLeafSss.value = 0.44 - darkBlend * 0.26;
    for (const mat of [rainGlassMat, skyMat, shaftMat, dust.material]) {
      if (mat.uniforms.uTime) mat.uniforms.uTime.value = elapsed;
      if (mat.uniforms.uDark) mat.uniforms.uDark.value = darkBlend;
    }
    if (rainGlassMat.uniforms.uRain) rainGlassMat.uniforms.uRain.value = rainBlend;
    lanternPivot.rotation.set(Math.cos(elapsed * 0.55) * 0.008, 0, Math.sin(elapsed * 0.72) * 0.014);
    for (let i = 0; i < bambooGroups.length; i++) {
      const bg = bambooGroups[i];
      if (bg) bg.rotation.z = Math.sin(elapsed * 0.95 + i * 1.4) * 0.032 + (i % 2 === 0 ? 0.04 : -0.04);
    }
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
    windowRainMesh,
    hideProceduralPegboardAndLantern: () => { procRightWall.visible = false; },
    update,
    setTheme,
    dispose: () => { disposed = true; },
  };
}
