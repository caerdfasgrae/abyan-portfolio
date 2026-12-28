import {
  AdditiveBlending, BoxGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, PlaneGeometry,
  RingGeometry, SphereGeometry, Sprite, SpriteMaterial,
} from "three";
import { buildDeskProps, createResourceTracker } from "./desk-procedural-props";
import { buildKyotoRoomDecor } from "./desk-room-decor";
import type { DeskScreenTextures } from "./desk-screen-textures";
import { createDeskProceduralTextures } from "./desk-textures";

export interface DeskSceneHandles {
  root: Group;
  interactiveRoots: Object3D[];
  vinylDisc: Object3D | null;
  toneArm: Object3D | null;
  lampBulbMaterial: MeshStandardMaterial | null;
  lampHaloMesh: Object3D | null;
  lampConeMesh: Object3D | null;
  figurineGroup: Object3D | null;
  windowRainMesh: Object3D | null;
  hoverRing: Mesh | null;
  update: (dt: number, elapsed: number, isDark: boolean, lampOn: boolean, audioPlaying: boolean) => void;
  setTheme: (isDark: boolean, lampOn: boolean) => void;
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

  // 1. WALNUT TABLETOP (1.40m x 0.70m, top surface EXACTLY Y = 0), APRON & TRESTLE LEGS
  const woodTopMat = t.mat(new MeshStandardMaterial({ color: 0xc8aa8e, map: textures.woodMap, bumpMap: textures.woodBump, bumpScale: 0.004, roughness: 0.56, metalness: 0.05 }));
  const darkWalnutMat = t.mat(new MeshStandardMaterial({ color: 0x38261b, map: textures.woodMap, roughness: 0.68, metalness: 0.06 }));
  const feltMat = t.mat(new MeshStandardMaterial({ color: initialDark ? 0x9ab5aa : 0xeff5f0, map: textures.feltMap, roughness: 0.94 }));
  const brassMat = t.mat(new MeshStandardMaterial({ color: 0xd0a45c, roughness: 0.24, metalness: 0.88 }));

  const tabletop = new Mesh(t.geo(new BoxGeometry(1.4, 0.042, 0.7)), woodTopMat);
  tabletop.name = "DESK_TABLETOP";
  tabletop.position.set(0, -0.021, 0);
  tabletop.receiveShadow = tabletop.castShadow = true;
  root.add(tabletop);

  const apron = new Mesh(t.geo(new BoxGeometry(1.3, 0.036, 0.58)), darkWalnutMat);
  apron.position.set(0, -0.058, -0.01);
  apron.castShadow = apron.receiveShadow = true;
  root.add(apron);

  const grommet = new Mesh(t.geo(new CylinderGeometry(0.024, 0.024, 0.003, 20)), brassMat);
  grommet.position.set(0, 0.0005, -0.295);
  root.add(grommet);

  const legGeo = t.geo(new CylinderGeometry(0.022, 0.014, 0.71, 14));
  const ferruleGeo = t.geo(new CylinderGeometry(0.016, 0.0145, 0.045, 14));
  for (const [lx, lz, rz, rx] of [[-0.59, -0.25, 0.06, -0.05], [0.59, -0.25, -0.06, -0.05], [-0.59, 0.25, 0.06, 0.05], [0.59, 0.25, -0.06, 0.05]] as const) {
    const leg = new Mesh(legGeo, darkWalnutMat);
    leg.position.set(lx, -0.39, lz); leg.rotation.set(rx, 0, rz); leg.castShadow = true;
    root.add(leg);
    const ferrule = new Mesh(ferruleGeo, brassMat);
    ferrule.position.set(lx + (lx < 0 ? -0.02 : 0.02), -0.716, lz + (lz < 0 ? -0.018 : 0.018));
    root.add(ferrule);
  }
  const sideBarGeo = t.geo(new BoxGeometry(0.026, 0.028, 0.48));
  for (const sx of [-0.6, 0.6]) {
    const bar = new Mesh(sideBarGeo, darkWalnutMat); bar.position.set(sx, -0.52, 0); root.add(bar);
  }
  const crossBar = new Mesh(t.geo(new BoxGeometry(1.22, 0.032, 0.028)), darkWalnutMat);
  crossBar.position.set(0, -0.52, -0.24); root.add(crossBar);

