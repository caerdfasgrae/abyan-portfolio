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
  vx: number;
  vy: number;
  vz: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  flutterFreq: number;
  flutterAmp: number;
  phase: number;
  gustWeight: number;
}

interface WakeBud {
  mesh: THREE.Mesh;
  age: number;
  life: number;
  baseScale: number;
  vx: number;
  vy: number;
  vz: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  phase: number;
}

/**
 * Continuous 3D wind stream of 5 sculpted botanical matcha leaf variants
 * with velocity-based cursor breeze wake and scroll-coupled gusts.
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
    new THREE.MeshStandardMaterial({ map: matureTex.map, bumpMap: matureTex.bumpMap, bumpScale: 0.02, emissive: 0x163820, emissiveIntensity: 0.45, roughness: 0.34, metalness: 0.03, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: springTex.map, bumpMap: springTex.bumpMap, bumpScale: 0.018, emissive: 0x264d24, emissiveIntensity: 0.46, roughness: 0.30, metalness: 0.03, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: oliveTex.map, bumpMap: oliveTex.bumpMap, bumpScale: 0.02, emissive: 0x1d4225, emissiveIntensity: 0.44, roughness: 0.36, metalness: 0.02, side: THREE.DoubleSide }),
  ];
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b6834, emissive: 0x162b14, emissiveIntensity: 0.4, roughness: 0.55 });
  const petalMat = new THREE.MeshStandardMaterial({ map: petalTex, emissive: 0x5c2c38, emissiveIntensity: 0.34, roughness: 0.38, metalness: 0.01, side: THREE.DoubleSide });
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
      p.group.scale.setScalar(0.56 + rScale * 0.34);
    } else if (nextVariant === 1) {
      p.primaryMesh.geometry = springShootGeom;
      p.primaryMesh.material = leafMaterials[1] ?? chosenLeafMat;
      p.group.scale.setScalar(0.62 + rScale * 0.32);
    } else if (nextVariant === 2) {
      p.primaryMesh.geometry = curledGeom;
      p.primaryMesh.material = chosenLeafMat;
      p.group.scale.setScalar(0.58 + rScale * 0.34);
    } else if (nextVariant === 3) {
      p.primaryMesh.geometry = matureGeom;
      p.primaryMesh.material = leafMaterials[0] ?? chosenLeafMat;
      p.sprigLeafMesh.material = leafMaterials[1] ?? chosenLeafMat;
      p.sprigExtra.visible = true;
      p.group.scale.setScalar(0.54 + rScale * 0.28);
    } else {
      p.primaryMesh.geometry = petalGeom;
      p.primaryMesh.material = petalMat;
      p.group.scale.setScalar(0.60 + rScale * 0.30);
    }

    p.vx = 0.85 + seededRand(spawnCounter * 2.19) * 0.78;
    p.vy = -0.18 + seededRand(spawnCounter * 4.61) * 0.44;
    p.vz = (seededRand(spawnCounter * 6.37) - 0.5) * 0.16;
    p.spinX = (seededRand(spawnCounter * 9.11) - 0.5) * 1.45;
    p.spinY = 0.48 + seededRand(spawnCounter * 10.7) * 1.05;
    p.spinZ = (seededRand(spawnCounter * 12.3) - 0.5) * 1.2;
    p.flutterFreq = 1.4 + seededRand(spawnCounter * 14.1) * 1.7;
    p.flutterAmp = 0.22 + seededRand(spawnCounter * 15.9) * 0.32;
    p.phase = seededRand(spawnCounter * 17.3) * Math.PI * 2;
    p.gustWeight = 0.65 + seededRand(spawnCounter * 19.7) * 0.72;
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
      variant: -1, vx: 1, vy: 0, vz: 0, spinX: 0, spinY: 0, spinZ: 0,
      flutterFreq: 2, flutterAmp: 0.3, phase: 0, gustWeight: 1,
    };
    assignVariant(particle, i % 5);
    group.position.set(
      -7.6 + (i / count) * 15.2 + (seededRand(i * 4.7) - 0.5) * 0.9,
      -3.4 + seededRand(i * 8.3) * 6.8,
      -1.2 + seededRand(i * 11.9) * 3.2,
    );
    group.rotation.set(i * 0.8, i * 1.3, i * 0.5);
    scene.add(group);
    particles.push(particle);
  }

  const wakeBudCount = 16;
  const wakeBuds: WakeBud[] = [];
  for (let i = 0; i < wakeBudCount; i++) {
    const isPetal = i % 5 === 4;
    const mesh = new THREE.Mesh(
      isPetal ? petalGeom : springShootGeom,
      isPetal ? petalMat : (leafMaterials[i % 2 === 0 ? 1 : 2] ?? leafMaterials[0]),
    );
    mesh.visible = false;
    scene.add(mesh);
    wakeBuds.push({ mesh, age: 99, life: 1, baseScale: 0.24, vx: 0, vy: 0, vz: 0, spinX: 0, spinY: 0, spinZ: 0, phase: i * 1.1 });
  }

  let wakeBudCursor = 0;
  let budBudget = 0;
  let wakeSeed = 11;
  const wakeHalfH = 7.0 * Math.tan(THREE.MathUtils.degToRad(20));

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
    const globalGust = 1.0 + Math.sin(elapsed * 0.62) * 0.34 + Math.cos(elapsed * 1.28 + 1.1) * 0.16;
    const wakeHalfW = wakeHalfH * aspect;
    const cursorWorldX = pointerX * wakeHalfW;
    const cursorWorldY = -pointerY * wakeHalfH;

    const pointerSpeed = Math.hypot(pointerVelX, pointerVelY);
    if (pointerSpeed > 0.25) {
      budBudget += Math.min(pointerSpeed, 4.5) * dt;
      if (budBudget >= 0.26) {
        budBudget = 0;
        wakeSeed += 1;
        const bud = wakeBuds[wakeBudCursor % wakeBudCount]!;
        wakeBudCursor += 1;
        bud.age = 0;
        bud.life = 0.95 + seededRand(wakeSeed * 2.3) * 0.55;
        bud.baseScale = 0.24 + seededRand(wakeSeed * 4.1) * 0.14;
        bud.vx = pointerVelX * 0.42 + 0.55 + (seededRand(wakeSeed * 5.7) - 0.5) * 0.65;
        bud.vy = -pointerVelY * 0.38 + 0.12 + (seededRand(wakeSeed * 7.3) - 0.5) * 0.65;
        bud.vz = (seededRand(wakeSeed * 8.9) - 0.5) * 0.45;
        bud.spinX = (seededRand(wakeSeed * 10.1) - 0.5) * 4.2;
        bud.spinY = 1.6 + seededRand(wakeSeed * 11.7) * 2.8;
        bud.spinZ = (seededRand(wakeSeed * 13.3) - 0.5) * 3.8;
        bud.mesh.position.set(
          cursorWorldX + (seededRand(wakeSeed * 3.1) - 0.5) * 0.35,
          cursorWorldY + (seededRand(wakeSeed * 6.7) - 0.5) * 0.35,
          1.45 + seededRand(wakeSeed * 9.5) * 0.55,
        );
        bud.mesh.rotation.set(seededRand(wakeSeed * 1.9) * Math.PI, seededRand(wakeSeed * 2.9) * Math.PI, seededRand(wakeSeed * 3.9) * Math.PI);
        bud.mesh.scale.setScalar(0.01);
        bud.mesh.visible = true;
      }
    }

    for (const bud of wakeBuds) {
      if (bud.age >= bud.life) continue;
      bud.age += dt;
      if (bud.age >= bud.life) {
        bud.mesh.visible = false;
        continue;
      }
      const envelope = Math.sin((bud.age / bud.life) * Math.PI);
      const drag = Math.exp(-dt * 1.6);
      bud.vx = bud.vx * drag + 0.45 * globalGust * (1 - drag);
      bud.vy = bud.vy * drag + Math.sin(elapsed * 3.6 + bud.phase) * 0.18 * dt;
      bud.mesh.position.x += bud.vx * dt;
      bud.mesh.position.y += (bud.vy + scrollVel * 0.0014) * dt;
      bud.mesh.position.z += bud.vz * dt;
      bud.mesh.rotation.x += bud.spinX * dt;
      bud.mesh.rotation.y += bud.spinY * dt;
      bud.mesh.rotation.z += bud.spinZ * dt;
      bud.mesh.scale.setScalar(Math.max(0.005, bud.baseScale * envelope));
    }

    for (const p of particles) {
      const pos = p.group.position;
      const gust = globalGust * p.gustWeight;
      const wave = Math.sin(elapsed * p.flutterFreq + p.phase + pos.x * 0.35);
      const lift = Math.cos(elapsed * p.flutterFreq * 0.72 + p.phase);

      const dx = pos.x - cursorWorldX;
      const dy = pos.y - cursorWorldY;
      const distSq = dx * dx + dy * dy;
      let swirlX = 0;
      let swirlY = 0;
      if (distSq < 4.5) {
        const push = (1 - distSq / 4.5) * 1.1;
        swirlX = (dx * 0.42 + 0.6) * push;
        swirlY = (dy * 0.52 + Math.sin(elapsed * 2.8 + p.phase) * 0.25) * push;
      }

      const scrollGustY = THREE.MathUtils.clamp(scrollVel * 0.0024 * p.gustWeight, -2.6, 2.6);
      const scrollGustX = Math.min(Math.abs(scrollVel) * 0.0012 * p.gustWeight, 1.4);

      pos.x += (p.vx * gust + swirlX + scrollGustX) * dt;
      pos.y += (p.vy * gust + lift * p.flutterAmp + swirlY + scrollGustY) * dt;
      pos.z += (p.vz + Math.sin(elapsed * 0.75 + p.phase) * 0.16) * dt;

      p.group.rotation.x += (p.spinX + wave * 0.6 + scrollGustY * 0.35) * dt;
      p.group.rotation.y += (p.spinY * gust + swirlX * 0.38) * dt;
      p.group.rotation.z += (p.spinZ + lift * 0.5) * dt;

      if (pos.x > 8.2 || pos.y > 4.4 || pos.y < -4.4) {
        assignVariant(p, p.variant);
        pos.set(
          -8.0 - seededRand(spawnCounter * 3.11) * 1.6,
          -3.5 + seededRand(spawnCounter * 6.13) * 6.8,
          -1.2 + seededRand(spawnCounter * 9.77) * 3.2,
        );
        p.group.rotation.set(seededRand(spawnCounter * 2.7) * Math.PI, seededRand(spawnCounter * 4.3) * Math.PI, seededRand(spawnCounter * 6.9) * Math.PI);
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
