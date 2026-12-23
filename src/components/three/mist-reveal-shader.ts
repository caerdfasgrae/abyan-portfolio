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

const TRAIL_LEN = 8;
const MIST_PLANE_Z = -2.4;
const CAM_Z = 8.6;
const FOV_RAD = THREE.MathUtils.degToRad(40);

/**
 * Procedural Kyoto Morning Mist / Condensation Reveal shader.
 * Gently parts along cursor trail to uncover the Uji tea hills beneath,
 * then flows smoothly back while maintaining AAA text legibility on the left column.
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
        v += 0.62 * noise(p);
        v += 0.38 * noise(p * 2.13 + vec2(4.7, 1.9));
        return v;
      }

      void main() {
        vec2 uv = vUv;
        vec2 drift = vec2(uTime * 0.032, -uTime * 0.012);
        float mistNoise = fbm(vec2(uv.x * uAspect * 1.45, uv.y * 1.85) + drift);
        float fineNoise = noise(vec2(uv.x * uAspect * 3.4, uv.y * 3.6) - drift * 1.4);
        float cloud = smoothstep(0.24, 0.86, mistNoise * 0.78 + fineNoise * 0.22);

        // Cursor condensation wipe: gently clear mist along recent cursor path
        float clearing = 0.0;
        for (int i = 0; i < ${TRAIL_LEN}; i++) {
          vec3 pt = uTrail[i];
          if (pt.z > 0.01) {
            vec2 delta = uv - pt.xy;
            delta.x *= uAspect;
            float dist = length(delta);
            float radius = 0.20 + 0.05 * pt.z;
            float wipe = smoothstep(radius, 0.02, dist) * pt.z;
            clearing = max(clearing, wipe);
          }
        }

        // Preserve calm readability behind the hero typography on the left-center
        float textSafe = smoothstep(0.78, 0.14, uv.x) * smoothstep(0.05, 0.25, uv.y) * smoothstep(0.96, 0.72, uv.y);
        float effectiveClear = clearing * mix(0.82, 0.34, textSafe);

        // Morning mist (#F4F6F1) in Light mode, Night Pine (#0E1A19) in Dark mode
        vec3 lightMist = vec3(0.957, 0.965, 0.945);
        vec3 darkMist = vec3(0.055, 0.102, 0.098);
        vec3 mistColor = mix(lightMist, darkMist, uDark);

        float baseDensity = mix(0.32, 0.44, uDark);
        float verticalVeil = mix(0.16, 0.56, smoothstep(0.0, 0.85, uv.y));
        float alpha = clamp((baseDensity * cloud + verticalVeil * 0.42) * (1.0 - effectiveClear * 0.78), 0.02, 0.54);
        alpha *= (1.0 - clamp(uScroll * 0.35, 0.0, 0.35));

        gl_FragColor = vec4(mistColor, alpha);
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

    const decay = Math.exp(-dt * 1.35);
    for (let i = 0; i < TRAIL_LEN; i++) {
      trail[i]!.z *= decay;
    }

    if (pointerActive) {
      trailTimer += dt;
      const strength = THREE.MathUtils.clamp(0.45 + pointerSpeed * 0.25, 0.45, 1.0);
      const current = trail[trailCursor]!;
      current.x += (pointerUvX - current.x) * Math.min(1, dt * 18);
      current.y += (pointerUvY - current.y) * Math.min(1, dt * 18);
      current.z = Math.max(current.z, strength);

      if (trailTimer >= 0.055) {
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
 * Interactive GPU dew-particle field with cursor scatter and damped spring return.
 * Adapted for Kyoto morning dew / gentle rain atmosphere without visual noise.
 */
export function createDewParticleField(
  scene: THREE.Scene,
  bokehTex: THREE.Texture,
  initialDark: boolean,
): DewParticleField {
  const count = 160;
  const basePos = new Float32Array(count * 3);
  const curPos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const bx = (seededRand(i * 4.17 + 1.3) - 0.5) * 14.4;
    const by = (seededRand(i * 8.91 + 2.7) - 0.5) * 6.8;
    const bz = -0.8 + seededRand(i * 13.3 + 5.1) * 2.4;
    basePos[i * 3] = bx;
    basePos[i * 3 + 1] = by;
    basePos[i * 3 + 2] = bz;
    curPos[i * 3] = bx;
    curPos[i * 3 + 1] = by;
    curPos[i * 3 + 2] = bz;
    sizes[i] = 0.14 + seededRand(i * 6.73) * 0.22;
    phases[i] = seededRand(i * 11.21) * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(curPos, 3);
  geometry.setAttribute("position", posAttr);
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const dewUniforms = {
    uTex: { value: bokehTex },
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(initialDark ? 0x8ad1a2 : 0x27543a) },
    uOpacity: { value: initialDark ? 0.52 : 0.34 },
  };

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: dewUniforms,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      varying float vTwinkle;
      void main() {
        vTwinkle = 0.65 + 0.35 * sin(uTime * 1.4 + aPhase);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (210.0 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vTwinkle;
      void main() {
        vec4 tex = texture2D(uTex, gl_PointCoord);
        if (tex.a < 0.04) discard;
        gl_FragColor = vec4(uColor, tex.a * uOpacity * vTwinkle);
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
    dewUniforms.uTime.value = elapsed;
    const halfW = halfH * aspect;
    const cursorX = pointerX * halfW;
    const cursorY = -pointerY * halfH;
    const pointerValid = Math.abs(pointerX) < 5 && Math.abs(pointerY) < 5;

    const springK = 5.4;
    const damping = Math.exp(-dt * 4.2);

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const iy = ix + 1;
      const iz = ix + 2;

      const phase = phases[i]!;
      const targetX = basePos[ix]! + Math.sin(elapsed * 0.45 + phase) * 0.24;
      const targetY = basePos[iy]! + Math.cos(elapsed * 0.38 + phase) * 0.18;
      const targetZ = basePos[iz]!;

      let vx = vel[ix]!;
      let vy = vel[iy]!;
      let vz = vel[iz]!;

      // Spring restoration toward resting dew position
      vx += (targetX - curPos[ix]!) * springK * dt;
      vy += (targetY - curPos[iy]!) * springK * dt;
      vz += (targetZ - curPos[iz]!) * springK * dt;

      // Cursor scatter impulse
      if (pointerValid) {
        const dx = curPos[ix]! - cursorX;
        const dy = curPos[iy]! - cursorY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 3.4 && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / 1.84;
          const force = falloff * falloff * 11.5 * dt;
          vx += (dx / dist) * force + pointerVelX * falloff * 0.55 * dt;
          vy += (dy / dist) * force - pointerVelY * falloff * 0.55 * dt;
        }
      }

      // Gentle vertical breeze on page scroll
      vy += THREE.MathUtils.clamp(scrollVel * 0.0045, -1.8, 1.8) * dt;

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
    dewUniforms.uColor.value.setHex(isDark ? 0x8ad1a2 : 0x27543a);
    dewUniforms.uOpacity.value = isDark ? 0.52 : 0.34;
  };

  const dispose = () => {
    scene.remove(points);
    geometry.dispose();
    material.dispose();
  };

  return { update, setTheme, dispose };
}
