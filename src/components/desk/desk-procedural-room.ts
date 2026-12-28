import {
  AdditiveBlending, BoxGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, type Object3D, PlaneGeometry,
  SphereGeometry, Sprite, SpriteMaterial,
} from "three";
import { buildDeskProps, createResourceTracker, type HandheldButtonRefs } from "./desk-procedural-props";
import { buildStudioRoomDecor } from "./desk-room-decor";
import type { DeskScreenTextures } from "./desk-screen-textures";
import { createDeskProceduralTextures } from "./desk-textures";

export interface DeskSceneHandles {
  root: Group;
  interactiveRoots: Object3D[];
  vinylDisc: Object3D | null;
  toneArm: Object3D | null;
  keyboardKeys: Object3D | null;
  lampBulbMaterial: MeshStandardMaterial | null;
  lampHaloMesh: Object3D | null;
  lampConeMesh: Object3D | null;
  figurineGroup: Object3D | null;
  phoneScreenMaterial: MeshBasicMaterial | null;
  handheldButtons: HandheldButtonRefs | null;
  windowRainMesh: Object3D | null;
  hoverRing: Mesh | null;
  hideProceduralShellForGlb: () => void;
  rebindLampMaterials: (bulbMat: MeshStandardMaterial | null, shadeInnerMat: MeshStandardMaterial | null) => void;
  rebindSteamAnchor: (anchor: Object3D | null) => void;
  update: (dt: number, elapsed: number, isDark: boolean, lampOn: boolean, audioPlaying: boolean, rainEnabled: boolean) => void;
  setTheme: (isDark: boolean, lampOn: boolean, rainEnabled: boolean) => void;
  dispose: () => void;
}

const noopRay = () => {};

