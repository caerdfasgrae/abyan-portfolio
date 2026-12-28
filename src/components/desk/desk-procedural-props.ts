import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
  type Texture,
  TorusGeometry,
} from "three";
import type { DeskPropId } from "./desk-props";
import type { DeskScreenTextures } from "./desk-screen-textures";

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
  figurineGroup: Object3D | null;
  steamAnchor: Object3D;
}

function tagProp(propId: DeskPropId, x: number, z: number): Group {
  const g = new Group();
  g.name = propId;
  g.userData.propId = propId;
  g.position.set(x, 0, z);
  return g;
}

function box(t: ResourceTracker, w: number, h: number, d: number, mat: Material, x: number, y: number, z: number, shadow = true): Mesh {
  const m = new Mesh(t.geo(new BoxGeometry(w, h, d)), mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = shadow;
  return m;
}

export function buildDeskProps(screens: DeskScreenTextures, t: ResourceTracker): DeskPropsBuildResult {
  const group = new Group();
  group.name = "DESK_PROPS_GROUP";
  const interactiveRoots: Object3D[] = [];

  const charcoal = t.mat(new MeshStandardMaterial({ color: 0x1d2321, roughness: 0.55, metalness: 0.25 }));
  const walnut = t.mat(new MeshStandardMaterial({ color: 0x4b3324, roughness: 0.62, metalness: 0.05 }));
  const brass = t.mat(new MeshStandardMaterial({ color: 0xc99c57, roughness: 0.3, metalness: 0.85 }));
  const ceramic = t.mat(new MeshStandardMaterial({ color: 0x2e453b, roughness: 0.42, metalness: 0.06 }));
  const cream = t.mat(new MeshStandardMaterial({ color: 0xefe9dc, roughness: 0.85, metalness: 0.02 }));
  const sage = t.mat(new MeshStandardMaterial({ color: 0x7aa48b, roughness: 0.72, metalness: 0.05 }));
  const vinylMat = t.mat(new MeshStandardMaterial({ color: 0x141618, roughness: 0.35, metalness: 0.4 }));
  const woodLight = t.mat(new MeshStandardMaterial({ color: 0xc9a97e, roughness: 0.75, metalness: 0.04 }));
  const skinMat = t.mat(new MeshStandardMaterial({ color: 0xf4dec9, roughness: 0.68, metalness: 0.0 }));
  const hairMat = t.mat(new MeshStandardMaterial({ color: 0x26343d, roughness: 0.58, metalness: 0.08 }));

  // 1. DESK_MONITOR_ARISU (-0.08, -0.14)
  const monitor = tagProp("DESK_MONITOR_ARISU", -0.08, -0.14);
  monitor.add(
    box(t, 0.16, 0.012, 0.12, charcoal, 0, 0.006, 0),
    box(t, 0.036, 0.16, 0.026, charcoal, 0, 0.085, -0.03),
    box(t, 0.56, 0.34, 0.024, charcoal, 0, 0.255, 0),
    box(t, 0.32, 0.014, 0.11, t.mat(new MeshStandardMaterial({ color: 0x242c29, roughness: 0.65 })), -0.02, 0.009, 0.17),
    box(t, 0.295, 0.006, 0.088, cream, -0.02, 0.018, 0.17, false),
    box(t, 0.056, 0.022, 0.095, charcoal, 0.2, 0.013, 0.17),
  );
  const arisuScreen = new Mesh(t.geo(new PlaneGeometry(0.525, 0.305)), t.mat(new MeshBasicMaterial({ map: screens.arisu })));
  arisuScreen.name = "SCREEN_ARISU";
  arisuScreen.position.set(0, 0.255, 0.013);
  monitor.add(arisuScreen);
  group.add(monitor);
  interactiveRoots.push(monitor);

  // 2. DESK_PHONE_CELENGAN (+0.30, +0.02)
  const phone = tagProp("DESK_PHONE_CELENGAN", 0.3, 0.02);
  phone.rotation.y = -0.22;
  const phoneStand = new Mesh(t.geo(new BoxGeometry(0.068, 0.01, 0.075)), brass);
  phoneStand.position.set(0, 0.005, 0);
  phoneStand.castShadow = true;
  phone.add(phoneStand);
  const phoneBody = new Mesh(t.geo(new BoxGeometry(0.075, 0.155, 0.01)), charcoal);
  phoneBody.position.set(0, 0.08, -0.008);
  phoneBody.rotation.x = -0.28;
  phoneBody.castShadow = true;
  phone.add(phoneBody);
  const celenganScreen = new Mesh(
    t.geo(new PlaneGeometry(0.066, 0.14)),
    t.mat(new MeshBasicMaterial({ map: screens.celengan })),
  );
  celenganScreen.name = "SCREEN_CELENGAN";
  celenganScreen.position.set(0, 0.081, -0.002);
  celenganScreen.rotation.x = -0.28;
  phone.add(celenganScreen);
  group.add(phone);
  interactiveRoots.push(phone);

  // 3. DESK_WATCH_AMAZFIT (+0.18, +0.12)
  const watch = tagProp("DESK_WATCH_AMAZFIT", 0.18, 0.12);
  watch.rotation.y = -0.18;
  const cradle = new Mesh(t.geo(new BoxGeometry(0.056, 0.028, 0.064)), walnut);
  cradle.position.set(0, 0.014, 0);
  cradle.castShadow = true;
  watch.add(cradle);
  const watchStrap = new Mesh(t.geo(new TorusGeometry(0.026, 0.005, 8, 20)), charcoal);
  watchStrap.position.set(0, 0.036, 0.004);
  watchStrap.rotation.y = Math.PI / 2;
  watch.add(watchStrap);
  const watchCase = new Mesh(t.geo(new BoxGeometry(0.042, 0.048, 0.012)), brass);
  watchCase.position.set(0, 0.042, 0.016);
  watchCase.rotation.x = -0.42;
  watchCase.castShadow = true;
  watch.add(watchCase);
  const amazfitScreen = new Mesh(
    t.geo(new PlaneGeometry(0.036, 0.042)),
    t.mat(new MeshBasicMaterial({ map: screens.amazfit })),
  );
  amazfitScreen.name = "SCREEN_AMAZFIT";
  amazfitScreen.position.set(0, 0.044, 0.0225);
  amazfitScreen.rotation.x = -0.42;
  watch.add(amazfitScreen);
  group.add(watch);
  interactiveRoots.push(watch);

  // 4. DESK_MATCHA_CHAWAN (-0.42, +0.10)
  const matcha = tagProp("DESK_MATCHA_CHAWAN", -0.42, 0.1);
  const coaster = new Mesh(t.geo(new CylinderGeometry(0.068, 0.072, 0.006, 24)), walnut);
  coaster.position.y = 0.003;
  coaster.receiveShadow = true;
  matcha.add(coaster);
  const bowl = new Mesh(t.geo(new CylinderGeometry(0.056, 0.036, 0.072, 24)), ceramic);
  bowl.position.y = 0.04;
  bowl.castShadow = true;
  matcha.add(bowl);
  const teaLiquid = new Mesh(
    t.geo(new CylinderGeometry(0.05, 0.05, 0.004, 24)),
    t.mat(new MeshStandardMaterial({ color: 0x5c8b4e, roughness: 0.25, metalness: 0.05 })),
  );
  teaLiquid.position.y = 0.069;
  matcha.add(teaLiquid);
  const whisk = new Mesh(t.geo(new CylinderGeometry(0.006, 0.008, 0.09, 10)), woodLight);
  whisk.position.set(0.038, 0.058, 0.016);
  whisk.rotation.z = -0.52;
  matcha.add(whisk);
  const steamAnchor = new Object3D();
  steamAnchor.name = "ANCHOR_MATCHA_STEAM";
  steamAnchor.position.set(0, 0.08, 0);
  matcha.add(steamAnchor);
  group.add(matcha);
  interactiveRoots.push(matcha);

  // 5. DESK_TURNTABLE_LOFI (-0.50, -0.12)
  const turntable = tagProp("DESK_TURNTABLE_LOFI", -0.5, -0.12);
  turntable.rotation.y = 0.12;
  const plinth = new Mesh(t.geo(new BoxGeometry(0.28, 0.036, 0.22)), walnut);
  plinth.position.y = 0.018;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  turntable.add(plinth);
  const vinylDisc = new Group();
  vinylDisc.name = "DESK_VINYL_DISC";
  vinylDisc.position.set(-0.025, 0.041, 0);
  const record = new Mesh(t.geo(new CylinderGeometry(0.095, 0.095, 0.005, 32)), vinylMat);
  vinylDisc.add(record);
  const label = new Mesh(t.geo(new CylinderGeometry(0.032, 0.032, 0.006, 24)), t.mat(new MeshStandardMaterial({ color: 0xe39e58, roughness: 0.6 })));
  vinylDisc.add(label);
  const spindle = new Mesh(t.geo(new CylinderGeometry(0.003, 0.003, 0.014, 10)), brass);
  spindle.position.y = 0.004;
  vinylDisc.add(spindle);
  turntable.add(vinylDisc);
  const toneArmBase = new Mesh(t.geo(new CylinderGeometry(0.018, 0.02, 0.024, 16)), brass);
  toneArmBase.position.set(0.1, 0.044, -0.068);
  turntable.add(toneArmBase);
  const toneArm = new Mesh(t.geo(new BoxGeometry(0.008, 0.006, 0.145)), brass);
  toneArm.position.set(0.072, 0.056, -0.008);
  toneArm.rotation.y = 0.42;
  turntable.add(toneArm);
  group.add(turntable);
  interactiveRoots.push(turntable);

  // 6. DESK_HANDHELD_GAME (-0.24, +0.18)
  const handheld = tagProp("DESK_HANDHELD_GAME", -0.24, 0.18);
  handheld.rotation.y = 0.18;
  const hhBody = new Mesh(t.geo(new BoxGeometry(0.21, 0.022, 0.095)), sage);
  hhBody.position.y = 0.011;
  hhBody.castShadow = true;
  handheld.add(hhBody);
  const hhScreen = new Mesh(
    t.geo(new PlaneGeometry(0.13, 0.068)),
    t.mat(new MeshBasicMaterial({ map: screens.handheld })),
  );
  hhScreen.name = "SCREEN_HANDHELD";
  hhScreen.rotation.x = -Math.PI / 2;
  hhScreen.position.y = 0.0225;
  handheld.add(hhScreen);
  const dpad = new Mesh(t.geo(new CylinderGeometry(0.014, 0.014, 0.007, 12)), charcoal);
  dpad.position.set(-0.084, 0.023, 0);
  handheld.add(dpad);
  const btn = new Mesh(t.geo(new CylinderGeometry(0.008, 0.008, 0.007, 12)), brass);
  btn.position.set(0.084, 0.023, -0.012);
  handheld.add(btn);
  group.add(handheld);
  interactiveRoots.push(handheld);

  // 7. DESK_FIGURINE_ARISU (+0.46, -0.14) — original geometric chibi mascot
  const figurine = tagProp("DESK_FIGURINE_ARISU", 0.46, -0.14);
  figurine.rotation.y = -0.35;
  const figPedestal = new Mesh(t.geo(new CylinderGeometry(0.036, 0.04, 0.012, 20)), brass);
  figPedestal.position.y = 0.006;
  figPedestal.castShadow = true;
  figurine.add(figPedestal);
  const figBody = new Mesh(t.geo(new CylinderGeometry(0.018, 0.026, 0.052, 16)), ceramic);
  figBody.position.y = 0.038;
  figBody.castShadow = true;
  figurine.add(figBody);
  const figHead = new Mesh(t.geo(new SphereGeometry(0.026, 18, 16)), skinMat);
  figHead.position.y = 0.082;
  figHead.castShadow = true;
  figurine.add(figHead);
  const figHair = new Mesh(t.geo(new SphereGeometry(0.0285, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62)), hairMat);
  figHair.position.set(0, 0.085, -0.003);
  figurine.add(figHair);
  const figRibbonL = new Mesh(t.geo(new BoxGeometry(0.014, 0.01, 0.008)), brass);
  figRibbonL.position.set(-0.022, 0.104, -0.004);
  figurine.add(figRibbonL);
  const figRibbonR = new Mesh(t.geo(new BoxGeometry(0.014, 0.01, 0.008)), brass);
  figRibbonR.position.set(0.022, 0.104, -0.004);
  figurine.add(figRibbonR);
  group.add(figurine);
  interactiveRoots.push(figurine);

  // 8. DESK_PLAQUE_PEDAS (+0.36, -0.22)
  const plaque = tagProp("DESK_PLAQUE_PEDAS", 0.36, -0.22);
  plaque.rotation.y = -0.25;
  const plqFoot = new Mesh(t.geo(new BoxGeometry(0.125, 0.012, 0.052)), walnut);
  plqFoot.position.y = 0.006;
  plqFoot.castShadow = true;
  plaque.add(plqFoot);
  const plqPlate = new Mesh(t.geo(new BoxGeometry(0.115, 0.15, 0.012)), walnut);
  plqPlate.position.set(0, 0.082, -0.004);
  plqPlate.rotation.x = -0.18;
  plqPlate.castShadow = true;
  plaque.add(plqPlate);
  const plqGold = new Mesh(t.geo(new BoxGeometry(0.09, 0.12, 0.004)), brass);
  plqGold.position.set(0, 0.083, 0.003);
  plqGold.rotation.x = -0.18;
  plaque.add(plqGold);
  group.add(plaque);
  interactiveRoots.push(plaque);

  // 9. DESK_NOTEBOOK_CV (+0.48, +0.10)
  const notebook = tagProp("DESK_NOTEBOOK_CV", 0.48, 0.1);
  notebook.rotation.y = -0.14;
  const nbCover = new Mesh(t.geo(new BoxGeometry(0.21, 0.014, 0.27)), charcoal);
  nbCover.position.y = 0.007;
  nbCover.castShadow = true;
  notebook.add(nbCover);
  const nbPages = new Mesh(t.geo(new BoxGeometry(0.196, 0.008, 0.256)), cream);
  nbPages.position.y = 0.016;
  notebook.add(nbPages);
  const pen = new Mesh(t.geo(new CylinderGeometry(0.0045, 0.0045, 0.135, 10)), brass);
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.35;
  pen.position.set(0.03, 0.025, 0.04);
  notebook.add(pen);
  group.add(notebook);
  interactiveRoots.push(notebook);

  return { group, interactiveRoots, vinylDisc, figurineGroup: figurine, steamAnchor };
}
