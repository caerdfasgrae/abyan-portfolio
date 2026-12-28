import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import { buildDeskProps, createResourceTracker } from "./desk-procedural-props";
import type { DeskScreenTextures } from "./desk-screen-textures";

export interface DeskSceneHandles {
  root: Group;
  interactiveRoots: Object3D[];
  vinylDisc: Object3D | null;
  lampBulbMaterial: MeshStandardMaterial | null;
  figurineGroup: Object3D | null;
  windowRainMesh: Object3D | null;
  steamUpdate: (dt: number, elapsed: number) => void;
  setTheme: (isDark: boolean, lampOn: boolean) => void;
  dispose: () => void;
}

export function createProceduralDeskScene(
  screens: DeskScreenTextures,
  initialDark: boolean,
): DeskSceneHandles {
  const t = createResourceTracker();
  const root = new Group();
  root.name = "DESK_SCENE_ROOT";

  const woodTopMat = t.mat(new MeshStandardMaterial({ color: 0x6f4e37, roughness: 0.62, metalness: 0.04 }));
  const legMat = t.mat(new MeshStandardMaterial({ color: 0x2c2019, roughness: 0.72, metalness: 0.1 }));
  const feltMat = t.mat(new MeshStandardMaterial({ color: initialDark ? 0x16241f : 0x243b33, roughness: 0.92, metalness: 0.0 }));
  const wallMat = t.mat(new MeshStandardMaterial({ color: initialDark ? 0x1e2824 : 0xebe6dc, roughness: 0.95, metalness: 0.0 }));
  const cedarMat = t.mat(new MeshStandardMaterial({ color: 0x4e3625, roughness: 0.65, metalness: 0.05 }));
  const brassMat = t.mat(new MeshStandardMaterial({ color: 0xc99c57, roughness: 0.28, metalness: 0.85 }));

  // Desk tabletop (1.40m x 0.70m, top surface EXACTLY at Y = 0)
  const tabletop = new Mesh(t.geo(new BoxGeometry(1.4, 0.045, 0.7)), woodTopMat);
  tabletop.name = "DESK_TABLETOP";
  tabletop.position.set(0, -0.0225, 0);
  tabletop.receiveShadow = true;
  tabletop.castShadow = true;
  root.add(tabletop);

  // Desk legs
  const legGeo = t.geo(new CylinderGeometry(0.022, 0.016, 0.72, 12));
  const legCoords: Array<[number, number]> = [
    [-0.62, -0.27], [0.62, -0.27], [-0.62, 0.27], [0.62, 0.27],
  ];
  for (const [lx, lz] of legCoords) {
    const leg = new Mesh(legGeo, legMat);
    leg.position.set(lx, -0.405, lz);
    root.add(leg);
  }

  // Dark pine felt desk mat
  const deskMat = new Mesh(t.geo(new BoxGeometry(0.84, 0.003, 0.36)), feltMat);
  deskMat.name = "DESK_FELT_MAT";
  deskMat.position.set(-0.04, 0.0015, 0.02);
  deskMat.receiveShadow = true;
  root.add(deskMat);

  // Subtle floor plane below legs for grounding
  const wallBackL = new Mesh(t.geo(new BoxGeometry(0.8, 1.8, 0.06)), wallMat);
  wallBackL.position.set(-1.05, 0.38, -0.4);
  root.add(wallBackL);
  const wallBackR = new Mesh(t.geo(new BoxGeometry(0.8, 1.8, 0.06)), wallMat);
  wallBackR.position.set(1.05, 0.38, -0.4);
  root.add(wallBackR);
  const wallLow = new Mesh(t.geo(new BoxGeometry(1.36, 0.56, 0.06)), wallMat);
  wallLow.position.set(0, -0.24, -0.4);
  root.add(wallLow);
  const wallHigh = new Mesh(t.geo(new BoxGeometry(1.36, 0.42, 0.06)), wallMat);
  wallHigh.position.set(0, 1.07, -0.4);
  root.add(wallHigh);

  // DESK_WINDOW_VALLEY (1.30m x 0.85m at Z = -0.36)
  const windowGroup = new Group();
  windowGroup.name = "DESK_WINDOW_VALLEY";
  windowGroup.userData.propId = "DESK_WINDOW_VALLEY";
  windowGroup.position.set(0, 0.44, -0.36);

  // Window backdrop with /scenes/matcha-valley.webp + graceful color fallback
  const valleyMat = t.mat(
    new MeshBasicMaterial({
      color: initialDark ? 0x6f8d88 : 0xf4f7f2,
      side: DoubleSide,
    }),
  );
  const valleyPlane = new Mesh(t.geo(new PlaneGeometry(1.26, 0.82)), valleyMat);
  valleyPlane.position.set(0, 0, -0.045);
  windowGroup.add(valleyPlane);

  const loader = new TextureLoader();
  let disposed = false;
  loader.load(
    "/scenes/matcha-valley.webp",
    (loadedTex) => {
      if (disposed) {
        loadedTex.dispose();
        return;
      }
      loadedTex.colorSpace = SRGBColorSpace;
      t.tex(loadedTex);
      valleyMat.map = loadedTex;
      valleyMat.needsUpdate = true;
    },
    undefined,
    () => {
      // Keep solid fallback tint quietly if texture cannot be fetched
    },
  );

  // Translucent window glass tint pane
  const glassMat = t.mat(
    new MeshStandardMaterial({
      color: initialDark ? 0x16292d : 0xddebe6,
      transparent: true,
      opacity: initialDark ? 0.28 : 0.12,
      roughness: 0.15,
      metalness: 0.1,
    }),
  );
  const glassPane = new Mesh(t.geo(new PlaneGeometry(1.26, 0.82)), glassMat);
  glassPane.name = "WINDOW_GLASS_PANE";
  glassPane.position.set(0, 0, -0.01);
  windowGroup.add(glassPane);

  // Cedar shoji outer frame + minimal muntins
  const frameTop = new Mesh(t.geo(new BoxGeometry(1.34, 0.04, 0.055)), cedarMat);
  frameTop.position.set(0, 0.42, 0);
  windowGroup.add(frameTop);
  const frameBot = new Mesh(t.geo(new BoxGeometry(1.36, 0.036, 0.09)), cedarMat);
  frameBot.position.set(0, -0.42, 0.015);
  windowGroup.add(frameBot);
  const frameL = new Mesh(t.geo(new BoxGeometry(0.04, 0.86, 0.055)), cedarMat);
  frameL.position.set(-0.65, 0, 0);
  windowGroup.add(frameL);
  const frameR = new Mesh(t.geo(new BoxGeometry(0.04, 0.86, 0.055)), cedarMat);
  frameR.position.set(0.65, 0, 0);
  windowGroup.add(frameR);
  const muntinV = new Mesh(t.geo(new BoxGeometry(0.018, 0.82, 0.03)), cedarMat);
  muntinV.position.set(0, 0, -0.002);
  windowGroup.add(muntinV);
  const muntinH = new Mesh(t.geo(new BoxGeometry(1.26, 0.014, 0.025)), cedarMat);
  muntinH.position.set(0, -0.06, -0.002);
  windowGroup.add(muntinH);

  // Rain streaks for Midnight Lo-Fi mode
  const rainCount = 34;
  const rainPositions = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (i / rainCount - 0.5) * 1.18 + ((i * 37) % 13) * 0.005;
    const ry = ((i * 53) % 100) / 100 * 0.78 - 0.39;
    const len = 0.055 + (i % 4) * 0.018;
    const idx = i * 6;
    rainPositions[idx] = rx;
    rainPositions[idx + 1] = ry;
    rainPositions[idx + 2] = -0.022;
    rainPositions[idx + 3] = rx - 0.012;
    rainPositions[idx + 4] = ry - len;
    rainPositions[idx + 5] = -0.022;
  }
  const rainGeo = t.geo(new BufferGeometry());
  rainGeo.setAttribute("position", new BufferAttribute(rainPositions, 3));
  const rainMat = t.mat(new LineBasicMaterial({ color: 0xb7d8e8, transparent: true, opacity: 0.42 }));
  const windowRainMesh = new LineSegments(rainGeo, rainMat);
  windowRainMesh.name = "WINDOW_RAIN_STREAKS";
  windowRainMesh.visible = initialDark;
  windowGroup.add(windowRainMesh);
  root.add(windowGroup);

  // DESK_LAMP_WARM (-0.58, -0.24)
  const lamp = new Group();
  lamp.name = "DESK_LAMP_WARM";
  lamp.userData.propId = "DESK_LAMP_WARM";
  lamp.position.set(-0.58, 0, -0.24);
  lamp.rotation.y = 0.55;
  const lampBase = new Mesh(t.geo(new CylinderGeometry(0.068, 0.075, 0.018, 22)), brassMat);
  lampBase.position.y = 0.009;
  lampBase.castShadow = true;
  lamp.add(lampBase);
  const armLower = new Mesh(t.geo(new CylinderGeometry(0.007, 0.008, 0.22, 10)), brassMat);
  armLower.position.set(-0.012, 0.115, 0);
  armLower.rotation.z = 0.18;
  armLower.castShadow = true;
  lamp.add(armLower);
  const armUpper = new Mesh(t.geo(new CylinderGeometry(0.006, 0.007, 0.19, 10)), brassMat);
  armUpper.position.set(0.045, 0.285, 0);
  armUpper.rotation.z = -0.78;
  armUpper.castShadow = true;
  lamp.add(armUpper);
  const shade = new Mesh(
    t.geo(new ConeGeometry(0.068, 0.09, 20, 1, true)),
    t.mat(new MeshStandardMaterial({ color: 0x314a3f, roughness: 0.45, metalness: 0.4, side: DoubleSide })),
  );
  shade.position.set(0.115, 0.315, 0);
  shade.rotation.z = 0.35;
  shade.castShadow = true;
  lamp.add(shade);
  const lampBulbMaterial = t.mat(new MeshStandardMaterial({
    color: 0xffe4b5,
    emissive: 0xffb96a,
    emissiveIntensity: initialDark ? 2.4 : 0.05,
    roughness: 0.2,
  }));
  const bulb = new Mesh(t.geo(new SphereGeometry(0.022, 14, 12)), lampBulbMaterial);
  bulb.name = "LAMP_BULB_EMISSIVE";
  bulb.position.set(0.125, 0.285, 0);
  lamp.add(bulb);
  root.add(lamp);

  // Tabletop props
  const built = buildDeskProps(screens, t);
  root.add(built.group);

  // Matcha rising steam wisps
  const steamGeo = t.geo(new SphereGeometry(0.014, 8, 8));
  const steamWisps: Array<{ mesh: Mesh; mat: MeshBasicMaterial; phase: number }> = [];
  for (let i = 0; i < 5; i++) {
    const sm = t.mat(new MeshBasicMaterial({ color: 0xeef5ef, transparent: true, opacity: 0.16, depthWrite: false }));
    const mesh = new Mesh(steamGeo, sm);
    built.steamAnchor.add(mesh);
    steamWisps.push({ mesh, mat: sm, phase: i * 0.2 });
  }

  const steamUpdate = (dt: number, elapsed: number): void => {
    for (const wisp of steamWisps) {
      wisp.phase = (wisp.phase + dt * 0.28) % 1;
      const p = wisp.phase;
      wisp.mesh.position.set(
        Math.sin(elapsed * 1.4 + p * 6.28) * 0.016,
        0.01 + p * 0.16,
        Math.cos(elapsed * 1.1 + p * 4.5) * 0.012,
      );
      const scale = 0.65 + p * 1.5;
      wisp.mesh.scale.set(scale, scale * 1.15, scale);
      wisp.mat.opacity = Math.sin(p * Math.PI) * 0.18;
    }

    if (windowRainMesh.visible) {
      const attr = rainGeo.getAttribute("position");
      if (attr instanceof BufferAttribute) {
        const arr = attr.array as Float32Array;
        for (let i = 0; i < rainCount; i++) {
          const idx = i * 6;
          const dy = dt * (0.9 + (i % 3) * 0.22);
          arr[idx + 1] = (arr[idx + 1] ?? 0) - dy;
          arr[idx + 4] = (arr[idx + 4] ?? 0) - dy;
          if ((arr[idx + 4] ?? 0) < -0.41) {
            const len = 0.055 + (i % 4) * 0.018;
            arr[idx + 1] = 0.41;
            arr[idx + 4] = 0.41 - len;
          }
        }
        attr.needsUpdate = true;
      }
    }
  };

  const setTheme = (isDark: boolean, lampOn: boolean): void => {
    wallMat.color.setHex(isDark ? 0x1e2824 : 0xebe6dc);
    feltMat.color.setHex(isDark ? 0x16241f : 0x243b33);
    valleyMat.color.setHex(isDark ? 0x5d7977 : 0xffffff);
    glassMat.color.setHex(isDark ? 0x16292d : 0xddebe6);
    glassMat.opacity = isDark ? 0.28 : 0.1;
    windowRainMesh.visible = isDark;
    lampBulbMaterial.emissiveIntensity = lampOn ? (isDark ? 2.4 : 1.1) : 0.04;
  };

  const interactiveRoots: Object3D[] = [...built.interactiveRoots, lamp, windowGroup];

  return {
    root,
    interactiveRoots,
    vinylDisc: built.vinylDisc,
    lampBulbMaterial,
    figurineGroup: built.figurineGroup,
    windowRainMesh,
    steamUpdate,
    setTheme,
    dispose: () => {
      disposed = true;
      t.disposeAll();
    },
  };
}
