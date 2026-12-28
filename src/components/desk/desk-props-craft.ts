import {
  BoxGeometry, type BufferGeometry, CircleGeometry, CylinderGeometry, Group,
  LatheGeometry, type Material, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  Object3D, PlaneGeometry, RingGeometry, SphereGeometry, TorusGeometry, Vector2,
} from "three";
import type { DeskPropId } from "./desk-props";
import type { ResourceTracker } from "./desk-procedural-props";
import type { DeskScreenTextures } from "./desk-screen-textures";
import type { DeskProceduralTextures } from "./desk-textures";

const NOOP_RAYCAST = (): void => {};

export interface PropMaterials {
  anodized: MeshStandardMaterial; charcoal: MeshStandardMaterial; titanium: MeshStandardMaterial;
  walnut: MeshStandardMaterial; cedar: MeshStandardMaterial; brass: MeshStandardMaterial;
  aluminum: MeshStandardMaterial; ceramic: MeshPhysicalMaterial; cream: MeshStandardMaterial;
  matcha: MeshStandardMaterial; camellia: MeshStandardMaterial; sage: MeshStandardMaterial;
  vinyl: MeshStandardMaterial; vinylGroove: MeshStandardMaterial; bamboo: MeshStandardMaterial;
  skin: MeshStandardMaterial; hair: MeshStandardMaterial; shadowMat: MeshBasicMaterial;
  screenGlass: MeshPhysicalMaterial;
}

export function createPropMaterials(textures: DeskProceduralTextures, t: ResourceTracker): PropMaterials {
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0]) => t.mat(new MeshStandardMaterial(p));
  return {
    anodized: std({ color: 0x1e2226, roughness: 0.32, metalness: 0.82, envMapIntensity: 1.2 }),
    charcoal: std({ color: 0x1e2226, roughness: 0.84, metalness: 0.0, envMapIntensity: 0.7 }),
    titanium: std({ color: 0x31373d, roughness: 0.3, metalness: 0.84, envMapIntensity: 1.28 }),
    walnut: std({ map: textures.woodMap, bumpMap: textures.woodBump, bumpScale: 0.004, color: 0xb99d85, roughness: 0.82, metalness: 0.0, envMapIntensity: 0.72 }),
    cedar: std({ map: textures.woodMap, color: 0xd9c2a8, roughness: 0.84, metalness: 0.0, envMapIntensity: 0.68 }),
    brass: std({ color: 0xcfa25b, roughness: 0.28, metalness: 0.86, envMapIntensity: 1.35 }),
    aluminum: std({ color: 0xbec5c2, roughness: 0.29, metalness: 0.85, envMapIntensity: 1.32 }),
    ceramic: t.mat(new MeshPhysicalMaterial({ color: 0x243b31, roughness: 0.36, metalness: 0.08, clearcoat: 0.36, clearcoatRoughness: 0.22, envMapIntensity: 1.1 })),
    cream: std({ color: 0xece9e2, roughness: 0.86, metalness: 0.0, envMapIntensity: 0.65 }),
    matcha: std({ color: 0x7fa67e, roughness: 0.78, metalness: 0.0, envMapIntensity: 0.75 }),
    camellia: std({ color: 0xc4614d, roughness: 0.78, metalness: 0.0, envMapIntensity: 0.75 }),
    sage: std({ color: 0x6f927a, roughness: 0.44, metalness: 0.08, envMapIntensity: 0.95 }),
    vinyl: std({ color: 0x111315, roughness: 0.16, metalness: 0.28, envMapIntensity: 1.35 }),
    vinylGroove: std({ color: 0x1f2428, roughness: 0.12, metalness: 0.7, envMapIntensity: 1.38 }),
    bamboo: std({ color: 0xd4b98d, roughness: 0.82, metalness: 0.0, envMapIntensity: 0.68 }),
    skin: std({ color: 0xf4dec9, roughness: 0.78, metalness: 0.0, envMapIntensity: 0.7 }),
    hair: std({ color: 0x242e35, roughness: 0.64, metalness: 0.05, envMapIntensity: 0.82 }),
    shadowMat: t.mat(new MeshBasicMaterial({
      map: textures.contactShadow, transparent: true, opacity: 0.52, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
    })),
    screenGlass: t.mat(new MeshPhysicalMaterial({
      color: 0xe8eff2, transparent: true, opacity: 0.055, roughness: 0.08, metalness: 0.08, clearcoat: 0.55, clearcoatRoughness: 0.12, depthWrite: false,
    })),
  };
}

