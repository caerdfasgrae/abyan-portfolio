import * as THREE from "three";
import { seededRand } from "./leaf-geometry";

export interface MistRevealLayer {
  update: (
    dt: number,
    elapsed: number,
    pointerUvX: number,
    pointerUvY: number,
    pointerActive: boolean,
    pointerSpeed: number,
    scrollProgress: number,
  ) => void;
  resize: (aspect: number) => void;
  setTheme: (isDark: boolean) => void;
  dispose: () => void;
}

const TRAIL_LEN = 10;
const MIST_PLANE_Z = -2.4;
const CAM_Z = 8.6;
const FOV_RAD = THREE.MathUtils.degToRad(40);

/**
 * Procedural Kyoto Morning Mist / Condensation Reveal shader.
 * Creates an unmistakably visible mist veil that parts cleanly along the cursor
 * with a soft dew-light rim to uncover the Uji tea hills beneath, then smoothly
 * flows back while preserving AAA legibility behind hero typography.
 */
export function createMistRevealLayer(
  scene: THREE.Scene,
  initialAspect: number,
  initialDark: boolean,
): MistRevealLayer {
  const trail = Array.from({ length: TRAIL_LEN }, () => new THREE.Vector3(-2, -2, 0));
  let trailCursor = 0;
  let trailTimer = 0;

  const mistUniforms = {
    uTime: { value: 0 },
    uAspect: { value: initialAspect },
    uDark: { value: initialDark ? 1.0 : 0.0 },
    uScroll: { value: 0 },
    uTrail: { value: trail },
  };

  const geometry = new THREE.PlaneGeometry(1, 1, 1, 1);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: mistUniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uAspect;
      uniform float uDark;
      uniform float uScroll;
      uniform vec3 uTrail[${TRAIL_LEN}];
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        v += 0.58 * noise(p);
        v += 0.28 * noise(p * 2.15 + vec2(4.7, 1.9));
        v += 0.14 * noise(p * 4.30 - vec2(2.1, 3.3));
        return v;
      }

      void main() {
        vec2 uv = vUv;
        vec2 drift = vec2(uTime * 0.036, -uTime * 0.014);
        float mistNoise = fbm(vec2(uv.x * uAspect * 1.4, uv.y * 1.8) + drift);
        float cloud = smoothstep(0.20, 0.84, mistNoise);

        // Organic cursor condensation clearing (union field so trail never shows concentric rings)
        float clearing = 0.0;
        for (int i = 0; i < ${TRAIL_LEN}; i++) {
          vec3 pt = uTrail[i];
          if (pt.z > 0.01) {
            vec2 delta = uv - pt.xy;
            delta.x *= uAspect;
            float dist = length(delta);
            float radius = 0.25 + 0.07 * pt.z;
            float wipe = smoothstep(radius, 0.02, dist) * pt.z;
            clearing = max(clearing, wipe);
          }
        }
        // Soft cloud-modulated edge along the unified parted mist boundary
        float rimGlow = smoothstep(0.08, 0.42, clearing) * (1.0 - smoothstep(0.42, 0.88, clearing)) * (0.45 + 0.55 * cloud);

        // Keep hero typography column cleanly readable while allowing vivid parting across the hills
        float textSafe = smoothstep(0.68, 0.10, uv.x) * smoothstep(0.08, 0.26, uv.y) * smoothstep(0.92, 0.72, uv.y);
        float effectiveClear = clearing * mix(0.95, 0.42, textSafe);

        vec3 lightMist = vec3(0.957, 0.965, 0.945);
        vec3 darkMist = vec3(0.055, 0.102, 0.098);
        vec3 mistColor = mix(lightMist, darkMist, uDark);

        // Subtle sunlit dew-gold / matcha highlight along the parted mist boundary
        vec3 rimLight = mix(vec3(0.84, 0.93, 0.85), vec3(0.54, 0.82, 0.64), uDark);
        vec3 finalColor = mix(mistColor, rimLight, clamp(rimGlow * 0.55, 0.0, 0.55));

        float baseVeil = mix(0.42, 0.54, uDark);
        float mistBody = baseVeil * (0.58 + 0.42 * cloud) + mix(0.08, 0.26, uv.y);
        float alpha = clamp(mistBody * (1.0 - effectiveClear * 0.90) + rimGlow * 0.12, 0.0, 0.72);
        alpha *= (1.0 - clamp(uScroll * 0.45, 0.0, 0.45));

        gl_FragColor = vec4(finalColor, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0, MIST_PLANE_Z);
  mesh.renderOrder = -2;
  scene.add(mesh);

  const resize = (aspect: number) => {
    const dist = CAM_Z - MIST_PLANE_Z;
    const frustumH = 2 * dist * Math.tan(FOV_RAD * 0.5) * 1.12;
    const frustumW = frustumH * aspect;
    mesh.scale.set(frustumW, frustumH, 1);
    mistUniforms.uAspect.value = aspect;
  };
  resize(initialAspect);

  const update = (
    dt: number,
    elapsed: number,
    pointerUvX: number,
    pointerUvY: number,
    pointerActive: boolean,
    pointerSpeed: number,
    scrollProgress: number,
  ) => {
    mistUniforms.uTime.value = elapsed;
    mistUniforms.uScroll.value = scrollProgress;

    const decay = Math.exp(-dt * 0.92);
    for (let i = 0; i < TRAIL_LEN; i++) {
      trail[i]!.z *= decay;
    }

    if (pointerActive) {
      trailTimer += dt;
      const strength = THREE.MathUtils.clamp(0.68 + pointerSpeed * 0.24, 0.68, 1.0);
      const current = trail[trailCursor]!;
      current.x += (pointerUvX - current.x) * Math.min(1, dt * 16);
      current.y += (pointerUvY - current.y) * Math.min(1, dt * 16);
      current.z = Math.max(current.z, strength);

      if (trailTimer >= 0.048) {
        trailTimer = 0;
        trailCursor = (trailCursor + 1) % TRAIL_LEN;
        trail[trailCursor]!.set(pointerUvX, pointerUvY, strength);
      }
    }
  };

  const setTheme = (isDark: boolean) => {
    mistUniforms.uDark.value = isDark ? 1.0 : 0.0;
  };

  const dispose = () => {
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
  };

  return { update, resize, setTheme, dispose };
}

