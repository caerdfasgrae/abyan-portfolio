import * as THREE from "three";
import { createLeafMeshGeometry, seededRand } from "./leaf-geometry";
import {
  createPetalTexture,
  createSoftDewBokehTexture,
  createTeaLeafTextureSet,
} from "./leaf-textures";

export interface WindLeafSystem {
  bokehTexture: THREE.CanvasTexture;
  update: (
    dt: number,
    elapsed: number,
    pointerX: number,
    pointerY: number,
    pointerVelX: number,
    pointerVelY: number,
    scrollVel: number,
    aspect: number,
  ) => void;
  dispose: () => void;
}

interface WindParticle {
  group: THREE.Group;
  primaryMesh: THREE.Mesh;
  sprigExtra: THREE.Group;
  sprigLeafMesh: THREE.Mesh;
  variant: number;
  baseScale: number;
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
  gustWeight: number;
}

/**
 * Continuous 3D wind stream of 5 sculpted botanical matcha leaf variants.
 * Responds expressively to cursor wind-wake deflection and page scroll gusts
 * without spawning popping mini-leaves from scale(0).
 */
export function createWindLeafSystem(scene: THREE.Scene): WindLeafSystem {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const matureGeom = createLeafMeshGeometry({ length: 0.92, width: 0.37, arch: 0.13, cup: 0.075, twist: 0.03, tipPower: 0.78 });
  const springShootGeom = createLeafMeshGeometry({ length: 0.76, width: 0.22, arch: 0.10, cup: 0.06, twist: 0.025, tipPower: 0.86 });
  const curledGeom = createLeafMeshGeometry({ length: 0.86, width: 0.32, arch: 0.18, cup: 0.10, twist: 0.13, tipPower: 0.74 });
  const sprigChildGeom = createLeafMeshGeometry({ length: 0.54, width: 0.21, arch: 0.09, cup: 0.055, twist: 0.03, tipPower: 0.82 });
  const stemGeom = new THREE.CylinderGeometry(0.011, 0.016, 0.42, 6);
  const petalGeom = createLeafMeshGeometry({ length: 0.44, width: 0.34, arch: 0.09, cup: 0.085, twist: 0.02, isPetal: true });
  geometries.push(matureGeom, springShootGeom, curledGeom, sprigChildGeom, stemGeom, petalGeom);

  const matureTex = createTeaLeafTextureSet({ base: "#174225", mid: "#2d6d3d", tip: "#519655", vein: "rgba(196, 228, 178, 0.72)", seed: 1.7 });
  const springTex = createTeaLeafTextureSet({ base: "#316e2f", mid: "#599b44", tip: "#94c964", vein: "rgba(226, 245, 194, 0.78)", seed: 5.3 });
  const oliveTex = createTeaLeafTextureSet({ base: "#214f2d", mid: "#3f7d42", tip: "#72ad58", vein: "rgba(210, 234, 182, 0.70)", seed: 9.1 });
  const petalTex = createPetalTexture();
  const bokehTex = createSoftDewBokehTexture();
  textures.push(matureTex.map, matureTex.bumpMap, springTex.map, springTex.bumpMap, oliveTex.map, oliveTex.bumpMap, petalTex, bokehTex);

  const leafMaterials = [
    new THREE.MeshStandardMaterial({ map: matureTex.map, bumpMap: matureTex.bumpMap, bumpScale: 0.02, emissive: 0x163820, emissiveIntensity: 0.48, roughness: 0.34, metalness: 0.03, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: springTex.map, bumpMap: springTex.bumpMap, bumpScale: 0.018, emissive: 0x264d24, emissiveIntensity: 0.50, roughness: 0.30, metalness: 0.03, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: oliveTex.map, bumpMap: oliveTex.bumpMap, bumpScale: 0.02, emissive: 0x1d4225, emissiveIntensity: 0.46, roughness: 0.36, metalness: 0.02, side: THREE.DoubleSide }),
  ];
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b6834, emissive: 0x162b14, emissiveIntensity: 0.4, roughness: 0.55 });
  const petalMat = new THREE.MeshStandardMaterial({ map: petalTex, emissive: 0x5c2c38, emissiveIntensity: 0.38, roughness: 0.38, metalness: 0.01, side: THREE.DoubleSide });
  materials.push(...leafMaterials, stemMat, petalMat);

  let spawnCounter = 1;
  const assignVariant = (p: WindParticle, prevVariant: number) => {
    spawnCounter += 1;
    let nextVariant = Math.floor(seededRand(spawnCounter * 3.71) * 5);
    if (nextVariant === prevVariant) nextVariant = (nextVariant + 1) % 5;
    if (nextVariant === 4 && seededRand(spawnCounter * 7.13) > 0.55) nextVariant = (prevVariant + 2) % 4;
    p.variant = nextVariant;

    const rScale = seededRand(spawnCounter * 5.23);
    const chosenLeafMat = leafMaterials[Math.floor(seededRand(spawnCounter * 8.47) * leafMaterials.length)] ?? leafMaterials[0]!;
    p.sprigExtra.visible = false;

    if (nextVariant === 0) {
      p.primaryMesh.geometry = matureGeom;
      p.primaryMesh.material = chosenLeafMat;
      p.baseScale = 0.58 + rScale * 0.34;
    } else if (nextVariant === 1) {
      p.primaryMesh.geometry = springShootGeom;
      p.primaryMesh.material = leafMaterials[1] ?? chosenLeafMat;
      p.baseScale = 0.64 + rScale * 0.32;
    } else if (nextVariant === 2) {
      p.primaryMesh.geometry = curledGeom;
      p.primaryMesh.material = chosenLeafMat;
      p.baseScale = 0.60 + rScale * 0.34;
    } else if (nextVariant === 3) {
      p.primaryMesh.geometry = matureGeom;
      p.primaryMesh.material = leafMaterials[0] ?? chosenLeafMat;
      p.sprigLeafMesh.material = leafMaterials[1] ?? chosenLeafMat;
      p.sprigExtra.visible = true;
      p.baseScale = 0.56 + rScale * 0.28;
    } else {
      p.primaryMesh.geometry = petalGeom;
      p.primaryMesh.material = petalMat;
      p.baseScale = 0.62 + rScale * 0.30;
    }
    p.group.scale.setScalar(p.baseScale);

    p.vx = 0.92 + seededRand(spawnCounter * 2.19) * 0.82;
    p.vy = -0.18 + seededRand(spawnCounter * 4.61) * 0.44;
    p.vz = (seededRand(spawnCounter * 6.37) - 0.5) * 0.16;
    p.impulseX = 0;
    p.impulseY = 0;
    p.impulseSpin = 0;
    p.spinX = (seededRand(spawnCounter * 9.11) - 0.5) * 1.45;
    p.spinY = 0.52 + seededRand(spawnCounter * 10.7) * 1.05;
    p.spinZ = (seededRand(spawnCounter * 12.3) - 0.5) * 1.2;
    p.flutterFreq = 1.45 + seededRand(spawnCounter * 14.1) * 1.7;
    p.flutterAmp = 0.24 + seededRand(spawnCounter * 15.9) * 0.34;
    p.phase = seededRand(spawnCounter * 17.3) * Math.PI * 2;
    p.gustWeight = 0.70 + seededRand(spawnCounter * 19.7) * 0.72;
  };

  const particles: WindParticle[] = [];
  const count = 13;
  for (let i = 0; i < count; i++) {
    const group = new THREE.Group();
    const primaryMesh = new THREE.Mesh(matureGeom, leafMaterials[0]);
    group.add(primaryMesh);

    const sprigExtra = new THREE.Group();
    const stem = new THREE.Mesh(stemGeom, stemMat);
    stem.rotation.x = Math.PI * 0.5;
    stem.position.set(0, -0.02, -0.52);
    sprigExtra.add(stem);

    const sprigLeafMesh = new THREE.Mesh(sprigChildGeom, leafMaterials[1]);
    sprigLeafMesh.position.set(0.18, 0.08, -0.22);
    sprigLeafMesh.rotation.set(0.18, 0.62, -0.35);
    sprigExtra.add(sprigLeafMesh);
    sprigExtra.visible = false;
    group.add(sprigExtra);

    const particle: WindParticle = {
      group, primaryMesh, sprigExtra, sprigLeafMesh,
      variant: -1, baseScale: 0.7, vx: 1, vy: 0, vz: 0,
      impulseX: 0, impulseY: 0, impulseSpin: 0,
      spinX: 0, spinY: 0, spinZ: 0, flutterFreq: 2, flutterAmp: 0.3, phase: 0, gustWeight: 1,
    };
    assignVariant(particle, i % 5);
    group.position.set(
      -7.6 + (i / count) * 15.2 + (seededRand(i * 4.7) - 0.5) * 0.9,
      -3.4 + seededRand(i * 8.3) * 6.8,
      -1.2 + seededRand(i * 11.9) * 3.0,
    );
    group.rotation.set(i * 0.8, i * 1.3, i * 0.5);
    scene.add(group);
    particles.push(particle);
  }

  const wakeHalfH = 7.4 * Math.tan(THREE.MathUtils.degToRad(20));

  const update = (
    dt: number,
    elapsed: number,
    pointerX: number,
    pointerY: number,
    pointerVelX: number,
    pointerVelY: number,
    scrollVel: number,
    aspect: number,
  ) => {
    const isPortrait = aspect < 0.85;
    const activeCount = isPortrait ? 7 : count;
    const scaleFactor = isPortrait ? 0.65 : 1.0;

    const globalGust = 1.0 + Math.sin(elapsed * 0.65) * 0.36 + Math.cos(elapsed * 1.32 + 1.1) * 0.18;
    const wakeHalfW = wakeHalfH * aspect;
    const cursorWorldX = pointerX * wakeHalfW;
    const cursorWorldY = -pointerY * wakeHalfH;
    const pointerValid = Math.abs(pointerX) < 5 && Math.abs(pointerY) < 5;
    const impulseDecay = Math.exp(-dt * 2.6);

    for (let idx = 0; idx < particles.length; idx++) {
      const p = particles[idx]!;
      const active = idx < activeCount;
      p.group.visible = active;
      if (!active) continue;

      p.group.scale.setScalar(p.baseScale * scaleFactor);

      const pos = p.group.position;
      const gust = globalGust * p.gustWeight;
      const wave = Math.sin(elapsed * p.flutterFreq + p.phase + pos.x * 0.35);
      const lift = Math.cos(elapsed * p.flutterFreq * 0.72 + p.phase);

      // Expressive cursor wind-wake deflection + swirling aerodynamic spin
      if (pointerValid) {
        const dx = pos.x - cursorWorldX;
        const dy = pos.y - cursorWorldY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 7.8) {
          const dist = Math.max(0.12, Math.sqrt(distSq));
          const falloff = 1 - dist / 2.8;
          const strength = falloff * falloff;
          p.impulseX += ((dx / dist) * 4.8 + pointerVelX * 1.85) * strength * dt;
          p.impulseY += ((dy / dist) * 4.8 - pointerVelY * 1.85) * strength * dt;
          p.impulseSpin += (pointerVelX * 1.4 - pointerVelY * 1.2 + 2.2) * strength * dt;
        }
      }

      p.impulseX = THREE.MathUtils.clamp(p.impulseX * impulseDecay, -5.5, 5.5);
      p.impulseY = THREE.MathUtils.clamp(p.impulseY * impulseDecay, -4.5, 4.5);
      p.impulseSpin = THREE.MathUtils.clamp(p.impulseSpin * impulseDecay, -6.0, 6.0);

      const scrollGustY = THREE.MathUtils.clamp(scrollVel * 0.0032 * p.gustWeight, -3.4, 3.4);
      const scrollGustX = Math.min(Math.abs(scrollVel) * 0.0016 * p.gustWeight, 1.8);

      pos.x += (p.vx * gust + p.impulseX + scrollGustX) * dt;
      pos.y += (p.vy * gust + lift * p.flutterAmp + p.impulseY + scrollGustY) * dt;
      pos.z += (p.vz + Math.sin(elapsed * 0.78 + p.phase) * 0.18) * dt;

      p.group.rotation.x += (p.spinX + wave * 0.65 + p.impulseSpin * 0.55 + scrollGustY * 0.4) * dt;
      p.group.rotation.y += (p.spinY * gust + p.impulseSpin * 0.85) * dt;
      p.group.rotation.z += (p.spinZ + lift * 0.55 + p.impulseSpin * 0.45) * dt;

      const wrapBoundX = Math.max(4.6, wakeHalfW + 1.8);
      if (pos.x > wrapBoundX || pos.y > 4.4 || pos.y < -4.4) {
        assignVariant(p, p.variant);
        pos.set(
          -wrapBoundX - seededRand(spawnCounter * 3.11) * 1.4,
          -3.4 + seededRand(spawnCounter * 6.13) * 6.8,
          -1.2 + seededRand(spawnCounter * 9.77) * 3.0,
        );
        p.group.rotation.set(
          seededRand(spawnCounter * 2.7) * Math.PI,
          seededRand(spawnCounter * 4.3) * Math.PI,
          seededRand(spawnCounter * 6.9) * Math.PI,
        );
      }
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { bokehTexture: bokehTex, update, dispose };
}