export function tagProp(propId: DeskPropId, x: number, z: number): Group {
  const g = new Group();
  g.name = propId;
  g.userData.propId = propId;
  g.position.set(x, 0, z);
  return g;
}

export function place<T extends BufferGeometry>(
  parent: Object3D, t: ResourceTracker, geo: T, mat: Material,
  x: number, y: number, z: number, shadow = true,
): Mesh {
  const mesh = new Mesh(t.geo(geo), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}

export function addBox(
  parent: Object3D, t: ResourceTracker, w: number, h: number, d: number,
  mat: Material, x: number, y: number, z: number, shadow = true,
): Mesh {
  return place(parent, t, new BoxGeometry(w, h, d), mat, x, y, z, shadow);
}

export function addShadow(
  parent: Object3D, t: ResourceTracker, shadowMat: MeshBasicMaterial,
  w: number, d: number, x = 0, z = 0, y = 0.002,
): void {
  const ao = place(parent, t, new PlaneGeometry(w, d), shadowMat, x, y, z, false);
  ao.rotation.x = -Math.PI / 2;
  ao.raycast = NOOP_RAYCAST;
}

// 1. DESK_MONITOR_ARISU + 65% Custom Mechanical Keyboard + Contoured Wireless Mouse
export function buildMonitorRig(screens: DeskScreenTextures, m: PropMaterials, t: ResourceTracker): Group {
  const g = tagProp("DESK_MONITOR_ARISU", -0.08, -0.14);
  addShadow(g, t, m.shadowMat, 0.23, 0.16, 0, 0, 0.0036);
  addShadow(g, t, m.shadowMat, 0.37, 0.14, -0.02, 0.175, 0.0036);
  addShadow(g, t, m.shadowMat, 0.085, 0.125, 0.21, 0.175, 0.0036);

  // Beveled monitor base, sculpted angled arm & ultra-thin 0.56x0.34m anodized chassis
  addBox(g, t, 0.176, 0.008, 0.126, m.anodized, 0, 0.007, 0);
  addBox(g, t, 0.164, 0.004, 0.114, m.titanium, 0, 0.012, 0);
  addBox(g, t, 0.036, 0.205, 0.017, m.anodized, 0, 0.105, -0.028).rotation.x = 0.14;
  addBox(g, t, 0.096, 0.072, 0.015, m.titanium, 0, 0.242, -0.014);
  addBox(g, t, 0.56, 0.34, 0.014, m.anodized, 0, 0.258, -0.002);
  const rails: Array<[number, number, number, number, number]> = [
    [0.562, 0.007, 0, 0.425, 0.006], [0.562, 0.012, 0, 0.092, 0.006],
    [0.007, 0.34, -0.277, 0.258, 0.006], [0.007, 0.34, 0.277, 0.258, 0.006],
  ];
  for (const [rw, rh, rx, ry, rz] of rails) addBox(g, t, rw, rh, 0.005, m.titanium, rx, ry, rz, false);

  // Subtle warm rear bias light bar & emerald chin LED
  const biasMat = t.mat(new MeshStandardMaterial({ color: 0xffd7a1, emissive: 0xffb96a, emissiveIntensity: 1.45, roughness: 0.3 }));
  addBox(g, t, 0.39, 0.01, 0.008, biasMat, 0, 0.258, -0.012, false);
  const ledMat = t.mat(new MeshStandardMaterial({ color: 0x7fd3a6, emissive: 0x68d49c, emissiveIntensity: 1.6, roughness: 0.2 }));
  addBox(g, t, 0.01, 0.0025, 0.002, ledMat, 0.24, 0.092, 0.009, false);
  place(g, t, new PlaneGeometry(0.534, 0.312), t.mat(new MeshBasicMaterial({ map: screens.arisu })), 0, 0.26, 0.0065, false).name = "SCREEN_ARISU";
  place(g, t, new PlaneGeometry(0.536, 0.314), m.screenGlass, 0, 0.26, 0.0076, false).raycast = NOOP_RAYCAST;

  // 65% Custom Mechanical Keyboard (walnut chassis + 4 raised sculpted rows + matcha accents + underglow)
  const kbd = new Group();
  kbd.position.set(-0.02, 0.013, 0.175);
  kbd.rotation.x = 0.085;
  addBox(kbd, t, 0.328, 0.016, 0.116, m.walnut, 0, 0, 0);
  addBox(kbd, t, 0.314, 0.004, 0.102, m.charcoal, 0, 0.008, 0);
  const glowMat = t.mat(new MeshStandardMaterial({ color: 0x7fd3a6, emissive: 0x67c994, emissiveIntensity: 0.85, roughness: 0.35 }));
  addBox(kbd, t, 0.318, 0.003, 0.106, glowMat, 0, -0.007, 0, false);

  const keyBlocks: Array<[number, number, number, Material]> = [
    // Row 0: Matcha ESC, cream numbers, backspace
    [0.019, -0.141, -0.036, m.matcha], [0.214, -0.02, -0.036, m.cream], [0.032, 0.107, -0.036, m.charcoal],
    // Row 1: Tab, QWERTY cream block, right mod
    [0.028, -0.136, -0.012, m.charcoal], [0.224, -0.006, -0.012, m.cream], [0.036, 0.131, -0.012, m.charcoal],
    // Row 2: Caps, home cream block, Matcha ENTER
    [0.034, -0.133, 0.012, m.charcoal], [0.208, -0.008, 0.012, m.cream], [0.046, 0.125, 0.012, m.matcha],
    // Row 3: Modifiers, Matcha SPACE bar, right mods & arrows
    [0.068, -0.116, 0.036, m.charcoal], [0.108, -0.022, 0.036, m.matcha], [0.044, 0.059, 0.036, m.charcoal], [0.056, 0.121, 0.036, m.charcoal],
  ];
  for (const [kw, kx, kz, mat] of keyBlocks) addBox(kbd, t, kw, 0.009, 0.016, mat, kx, 0.014, kz);
  place(kbd, t, new CylinderGeometry(0.0075, 0.008, 0.011, 14), m.brass, 0.141, 0.015, -0.036);
  g.add(kbd);

  // Coiled aviator cable & contoured wireless mouse
  place(g, t, new CylinderGeometry(0.0065, 0.0065, 0.076, 12), m.charcoal, -0.095, 0.0095, 0.102).rotation.z = Math.PI / 2;
  place(g, t, new CylinderGeometry(0.0055, 0.0055, 0.024, 12), m.brass, -0.042, 0.0095, 0.102).rotation.z = Math.PI / 2;
  addBox(g, t, 0.004, 0.004, 0.095, m.charcoal, -0.026, 0.005, 0.054, false);

  const mouse = new Group();
  mouse.position.set(0.21, 0.004, 0.175);
  mouse.rotation.y = -0.08;
  place(mouse, t, new SphereGeometry(0.03, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), m.anodized, 0, 0.002, 0).scale.set(0.92, 0.78, 1.56);
  place(mouse, t, new CylinderGeometry(0.0055, 0.0055, 0.005, 12), m.brass, 0, 0.022, -0.018).rotation.z = Math.PI / 2;
  g.add(mouse);
  return g;
}

// 4. DESK_MATCHA_CHAWAN — Beveled cedar coaster + LatheGeometry chawan + matchaFoam + bamboo chasen
export function buildMatchaSet(
  textures: DeskProceduralTextures, m: PropMaterials, t: ResourceTracker,
): { group: Group; steamAnchor: Object3D } {
  const g = tagProp("DESK_MATCHA_CHAWAN", -0.42, 0.1);
  addShadow(g, t, m.shadowMat, 0.18, 0.18, 0.008, 0, 0.0036);
  place(g, t, new CylinderGeometry(0.068, 0.073, 0.006, 28), m.cedar, 0, 0.006, 0);
  place(g, t, new CylinderGeometry(0.06, 0.061, 0.002, 28), m.walnut, 0, 0.0095, 0, false);

  const pts = [
    new Vector2(0, 0.003), new Vector2(0.027, 0.003), new Vector2(0.029, 0), new Vector2(0.034, 0),
    new Vector2(0.035, 0.01), new Vector2(0.046, 0.022), new Vector2(0.055, 0.04), new Vector2(0.059, 0.058),
    new Vector2(0.061, 0.071), new Vector2(0.059, 0.075), new Vector2(0.055, 0.075), new Vector2(0.052, 0.064),
    new Vector2(0.045, 0.038), new Vector2(0.032, 0.016), new Vector2(0, 0.012),
  ];
  place(g, t, new LatheGeometry(pts, 32), m.ceramic, 0, 0.009, 0);
  const foamMat = t.mat(new MeshStandardMaterial({ map: textures.matchaFoam, roughness: 0.62, metalness: 0.0, envMapIntensity: 0.45 }));
  place(g, t, new CircleGeometry(0.053, 28), foamMat, 0, 0.068, 0, false).rotation.x = -Math.PI / 2;

  // Multi-prong bamboo chasen whisk
  const whisk = new Group();
  whisk.position.set(0.072, 0.032, 0.022);
  whisk.rotation.set(0.28, -0.35, -0.44);
  place(whisk, t, new CylinderGeometry(0.0085, 0.01, 0.032, 12), m.bamboo, 0, -0.014, 0);
  place(whisk, t, new TorusGeometry(0.009, 0.0014, 8, 16), m.charcoal, 0, 0.002, 0, false).rotation.x = Math.PI / 2;
  const prongGeo = t.geo(new CylinderGeometry(0.0011, 0.0015, 0.044, 6));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const p = new Mesh(prongGeo, m.bamboo);
    p.position.set(Math.cos(a) * 0.013, 0.022, Math.sin(a) * 0.013);
    p.rotation.set(Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28);
    p.castShadow = true;
    whisk.add(p);
  }
  g.add(whisk);

  const steamAnchor = new Object3D();
  steamAnchor.name = "ANCHOR_MATCHA_STEAM";
  steamAnchor.position.set(0, 0.08, 0);
  g.add(steamAnchor);
  return { group: g, steamAnchor };
}