  const deskMat = new Mesh(t.geo(new BoxGeometry(0.86, 0.003, 0.38)), feltMat);
  deskMat.name = "DESK_FELT_MAT";
  deskMat.position.set(-0.04, 0.0015, 0.03);
  deskMat.receiveShadow = true;
  root.add(deskMat);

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
    t.mat(new MeshStandardMaterial({ color: 0x204235, roughness: 0.32, metalness: 0.36 })),
  );
  shadeOuter.position.set(0.118, 0.312, 0); shadeOuter.rotation.z = 0.32; lamp.add(shadeOuter);

  const shadeInnerMat = t.mat(new MeshStandardMaterial({
    color: 0xe7bc6d, emissive: 0xffb35c, emissiveIntensity: initialDark ? 0.9 : 0.12, roughness: 0.35, metalness: 0.72, side: DoubleSide,
  }));
  const shadeInner = new Mesh(t.geo(new ConeGeometry(0.071, 0.092, 24, 1, true)), shadeInnerMat);
  shadeInner.position.set(0.118, 0.31, 0); shadeInner.rotation.z = 0.32; lamp.add(shadeInner);

  const lampBulbMaterial = t.mat(new MeshStandardMaterial({
    color: 0xfff0cc, emissive: 0xffb96a, emissiveIntensity: initialDark ? 2.5 : 0.12, roughness: 0.18,
  }));
  const bulb = new Mesh(t.geo(new SphereGeometry(0.02, 16, 12)), lampBulbMaterial);
  bulb.name = "LAMP_BULB_EMISSIVE"; bulb.position.set(0.122, 0.288, 0); lamp.add(bulb);

  const lampHaloMat = t.mat(new SpriteMaterial({
    map: textures.softGlow, color: 0xffca7a, transparent: true, opacity: initialDark ? 0.56 : 0.12, blending: AdditiveBlending, depthWrite: false,
  }));
  const lampHaloMesh = new Sprite(lampHaloMat);
  lampHaloMesh.position.set(0.122, 0.286, 0); lampHaloMesh.scale.set(0.16, 0.16, 1); lampHaloMesh.raycast = noopRay;
  lamp.add(lampHaloMesh);

  const lampConeMat = t.mat(new MeshBasicMaterial({
    color: 0xffc677, transparent: true, opacity: initialDark ? 0.075 : 0.024, blending: AdditiveBlending, depthWrite: false, side: DoubleSide,
  }));
  const lampConeMesh = new Mesh(t.geo(new ConeGeometry(0.24, 0.34, 28, 1, true)), lampConeMat);
  lampConeMesh.position.set(0.175, 0.142, 0); lampConeMesh.rotation.z = 0.32;
  lampConeMesh.renderOrder = 2; lampConeMesh.raycast = noopRay;
  lamp.add(lampConeMesh);
  root.add(lamp);

  // 3. KYOTO STUDIO ROOM + 4-LAYER PARALLAX EXTERIOR & HERO TABLETOP PROPS
  const roomDecor = buildKyotoRoomDecor(textures, t, initialDark);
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

  // 5. SUBTLE GLOWING DESK HOVER RING
  const hoverRing = new Mesh(
    t.geo(new RingGeometry(0.058, 0.072, 36)),
    t.mat(new MeshBasicMaterial({ color: 0x8ad1a2, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide })),
  );
  hoverRing.name = "DESK_HOVER_RING";
  hoverRing.rotation.x = -Math.PI / 2;
  hoverRing.position.set(0, 0.004, 0);
  hoverRing.renderOrder = 3;
  hoverRing.raycast = noopRay;
  root.add(hoverRing);

  let darkBlend = initialDark ? 1 : 0;

  const setTheme = (isDark: boolean, lampOn: boolean): void => {
    feltMat.color.setHex(isDark ? 0x9ab5aa : 0xeff5f0);
    roomDecor.setTheme(isDark);
    lampBulbMaterial.emissiveIntensity = lampOn ? (isDark ? 2.5 : 1.15) : 0.04;
    shadeInnerMat.emissiveIntensity = lampOn ? (isDark ? 0.9 : 0.32) : 0.02;
    lampHaloMesh.visible = lampOn;
    lampHaloMat.opacity = isDark ? 0.56 : 0.22;
    lampConeMesh.visible = lampOn;
    lampConeMat.opacity = isDark ? 0.075 : 0.028;
  };

  const update = (dt: number, elapsed: number, isDark: boolean, lampOn: boolean, audioPlaying: boolean): void => {
    darkBlend += ((isDark ? 1 : 0) - darkBlend) * (1 - Math.exp(-3.6 * dt));
    roomDecor.update(dt, elapsed, darkBlend, isDark);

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
      plume.mat.opacity = Math.sin(p * Math.PI) * (isDark ? 0.22 : 0.16);
    }

    if (built.toneArm) {
      const targetArmY = audioPlaying ? 0.42 : 0.04;
      built.toneArm.rotation.y += (targetArmY - built.toneArm.rotation.y) * (1 - Math.exp(-5.0 * dt));
    }

    if (lampOn) {
      const pulse = 0.16 + Math.sin(elapsed * 2.2) * 0.005;
      lampHaloMesh.scale.set(pulse, pulse, 1);
    }
  };

  const interactiveRoots: Object3D[] = [...built.interactiveRoots, lamp, roomDecor.windowGroup];

  return {
    root,
    interactiveRoots,
    vinylDisc: built.vinylDisc,
    toneArm: built.toneArm,
    lampBulbMaterial,
    lampHaloMesh,
    lampConeMesh,
    figurineGroup: built.figurineGroup,
    windowRainMesh: roomDecor.windowRainMesh,
    hoverRing,
    update,
    setTheme,
    dispose: () => {
      roomDecor.dispose();
      textures.dispose();
      t.disposeAll();
    },
  };
}