export interface DewParticleField {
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
  setTheme: (isDark: boolean) => void;
  dispose: () => void;
}

/**
 * Interactive GPU dew-particle swarm (260 desktop / 96 portrait mobile)
 * with clearly visible cursor vortex-scatter & elastic spring return.
 */
export function createDewParticleField(
  scene: THREE.Scene,
  bokehTex: THREE.Texture,
  initialDark: boolean,
): DewParticleField {
  const maxCount = 260;
  const basePos = new Float32Array(maxCount * 3);
  const curPos = new Float32Array(maxCount * 3);
  const vel = new Float32Array(maxCount * 3);
  const sizes = new Float32Array(maxCount);
  const phases = new Float32Array(maxCount);
  const tints = new Float32Array(maxCount);

  for (let i = 0; i < maxCount; i++) {
    const bx = (seededRand(i * 4.17 + 1.3) - 0.5) * 14.8;
    const by = (seededRand(i * 8.91 + 2.7) - 0.5) * 7.0;
    const bz = -0.8 + seededRand(i * 13.3 + 5.1) * 2.5;
    basePos[i * 3] = bx;
    basePos[i * 3 + 1] = by;
    basePos[i * 3 + 2] = bz;
    curPos[i * 3] = bx;
    curPos[i * 3 + 1] = by;
    curPos[i * 3 + 2] = bz;
    sizes[i] = 0.20 + seededRand(i * 6.73) * 0.30;
    phases[i] = seededRand(i * 11.21) * Math.PI * 2;
    tints[i] = seededRand(i * 15.7 + 0.5);
  }

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(curPos, 3);
  geometry.setAttribute("position", posAttr);
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aTint", new THREE.BufferAttribute(tints, 1));

  const dewUniforms = {
    uTex: { value: bokehTex },
    uTime: { value: 0 },
    uColorPrimary: { value: new THREE.Color(initialDark ? 0x8ad1a2 : 0x27543a) },
    uColorAccent: { value: new THREE.Color(initialDark ? 0xf7e7be : 0x5c8f52) },
    uOpacity: { value: initialDark ? 0.72 : 0.54 },
  };

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: dewUniforms,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute float aTint;
      uniform float uTime;
      varying float vTwinkle;
      varying float vTint;
      void main() {
        vTwinkle = 0.68 + 0.32 * sin(uTime * 1.65 + aPhase);
        vTint = aTint;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (235.0 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex;
      uniform vec3 uColorPrimary;
      uniform vec3 uColorAccent;
      uniform float uOpacity;
      varying float vTwinkle;
      varying float vTint;
      void main() {
        vec4 tex = texture2D(uTex, gl_PointCoord);
        if (tex.a < 0.04) discard;
        vec3 col = mix(uColorPrimary, uColorAccent, smoothstep(0.35, 0.85, vTint));
        gl_FragColor = vec4(col, tex.a * uOpacity * vTwinkle);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  const halfH = 7.4 * Math.tan(FOV_RAD * 0.5);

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
    const activeCount = aspect < 0.85 ? 96 : maxCount;
    geometry.setDrawRange(0, activeCount);

    dewUniforms.uTime.value = elapsed;
    const halfW = halfH * aspect;
    const cursorX = pointerX * halfW;
    const cursorY = -pointerY * halfH;
    const pointerValid = Math.abs(pointerX) < 5 && Math.abs(pointerY) < 5;

    const springK = 4.6;
    const damping = Math.exp(-dt * 3.4);

    for (let i = 0; i < activeCount; i++) {
      const ix = i * 3;
      const iy = ix + 1;
      const iz = ix + 2;

      const phase = phases[i]!;
      const targetX = basePos[ix]! + Math.sin(elapsed * 0.52 + phase) * 0.28;
      const targetY = basePos[iy]! + Math.cos(elapsed * 0.44 + phase) * 0.22;
      const targetZ = basePos[iz]!;

      let vx = vel[ix]!;
      let vy = vel[iy]!;
      let vz = vel[iz]!;

      vx += (targetX - curPos[ix]!) * springK * dt;
      vy += (targetY - curPos[iy]!) * springK * dt;
      vz += (targetZ - curPos[iz]!) * springK * dt;

      // Expressive radial scatter + tangential vortex swirl around cursor
      if (pointerValid) {
        const dx = curPos[ix]! - cursorX;
        const dy = curPos[iy]! - cursorY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 6.76 && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / 2.6;
          const radialForce = falloff * falloff * 24.0 * dt;
          const swirlForce = falloff * 7.5 * dt;
          const nx = dx / dist;
          const ny = dy / dist;
          vx += (nx * radialForce - ny * swirlForce) + pointerVelX * falloff * 1.45 * dt;
          vy += (ny * radialForce + nx * swirlForce) - pointerVelY * falloff * 1.45 * dt;
        }
      }

      vy += THREE.MathUtils.clamp(scrollVel * 0.006, -2.4, 2.4) * dt;

      vx *= damping;
      vy *= damping;
      vz *= damping;

      vel[ix] = vx;
      vel[iy] = vy;
      vel[iz] = vz;

      curPos[ix] = curPos[ix]! + vx * dt;
      curPos[iy] = curPos[iy]! + vy * dt;
      curPos[iz] = curPos[iz]! + vz * dt;
    }

    posAttr.needsUpdate = true;
  };

  const setTheme = (isDark: boolean) => {
    dewUniforms.uColorPrimary.value.setHex(isDark ? 0x8ad1a2 : 0x27543a);
    dewUniforms.uColorAccent.value.setHex(isDark ? 0xf7e7be : 0x5c8f52);
    dewUniforms.uOpacity.value = isDark ? 0.72 : 0.54;
  };

  const dispose = () => {
    scene.remove(points);
    geometry.dispose();
    material.dispose();
  };

  return { update, setTheme, dispose };
}
