import {
  MathUtils,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  type Scene,
} from "three";

export interface MatchaKomorebiAtmosphere {
  triggerLightPulse: (uvX: number, uvY: number) => void;
  update: (
    dt: number,
    elapsed: number,
    pointerUvX: number,
    pointerUvY: number,
    pointerActive: boolean,
  ) => void;
  resize: (width: number, height: number) => void;
  setTheme: (isDark: boolean) => void;
  dispose: () => void;
}

/**
 * Single-draw-call Transparent Volumetric Komorebi & Calm Valley Mist Overlay.
 * - Sits directly behind the 3D sculpted botanical tea leaves & over the still matcha-valley.webp photo.
 * - ZERO UV liquid warping, ZERO chromatic dispersion, ZERO camera sway.
 * - Calibrated contrast for both Night Pine (Dark default) and Morning Mist (Light).
 */
export function createMatchaKomorebiAtmosphere(
  scene: Scene,
  initialWidth: number,
  initialHeight: number,
  initialDark: boolean,
): MatchaKomorebiAtmosphere {
  const geometry = new PlaneGeometry(2, 2, 1, 1);

  const smoothPointer = new Vector2(0.74, 0.56);
  let pointerStrength = 0;
  let reveal = 0;

  const uniforms = {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uAspect: { value: initialWidth / Math.max(1, initialHeight) },
    uDark: { value: initialDark ? 1.0 : 0.0 },
    uPointer: { value: smoothPointer },
    uPointerStrength: { value: 0 },
    uClickPos: { value: new Vector2(-2, -2) },
    uClickAge: { value: 12 },
  };

  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uReveal;
      uniform float uAspect;
      uniform float uDark;
      uniform vec2 uPointer;
      uniform float uPointerStrength;
      uniform vec2 uClickPos;
      uniform float uClickAge;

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

      float softNoise(vec2 p) {
        float v = 0.0;
        float amp = 0.55;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 3; i++) {
          v += amp * noise(p);
          p = rot * p * 1.95 + vec2(2.3, 5.1);
          amp *= 0.48;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        vec2 aspectScale = vec2(uAspect, 1.0);

        float valleyOpenMask = smoothstep(0.24, 0.66, uv.x);

        // 1. Calm Volumetric Komorebi Beams descending from upper-right ridge
        vec2 sunOrigin = vec2(0.88, 1.06);
        vec2 fromSun = (uv - sunOrigin) * aspectScale;
        float angle = atan(fromSun.y, fromSun.x);
        float distSun = length(fromSun);

        float tSlow = uTime * 0.055;
        float shaftA = pow(0.5 + 0.5 * sin(angle * 7.2 + tSlow * 1.25 + 0.4), 2.9);
        float shaftB = pow(0.5 + 0.5 * sin(angle * 11.5 - tSlow * 0.8 + 2.1), 3.7);
        float beamPattern = (shaftA * 0.64 + shaftB * 0.36);

        float beamFalloff = smoothstep(1.52, 0.12, distSun) * smoothstep(0.02, 0.24, distSun);
        float komorebi = beamPattern * beamFalloff * (0.22 + 0.78 * valleyOpenMask);

        // Subtle luminous ridge halo anchoring the sunbeams on the open right sky
        float horizonGlow = smoothstep(0.95, 0.0, distSun) * valleyOpenMask;

        // 2. Ultra-Gentle Drifting Valley Mist in mid-valley basin
        vec2 mistCoord = vec2(uv.x * uAspect * 1.35 - uTime * 0.022, uv.y * 2.1 + uTime * 0.007);
        float mistField = softNoise(mistCoord);
        float mistLayer2 = softNoise(mistCoord * 1.7 + vec2(4.2, -uTime * 0.015));
        float combinedMist = mix(mistField, mistLayer2, 0.38);

        float valleyBasin = smoothstep(0.14, 0.42, uv.y) * smoothstep(0.86, 0.50, uv.y);
        float mistDensity = smoothstep(0.36, 0.78, combinedMist) * valleyBasin * (0.20 + 0.80 * valleyOpenMask);

        // 3. Localized Lantern / Sun Warmth under Cursor (zero UV distortion)
        vec2 pDiff = (uv - uPointer) * aspectScale;
        float pDist = length(pDiff);
        float pointerWarmth = smoothstep(0.42, 0.0, pDist) * uPointerStrength * (0.24 + 0.76 * valleyOpenMask);
        mistDensity *= (1.0 - pointerWarmth * 0.50);

        // 4. Pure-Light Dew Bloom Ring on Click (zero pixel warping)
        float clickBloom = 0.0;
        if (uClickAge < 2.8) {
          vec2 cDiff = (uv - uClickPos) * aspectScale;
          float cDist = length(cDiff);
          float ringR = uClickAge * 0.42;
          float ring = exp(-pow((cDist - ringR) * 10.5, 2.0));
          float decay = exp(-uClickAge * 1.35);
          clickBloom = ring * decay * (0.42 + 0.58 * valleyOpenMask);
        }

        // Rich golden morning amber in Light Mode / moonlit jade-gold in Dark Mode
        vec3 beamCol = mix(vec3(0.96, 0.82, 0.44), vec3(0.56, 0.90, 0.70), uDark);
        vec3 mistCol = mix(vec3(0.95, 0.96, 0.93), vec3(0.09, 0.20, 0.18), uDark);
        vec3 warmCol = mix(vec3(0.97, 0.84, 0.48), vec3(0.64, 0.93, 0.74), uDark);

        float beamAlpha = komorebi * mix(0.30, 0.28, uDark);
        float glowAlpha = horizonGlow * mix(0.14, 0.12, uDark);
        float mistAlpha = mistDensity * mix(0.24, 0.28, uDark);
        float warmAlpha = pointerWarmth * mix(0.20, 0.19, uDark);
        float pulseAlpha = clickBloom * mix(0.36, 0.34, uDark);

        float totalAlpha = clamp((beamAlpha + glowAlpha + mistAlpha + warmAlpha + pulseAlpha) * uReveal, 0.0, 0.56);

        vec3 colorSum =
          beamCol * (beamAlpha + glowAlpha) +
          mistCol * mistAlpha +
          warmCol * (warmAlpha + pulseAlpha);
        float weightSum = max(0.0001, beamAlpha + glowAlpha + mistAlpha + warmAlpha + pulseAlpha);
        vec3 finalCol = colorSum / weightSum;

        gl_FragColor = vec4(finalCol, totalAlpha);
      }
    `,
  });

  const mesh = new Mesh(geometry, material);
  scene.add(mesh);

  const resize = (width: number, height: number) => {
    uniforms.uAspect.value = width / Math.max(1, height);
  };

  const triggerLightPulse = (uvX: number, uvY: number) => {
    uniforms.uClickPos.value.set(
      MathUtils.clamp(uvX, 0.05, 0.95),
      MathUtils.clamp(uvY, 0.05, 0.95),
    );
    uniforms.uClickAge.value = 0;
  };

  const update = (
    dt: number,
    elapsed: number,
    pointerUvX: number,
    pointerUvY: number,
    pointerActive: boolean,
  ) => {
    uniforms.uTime.value = elapsed;

    reveal += (1 - reveal) * (1 - Math.exp(-dt * 2.4));
    uniforms.uReveal.value = reveal;

    const ptrLerp = 1 - Math.exp(-dt * 4.5);
    if (pointerActive) {
      smoothPointer.x += (MathUtils.clamp(pointerUvX, 0.05, 0.95) - smoothPointer.x) * ptrLerp;
      smoothPointer.y += (MathUtils.clamp(pointerUvY, 0.05, 0.95) - smoothPointer.y) * ptrLerp;
    }

    const strengthTarget = pointerActive ? 1 : 0;
    pointerStrength += (strengthTarget - pointerStrength) * (1 - Math.exp(-dt * 3.8));
    uniforms.uPointerStrength.value = pointerStrength;

    if (uniforms.uClickAge.value < 5) {
      uniforms.uClickAge.value += dt;
    }
  };

  const setTheme = (isDark: boolean) => {
    uniforms.uDark.value = isDark ? 1.0 : 0.0;
  };

  const dispose = () => {
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
  };

  return { triggerLightPulse, update, resize, setTheme, dispose };
}