// 5. DESK_TURNTABLE_LOFI — Walnut plinth + platter + grooved vinyl + LED + pivoting brass toneArm
export function buildTurntable(m: PropMaterials, t: ResourceTracker): { group: Group; vinylDisc: Object3D; toneArm: Object3D } {
  const g = tagProp("DESK_TURNTABLE_LOFI", -0.5, -0.12);
  g.rotation.y = 0.12;
  addShadow(g, t, m.shadowMat, 0.33, 0.27, 0, 0, 0.002);

  const footGeo = t.geo(new CylinderGeometry(0.012, 0.014, 0.006, 12));
  for (const [fx, fz] of [[-0.116, -0.086], [0.116, -0.086], [-0.116, 0.086], [0.116, 0.086]] as const) {
    const foot = new Mesh(footGeo, m.charcoal);
    foot.position.set(fx, 0.003, fz);
    foot.castShadow = true;
    g.add(foot);
  }
  addBox(g, t, 0.28, 0.034, 0.22, m.walnut, 0, 0.023, 0);
  addBox(g, t, 0.264, 0.003, 0.204, m.charcoal, 0, 0.041, 0, false);
  place(g, t, new CylinderGeometry(0.011, 0.012, 0.008, 16), m.brass, 0.105, 0.046, 0.072);
  const pwrLed = t.mat(new MeshStandardMaterial({ color: 0x5ef0a8, emissive: 0x3de28f, emissiveIntensity: 2.2, roughness: 0.2 }));
  place(g, t, new SphereGeometry(0.0032, 10, 8), pwrLed, 0.076, 0.044, 0.082, false);
  place(g, t, new CylinderGeometry(0.099, 0.101, 0.007, 36), m.aluminum, -0.025, 0.041, 0);

  const vinylDisc = new Group();
  vinylDisc.name = "DESK_VINYL_DISC";
  vinylDisc.position.set(-0.025, 0.043, 0);
  place(vinylDisc, t, new CylinderGeometry(0.095, 0.095, 0.004, 40), m.vinyl, 0, 0.002, 0);
  for (const r of [0.046, 0.064, 0.082]) {
    place(vinylDisc, t, new RingGeometry(r, r + 0.0025, 36), m.vinylGroove, 0, 0.0044, 0, false).rotation.x = -Math.PI / 2;
  }
  place(vinylDisc, t, new CylinderGeometry(0.033, 0.033, 0.0046, 28), m.matcha, 0, 0.0023, 0, false);
  place(vinylDisc, t, new CylinderGeometry(0.021, 0.021, 0.005, 24), m.camellia, 0, 0.0025, 0, false);
  place(vinylDisc, t, new CylinderGeometry(0.003, 0.003, 0.015, 10), m.brass, 0, 0.007, 0);
  place(vinylDisc, t, new CylinderGeometry(0.0025, 0.0025, 0.0054, 8), m.cream, 0.025, 0.0027, 0, false);
  g.add(vinylDisc);

  place(g, t, new CylinderGeometry(0.019, 0.022, 0.012, 20), m.brass, 0.1, 0.046, -0.068);
  place(g, t, new CylinderGeometry(0.004, 0.005, 0.014, 10), m.brass, 0.096, 0.048, 0.034);
  const armMount = new Group();
  armMount.position.set(0.1, 0.048, -0.068);
  armMount.rotation.x = Math.PI;
  const toneArm = new Group();
  toneArm.name = "DESK_TONEARM";
  toneArm.rotation.y = 0.04;
  place(toneArm, t, new CylinderGeometry(0.009, 0.009, 0.016, 14), m.brass, 0, -0.009, 0.022).rotation.x = Math.PI / 2;
  place(toneArm, t, new CylinderGeometry(0.0026, 0.0026, 0.088, 10), m.brass, 0, -0.009, -0.04).rotation.x = Math.PI / 2;
  place(toneArm, t, new CylinderGeometry(0.0024, 0.0024, 0.044, 10), m.brass, -0.005, -0.009, -0.102).rotation.set(Math.PI / 2, 0, 0.22);
  addBox(toneArm, t, 0.012, 0.007, 0.022, m.charcoal, -0.011, -0.007, -0.128).rotation.y = 0.26;
  addBox(toneArm, t, 0.004, 0.005, 0.006, m.brass, -0.012, -0.002, -0.132, false);
  armMount.add(toneArm);
  g.add(armMount);
  return { group: g, vinylDisc, toneArm };
}

