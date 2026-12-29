import {
  type BufferGeometry,
  CylinderGeometry,
  Group,
  type Material,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  type Texture,
  TorusGeometry,
} from "three";
import {
  addBox,
  addShadow,
  buildFigurine,
  buildMatchaSet,
  buildMonitorRig,
  buildTurntable,
  createPropMaterials,
  place,
  type PropMaterials,
  tagProp,
} from "./desk-props-craft";
import type { DeskScreenTextures } from "./desk-screen-textures";
import type { DeskProceduralTextures } from "./desk-textures";

export interface ResourceTracker {
  geo: <T extends BufferGeometry>(g: T) => T;
  mat: <T extends Material>(m: T) => T;
  tex: <T extends Texture>(t: T) => T;
  disposeAll: () => void;
}

export function createResourceTracker(): ResourceTracker {
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const textures: Texture[] = [];
  return {
    geo: (g) => { geometries.push(g); return g; },
    mat: (m) => { materials.push(m); return m; },
    tex: (t) => { textures.push(t); return t; },
    disposeAll: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      geometries.length = 0;
      materials.length = 0;
      textures.length = 0;
    },
  };
}

export interface DeskPropsBuildResult {
  group: Group;
  interactiveRoots: Object3D[];
  vinylDisc: Object3D | null;
  toneArm: Object3D | null;
  figurineGroup: Object3D | null;
  phoneScreenMaterial: MeshBasicMaterial | null;
  steamAnchor: Object3D;
}

// 2. DESK_PHONE_CELENGAN (+0.30, +0.02) — Brushed brass L-stand + rounded titanium frame + camera bump
function buildPhone(
  screens: DeskScreenTextures,
  m: PropMaterials,
  t: ResourceTracker,
): { group: Group; screenMat: MeshBasicMaterial } {
  const g = tagProp("DESK_PHONE_CELENGAN", 0.3, 0.02);
  g.rotation.y = -0.22;
  addShadow(g, t, m.shadowMat, 0.115, 0.115, 0, 0, 0.0036);

  addBox(g, t, 0.068, 0.006, 0.078, m.brass, 0, 0.006, 0);
  addBox(g, t, 0.068, 0.012, 0.006, m.brass, 0, 0.011, 0.036);
  const spine = addBox(g, t, 0.042, 0.088, 0.005, m.brass, 0, 0.048, -0.023);
  spine.rotation.x = -0.26;

  const unit = new Group();
  unit.position.set(0, 0.084, -0.004);
  unit.rotation.x = -0.26;
  addBox(unit, t, 0.072, 0.154, 0.0085, m.titanium, 0, 0, 0);
  place(unit, t, new CylinderGeometry(0.0043, 0.0043, 0.146, 10), m.titanium, -0.036, 0, 0);
  place(unit, t, new CylinderGeometry(0.0043, 0.0043, 0.146, 10), m.titanium, 0.036, 0, 0);
  addBox(unit, t, 0.0025, 0.018, 0.003, m.brass, 0.0405, 0.022, 0, false);

  addBox(unit, t, 0.028, 0.03, 0.004, m.charcoal, -0.017, 0.052, -0.0055);
  for (const ly of [0.059, 0.045]) {
    const lens = place(unit, t, new CylinderGeometry(0.0052, 0.0052, 0.003, 14), m.brass, -0.017, ly, -0.008, false);
    lens.rotation.x = Math.PI / 2;
  }

  const screenMat = t.mat(new MeshBasicMaterial({ map: screens.celengan }));
  const screen = place(unit, t, new PlaneGeometry(0.07, 0.144), screenMat, 0, 0, 0.0046, false);
  screen.name = "SCREEN_CELENGAN";
  g.add(unit);
  return { group: g, screenMat };
}