export function createProceduralDeskScene(
  screens: DeskScreenTextures,
  initialDark: boolean,
): DeskSceneHandles {
  const t = createResourceTracker();
  const textures = createDeskProceduralTextures();
  const root = new Group();
  root.name = "DESK_SCENE_ROOT";

  // 1. MATTE WALNUT / ASH TABLETOP (1.40m x 0.70m, top surface Y = 0), BEVELED FRONT EDGE & TRESTLE LEGS
  const procTableShell = new Group();
  procTableShell.name = "DESK_PROC_TABLE_SHELL";
  root.add(procTableShell);

  const woodTopMat = t.mat(new MeshStandardMaterial({ color: initialDark ? 0x6f5a4a : 0xd8c3aa, map: textures.woodMap, bumpMap: textures.woodBump, bumpScale: 0.004, roughness: 0.82, metalness: 0.0 }));
  const darkWalnutMat = t.mat(new MeshStandardMaterial({ color: 0x2b241f, map: textures.woodMap, roughness: 0.86, metalness: 0.0 }));
  const feltMat = t.mat(new MeshStandardMaterial({ color: initialDark ? 0x5c6864 : 0xd6d3cb, map: textures.feltMap, roughness: 0.92, metalness: 0.0 }));
  const brassMat = t.mat(new MeshStandardMaterial({ color: 0xcba05a, roughness: 0.28, metalness: 0.86 }));

  const tabletop = new Mesh(t.geo(new BoxGeometry(1.4, 0.038, 0.692)), woodTopMat);
  tabletop.name = "DESK_TABLETOP";
  tabletop.position.set(0, -0.019, 0);
  tabletop.receiveShadow = tabletop.castShadow = true;
  procTableShell.add(tabletop);

  // Subtle chamfered front & side bevel strips to eliminate razor-sharp box edges
  const frontLip = new Mesh(t.geo(new CylinderGeometry(0.018, 0.018, 1.4, 12)), woodTopMat);
  frontLip.rotation.z = Math.PI / 2; frontLip.position.set(0, -0.019, 0.346);
  frontLip.receiveShadow = frontLip.castShadow = true; procTableShell.add(frontLip);
  for (const sx of [-0.7, 0.7]) {
    const sideLip = new Mesh(t.geo(new CylinderGeometry(0.018, 0.018, 0.692, 12)), woodTopMat);
    sideLip.rotation.x = Math.PI / 2; sideLip.position.set(sx, -0.019, 0);
    sideLip.receiveShadow = sideLip.castShadow = true; procTableShell.add(sideLip);
  }

  const apron = new Mesh(t.geo(new BoxGeometry(1.3, 0.036, 0.58)), darkWalnutMat);
  apron.position.set(0, -0.056, -0.01);
  apron.castShadow = apron.receiveShadow = true;
  procTableShell.add(apron);

  const grommet = new Mesh(t.geo(new CylinderGeometry(0.024, 0.024, 0.003, 20)), brassMat);
  grommet.position.set(0, 0.0005, -0.295);
  procTableShell.add(grommet);

  const legGeo = t.geo(new CylinderGeometry(0.022, 0.014, 0.71, 14));
  const ferruleGeo = t.geo(new CylinderGeometry(0.016, 0.0145, 0.045, 14));
  for (const [lx, lz, rz, rx] of [[-0.59, -0.25, 0.06, -0.05], [0.59, -0.25, -0.06, -0.05], [-0.59, 0.25, 0.06, 0.05], [0.59, 0.25, -0.06, 0.05]] as const) {
    const leg = new Mesh(legGeo, darkWalnutMat);
    leg.position.set(lx, -0.39, lz); leg.rotation.set(rx, 0, rz); leg.castShadow = true;
    procTableShell.add(leg);
    const ferrule = new Mesh(ferruleGeo, brassMat);
    ferrule.position.set(lx + (lx < 0 ? -0.02 : 0.02), -0.716, lz + (lz < 0 ? -0.018 : 0.018));
    procTableShell.add(ferrule);
  }
  const sideBarGeo = t.geo(new BoxGeometry(0.026, 0.028, 0.48));
  for (const sx of [-0.6, 0.6]) {
    const bar = new Mesh(sideBarGeo, darkWalnutMat); bar.position.set(sx, -0.52, 0); procTableShell.add(bar);
  }
  const crossBar = new Mesh(t.geo(new BoxGeometry(1.22, 0.032, 0.028)), darkWalnutMat);
  crossBar.position.set(0, -0.52, -0.24); procTableShell.add(crossBar);

  const deskMat = new Mesh(t.geo(new BoxGeometry(0.86, 0.003, 0.38)), feltMat);
  deskMat.name = "DESK_FELT_MAT";
  deskMat.position.set(-0.04, 0.0015, 0.03);
  deskMat.receiveShadow = true;
  procTableShell.add(deskMat);

  // 2. ARTICULATED BRASS BANKER'S DESK LAMP (DESK_LAMP_WARM at -0.58, 0, -0.24)
  const lamp = new Group();
  lamp.name = "DESK_LAMP_WARM";
  lamp.userData.propId = "DESK_LAMP_WARM";
  lamp.position.set(-0.58, 0, -0.24);
  lamp.rotation.y = -0.16;

  const lampAo = new Mesh(
    t.geo(new PlaneGeometry(0.21, 0.21)),
    t.mat(new MeshBasicMaterial({ map: textures.contactShadow, transparent: true, opacity: 0.48, depthWrite: false })),
  );
  lampAo.rotation.x = -Math.PI / 2; lampAo.position.y = 0.002; lampAo.raycast = noopRay;
  lamp.add(lampAo);

  const baseLow = new Mesh(t.geo(new CylinderGeometry(0.065, 0.076, 0.014, 24)), brassMat);
  baseLow.position.y = 0.007; baseLow.castShadow = baseLow.receiveShadow = true; lamp.add(baseLow);
  const baseTop = new Mesh(t.geo(new CylinderGeometry(0.044, 0.06, 0.011, 24)), brassMat);
  baseTop.position.y = 0.019; baseTop.castShadow = true; lamp.add(baseTop);
  const toggleBtn = new Mesh(t.geo(new CylinderGeometry(0.004, 0.005, 0.016, 10)), brassMat);
  toggleBtn.position.set(0.048, 0.018, 0.018); toggleBtn.rotation.z = -0.35; lamp.add(toggleBtn);

  const armLower = new Mesh(t.geo(new CylinderGeometry(0.007, 0.0085, 0.215, 12)), brassMat);
  armLower.position.set(-0.012, 0.125, 0); armLower.rotation.z = 0.16; armLower.castShadow = true; lamp.add(armLower);
  const knuckle = new Mesh(t.geo(new SphereGeometry(0.013, 14, 12)), brassMat);
  knuckle.position.set(-0.028, 0.23, 0); knuckle.castShadow = true; lamp.add(knuckle);
  const armUpper = new Mesh(t.geo(new CylinderGeometry(0.006, 0.007, 0.185, 12)), brassMat);
  armUpper.position.set(0.042, 0.295, 0); armUpper.rotation.z = -0.82; armUpper.castShadow = true; lamp.add(armUpper);
  const shadeCap = new Mesh(t.geo(new CylinderGeometry(0.016, 0.024, 0.022, 16)), brassMat);
  shadeCap.position.set(0.108, 0.355, 0); shadeCap.rotation.z = 0.32; lamp.add(shadeCap);

  const shadeOuter = new Mesh(
    t.geo(new ConeGeometry(0.074, 0.096, 26, 1, true)),
    t.mat(new MeshPhysicalMaterial({ color: 0x223d33, roughness: 0.38, metalness: 0.12, clearcoat: 0.32, clearcoatRoughness: 0.24 })),
  );
  shadeOuter.position.set(0.118, 0.312, 0); shadeOuter.rotation.z = 0.32; lamp.add(shadeOuter);

  const shadeInnerMat = t.mat(new MeshStandardMaterial({
    color: 0xe7bc6d, emissive: 0xffb86b, emissiveIntensity: initialDark ? 0.85 : 0.04, roughness: 0.35, metalness: 0.76, side: DoubleSide,
  }));
  const shadeInner = new Mesh(t.geo(new ConeGeometry(0.071, 0.092, 24, 1, true)), shadeInnerMat);
  shadeInner.position.set(0.118, 0.31, 0); shadeInner.rotation.z = 0.32; lamp.add(shadeInner);

  const lampBulbMaterial = t.mat(new MeshStandardMaterial({
    color: 0xfff0cc, emissive: 0xffb86b, emissiveIntensity: initialDark ? 2.2 : 0.05, roughness: 0.18,
  }));
  const bulb = new Mesh(t.geo(new SphereGeometry(0.02, 16, 12)), lampBulbMaterial);
  bulb.name = "LAMP_BULB_EMISSIVE"; bulb.position.set(0.122, 0.288, 0); lamp.add(bulb);

  const lampHaloMat = t.mat(new SpriteMaterial({
    map: textures.softGlow, color: 0xffc67c, transparent: true, opacity: initialDark ? 0.38 : 0.0, blending: AdditiveBlending, depthWrite: false,
  }));
  const lampHaloMesh = new Sprite(lampHaloMat);
  lampHaloMesh.position.set(0.122, 0.286, 0); lampHaloMesh.scale.set(0.14, 0.14, 1); lampHaloMesh.raycast = noopRay;
  lamp.add(lampHaloMesh);

  const lampConeMat = t.mat(new MeshBasicMaterial({
    color: 0xffc677, transparent: true, opacity: initialDark ? 0.042 : 0.0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide,
  }));
  const lampConeMesh = new Mesh(t.geo(new ConeGeometry(0.24, 0.34, 28, 1, true)), lampConeMat);
  lampConeMesh.position.set(0.175, 0.142, 0); lampConeMesh.rotation.z = 0.32;
  lampConeMesh.renderOrder = 2; lampConeMesh.raycast = noopRay;
  lamp.add(lampConeMesh);
  root.add(lamp);

  // 3. ENCLOSED MATCHA & RAIN STUDIO ROOM + 4-LAYER PARALLAX EXTERIOR & HERO PROPS
  const roomDecor = buildStudioRoomDecor(textures, t, initialDark);
  const built = buildDeskProps(screens, textures, t);
  root.add(roomDecor.group, built.group);

  // 4. BILLOWY MATCHA STEAM PLUMES (6 soft PlaneGeometry sprites)
  const steamGeo = t.geo(new PlaneGeometry(0.052, 0.052));
  const steamPlumes: Array<{ mesh: Mesh; mat: MeshBasicMaterial; phase: number; yaw: number }> = [];
  for (let i = 0; i < 6; i++) {
    const sm = t.mat(new MeshBasicMaterial({ map: textures.softGlow, color: 0xeef6ef, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide }));
    const mesh = new Mesh(steamGeo, sm);
    mesh.raycast = noopRay; built.steamAnchor.add(mesh);
    steamPlumes.push({ mesh, mat: sm, phase: i / 6, yaw: (i * Math.PI) / 3 });
  }

  // 5. NON-CLIPPING RADIAL FLOOR SELECTION HALO (#7FA67E Matcha, proportional per prop)
  const hoverRing = new Mesh(
    t.geo(new PlaneGeometry(1, 1)),
    t.mat(new MeshBasicMaterial({
      map: textures.selectionHalo,
      color: 0x90c68f,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      side: DoubleSide,
    })),
  );
  hoverRing.name = "DESK_HOVER_RING";
  hoverRing.rotation.x = -Math.PI / 2;
  hoverRing.position.set(0, 0.0022, 0);
  hoverRing.scale.set(0.18, 0.18, 1);
  hoverRing.renderOrder = 1;
  hoverRing.raycast = noopRay;
  root.add(hoverRing);

  let darkBlend = initialDark ? 1 : 0;
  let lampBlend = initialDark ? 1 : 0;
  let rainBlend = initialDark ? 1 : 0;

  if (built.phoneScreenMaterial) {
    const initPhoneGain = initialDark ? 0.84 : 1.0;
    built.phoneScreenMaterial.color.setRGB(initPhoneGain, initPhoneGain * 0.99, initPhoneGain * 0.96);
  }

  let activeLampBulbMat: MeshStandardMaterial = lampBulbMaterial;
  let activeShadeInnerMat: MeshStandardMaterial = shadeInnerMat;
  let activePhoneScreenMat: MeshBasicMaterial | null = built.phoneScreenMaterial;
  let activeToneArm: Object3D | null = built.toneArm;

  // Keep lampHaloMesh & lampConeMesh anchored on root at world coords so replacing DESK_LAMP_WARM with GLB keeps the volumetric glow alive!
  lampHaloMesh.position.set(-0.46, 0.295, -0.22);
  lampConeMesh.position.set(-0.41, 0.145, -0.21);
  lampConeMesh.rotation.set(0, -0.16, 0.32);
  root.add(lampHaloMesh, lampConeMesh);

  const hideProceduralShellForGlb = (): void => {
    procTableShell.visible = false;
    roomDecor.hideProceduralPegboardAndLantern?.();
  };

  const rebindLampMaterials = (bulbMat: MeshStandardMaterial | null, innerMat: MeshStandardMaterial | null): void => {
    if (bulbMat) activeLampBulbMat = bulbMat;
    if (innerMat) activeShadeInnerMat = innerMat;
  };

  const rebindSteamAnchor = (anchor: Object3D | null): void => {
    if (!anchor) return;
    for (const plume of steamPlumes) {
      anchor.add(plume.mesh);
    }
  };

  const setTheme = (isDark: boolean, _lampOn: boolean, rainEnabled: boolean): void => {
    woodTopMat.color.setHex(isDark ? 0x6f5a4a : 0xd8c3aa);
    feltMat.color.setHex(isDark ? 0x5c6864 : 0xd6d3cb);
    roomDecor.setTheme(isDark, rainEnabled);
  };

  const update = (dt: number, elapsed: number, isDark: boolean, lampOn: boolean, audioPlaying: boolean, rainEnabled: boolean): void => {
    darkBlend += ((isDark ? 1 : 0) - darkBlend) * (1 - Math.exp(-3.8 * dt));
    lampBlend += ((lampOn ? 1 : 0) - lampBlend) * (1 - Math.exp(-15 * dt)); // ~180ms incandescent ramp
    rainBlend += ((rainEnabled ? 1 : 0) - rainBlend) * (1 - Math.exp(-6.5 * dt));

    activeLampBulbMat.emissiveIntensity = 0.04 + lampBlend * (isDark ? 2.6 : 1.05);
    activeShadeInnerMat.emissiveIntensity = 0.02 + lampBlend * (isDark ? 0.92 : 0.28);
    lampHaloMat.opacity = lampBlend * (isDark ? 0.34 : 0.12);
    lampHaloMesh.visible = lampBlend > 0.01;
    lampConeMat.opacity = lampBlend * (isDark ? 0.042 : 0.014);
    lampConeMesh.visible = lampBlend > 0.01;

    // Softly dim warm-cream CelenganKita phone screen to prevent ACES Filmic blowout
    if (activePhoneScreenMat) {
      const gain = 0.92 - darkBlend * 0.16;
      activePhoneScreenMat.color.setRGB(gain, gain * (1 - darkBlend * 0.012), gain * (1 - darkBlend * 0.04));
    }

    roomDecor.update(dt, elapsed, darkBlend, rainBlend, rainEnabled);

    for (const plume of steamPlumes) {
      plume.phase = (plume.phase + dt * 0.24) % 1;
      const p = plume.phase;
      plume.mesh.position.set(
        Math.sin(elapsed * 1.1 + p * 6.28 + plume.yaw) * 0.015,
        0.012 + p * 0.165,
        Math.cos(elapsed * 0.9 + p * 4.8 + plume.yaw) * 0.012,
      );
      plume.mesh.rotation.set(0, plume.yaw + elapsed * 0.18, p * 1.2);
      const scale = 0.65 + p * 1.75;
      plume.mesh.scale.set(scale, scale * 1.12, 1);
      plume.mat.opacity = Math.sin(p * Math.PI) * (isDark ? 0.2 : 0.15);
    }

    if (activeToneArm) {
      const targetArmY = audioPlaying ? 0.36 : 0.04;
      activeToneArm.rotation.y += (targetArmY - activeToneArm.rotation.y) * (1 - Math.exp(-5.0 * dt));
    }

    if (lampBlend > 0.05) {
      const pulse = 0.14 + Math.sin(elapsed * 2.2) * 0.004;
      lampHaloMesh.scale.set(pulse, pulse, 1);
    }
  };

  const interactiveRoots: Object3D[] = [...built.interactiveRoots, lamp, roomDecor.windowGroup];

  const handles: DeskSceneHandles = {
    root,
    interactiveRoots,
    vinylDisc: built.vinylDisc,
    toneArm: built.toneArm,
    keyboardKeys: null,
    lampBulbMaterial,
    lampHaloMesh,
    lampConeMesh,
    figurineGroup: built.figurineGroup,
    phoneScreenMaterial: built.phoneScreenMaterial,
    handheldButtons: built.handheldButtons,
    windowRainMesh: roomDecor.windowRainMesh,
    hoverRing,
    hideProceduralShellForGlb,
    rebindLampMaterials,
    rebindSteamAnchor,
    update: (dt, elapsed, isDark, lampOn, audioPlaying, rainEnabled) => {
      activeToneArm = handles.toneArm;
      activePhoneScreenMat = handles.phoneScreenMaterial;
      update(dt, elapsed, isDark, lampOn, audioPlaying, rainEnabled);
    },
    setTheme,
    dispose: () => {
      roomDecor.dispose();
      textures.dispose();
      t.disposeAll();
    },
  };
  return handles;
}
