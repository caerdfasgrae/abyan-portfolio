import {
  CylinderGeometry,
  DoubleSide,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  type BufferGeometry,
  type Material,
  type Scene,
  type Texture,
} from "three";
import { createLeafMeshGeometry, seededRand } from "./leaf-geometry";
import { createTeaLeafTextureSet } from "./leaf-textures";

export interface CalmBotanicalLeaves {
  setTheme: (isDark: boolean) => void;
  update: (
    dt: number,
    elapsed: number,
    pointerNdcX: number,
    pointerNdcY: number,
    pointerActive: boolean,
    aspect: number,
    pointerVelX?: number,
    pointerVelY?: number,
  ) => void;
  dispose: () => void;
}

interface LeafPaletteConfig {
  tex: { map: Texture; bumpMap: Texture };
  emissiveHex: number;
  darkIntensity: number;
  lightIntensity: number;
  roughness: number;
  metalness: number;
  bumpScale: number;
}

interface LeafActor {
  group: Group;
  primaryMesh: Mesh;
  primaryMat: MeshStandardMaterial;
  primaryPalette: LeafPaletteConfig;
  sprigExtra: Group;
  sprigLeafMesh: Mesh;
  sprigLeafMat: MeshStandardMaterial;
  stemMat: MeshStandardMaterial;
  variant: number;
  baseScale: number;
  age: number;
  vx: number;
  vy: number;
  vz: number;
  impulseX: number;
  impulseY: number;
  impulseSpin: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  flutterFreq: number;
  flutterAmp: number;
  phase: number;
}

const STEM_EMISSIVE_DARK = 0.42;
const STEM_EMISSIVE_LIGHT = 0.22;

/**
 * Calm, vestibular-friendly 3D sculpted botanical matcha tea leaves.
 * - Framed strictly in the open right valley corridor so left typography & CTAs stay crisp.
 * - Smooth mist-dissolve opacity fade via per-actor transparent materials (zero 1-frame spawn pop).
 * - Cohesive matcha-green palette only (zero jarring pink petal shards).
 * - Strictly named Three.js imports + complete resource disposal.
 */
