import * as THREE from "three";
import { seededRand } from "./leaf-geometry";

export interface DewParticleField {
  triggerPulse: (pointerX: number, pointerY: number, aspect: number) => void;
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

const FOV_RAD = THREE.MathUtils.degToRad(40);

/**
 * Interactive GPU dew-particle swarm (260 desktop / 96 portrait mobile)
 * with cursor vortex-scatter, click-shockwave radial burst, and elastic spring return.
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
    sizes[i] = 0.22 + seededRand(i * 6.73) * 0.30;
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
    uColorAccent: { value: new THREE.Color(initialDark ? 0xf7e7be : 0x6ba353) },
    uOpacity: { value: initialDark ? 0.78 : 0.58 },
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
        gl_PointSize = aSize * (240.0 / max(1.0, -mvPosition.z));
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

  const triggerPulse = (pointerX: number, pointerY: number, aspect: number) => {
    const halfW = halfH * aspect;
    const cx = pointerX * halfW;
    const cy = -pointerY * halfH;
    for (let i = 0; i < maxCount; i++) {
      const ix = i * 3;
      const iy = ix + 1;
      const dx = curPos[ix]! - cx;
      const dy = curPos[iy]! - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01 && dist < 4.5) {
        const falloff = 1 - dist / 4.5;
        vel[ix] = vel[ix]! + (dx / dist) * falloff * 5.2;
        vel[iy] = vel[iy]! + (dy / dist) * falloff * 5.2;
      }
    }
  };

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

      if (pointerValid) {
        const dx = curPos[ix]! - cursorX;
        const dy = curPos[iy]! - cursorY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 7.2 && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / 2.68;
          const radialForce = falloff * falloff * 26.0 * dt;
          const swirlForce = falloff * 8.2 * dt;
          const nx = dx / dist;
          const ny = dy / dist;
          vx += (nx * radialForce - ny * swirlForce) + pointerVelX * falloff * 1.55 * dt;
          vy += (ny * radialForce + nx * swirlForce) - pointerVelY * falloff * 1.55 * dt;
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
    dewUniforms.uColorAccent.value.setHex(isDark ? 0xf7e7be : 0x6ba353);
    dewUniforms.uOpacity.value = isDark ? 0.78 : 0.58;
  };

  const dispose = () => {
    scene.remove(points);
    geometry.dispose();
    material.dispose();
  };

  return { triggerPulse, update, setTheme, dispose };
}
