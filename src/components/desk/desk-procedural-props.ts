import {
  type BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  type Material,
  type Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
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

export interface HandheldButtonRefs {
  a: Mesh;
  b: Mesh;
  baseY: number;
}

export interface DeskPropsBuildResult {
  group: Group;
  interactiveRoots: Object3D[];
  vinylDisc: Object3D | null;
  toneArm: Object3D | null;
  figurineGroup: Object3D | null;
  phoneScreenMaterial: MeshBasicMaterial | null;
  handheldButtons: HandheldButtonRefs | null;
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

  // Brushed brass L-stand
  addBox(g, t, 0.068, 0.006, 0.078, m.brass, 0, 0.006, 0);
  addBox(g, t, 0.068, 0.012, 0.006, m.brass, 0, 0.011, 0.036);
  const spine = addBox(g, t, 0.042, 0.088, 0.005, m.brass, 0, 0.048, -0.023);
  spine.rotation.x = -0.26;

  // Rounded dark titanium phone frame + subtle rear camera bump
  const unit = new Group();
  unit.position.set(0, 0.084, -0.004);
  unit.rotation.x = -0.26;
  addBox(unit, t, 0.072, 0.154, 0.0085, m.titanium, 0, 0, 0);
  place(unit, t, new CylinderGeometry(0.0043, 0.0043, 0.146, 10), m.titanium, -0.036, 0, 0);
  place(unit, t, new CylinderGeometry(0.0043, 0.0043, 0.146, 10), m.titanium, 0.036, 0, 0);
  addBox(unit, t, 0.0025, 0.018, 0.003, m.brass, 0.0405, 0.022, 0, false);

  // Rear camera island + dual lenses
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

// 3. DESK_WATCH_AMAZFIT (+0.18, +0.12) — Angled walnut dock + fluoroelastomer strap + chamfered bezel + brass crown
function buildWatch(screens: DeskScreenTextures, m: PropMaterials, t: ResourceTracker): Group {
  const g = tagProp("DESK_WATCH_AMAZFIT", 0.18, 0.12);
  g.rotation.y = -0.18;
  addShadow(g, t, m.shadowMat, 0.095, 0.105, 0, 0, 0.0036);

  // Angled walnut charging dock
  addBox(g, t, 0.06, 0.016, 0.068, m.walnut, 0, 0.011, 0);
  const wedge = addBox(g, t, 0.055, 0.02, 0.052, m.walnut, 0, 0.023, -0.004);
  wedge.rotation.x = -0.36;

  // Curved matte fluoroelastomer strap loop cleanly behind watch bezel (z <= +0.0122)
  const strap = place(g, t, new TorusGeometry(0.02, 0.0042, 10, 24), m.charcoal, 0, 0.036, -0.012);
  strap.rotation.y = Math.PI / 2;
  strap.scale.set(1.0, 1.05, 2.2);
  addBox(g, t, 0.018, 0.005, 0.006, m.brass, 0, 0.024, -0.035, false);

  // Chamfered squircle metallic bezel + brass side crown button + strap lug connectors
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

// 6. DESK_HANDHELD_GAME (-0.24, +0.18) — Sculpted sage shell + charcoal grip wings + dual sticks + D-pad + ABXY + triggers
function buildHandheld(
  screens: DeskScreenTextures,
  m: PropMaterials,
  t: ResourceTracker,
): { group: Group; buttons: HandheldButtonRefs } {
  const g = tagProp("DESK_HANDHELD_GAME", -0.24, 0.18);
  g.rotation.y = 0.18;
  addShadow(g, t, m.shadowMat, 0.265, 0.135, 0, 0, 0.0036);

  // Main sage body & contoured grip wings
  addBox(g, t, 0.184, 0.02, 0.092, m.sage, 0, 0.013, 0);
  for (const sx of [-1, 1]) {
    const wing = place(g, t, new CylinderGeometry(0.046, 0.046, 0.02, 20), m.sage, sx * 0.091, 0.013, 0);
    wing.scale.set(0.58, 1, 1.02);
    const grip = place(g, t, new CylinderGeometry(0.041, 0.041, 0.017, 16), m.charcoal, sx * 0.098, 0.013, 0.002);
    grip.scale.set(0.45, 1, 0.88);
    // Shoulder triggers
    addBox(g, t, 0.044, 0.008, 0.008, m.charcoal, sx * 0.072, 0.018, -0.046);
    // Analog thumbsticks with brass collar
    place(g, t, new CylinderGeometry(0.007, 0.0075, 0.004, 14), m.brass, sx * 0.088, 0.024, 0.019, false);
    place(g, t, new CylinderGeometry(0.0095, 0.008, 0.005, 16), m.charcoal, sx * 0.088, 0.0275, 0.019);
  }

  // Crisp cross D-pad (left)
  addBox(g, t, 0.022, 0.005, 0.0068, m.charcoal, -0.088, 0.025, -0.014);
  addBox(g, t, 0.0068, 0.005, 0.022, m.charcoal, -0.088, 0.025, -0.014);

  // 4 tactile ABXY buttons (right) — keep A (camellia) & B (matcha) refs for physical press feedback
  const btnBaseY = 0.025;
  place(g, t, new CylinderGeometry(0.0042, 0.0045, 0.005, 12), m.charcoal, 0.088, btnBaseY, -0.014 - 0.0095);
  const btnB = place(g, t, new CylinderGeometry(0.0042, 0.0045, 0.005, 12), m.matcha, 0.088, btnBaseY, -0.014 + 0.0095);
  place(g, t, new CylinderGeometry(0.0042, 0.0045, 0.005, 12), m.charcoal, 0.088 - 0.0095, btnBaseY, -0.014);
  const btnA = place(g, t, new CylinderGeometry(0.0042, 0.0045, 0.005, 12), m.camellia, 0.088 + 0.0095, btnBaseY, -0.014);
  btnA.name = "HANDHELD_BTN_A";
  btnB.name = "HANDHELD_BTN_B";

  // Recessed dark bezel & SCREEN_HANDHELD
  addBox(g, t, 0.138, 0.002, 0.074, m.charcoal, 0, 0.0232, 0, false);
  const screen = place(g, t, new PlaneGeometry(0.13, 0.066), t.mat(new MeshBasicMaterial({ map: screens.handheld })), 0, 0.0246, 0, false);
  screen.name = "SCREEN_HANDHELD";
  screen.rotation.x = -Math.PI / 2;
  return { group: g, buttons: { a: btnA, b: btnB, baseY: btnBaseY } };
}

// 8. DESK_PLAQUE_PEDAS (+0.36, -0.22) — Solid beveled walnut frame + rear brass kickstand + textures.plaquePlate
function buildPlaque(textures: DeskProceduralTextures, m: PropMaterials, t: ResourceTracker): Group {
  const g = tagProp("DESK_PLAQUE_PEDAS", 0.36, -0.22);
  g.rotation.y = -0.25;
  addShadow(g, t, m.shadowMat, 0.165, 0.095, 0, 0, 0.002);

  addBox(g, t, 0.134, 0.012, 0.048, m.walnut, 0, 0.006, 0);
  const tilt = new Group();
  tilt.position.set(0, 0.085, -0.003);
  tilt.rotation.x = -0.18;
  addBox(tilt, t, 0.122, 0.154, 0.012, m.walnut, 0, 0, 0);
  addBox(tilt, t, 0.112, 0.144, 0.005, m.cedar, 0, 0, 0.0065);
  const plateMat = t.mat(new MeshStandardMaterial({ map: textures.plaquePlate, roughness: 0.28, metalness: 0.55, envMapIntensity: 1.3 }));
  place(tilt, t, new PlaneGeometry(0.096, 0.12), plateMat, 0, 0, 0.0095, false);
  for (const [px, py] of [[-0.043, -0.055], [0.043, -0.055], [-0.043, 0.055], [0.043, 0.055]] as const) {
    const pin = place(tilt, t, new CylinderGeometry(0.002, 0.002, 0.003, 8), m.brass, px, py, 0.0098, false);
    pin.rotation.x = Math.PI / 2;
  }
  g.add(tilt);

  // Rear brass kickstand
  const stand = addBox(g, t, 0.014, 0.104, 0.004, m.brass, 0, 0.052, -0.03);
  stand.rotation.x = 0.34;
  return g;
}

// 9. DESK_NOTEBOOK_CV (+0.48, +0.10) — Open A4 folio + linen spine + arched pages + camellia ribbon + brass fountain pen
function buildNotebook(textures: DeskProceduralTextures, m: PropMaterials, t: ResourceTracker): Group {
  const g = tagProp("DESK_NOTEBOOK_CV", 0.48, 0.1);
  g.rotation.y = -0.14;
  addShadow(g, t, m.shadowMat, 0.275, 0.22, 0, 0, 0.002);

  // Hardcover linen boards, spine & paper stack edges
  addBox(g, t, 0.236, 0.005, 0.184, m.charcoal, 0, 0.0025, 0);
  addBox(g, t, 0.014, 0.006, 0.186, m.anodized, 0, 0.003, 0);
  addBox(g, t, 0.108, 0.008, 0.172, m.cream, -0.058, 0.008, 0);
  addBox(g, t, 0.108, 0.008, 0.172, m.cream, 0.058, 0.008, 0);

  // Gently arched open double-page folio mapped with textures.notebookPages (4:3)
  const pageGeo = new PlaneGeometry(0.224, 0.168, 16, 2);
  pageGeo.rotateX(-Math.PI / 2);
  const pos = pageGeo.attributes.position;
  if (pos) {
    for (let i = 0; i < pos.count; i++) {
      const u = Math.min(1, Math.abs(pos.getX(i)) / 0.112);
      const arch = Math.sin(u * Math.PI) * 0.0055 + (1 - Math.exp(-u * 5)) * 0.0022;
      pos.setY(i, arch);
    }
    pageGeo.computeVertexNormals();
  }
  const pageMat = t.mat(new MeshStandardMaterial({ map: textures.notebookPages, roughness: 0.86, metalness: 0.01, envMapIntensity: 0.7 }));
  place(g, t, pageGeo, pageMat, 0, 0.0124, 0);

  // Camellia satin bookmark ribbon
  addBox(g, t, 0.007, 0.0014, 0.206, m.camellia, 0.002, 0.0132, 0.018, false);

  // Tapered brass fountain pen with clip & nib
  const pen = new Group();
  pen.position.set(0.044, 0.022, 0.044);
  pen.rotation.y = 0.46;
  const barrel = place(pen, t, new CylinderGeometry(0.0036, 0.0046, 0.094, 14), m.brass, 0.012, 0, 0);
  barrel.rotation.z = Math.PI / 2;
  const grip = place(pen, t, new CylinderGeometry(0.003, 0.0038, 0.022, 12), m.charcoal, -0.044, 0, 0);
  grip.rotation.z = Math.PI / 2;
  const nib = place(pen, t, new ConeGeometry(0.0026, 0.015, 10), m.brass, -0.061, 0, 0);
  nib.rotation.z = Math.PI / 2;
  const ring = place(pen, t, new TorusGeometry(0.0044, 0.0009, 8, 16), m.charcoal, 0.006, 0, 0, false);
  ring.rotation.y = Math.PI / 2;
  addBox(pen, t, 0.034, 0.0016, 0.0022, m.brass, 0.036, 0.0054, 0, false);
  g.add(pen);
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
  const { group: handheld, buttons: handheldButtons } = buildHandheld(screens, m, t);
  const figurine = buildFigurine(textures, m, t);
  const plaque = buildPlaque(textures, m, t);
  const notebook = buildNotebook(textures, m, t);

  const interactiveRoots: Object3D[] = [
    monitor, phone, watch, matcha, turntable, handheld, figurine, plaque, notebook,
  ];
  group.add(...interactiveRoots);

  return {
    group,
    interactiveRoots,
    vinylDisc,
    toneArm,
    figurineGroup: figurine,
    phoneScreenMaterial,
    handheldButtons,
    steamAnchor,
  };
}