export function createCalmBotanicalLeaves(
  scene: Scene,
  initialDark: boolean,
): CalmBotanicalLeaves {
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const textures: Texture[] = [];
  let isDarkTheme = initialDark;

  const matureGeom = createLeafMeshGeometry({
    length: 0.96,
    width: 0.39,
    arch: 0.13,
    cup: 0.075,
    twist: 0.03,
    tipPower: 0.78,
  });
  const springShootGeom = createLeafMeshGeometry({
    length: 0.80,
    width: 0.25,
    arch: 0.10,
    cup: 0.06,
    twist: 0.025,
    tipPower: 0.86,
  });
  const curledGeom = createLeafMeshGeometry({
    length: 0.88,
    width: 0.34,
    arch: 0.17,
    cup: 0.095,
    twist: 0.12,
    tipPower: 0.74,
  });
  const sprigChildGeom = createLeafMeshGeometry({
    length: 0.56,
    width: 0.22,
    arch: 0.09,
    cup: 0.055,
    twist: 0.03,
    tipPower: 0.82,
  });
  const stemGeom = new CylinderGeometry(0.011, 0.016, 0.42, 6);
  geometries.push(matureGeom, springShootGeom, curledGeom, sprigChildGeom, stemGeom);

  const matureTex = createTeaLeafTextureSet({
    base: "#1a4d2c",
    mid: "#337c46",
    tip: "#66b267",
    vein: "rgba(208, 240, 190, 0.78)",
    seed: 1.7,
  });
  const springTex = createTeaLeafTextureSet({
    base: "#317434",
    mid: "#63ab4e",
    tip: "#a6db78",
    vein: "rgba(232, 249, 206, 0.82)",
    seed: 5.3,
  });
  const oliveTex = createTeaLeafTextureSet({
    base: "#245a33",
    mid: "#4a8f4d",
    tip: "#86c46a",
    vein: "rgba(218, 240, 192, 0.76)",
    seed: 9.1,
  });
  textures.push(
    matureTex.map,
    matureTex.bumpMap,
    springTex.map,
    springTex.bumpMap,
    oliveTex.map,
    oliveTex.bumpMap,
  );

  const palettes: LeafPaletteConfig[] = [
    {
      tex: matureTex,
      emissiveHex: 0x1b462a,
      darkIntensity: 0.50,
      lightIntensity: 0.26,
      roughness: 0.36,
      metalness: 0.04,
      bumpScale: 0.022,
    },
    {
      tex: springTex,
      emissiveHex: 0x2d5e2e,
      darkIntensity: 0.54,
      lightIntensity: 0.28,
      roughness: 0.32,
      metalness: 0.04,
      bumpScale: 0.02,
    },
    {
      tex: oliveTex,
      emissiveHex: 0x224e2b,
      darkIntensity: 0.48,
      lightIntensity: 0.24,
      roughness: 0.38,
      metalness: 0.03,
      bumpScale: 0.022,
    },
  ];

  const applyPaletteToMaterial = (mat: MeshStandardMaterial, palette: LeafPaletteConfig) => {
    mat.map = palette.tex.map;
    mat.bumpMap = palette.tex.bumpMap;
    mat.bumpScale = palette.bumpScale;
    mat.emissive.setHex(palette.emissiveHex);
    mat.emissiveIntensity = isDarkTheme ? palette.darkIntensity : palette.lightIntensity;
    mat.roughness = palette.roughness;
    mat.metalness = palette.metalness;
    mat.needsUpdate = true;
  };

  const applyAppearance = (actor: LeafActor, scaleFactor: number, fadeAlpha: number) => {
    const clamped = MathUtils.clamp(fadeAlpha, 0, 1);
    const visible = clamped > 0.005;
    actor.group.visible = visible;
    if (!visible) return;

    const scaleEase = 0.82 + 0.18 * clamped;
    actor.group.scale.setScalar(actor.baseScale * scaleFactor * scaleEase);

    const opacity = clamped * 0.94;
    const writeDepth = clamped > 0.78;
    actor.primaryMat.opacity = opacity;
    actor.primaryMat.depthWrite = writeDepth;
    actor.sprigLeafMat.opacity = opacity;
    actor.sprigLeafMat.depthWrite = writeDepth;
    actor.stemMat.opacity = opacity;
    actor.stemMat.depthWrite = writeDepth;
  };

  let spawnCounter = 1;
  const assignVariant = (actor: LeafActor, prevVariant: number) => {
    spawnCounter += 1;
    let nextVariant = Math.floor(seededRand(spawnCounter * 3.71) * 5);
    if (nextVariant === prevVariant) nextVariant = (nextVariant + 1) % 5;
    actor.variant = nextVariant;

    const rScale = seededRand(spawnCounter * 5.23);
    const matureOrOlive =
      palettes[seededRand(spawnCounter * 8.47) > 0.5 ? 2 : 0] ?? palettes[0]!;
    const springPalette = palettes[1] ?? palettes[0]!;

    actor.sprigExtra.visible = false;

    if (nextVariant === 0) {
      // Mature emerald tea leaf
      actor.primaryMesh.geometry = matureGeom;
      actor.primaryPalette = matureOrOlive;
      actor.baseScale = 0.68 + rScale * 0.30;
    } else if (nextVariant === 1) {
      // Bright ichibancha spring shoot
      actor.primaryMesh.geometry = springShootGeom;
      actor.primaryPalette = springPalette;
      actor.baseScale = 0.70 + rScale * 0.28;
    } else if (nextVariant === 2) {
      // Wind-curled mature tea leaf
      actor.primaryMesh.geometry = curledGeom;
      actor.primaryPalette = matureOrOlive;
      actor.baseScale = 0.66 + rScale * 0.28;
    } else if (nextVariant === 3) {
      // Twin-leaf tea sprig with stem
      actor.primaryMesh.geometry = matureGeom;
      actor.primaryPalette = palettes[0]!;
      actor.sprigExtra.visible = true;
      actor.baseScale = 0.62 + rScale * 0.24;
    } else {
      // Tender small shincha bud leaf
      actor.primaryMesh.geometry = springShootGeom;
      actor.primaryPalette = springPalette;
      actor.baseScale = 0.54 + rScale * 0.20;
    }

    applyPaletteToMaterial(actor.primaryMat, actor.primaryPalette);
    applyPaletteToMaterial(actor.sprigLeafMat, springPalette);

    // Calm, serene drift speed (zero frantic motion)
    actor.vx = 0.36 + seededRand(spawnCounter * 2.19) * 0.30;
    actor.vy = -0.09 + seededRand(spawnCounter * 4.61) * 0.18;
    actor.vz = (seededRand(spawnCounter * 6.37) - 0.5) * 0.06;
    actor.impulseX = 0;
    actor.impulseY = 0;
    actor.impulseSpin = 0;
    actor.spinX = (seededRand(spawnCounter * 9.11) - 0.5) * 0.48;
    actor.spinY = 0.22 + seededRand(spawnCounter * 10.7) * 0.42;
    actor.spinZ = (seededRand(spawnCounter * 12.3) - 0.5) * 0.38;
    actor.flutterFreq = 0.85 + seededRand(spawnCounter * 14.1) * 0.75;
    actor.flutterAmp = 0.13 + seededRand(spawnCounter * 15.9) * 0.16;
    actor.phase = seededRand(spawnCounter * 17.3) * Math.PI * 2;
  };

  // 8 sculpted 3D leaves on desktop (4 on portrait mobile) positioned strictly in the open right valley corridor
  const count = 8;
  const actors: LeafActor[] = [];

  const initialSlots: Array<[number, number, number]> = [
    [2.55, 1.50, 0.9],
    [3.80, 0.55, 0.2],
    [2.75, -1.35, 0.6],
    [4.15, -0.75, 1.1],
    [4.35, 1.65, -0.4],
    [3.25, 0.10, -0.5],
    [3.55, -1.65, 0.4],
    [2.65, 1.85, 0.1],
  ];

  for (let i = 0; i < count; i++) {
    const group = new Group();
    const initialPalette = palettes[i % palettes.length]!;

    const primaryMat = new MeshStandardMaterial({
      map: initialPalette.tex.map,
      bumpMap: initialPalette.tex.bumpMap,
      bumpScale: initialPalette.bumpScale,
      emissive: initialPalette.emissiveHex,
      emissiveIntensity: initialDark
        ? initialPalette.darkIntensity
        : initialPalette.lightIntensity,
      roughness: initialPalette.roughness,
      metalness: initialPalette.metalness,
      side: DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const sprigLeafMat = new MeshStandardMaterial({
      map: palettes[1]!.tex.map,
      bumpMap: palettes[1]!.tex.bumpMap,
      bumpScale: palettes[1]!.bumpScale,
      emissive: palettes[1]!.emissiveHex,
      emissiveIntensity: initialDark
        ? palettes[1]!.darkIntensity
        : palettes[1]!.lightIntensity,
      roughness: palettes[1]!.roughness,
      metalness: palettes[1]!.metalness,
      side: DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const stemMat = new MeshStandardMaterial({
      color: 0x3b6834,
      emissive: 0x1a3317,
      emissiveIntensity: initialDark ? STEM_EMISSIVE_DARK : STEM_EMISSIVE_LIGHT,
      roughness: 0.55,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    materials.push(primaryMat, sprigLeafMat, stemMat);

    const primaryMesh = new Mesh(matureGeom, primaryMat);
    group.add(primaryMesh);

    const sprigExtra = new Group();
    const stem = new Mesh(stemGeom, stemMat);
    stem.rotation.x = Math.PI * 0.5;
    stem.position.set(0, -0.02, -0.52);
    sprigExtra.add(stem);

    const sprigLeafMesh = new Mesh(sprigChildGeom, sprigLeafMat);
    sprigLeafMesh.position.set(0.18, 0.08, -0.22);
    sprigLeafMesh.rotation.set(0.18, 0.62, -0.35);
    sprigExtra.add(sprigLeafMesh);
    sprigExtra.visible = false;
    group.add(sprigExtra);

    const actor: LeafActor = {
      group,
      primaryMesh,
      primaryMat,
      primaryPalette: initialPalette,
      sprigExtra,
      sprigLeafMesh,
      sprigLeafMat,
      stemMat,
      variant: -1,
      baseScale: 0.70,
      age: 0.25 + i * 0.16,
      vx: 0.45,
      vy: 0,
      vz: 0,
      impulseX: 0,
      impulseY: 0,
      impulseSpin: 0,
      spinX: 0,
      spinY: 0,
      spinZ: 0,
      flutterFreq: 1.05,
      flutterAmp: 0.15,
      phase: 0,
    };
    assignVariant(actor, i % 5);

    const slot = initialSlots[i] ?? [2.6, 0.0, 0.4];
    group.position.set(slot[0], slot[1], slot[2]);
    group.rotation.set(0.4 + i * 0.65, 0.5 + i * 0.9, 0.3 + i * 0.4);
    applyAppearance(actor, 1.0, 0);
    scene.add(group);
    actors.push(actor);
  }

  const setTheme = (isDark: boolean) => {
    isDarkTheme = isDark;
    const springPalette = palettes[1]!;
    for (const a of actors) {
      a.primaryMat.emissiveIntensity = isDark
        ? a.primaryPalette.darkIntensity
        : a.primaryPalette.lightIntensity;
      a.sprigLeafMat.emissiveIntensity = isDark
        ? springPalette.darkIntensity
        : springPalette.lightIntensity;
      a.stemMat.emissiveIntensity = isDark ? STEM_EMISSIVE_DARK : STEM_EMISSIVE_LIGHT;
    }
  };

  const wakeHalfH = 7.6 * Math.tan(MathUtils.degToRad(19));

  const update = (
    dt: number,
    elapsed: number,
    pointerNdcX: number,
    pointerNdcY: number,
    pointerActive: boolean,
    aspect: number,
    pointerVelX = 0,
    pointerVelY = 0,
  ) => {
    const isPortrait = aspect < 0.85;
    const activeCount = isPortrait ? 4 : count;
    const scaleFactor = isPortrait ? 0.68 : 1.0;

    const gentleBreeze = 1.0 + Math.sin(elapsed * 0.38) * 0.22;
    const impulseDecay = Math.exp(-dt * 2.8);
    const pointerSpeed = Math.hypot(pointerVelX, pointerVelY);

    for (let idx = 0; idx < actors.length; idx++) {
      const a = actors[idx]!;
      if (idx >= activeCount) {
        a.group.visible = false;
        continue;
      }

      a.age += dt;
      const pos = a.group.position;
      const depthScale = Math.max(0.45, (7.6 - pos.z) / 7.6);
      const leafHalfH = wakeHalfH * depthScale;
      const leafHalfW = leafHalfH * aspect;

      const wave = Math.sin(elapsed * a.flutterFreq + a.phase + pos.x * 0.32);
      const lift = Math.cos(elapsed * a.flutterFreq * 0.7 + a.phase);

      // Gentle velocity-driven breeze wake projected onto the leaf's actual depth plane
      if (pointerActive && pointerSpeed > 0.02) {
        const cursorWorldX = pointerNdcX * leafHalfW;
        const cursorWorldY = pointerNdcY * leafHalfH;

        const dx = pos.x - cursorWorldX;
        const dy = pos.y - cursorWorldY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 4.5) {
          const dist = Math.max(0.24, Math.sqrt(distSq));
          const falloff = 1 - dist / 2.12;
          const strength = falloff * falloff * Math.min(1.0, pointerSpeed * 0.65);
          a.impulseX += ((dx / dist) * 0.45 + pointerVelX * 0.55) * strength * dt;
          a.impulseY += ((dy / dist) * 0.35 + pointerVelY * 0.55) * strength * dt;
          a.impulseSpin += 0.45 * strength * dt;
        }
      }

      a.impulseX = MathUtils.clamp(a.impulseX * impulseDecay, -0.45, 0.75);
      a.impulseY = MathUtils.clamp(a.impulseY * impulseDecay, -0.55, 0.55);
      a.impulseSpin = MathUtils.clamp(a.impulseSpin * impulseDecay, -0.75, 0.75);

      const effectiveVx = Math.max(0.16, a.vx * gentleBreeze + a.impulseX);
      pos.x += effectiveVx * dt;
      pos.y += (a.vy * gentleBreeze + lift * a.flutterAmp + a.impulseY) * dt;
      pos.z += (a.vz + Math.sin(elapsed * 0.48 + a.phase) * 0.06) * dt;
      pos.z = MathUtils.clamp(pos.z, -0.9, 1.8);

      const maxRight = leafHalfW + 0.95;
      const maxVert = leafHalfH + 0.85;

      if (pos.x > maxRight || Math.abs(pos.y) > maxVert) {
        assignVariant(a, a.variant);
        a.age = 0;

        const respawnZ = -0.8 + seededRand(spawnCounter * 9.77) * 2.3;
        const rDepthScale = Math.max(0.45, (7.6 - respawnZ) / 7.6);
        const rHalfH = wakeHalfH * rDepthScale;
        const rHalfW = rHalfH * aspect;

        let spawnX: number;
        let spawnY: number;
        if (isPortrait) {
          spawnX = -rHalfW * 0.15 + seededRand(spawnCounter * 3.11) * rHalfW * 0.65;
          // Weight mobile spawns toward upper sky or lower tea-hill bands away from center CTAs
          const upperBand = seededRand(spawnCounter * 13.7) > 0.48;
          spawnY = upperBand
            ? (0.46 + seededRand(spawnCounter * 6.13) * 0.36) * rHalfH
            : (-0.82 + seededRand(spawnCounter * 6.13) * 0.34) * rHalfH;
        } else {
          spawnX = rHalfW * (0.44 + seededRand(spawnCounter * 3.11) * 0.24);
          spawnY = (-0.78 + seededRand(spawnCounter * 6.13) * 1.56) * rHalfH;
        }

        pos.set(spawnX, spawnY, respawnZ);
        a.group.rotation.set(
          seededRand(spawnCounter * 2.7) * Math.PI,
          seededRand(spawnCounter * 4.3) * Math.PI,
          seededRand(spawnCounter * 6.9) * Math.PI,
        );
        // Guarantee Frame 0 of respawn is 100% invisible (zero 1-frame flash)
        applyAppearance(a, scaleFactor, 0);
        continue;
      }

      a.group.rotation.x += (a.spinX + wave * 0.35 + a.impulseSpin * 0.25) * dt;
      a.group.rotation.y += (a.spinY * gentleBreeze + a.impulseSpin * 0.35) * dt;
      a.group.rotation.z += (a.spinZ + lift * 0.28 + a.impulseSpin * 0.2) * dt;

      // Smooth mist dissolve in on age and fade out along right/top/bottom edges
      const entryFade = MathUtils.smoothstep(a.age, 0.0, 1.35);
      const exitFadeX = 1 - MathUtils.smoothstep(pos.x, maxRight - 0.95, maxRight);
      const exitFadeY = 1 - MathUtils.smoothstep(Math.abs(pos.y), maxVert - 0.85, maxVert);
      const fadeAlpha = Math.max(0, Math.min(entryFade, exitFadeX, exitFadeY));
      applyAppearance(a, scaleFactor, fadeAlpha);
    }
  };

  const dispose = () => {
    actors.forEach((a) => scene.remove(a.group));
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { setTheme, update, dispose };
}
