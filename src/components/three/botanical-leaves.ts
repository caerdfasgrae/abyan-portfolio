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
import { createPetalTexture, createTeaLeafTextureSet } from "./leaf-textures";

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

interface LeafActor {
  group: Group;
  primaryMesh: Mesh;
  sprigExtra: Group;
  sprigLeafMesh: Mesh;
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
  laneBias: number;
}

/**
 * Calm, vestibular-friendly 3D sculpted botanical matcha tea leaves & camellia petals.
 * - Framed gracefully in the open right/mid valley corridor so left typography stays crisp.
 * - ~45% calmer wind velocity and gentler spin than v2.3 (zero motion sickness).
 * - Clearly visible in both Night Pine (Dark) and Morning Mist (Light) themes.
 * - Strictly named Three.js imports + complete resource disposal.
 */
export function createCalmBotanicalLeaves(
  scene: Scene,
  initialDark: boolean,
): CalmBotanicalLeaves {
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const textures: Texture[] = [];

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
  const petalGeom = createLeafMeshGeometry({
    length: 0.48,
    width: 0.36,
    arch: 0.09,
    cup: 0.085,
    twist: 0.02,
    isPetal: true,
  });
  geometries.push(matureGeom, springShootGeom, curledGeom, sprigChildGeom, stemGeom, petalGeom);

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
  const petalTex = createPetalTexture();
  textures.push(
    matureTex.map,
    matureTex.bumpMap,
    springTex.map,
    springTex.bumpMap,
    oliveTex.map,
    oliveTex.bumpMap,
    petalTex,
  );

  const leafMaterials = [
    new MeshStandardMaterial({
      map: matureTex.map,
      bumpMap: matureTex.bumpMap,
      bumpScale: 0.022,
      emissive: 0x1b462a,
      emissiveIntensity: initialDark ? 0.52 : 0.28,
      roughness: 0.36,
      metalness: 0.04,
      side: DoubleSide,
    }),
    new MeshStandardMaterial({
      map: springTex.map,
      bumpMap: springTex.bumpMap,
      bumpScale: 0.02,
      emissive: 0x2d5e2e,
      emissiveIntensity: initialDark ? 0.56 : 0.30,
      roughness: 0.32,
      metalness: 0.04,
      side: DoubleSide,
    }),
    new MeshStandardMaterial({
      map: oliveTex.map,
      bumpMap: oliveTex.bumpMap,
      bumpScale: 0.022,
      emissive: 0x224e2b,
      emissiveIntensity: initialDark ? 0.50 : 0.26,
      roughness: 0.38,
      metalness: 0.03,
      side: DoubleSide,
    }),
  ];
  const stemMat = new MeshStandardMaterial({
    color: 0x3b6834,
    emissive: 0x1a3317,
    emissiveIntensity: initialDark ? 0.45 : 0.25,
    roughness: 0.55,
  });
  const petalMat = new MeshStandardMaterial({
    map: petalTex,
    emissive: 0x6b3240,
    emissiveIntensity: initialDark ? 0.46 : 0.22,
    roughness: 0.38,
    metalness: 0.02,
    side: DoubleSide,
  });
  materials.push(...leafMaterials, stemMat, petalMat);

  let spawnCounter = 1;
  const assignVariant = (actor: LeafActor, prevVariant: number) => {
    spawnCounter += 1;
    let nextVariant = Math.floor(seededRand(spawnCounter * 3.71) * 5);
    if (nextVariant === prevVariant) nextVariant = (nextVariant + 1) % 5;
    // Keep camellia petals sparing (roughly 1 in 5 leaves)
    if (nextVariant === 4 && seededRand(spawnCounter * 7.13) > 0.48) {
      nextVariant = (prevVariant + 2) % 4;
    }
    actor.variant = nextVariant;

    const rScale = seededRand(spawnCounter * 5.23);
    const chosenLeafMat =
      leafMaterials[Math.floor(seededRand(spawnCounter * 8.47) * leafMaterials.length)] ??
      leafMaterials[0]!;
    actor.sprigExtra.visible = false;

    if (nextVariant === 0) {
      actor.primaryMesh.geometry = matureGeom;
      actor.primaryMesh.material = chosenLeafMat;
      actor.baseScale = 0.68 + rScale * 0.34;
    } else if (nextVariant === 1) {
      actor.primaryMesh.geometry = springShootGeom;
      actor.primaryMesh.material = leafMaterials[1] ?? chosenLeafMat;
      actor.baseScale = 0.72 + rScale * 0.30;
    } else if (nextVariant === 2) {
      actor.primaryMesh.geometry = curledGeom;
      actor.primaryMesh.material = chosenLeafMat;
      actor.baseScale = 0.68 + rScale * 0.32;
    } else if (nextVariant === 3) {
      actor.primaryMesh.geometry = matureGeom;
      actor.primaryMesh.material = leafMaterials[0] ?? chosenLeafMat;
      actor.sprigLeafMesh.material = leafMaterials[1] ?? chosenLeafMat;
      actor.sprigExtra.visible = true;
      actor.baseScale = 0.64 + rScale * 0.26;
    } else {
      actor.primaryMesh.geometry = petalGeom;
      actor.primaryMesh.material = petalMat;
      actor.baseScale = 0.66 + rScale * 0.28;
    }
    actor.group.scale.setScalar(actor.baseScale);

    // Calm, serene drift speed (zero frantic motion)
    actor.vx = 0.38 + seededRand(spawnCounter * 2.19) * 0.34;
    actor.vy = -0.10 + seededRand(spawnCounter * 4.61) * 0.22;
    actor.vz = (seededRand(spawnCounter * 6.37) - 0.5) * 0.08;
    actor.impulseX = 0;
    actor.impulseY = 0;
    actor.impulseSpin = 0;
    actor.spinX = (seededRand(spawnCounter * 9.11) - 0.5) * 0.52;
    actor.spinY = 0.24 + seededRand(spawnCounter * 10.7) * 0.46;
    actor.spinZ = (seededRand(spawnCounter * 12.3) - 0.5) * 0.42;
    actor.flutterFreq = 0.85 + seededRand(spawnCounter * 14.1) * 0.85;
    actor.flutterAmp = 0.14 + seededRand(spawnCounter * 15.9) * 0.18;
    actor.phase = seededRand(spawnCounter * 17.3) * Math.PI * 2;
    actor.laneBias = seededRand(spawnCounter * 19.7);
  };

  // 8 sculpted 3D leaves on desktop (4 on portrait mobile) positioned immediately across the right valley corridor
  const count = 8;
  const actors: LeafActor[] = [];

  // Staggered hero-frame initial coordinates kept in the open right valley corridor so Hero typography stays clear
  const initialSlots: Array<[number, number, number]> = [
    [1.4, 1.55, 1.3],
    [3.2, 0.45, 0.4],
    [0.95, -1.55, 0.8],
    [2.5, -1.15, 1.8],
    [4.4, 1.85, -0.4],
    [1.8, -0.15, -0.6],
    [3.8, -1.75, 0.9],
    [1.15, 1.95, 0.2],
  ];

  for (let i = 0; i < count; i++) {
    const group = new Group();
    const primaryMesh = new Mesh(matureGeom, leafMaterials[0]);
    group.add(primaryMesh);

    const sprigExtra = new Group();
    const stem = new Mesh(stemGeom, stemMat);
    stem.rotation.x = Math.PI * 0.5;
    stem.position.set(0, -0.02, -0.52);
    sprigExtra.add(stem);

    const sprigLeafMesh = new Mesh(sprigChildGeom, leafMaterials[1]);
    sprigLeafMesh.position.set(0.18, 0.08, -0.22);
    sprigLeafMesh.rotation.set(0.18, 0.62, -0.35);
    sprigExtra.add(sprigLeafMesh);
    sprigExtra.visible = false;
    group.add(sprigExtra);

    const actor: LeafActor = {
      group,
      primaryMesh,
      sprigExtra,
      sprigLeafMesh,
      variant: -1,
      baseScale: 0.72,
      age: 2.0,
      vx: 0.5,
      vy: 0,
      vz: 0,
      impulseX: 0,
      impulseY: 0,
      impulseSpin: 0,
      spinX: 0,
      spinY: 0,
      spinZ: 0,
      flutterFreq: 1.1,
      flutterAmp: 0.16,
      phase: 0,
      laneBias: 0.5,
    };
    assignVariant(actor, i % 5);

    const slot = initialSlots[i] ?? [2.0, 0.0, 0.5];
    group.position.set(slot[0], slot[1], slot[2]);
    group.rotation.set(0.4 + i * 0.65, 0.5 + i * 0.9, 0.3 + i * 0.4);
    scene.add(group);
    actors.push(actor);
  }

  const setTheme = (isDark: boolean) => {
    leafMaterials[0]!.emissiveIntensity = isDark ? 0.52 : 0.28;
    leafMaterials[1]!.emissiveIntensity = isDark ? 0.56 : 0.30;
    leafMaterials[2]!.emissiveIntensity = isDark ? 0.50 : 0.26;
    stemMat.emissiveIntensity = isDark ? 0.45 : 0.25;
    petalMat.emissiveIntensity = isDark ? 0.46 : 0.22;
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
    const wakeHalfW = wakeHalfH * aspect;
    const impulseDecay = Math.exp(-dt * 2.8);
    const pointerSpeed = Math.hypot(pointerVelX, pointerVelY);

    const minRightCorridor = isPortrait ? -wakeHalfW * 0.45 : wakeHalfW * 0.06;
    const maxRightEdge = wakeHalfW + 1.4;

    for (let idx = 0; idx < actors.length; idx++) {
      const a = actors[idx]!;
      const active = idx < activeCount;
      a.group.visible = active;
      if (!active) continue;

      a.age += dt;
      const pos = a.group.position;
      const wave = Math.sin(elapsed * a.flutterFreq + a.phase + pos.x * 0.32);
      const lift = Math.cos(elapsed * a.flutterFreq * 0.7 + a.phase);

      // Gentle velocity-driven breeze wake projected onto the leaf's actual depth plane
      if (pointerActive && pointerSpeed > 0.02) {
        const depthScale = Math.max(0.4, (7.6 - pos.z) / 7.6);
        const leafHalfH = wakeHalfH * depthScale;
        const leafHalfW = leafHalfH * aspect;
        const cursorWorldX = pointerNdcX * leafHalfW;
        const cursorWorldY = pointerNdcY * leafHalfH;

        const dx = pos.x - cursorWorldX;
        const dy = pos.y - cursorWorldY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 4.5) {
          const dist = Math.max(0.24, Math.sqrt(distSq));
          const falloff = 1 - dist / 2.12;
          const strength = falloff * falloff * Math.min(1.0, pointerSpeed * 0.65);
          a.impulseX += (dx / dist * 0.45 + pointerVelX * 0.55) * strength * dt;
          a.impulseY += (dy / dist * 0.35 + pointerVelY * 0.55) * strength * dt;
          a.impulseSpin += 0.45 * strength * dt;
        }
      }

      a.impulseX = MathUtils.clamp(a.impulseX * impulseDecay, -0.45, 0.75);
      a.impulseY = MathUtils.clamp(a.impulseY * impulseDecay, -0.55, 0.55);
      a.impulseSpin = MathUtils.clamp(a.impulseSpin * impulseDecay, -0.75, 0.75);

      const effectiveVx = Math.max(0.16, a.vx * gentleBreeze + a.impulseX);
      pos.x += effectiveVx * dt;
      pos.y += (a.vy * gentleBreeze + lift * a.flutterAmp + a.impulseY) * dt;
      pos.z += (a.vz + Math.sin(elapsed * 0.48 + a.phase) * 0.08) * dt;
      pos.z = MathUtils.clamp(pos.z, -1.1, 2.2);

      // Monotonic age fade-in so leaves never shrink/pop mid-flight when deflected
      const entryFade = MathUtils.smoothstep(a.age, 0.0, 1.15);
      const exitFade = 1 - MathUtils.smoothstep(pos.x, maxRightEdge - 1.1, maxRightEdge);
      const visibilityScale = Math.max(0.01, Math.min(entryFade, exitFade));
      a.group.scale.setScalar(a.baseScale * scaleFactor * visibilityScale);

      a.group.rotation.x += (a.spinX + wave * 0.35 + a.impulseSpin * 0.25) * dt;
      a.group.rotation.y += (a.spinY * gentleBreeze + a.impulseSpin * 0.35) * dt;
      a.group.rotation.z += (a.spinZ + lift * 0.28 + a.impulseSpin * 0.2) * dt;

      if (pos.x > maxRightEdge || pos.y > 3.9 || pos.y < -3.9) {
        assignVariant(a, a.variant);
        a.age = 0;
        pos.set(
          minRightCorridor - seededRand(spawnCounter * 3.11) * 0.4,
          -2.5 + seededRand(spawnCounter * 6.13) * 5.0,
          -0.9 + seededRand(spawnCounter * 9.77) * 2.8,
        );
        a.group.rotation.set(
          seededRand(spawnCounter * 2.7) * Math.PI,
          seededRand(spawnCounter * 4.3) * Math.PI,
          seededRand(spawnCounter * 6.9) * Math.PI,
        );
      }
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