// 7. DESK_FIGURINE_ARISU — Original sculpted chibi mascot (zero third-party IP)
export function buildFigurine(textures: DeskProceduralTextures, m: PropMaterials, t: ResourceTracker): Group {
  const g = tagProp("DESK_FIGURINE_ARISU", 0.46, -0.14);
  g.rotation.y = -0.35;
  addShadow(g, t, m.shadowMat, 0.11, 0.11, 0, 0, 0.002);

  place(g, t, new CylinderGeometry(0.035, 0.04, 0.01, 24), m.brass, 0, 0.005, 0);
  place(g, t, new CylinderGeometry(0.03, 0.034, 0.004, 24), m.brass, 0, 0.012, 0);
  place(g, t, new CylinderGeometry(0.015, 0.027, 0.046, 20), m.matcha, 0, 0.037, 0);
  place(g, t, new TorusGeometry(0.0262, 0.0022, 8, 22), m.cream, 0, 0.016, 0, false).rotation.x = Math.PI / 2;
  place(g, t, new TorusGeometry(0.0165, 0.0055, 10, 20), m.camellia, 0, 0.06, 0.001).rotation.x = Math.PI / 2;
  addBox(g, t, 0.009, 0.018, 0.004, m.camellia, 0.007, 0.048, 0.018);

  place(g, t, new SphereGeometry(0.027, 22, 18), m.skin, 0, 0.086, 0).scale.set(1.04, 0.96, 0.98);
  const faceMat = t.mat(new MeshStandardMaterial({ map: textures.figurineFace, roughness: 0.56, metalness: 0.0, envMapIntensity: 0.8 }));
  place(g, t, new SphereGeometry(0.0275, 20, 14, Math.PI / 2 - 0.54, 1.08, Math.PI / 2 - 0.46, 0.92), faceMat, 0, 0.086, 0, false).scale.set(1.04, 0.96, 0.98);
  // Top hair crown (above forehead) + open-front back hair shell so face is 100% unobstructed
  place(g, t, new SphereGeometry(0.0292, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.36), m.hair, 0, 0.088, -0.002).scale.set(1.05, 0.98, 1.02);
  place(g, t, new SphereGeometry(0.0292, 22, 14, Math.PI * 0.86, Math.PI * 1.28, Math.PI * 0.28, Math.PI * 0.54), m.hair, 0, 0.087, -0.002).scale.set(1.05, 0.98, 1.02);
  place(g, t, new CylinderGeometry(0.022, 0.025, 0.022, 18), m.hair, 0, 0.072, -0.013);
  for (const bx of [-0.012, 0, 0.012]) {
    place(g, t, new SphereGeometry(0.007, 10, 8), m.hair, bx, 0.104, 0.022).scale.set(0.95, 0.95, 0.48);
  }
  for (const sx of [-1, 1]) {
    place(g, t, new SphereGeometry(0.009, 12, 10), m.matcha, sx * 0.02, 0.04, 0.007).scale.set(0.85, 1.35, 0.9);
    place(g, t, new SphereGeometry(0.0075, 10, 8), m.hair, sx * 0.026, 0.077, 0.004).scale.set(0.7, 1.75, 0.72);
    addBox(g, t, 0.015, 0.009, 0.006, m.camellia, sx * 0.025, 0.105, -0.004).rotation.z = sx * -0.28;
    place(g, t, new SphereGeometry(0.0036, 10, 8), m.brass, sx * 0.025, 0.105, -0.0005, false);
  }
  return g;
}