// 3. DESK_WATCH_AMAZFIT (+0.18, +0.12) — Fallback replaced by amazfit-bip-max.glb
function buildWatch(screens: DeskScreenTextures, m: PropMaterials, t: ResourceTracker): Group {
  const g = tagProp("DESK_WATCH_AMAZFIT", 0.18, 0.12);
  g.rotation.y = -0.18;
  addShadow(g, t, m.shadowMat, 0.095, 0.105, 0, 0, 0.0036);

  addBox(g, t, 0.06, 0.016, 0.068, m.walnut, 0, 0.011, 0);
  const wedge = addBox(g, t, 0.055, 0.02, 0.052, m.walnut, 0, 0.023, -0.004);
  wedge.rotation.x = -0.36;

  const strap = place(g, t, new TorusGeometry(0.02, 0.0042, 10, 24), m.charcoal, 0, 0.036, -0.012);
  strap.rotation.y = Math.PI / 2;
  strap.scale.set(1.0, 1.05, 2.2);
  addBox(g, t, 0.018, 0.005, 0.006, m.brass, 0, 0.024, -0.035, false);

  const head = new Group();
  head.position.set(0, 0.045, 0.015);
  head.rotation.x = -0.42;
  addBox(head, t, 0.041, 0.047, 0.01, m.titanium, 0, 0, 0);
  addBox(head, t, 0.039, 0.045, 0.003, m.anodized, 0, 0, 0.0052, false);
  addBox(head, t, 0.019, 0.006, 0.007, m.charcoal, 0, 0.0245, -0.003, false);
  addBox(head, t, 0.019, 0.006, 0.007, m.charcoal, 0, -0.0245, -0.003, false);
  for (const [cx, cy] of [[-0.018, -0.021], [0.018, -0.021], [-0.018, 0.021], [0.018, 0.021]] as const) {
    const c = place(head, t, new CylinderGeometry(0.0038, 0.0038, 0.01, 10), m.titanium, cx, cy, 0, false);
    c.rotation.x = Math.PI / 2;
  }
  const crown = place(head, t, new CylinderGeometry(0.0044, 0.0044, 0.0048, 14), m.brass, 0.023, 0.006, 0);
  crown.rotation.z = Math.PI / 2;
  addBox(head, t, 0.003, 0.01, 0.004, m.titanium, 0.0215, -0.009, 0, false);

  const screen = place(head, t, new PlaneGeometry(0.0365, 0.0425), t.mat(new MeshBasicMaterial({ map: screens.amazfit })), 0, 0, 0.007, false);
  screen.name = "SCREEN_AMAZFIT";
  place(head, t, new PlaneGeometry(0.037, 0.043), m.screenGlass, 0, 0, 0.0078, false).raycast = () => {};
  g.add(head);
  return g;
}

// 7. DESK_PLAQUE_PEDAS (+0.36, -0.22) — Minimal fallback replaced by pedas-marble-trophy.glb
function buildPlaque(textures: DeskProceduralTextures, m: PropMaterials, t: ResourceTracker): Group {
  const g = tagProp("DESK_PLAQUE_PEDAS", 0.36, -0.22);
  g.rotation.y = -0.25;
  addShadow(g, t, m.shadowMat, 0.165, 0.095, 0, 0, 0.002);
  addBox(g, t, 0.134, 0.012, 0.048, m.walnut, 0, 0.006, 0);
  const tilt = new Group();
  tilt.position.set(0, 0.085, -0.003);
  tilt.rotation.x = -0.18;
  addBox(tilt, t, 0.122, 0.154, 0.012, m.walnut, 0, 0, 0);
  const plateMat = t.mat(new MeshBasicMaterial({ map: textures.plaquePlate }));
  place(tilt, t, new PlaneGeometry(0.096, 0.12), plateMat, 0, 0, 0.007, false);
  g.add(tilt);
  return g;
}

// 8. DESK_NOTEBOOK_CV (+0.48, +0.10) — Lightweight slot replaced by sculpted linen notebook in desk-hero-props-v6.glb
function buildNotebookSlot(m: PropMaterials, t: ResourceTracker): Group {
  const g = tagProp("DESK_NOTEBOOK_CV", 0.48, 0.1);
  g.rotation.y = -0.14;
  addShadow(g, t, m.shadowMat, 0.275, 0.22, 0, 0, 0.002);
  addBox(g, t, 0.236, 0.012, 0.184, m.charcoal, 0, 0.006, 0);
  return g;
}

export function buildDeskProps(
  screens: DeskScreenTextures,
  textures: DeskProceduralTextures,
  t: ResourceTracker,
): DeskPropsBuildResult {
  const group = new Group();
  group.name = "DESK_PROPS_GROUP";
  const m = createPropMaterials(textures, t);

  const monitor = buildMonitorRig(screens, m, t);
  const { group: phone, screenMat: phoneScreenMaterial } = buildPhone(screens, m, t);
  const watch = buildWatch(screens, m, t);
  const { group: matcha, steamAnchor } = buildMatchaSet(textures, m, t);
  const { group: turntable, vinylDisc, toneArm } = buildTurntable(m, t);
  const figurine = buildFigurine(textures, m, t);
  const plaque = buildPlaque(textures, m, t);
  const notebook = buildNotebookSlot(m, t);

  const interactiveRoots: Object3D[] = [
    monitor, phone, watch, matcha, turntable, figurine, plaque, notebook,
  ];
  group.add(...interactiveRoots);

  return {
    group,
    interactiveRoots,
    vinylDisc,
    toneArm,
    figurineGroup: figurine,
    phoneScreenMaterial,
    steamAnchor,
  };
}
