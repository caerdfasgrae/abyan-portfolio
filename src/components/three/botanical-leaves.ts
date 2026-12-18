import * as THREE from "three";

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Sculpts a curved 3D botanical leaf mesh with configurable silhouette fullness,
 * longitudinal arch, V-fold midrib cup, and optional aerodynamic wind twist.
 */
function createLeafMeshGeometry(options: {
  length: number;
  width: number;
  arch: number;
  cup: number;
  twist: number;
  tipPower?: number;
  isPetal?: boolean;
}): THREE.BufferGeometry {
  const { length, width, arch, cup, twist, tipPower = 0.8, isPetal = false } = options;
  const segL = 18;
  const segW = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segL; i++) {
    const u = i / segL;
    // Petal is wider near tip with gentle heart dip; tea leaf tapers to acuminate point
    const silhouette = isPetal
      ? Math.sin(Math.pow(u, 0.62) * Math.PI) * (0.82 + 0.22 * Math.sin(u * Math.PI))
      : Math.sin(Math.pow(u, tipPower) * Math.PI);

    const halfW = width * 0.5 * silhouette;
    const zCoord = (u - 0.5) * length;
    const archY = Math.sin(u * Math.PI) * arch - Math.pow(u - 0.45, 2) * arch * 0.65;

    for (let j = 0; j <= segW; j++) {
      const v = j / segW;
      const s = v * 2 - 1;
      const xCoord = s * halfW;
      const cupY = (isPetal ? s * s : Math.abs(s)) * silhouette * cup;
      const twistY = Math.sin(u * Math.PI * 1.35) * s * twist;

      positions.push(xCoord, archY + cupY + twistY, zCoord);
      uvs.push(v, u);
    }
  }

  const stride = segW + 1;
  for (let i = 0; i < segL; i++) {
    for (let j = 0; j < segW; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates procedural veined botanical tea-leaf albedo + bump textures
 * with distinct chlorophyll tones (mature emerald, spring ichibancha, olive-sage).
 */
function createTeaLeafTextureSet(palette: {
  base: string;
  mid: string;
  tip: string;
  vein: string;
  seed: number;
}): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext("2d");

  if (cCtx && bCtx) {
    const grad = cCtx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0, palette.base);
    grad.addColorStop(0.52, palette.mid);
    grad.addColorStop(1, palette.tip);
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    // Subtle botanical edge shading
    const edgeGrad = cCtx.createLinearGradient(0, 0, size, 0);
    edgeGrad.addColorStop(0, "rgba(10, 32, 16, 0.36)");
    edgeGrad.addColorStop(0.24, "rgba(10, 32, 16, 0)");
    edgeGrad.addColorStop(0.76, "rgba(10, 32, 16, 0)");
    edgeGrad.addColorStop(1, "rgba(10, 32, 16, 0.36)");
    cCtx.fillStyle = edgeGrad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    // Organic cellular chlorophyll mottling
    for (let i = 0; i < 240; i++) {
      const rx = seededRand(i * 3.1 + palette.seed) * size;
      const ry = seededRand(i * 7.3 + palette.seed) * size;
      const r = 2.5 + seededRand(i * 11.7 + palette.seed) * 7.5;
      const bright = seededRand(i * 5.9 + palette.seed) > 0.5;
      cCtx.fillStyle = bright ? "rgba(205, 240, 175, 0.06)" : "rgba(10, 34, 18, 0.07)";
      cCtx.beginPath();
      cCtx.arc(rx, ry, r, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = bright ? "rgba(215, 215, 215, 0.08)" : "rgba(55, 55, 55, 0.08)";
      bCtx.beginPath();
      bCtx.arc(rx, ry, r * 0.7, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Central midrib
    cCtx.strokeStyle = palette.vein;
    cCtx.lineWidth = 3.8;
    cCtx.lineCap = "round";
    cCtx.beginPath();
    cCtx.moveTo(size * 0.5, size * 0.98);
    cCtx.lineTo(size * 0.5, size * 0.04);
    cCtx.stroke();

    bCtx.strokeStyle = "#e4e4e4";
    bCtx.lineWidth = 4.2;
    bCtx.beginPath();
    bCtx.moveTo(size * 0.5, size * 0.98);
    bCtx.lineTo(size * 0.5, size * 0.04);
    bCtx.stroke();

    // Branching lateral Camellia sinensis veins
    for (let v = 1; v <= 8; v++) {
      const startY = size * (0.9 - v * 0.09);
      const reach = size * (0.37 - Math.abs(v - 4.5) * 0.035);
      const lift = size * 0.11;
      for (const dir of [-1, 1]) {
        const endX = size * 0.5 + dir * reach;
        const ctrlX = size * 0.5 + dir * reach * 0.58;
        const ctrlY = startY - lift * 0.34;
        const endY = startY - lift;

        cCtx.strokeStyle = palette.vein;
        cCtx.globalAlpha = 0.55;
        cCtx.lineWidth = Math.max(0.9, 1.8 - v * 0.11);
        cCtx.beginPath();
        cCtx.moveTo(size * 0.5, startY);
        cCtx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        cCtx.stroke();
        cCtx.globalAlpha = 1;

        bCtx.strokeStyle = "rgba(220, 220, 220, 0.55)";
        bCtx.lineWidth = Math.max(1.0, 2.0 - v * 0.12);
        bCtx.beginPath();
        bCtx.moveTo(size * 0.5, startY);
        bCtx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        bCtx.stroke();
      }
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createPetalTexture(): THREE.CanvasTexture {
  const size = 192;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0, "#df8ea2");
    grad.addColorStop(0.45, "#f2c6d0");
    grad.addColorStop(1, "#fdf5f5");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(224, 136, 158, 0.25)";
    ctx.lineWidth = 1.2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size);
      ctx.quadraticCurveTo(size * (0.5 + i * 0.08), size * 0.5, size * (0.5 + i * 0.13), 0);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSoftDewBokehTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 48;
  canvas.height = 48;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(24, 24, 1, 24, 24, 22);
    grad.addColorStop(0, "rgba(255, 250, 228, 0.92)");
    grad.addColorStop(0.45, "rgba(242, 240, 212, 0.36)");
    grad.addColorStop(1, "rgba(242, 240, 212, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export interface WindLeafSystem {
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

/**
 * Creates a continuous, non-static 3D wind stream of 5 distinct sculpted botanical
 * matcha leaf variants (mature emerald leaf, young spring shoot, wind-curled leaf,
 * ceremonial 2-leaf sprig with stem, and rare soft tea-blossom petal).
 * Every time a leaf finishes sailing across the scene, it swaps into a brand-new
 * botanical species/material/trajectory on its next upwind entry.
 */
export function createWindLeafSystem(scene: THREE.Scene): WindLeafSystem {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  // 5 distinct sculpted 3D botanical geometries
  const matureGeom = createLeafMeshGeometry({
    length: 0.92,
    width: 0.37,
    arch: 0.13,
    cup: 0.075,
    twist: 0.03,
    tipPower: 0.78,
  });
  const springShootGeom = createLeafMeshGeometry({
    length: 0.76,
    width: 0.22,
    arch: 0.10,
    cup: 0.06,
    twist: 0.025,
    tipPower: 0.86,
  });
  const curledGeom = createLeafMeshGeometry({
    length: 0.86,
    width: 0.32,
    arch: 0.18,
    cup: 0.10,
    twist: 0.13,
    tipPower: 0.74,
  });
  const sprigChildGeom = createLeafMeshGeometry({
    length: 0.54,
    width: 0.21,
    arch: 0.09,
    cup: 0.055,
    twist: 0.03,
    tipPower: 0.82,
  });
  const stemGeom = new THREE.CylinderGeometry(0.011, 0.016, 0.42, 6);
  const petalGeom = createLeafMeshGeometry({
    length: 0.44,
    width: 0.34,
    arch: 0.09,
    cup: 0.085,
    twist: 0.02,
    isPetal: true,
  });

  geometries.push(matureGeom, springShootGeom, curledGeom, sprigChildGeom, stemGeom, petalGeom);

  const matureTex = createTeaLeafTextureSet({
    base: "#174225",
    mid: "#2d6d3d",
    tip: "#519655",
    vein: "rgba(196, 228, 178, 0.72)",
    seed: 1.7,
  });
  const springTex = createTeaLeafTextureSet({
    base: "#316e2f",
    mid: "#599b44",
    tip: "#94c964",
    vein: "rgba(226, 245, 194, 0.78)",
    seed: 5.3,
  });
  const oliveTex = createTeaLeafTextureSet({
    base: "#214f2d",
    mid: "#3f7d42",
    tip: "#72ad58",
    vein: "rgba(210, 234, 182, 0.70)",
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
    new THREE.MeshStandardMaterial({
      map: matureTex.map,
      bumpMap: matureTex.bumpMap,
      bumpScale: 0.02,
      emissive: 0x163820,
      emissiveIntensity: 0.45,
      roughness: 0.34,
      metalness: 0.03,
      side: THREE.DoubleSide,
    }),
    new THREE.MeshStandardMaterial({
      map: springTex.map,
      bumpMap: springTex.bumpMap,
      bumpScale: 0.018,
      emissive: 0x264d24,
      emissiveIntensity: 0.46,
      roughness: 0.30,
      metalness: 0.03,
      side: THREE.DoubleSide,
    }),
    new THREE.MeshStandardMaterial({
      map: oliveTex.map,
      bumpMap: oliveTex.bumpMap,
      bumpScale: 0.02,
      emissive: 0x1d4225,
      emissiveIntensity: 0.44,
      roughness: 0.36,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  ];
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x3b6834,
    emissive: 0x162b14,
    emissiveIntensity: 0.4,
    roughness: 0.55,
  });
  const petalMat = new THREE.MeshStandardMaterial({
    map: petalTex,
    emissive: 0x5c2c38,
    emissiveIntensity: 0.34,
    roughness: 0.38,
    metalness: 0.01,
    side: THREE.DoubleSide,
  });
  materials.push(...leafMaterials, stemMat, petalMat);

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

  let spawnCounter = 1;
  const assignVariant = (p: WindParticle, prevVariant: number) => {
    spawnCounter += 1;
    // Guarantee the newly spawned leaf differs from the one that just left
    let nextVariant = Math.floor(seededRand(spawnCounter * 3.71) * 5);
    if (nextVariant === prevVariant) {
      nextVariant = (nextVariant + 1) % 5;
    }
    // Keep camellia blossoms slightly rarer (~16%) so lush matcha leaves lead
    if (nextVariant === 4 && seededRand(spawnCounter * 7.13) > 0.55) {
      nextVariant = (prevVariant + 2) % 4;
    }
    p.variant = nextVariant;

    const rScale = seededRand(spawnCounter * 5.23);
    const rMat = Math.floor(seededRand(spawnCounter * 8.47) * leafMaterials.length);
    const chosenLeafMat = leafMaterials[rMat] ?? leafMaterials[0]!;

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
      // Ceremonial two-leaf matcha sprig (Ichishin Niyō)
      p.primaryMesh.geometry = matureGeom;
      p.primaryMesh.material = leafMaterials[0] ?? chosenLeafMat;
      p.sprigLeafMesh.material = leafMaterials[1] ?? chosenLeafMat;
      p.sprigExtra.visible = true;
      p.group.scale.setScalar(0.54 + rScale * 0.28);
    } else {
      // Delicate tea-blossom petal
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

    // Optional second bud leaf + slender stem for the 2-leaf ceremonial sprig variant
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
      group,
      primaryMesh,
      sprigExtra,
      sprigLeafMesh,
      variant: -1,
      vx: 1,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinY: 0,
      spinZ: 0,
      flutterFreq: 2,
      flutterAmp: 0.3,
      phase: 0,
      gustWeight: 1,
    };

    assignVariant(particle, i % 5);

    // Spread initial stream across the full viewport height & width
    const startX = -7.6 + (i / count) * 15.2 + (seededRand(i * 4.7) - 0.5) * 0.9;
    const startY = -3.4 + seededRand(i * 8.3) * 6.8;
    const startZ = -1.2 + seededRand(i * 11.9) * 3.2;
    group.position.set(startX, startY, startZ);
    group.rotation.set(i * 0.8, i * 1.3, i * 0.5);
    scene.add(group);
    particles.push(particle);
  }

  // Sunlit morning dew / pollen motes carried across the viewport
  const bokehTex = createSoftDewBokehTexture();
  textures.push(bokehTex);
  const moteCount = 36;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = seededRand(i * 3.3) * 15.0 - 7.5;
    motePos[i * 3 + 1] = seededRand(i * 7.7) * 7.2 - 3.6;
    motePos[i * 3 + 2] = seededRand(i * 11.1) * 3.2 - 1.0;
  }
  const moteGeom = new THREE.BufferGeometry();
  const moteAttr = new THREE.BufferAttribute(motePos, 3);
  moteGeom.setAttribute("position", moteAttr);
  const moteMat = new THREE.PointsMaterial({
    map: bokehTex,
    color: 0xfff6dc,
    size: 0.08,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  geometries.push(moteGeom);
  materials.push(moteMat);
  const motes = new THREE.Points(moteGeom, moteMat);
  scene.add(motes);

  // Velocity-based Cursor Botanical Breeze Wake (tiny tea buds, rare tiny petals, & fine matcha/dew dust)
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

  const wakeBudCount = 18;
  const wakeBuds: WakeBud[] = [];
  for (let i = 0; i < wakeBudCount; i++) {
    const isPetal = i % 5 === 4;
    const mesh = new THREE.Mesh(
      isPetal ? petalGeom : springShootGeom,
      isPetal ? petalMat : (leafMaterials[i % 2 === 0 ? 1 : 2] ?? leafMaterials[0]),
    );
    mesh.visible = false;
    scene.add(mesh);
    wakeBuds.push({
      mesh,
      age: 99,
      life: 1,
      baseScale: 0.25,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinY: 0,
      spinZ: 0,
      phase: i * 1.1,
    });
  }

  const wakeDustCount = 64;
  const dustPos = new Float32Array(wakeDustCount * 3);
  const dustAlpha = new Float32Array(wakeDustCount);
  const dustSize = new Float32Array(wakeDustCount);
  const dustColor = new Float32Array(wakeDustCount * 3);
  const dustAge = new Float32Array(wakeDustCount);
  const dustLife = new Float32Array(wakeDustCount);
  const dustVel = new Float32Array(wakeDustCount * 3);
  dustAge.fill(99);
  dustLife.fill(1);

  const dustGeom = new THREE.BufferGeometry();
  const dustPosAttr = new THREE.BufferAttribute(dustPos, 3);
  const dustAlphaAttr = new THREE.BufferAttribute(dustAlpha, 1);
  const dustSizeAttr = new THREE.BufferAttribute(dustSize, 1);
  const dustColorAttr = new THREE.BufferAttribute(dustColor, 3);
  dustGeom.setAttribute("position", dustPosAttr);
  dustGeom.setAttribute("aAlpha", dustAlphaAttr);
  dustGeom.setAttribute("aSize", dustSizeAttr);
  dustGeom.setAttribute("aColor", dustColorAttr);

  const dustMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTex: { value: bokehTex },
    },
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      attribute float aSize;
      attribute vec3 aColor;
      varying float vAlpha;
      varying vec3 vColor;
      void main() {
        vAlpha = aAlpha;
        vColor = aColor;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (220.0 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex;
      varying float vAlpha;
      varying vec3 vColor;
      void main() {
        if (vAlpha <= 0.005) discard;
        vec4 tex = texture2D(uTex, gl_PointCoord);
        gl_FragColor = vec4(vColor, tex.a * vAlpha);
      }
    `,
  });
  geometries.push(dustGeom);
  materials.push(dustMat);
  const wakeDustPoints = new THREE.Points(dustGeom, dustMat);
  wakeDustPoints.frustumCulled = false;
  scene.add(wakeDustPoints);

  let wakeBudCursor = 0;
  let wakeDustCursor = 0;
  let budBudget = 0;
  let dustBudget = 0;
  let wakeSeed = 11;

  // World-space half-height on the cursor wake plane (camZ=8.6, planeZ=1.6, fov=40deg)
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
    const globalGust =
      1.0 +
      Math.sin(elapsed * 0.62) * 0.34 +
      Math.cos(elapsed * 1.28 + 1.1) * 0.16;

    const wakeHalfW = wakeHalfH * aspect;
    const cursorWorldX = pointerX * wakeHalfW;
    const cursorWorldY = -pointerY * wakeHalfH;

    // Velocity-triggered spawning of tiny tea buds, rare petals & sunlit matcha dust around cursor
    const pointerSpeed = Math.hypot(pointerVelX, pointerVelY);
    if (pointerSpeed > 0.22) {
      const capped = Math.min(pointerSpeed, 4.5);
      budBudget += capped * dt;
      dustBudget += capped * dt;

      if (budBudget >= 0.24) {
        budBudget = 0;
        wakeSeed += 1;
        const bud = wakeBuds[wakeBudCursor % wakeBudCount]!;
        wakeBudCursor += 1;
        bud.age = 0;
        bud.life = 0.95 + seededRand(wakeSeed * 2.3) * 0.55;
        bud.baseScale = 0.24 + seededRand(wakeSeed * 4.1) * 0.16;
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
        bud.mesh.rotation.set(
          seededRand(wakeSeed * 1.9) * Math.PI,
          seededRand(wakeSeed * 2.9) * Math.PI,
          seededRand(wakeSeed * 3.9) * Math.PI,
        );
        bud.mesh.scale.setScalar(0.01);
        bud.mesh.visible = true;
      }

      if (dustBudget >= 0.065) {
        dustBudget = 0;
        for (let k = 0; k < 2; k++) {
          wakeSeed += 1;
          const idx = wakeDustCursor % wakeDustCount;
          wakeDustCursor += 1;
          dustAge[idx] = 0;
          dustLife[idx] = 0.8 + seededRand(wakeSeed * 2.7) * 0.65;
          dustPos[idx * 3] = cursorWorldX + (seededRand(wakeSeed * 4.3) - 0.5) * 0.45;
          dustPos[idx * 3 + 1] = cursorWorldY + (seededRand(wakeSeed * 5.9) - 0.5) * 0.45;
          dustPos[idx * 3 + 2] = 1.3 + seededRand(wakeSeed * 7.1) * 0.7;
          dustVel[idx * 3] = pointerVelX * 0.32 + 0.42 + (seededRand(wakeSeed * 8.3) - 0.5) * 0.55;
          dustVel[idx * 3 + 1] = -pointerVelY * 0.28 + 0.14 + (seededRand(wakeSeed * 9.7) - 0.5) * 0.45;
          dustVel[idx * 3 + 2] = (seededRand(wakeSeed * 11.3) - 0.5) * 0.25;
          dustSize[idx] = 0.22 + seededRand(wakeSeed * 12.7) * 0.28;

          // Blend between fresh matcha mist tint and sunlit morning dew cream
          const isMatchaTint = seededRand(wakeSeed * 14.3) > 0.42;
          dustColor[idx * 3] = isMatchaTint ? 0.56 : 0.98;
          dustColor[idx * 3 + 1] = isMatchaTint ? 0.82 : 0.94;
          dustColor[idx * 3 + 2] = isMatchaTint ? 0.52 : 0.78;
        }
      }
    }

    // Step tiny wake buds
    for (const bud of wakeBuds) {
      if (bud.age >= bud.life) continue;
      bud.age += dt;
      if (bud.age >= bud.life) {
        bud.mesh.visible = false;
        continue;
      }
      const progress = bud.age / bud.life;
      const envelope = Math.sin(progress * Math.PI);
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

    // Step fine sunlit matcha/dew dust motes
    for (let i = 0; i < wakeDustCount; i++) {
      const age = dustAge[i]!;
      const life = dustLife[i]!;
      if (age >= life) {
        dustAlpha[i] = 0;
        continue;
      }
      const nextAge = age + dt;
      dustAge[i] = nextAge;
      const progress = Math.min(1, nextAge / life);
      const drag = Math.exp(-dt * 1.4);
      dustVel[i * 3] = dustVel[i * 3]! * drag + 0.35 * globalGust * (1 - drag);
      dustVel[i * 3 + 1] = dustVel[i * 3 + 1]! * drag;

      dustPos[i * 3] = dustPos[i * 3]! + dustVel[i * 3]! * dt;
      dustPos[i * 3 + 1] = dustPos[i * 3 + 1]! + (dustVel[i * 3 + 1]! + scrollVel * 0.001) * dt;
      dustPos[i * 3 + 2] = dustPos[i * 3 + 2]! + dustVel[i * 3 + 2]! * dt;
      dustAlpha[i] = Math.sin(progress * Math.PI) * 0.68;
    }
    dustPosAttr.needsUpdate = true;
    dustAlphaAttr.needsUpdate = true;
    dustSizeAttr.needsUpdate = true;
    dustColorAttr.needsUpdate = true;

    for (const p of particles) {
      const pos = p.group.position;
      const gust = globalGust * p.gustWeight;
      const wave = Math.sin(elapsed * p.flutterFreq + p.phase + pos.x * 0.35);
      const lift = Math.cos(elapsed * p.flutterFreq * 0.72 + p.phase);

      // Interactive localized cursor breeze swirl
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

      // Page scroll gently stirs leaves upward/downward as user reads through the site
      const scrollGustY = scrollVel * 0.0022 * p.gustWeight;
      const scrollGustX = Math.abs(scrollVel) * 0.0011 * p.gustWeight;

      pos.x += (p.vx * gust + swirlX + scrollGustX) * dt;
      pos.y += (p.vy * gust + lift * p.flutterAmp + swirlY + scrollGustY) * dt;
      pos.z += (p.vz + Math.sin(elapsed * 0.75 + p.phase) * 0.16) * dt;

      p.group.rotation.x += (p.spinX + wave * 0.6 + scrollGustY * 0.35) * dt;
      p.group.rotation.y += (p.spinY * gust + swirlX * 0.38) * dt;
      p.group.rotation.z += (p.spinZ + lift * 0.5) * dt;

      // Wrap & swap to a brand-new leaf variant once blown past viewport bounds
      if (pos.x > 8.2 || pos.y > 4.4 || pos.y < -4.4) {
        assignVariant(p, p.variant);
        const rY = seededRand(spawnCounter * 6.13);
        const rZ = seededRand(spawnCounter * 9.77);
        pos.set(
          -8.0 - seededRand(spawnCounter * 3.11) * 1.6,
          -3.5 + rY * 6.8,
          -1.2 + rZ * 3.2,
        );
        p.group.rotation.set(
          seededRand(spawnCounter * 2.7) * Math.PI,
          seededRand(spawnCounter * 4.3) * Math.PI,
          seededRand(spawnCounter * 6.9) * Math.PI,
        );
      }
    }

    for (let i = 0; i < moteCount; i++) {
      let mx = motePos[i * 3]! + (0.34 * globalGust) * dt;
      let my = motePos[i * 3 + 1]! + (0.06 + Math.sin(elapsed * 0.8 + i) * 0.06 + scrollVel * 0.0008) * dt;
      if (mx > 7.8) mx = -7.8;
      if (my > 3.8) my = -3.8;
      if (my < -3.8) my = 3.8;
      motePos[i * 3] = mx;
      motePos[i * 3 + 1] = my;
    }
    moteAttr.needsUpdate = true;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { update, dispose };
}
