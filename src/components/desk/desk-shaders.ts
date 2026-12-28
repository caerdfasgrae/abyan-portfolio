import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  type MeshStandardMaterial,
  Points,
  ShaderMaterial,
  type Texture,
} from "three";
import type { ResourceTracker } from "./desk-procedural-props";

const BASIC_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const RAIN_GLASS_FRAG = /* glsl */ `
uniform float uTime;
uniform float uDark;
uniform float uRain;
varying vec2 vUv;

float h21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 rainLayer(vec2 uv, float time, vec2 grid) {
  vec2 st = uv * grid;
  float colId = floor(st.x);
  float colRand = h21(vec2(colId, grid.x));
  st.y += time * (0.22 + colRand * 0.18) + colRand * 7.0;
  vec2 cellId = floor(st);
  vec2 f = fract(st) - 0.5;
  float n = h21(cellId + grid.y * 13.0);

  float cycle = fract(time * (0.14 + n * 0.12) + n * 6.283);
  float dropY = 0.42 - cycle * 0.84 - sin(cycle * 6.283) * 0.04;
  float wiggle = sin(uv.y * 16.0 + colId * 3.1 + n * 6.28) * 0.14;
  vec2 d = f - vec2(wiggle, dropY);
  d.x *= grid.y / grid.x;

  float bead = 1.0 - smoothstep(0.025, 0.085, length(d));
  float glint = 1.0 - smoothstep(0.012, 0.06, length(d - vec2(-0.015, -0.022)));

  float above = step(dropY, f.y);
  float trailFade = 1.0 - smoothstep(0.0, 0.45, f.y - dropY);
  float trail = (1.0 - smoothstep(0.008, 0.036, abs(d.x))) * above * trailFade * 0.45;
  float dropMask = step(0.32, n);
  return vec3(bead, trail, glint) * dropMask;
}

void main() {
  vec3 l1 = rainLayer(vUv, uTime * 1.05, vec2(14.0, 5.0));
  vec3 l2 = rainLayer(vUv + vec2(0.37, 0.19), uTime * 0.72, vec2(24.0, 9.0));

  vec2 microGrid = vUv * vec2(46.0, 30.0);
  vec2 mId = floor(microGrid);
  vec2 mF = fract(microGrid) - 0.5;
  float mSeed = h21(mId);
  float micro = (1.0 - smoothstep(0.05, 0.18, length(mF - (vec2(mSeed, fract(mSeed * 19.3)) - 0.5) * 0.45)))
    * step(0.66, mSeed);

  float edgeMist = smoothstep(0.24, 0.76, length(vUv - 0.5));
  float rainBeads = clamp(l1.x + l2.x * 0.75 + micro * 0.35, 0.0, 1.0) * uRain;
  float rainTrails = clamp(l1.y + l2.y * 0.7, 0.0, 1.0) * uRain;
  float rainGlint = clamp(l1.z + l2.z * 0.8 + micro * 0.25, 0.0, 1.0) * uRain;
  // Cheap optical droplet lens refraction: warm tungsten bottom rim + cool moon top caustic
  float lensCaustic = smoothstep(0.22, 0.88, rainBeads) * (1.0 - rainGlint * 0.4);
  vec3 warmCaustic = vec3(1.0, 0.78, 0.48) * smoothstep(0.62, 0.12, vUv.x) * lensCaustic * 0.38;
  vec3 moonCaustic = vec3(0.64, 0.84, 1.0) * smoothstep(0.32, 0.82, vUv.y) * rainGlint * 0.55;

  vec3 nightTint = vec3(0.068, 0.098, 0.124);
  vec3 beadColor = mix(vec3(0.62, 0.78, 0.92), vec3(1.0, 0.82, 0.58), 0.32);
  vec3 nightCol = mix(nightTint, beadColor, clamp(rainBeads * 0.52 + rainGlint * 0.85, 0.0, 1.0)) + warmCaustic + moonCaustic;
  float nightAlpha = 0.065 + edgeMist * 0.14 * (0.45 + 0.55 * uRain) + rainTrails * 0.13 + rainBeads * 0.22 + rainGlint * 0.28;

  float sheen = smoothstep(0.2, 0.9, sin((vUv.x * 0.9 + vUv.y * 0.45) * 3.14159));
  vec3 dayCol = mix(vec3(0.91, 0.92, 0.90), vec3(0.96, 0.97, 0.96), sheen * 0.55);
  float dayAlpha = 0.045 + sheen * 0.04 + edgeMist * 0.04 + rainBeads * 0.10 + rainTrails * 0.06;

  vec3 col = mix(dayCol, nightCol, uDark);
  float alpha = mix(dayAlpha, nightAlpha, uDark);
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.62));
}
`;

const SKY_BACKDROP_FRAG = /* glsl */ `
uniform float uTime;
uniform float uDark;
varying vec2 vUv;

float h21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

void main() {
  const float ASPECT = 1.913;
  float y = clamp((vUv.y - 0.42) / 0.28, 0.0, 1.0);

  vec3 nightHorizon = vec3(0.11, 0.24, 0.27);
  vec3 nightMid = vec3(0.055, 0.135, 0.205);
  vec3 nightZenith = vec3(0.022, 0.052, 0.102);
  vec3 nightSky = mix(nightHorizon, nightMid, smoothstep(0.0, 0.46, y));
  nightSky = mix(nightSky, nightZenith, smoothstep(0.40, 1.0, y));

  vec2 moonPos = vec2(0.561, 0.552);
  vec2 dm = (vUv - moonPos) * vec2(ASPECT, 1.0);
  float dMoon = length(dm);
  float moonOuter = 1.0 - smoothstep(0.050, 0.056, dMoon);
  float moonCut = 1.0 - smoothstep(0.043, 0.049, length(dm - vec2(-0.022, 0.015)));
  float crescent = clamp(moonOuter - moonCut, 0.0, 1.0);
  float moonHalo = exp(-dMoon * 6.4) * 0.44 + exp(-dMoon * 2.2) * 0.16;
  nightSky += vec3(0.54, 0.78, 0.84) * moonHalo;
  nightSky = mix(nightSky, vec3(1.0, 0.96, 0.85), crescent);

  vec2 starUv = vUv * vec2(74.0, 38.0);
  vec2 sId = floor(starUv);
  vec2 sF = fract(starUv) - 0.5;
  float sSeed = h21(sId);
  vec2 sOff = (vec2(sSeed, fract(sSeed * 31.7)) - 0.5) * 0.65;
  float starDot = (1.0 - smoothstep(0.02, 0.13, length(sF - sOff))) * step(0.82, sSeed);
  float twinkle = 0.52 + 0.48 * sin(uTime * (1.1 + sSeed * 2.6) + sSeed * 42.0);
  float starMask = smoothstep(0.45, 0.54, vUv.y) * smoothstep(0.06, 0.14, dMoon);
  nightSky += vec3(0.84, 0.94, 1.0) * starDot * twinkle * starMask * 0.95;

  float cloud = sin(vUv.x * 9.0 + uTime * 0.04) * cos(vUv.y * 14.0 - 0.5) * 0.5 + 0.5;
  nightSky += vec3(0.05, 0.11, 0.13) * cloud * smoothstep(0.35, 0.70, vUv.y) * 0.24;

  vec3 dayHorizon = vec3(0.97, 0.84, 0.69);
  vec3 dayMid = vec3(0.91, 0.90, 0.84);
  vec3 dayZenith = vec3(0.58, 0.75, 0.80);
  vec3 daySky = mix(dayHorizon, dayMid, smoothstep(0.0, 0.42, y));
  daySky = mix(daySky, dayZenith, smoothstep(0.38, 1.0, y));

  vec2 sunPos = vec2(0.555, 0.525);
  float dSun = length((vUv - sunPos) * vec2(ASPECT, 1.0));
  daySky += vec3(1.0, 0.91, 0.72) * (exp(-dSun * 3.4) * 0.46 + exp(-dSun * 1.4) * 0.14);
  daySky += vec3(1.0, 0.96, 0.88) * cloud * 0.05;

  gl_FragColor = vec4(mix(daySky, nightSky, uDark), 1.0);
}
`;

const VOLUMETRIC_SHAFT_FRAG = /* glsl */ `
uniform float uTime;
uniform float uDark;
varying vec2 vUv;

void main() {
  float edgeX = smoothstep(0.0, 0.30, vUv.x) * (1.0 - smoothstep(0.70, 1.0, vUv.x));
  float edgeY = smoothstep(0.0, 0.42, vUv.y) * (1.0 - smoothstep(0.80, 1.0, vUv.y));
  float rays = 0.68
    + 0.20 * sin(vUv.x * 13.0 + uTime * 0.24)
    + 0.12 * sin(vUv.x * 23.0 - uTime * 0.17 + vUv.y * 3.0);
  float shimmer = 0.88 + 0.12 * sin(uTime * 0.45 + vUv.y * 5.0);

  vec3 dayBeam = vec3(1.0, 0.90, 0.70);
  vec3 nightBeam = vec3(0.52, 0.78, 0.86);
  vec3 col = mix(dayBeam, nightBeam, uDark);
  float strength = mix(0.088, 0.052, uDark);
  float alpha = edgeX * edgeY * rays * shimmer * strength;
  gl_FragColor = vec4(col, alpha);
}
`;

const DUST_VERT = /* glsl */ `
uniform float uTime;
attribute float aSeed;
attribute float aSize;
varying float vAlpha;

void main() {
  vec3 pos = position;
  float t = uTime * (0.22 + aSeed * 0.18) + aSeed * 6.2831;
  pos.x += sin(t * 0.9 + aSeed * 9.0) * 0.045;
  pos.y += mod(uTime * (0.012 + aSeed * 0.012) + aSeed * 0.8, 0.72) - 0.36;
  pos.z += cos(t * 0.75 + aSeed * 5.0) * 0.035;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = clamp(aSize * (150.0 / max(0.35, -mvPosition.z)), 2.2, 8.5);
  vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.8 + aSeed * 1.4) + aSeed * 21.0));
  gl_Position = projectionMatrix * mvPosition;
}
`;

const DUST_FRAG = /* glsl */ `
uniform float uDark;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float glow = 1.0 - smoothstep(0.08, 0.5, d);
  glow *= glow;
  vec3 col = mix(vec3(0.94, 0.88, 0.74), vec3(1.0, 0.84, 0.60), uDark);
  float baseOpacity = mix(0.11, 0.30, uDark);
  gl_FragColor = vec4(col, glow * vAlpha * baseOpacity);
}
`;

function hash(n: number): number {
  const x = Math.sin(n * 91.3 + 17.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createWindowRainGlassMaterial(initialDark: boolean): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDark: { value: initialDark ? 1 : 0 },
      uRain: { value: initialDark ? 1 : 0 },
    },
    vertexShader: BASIC_VERT,
    fragmentShader: RAIN_GLASS_FRAG,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
}

export function createSkyBackdropMaterial(initialDark: boolean): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDark: { value: initialDark ? 1 : 0 },
    },
    vertexShader: BASIC_VERT,
    fragmentShader: SKY_BACKDROP_FRAG,
    depthWrite: false,
    side: DoubleSide,
  });
}

export function createVolumetricShaftMaterial(initialDark: boolean): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDark: { value: initialDark ? 1 : 0 },
    },
    vertexShader: BASIC_VERT,
    fragmentShader: VOLUMETRIC_SHAFT_FRAG,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
  });
}

export function createDustMotesSystem(
  t: ResourceTracker,
  initialDark: boolean,
): { points: Points; material: ShaderMaterial } {
  const count = 56;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (hash(i * 11 + 1) - 0.5) * 1.38;
    positions[i * 3 + 1] = 0.24 + hash(i * 19 + 3) * 0.56;
    positions[i * 3 + 2] = -0.28 + hash(i * 29 + 5) * 0.68;
    seeds[i] = hash(i * 37 + 7);
    sizes[i] = 1.6 + hash(i * 47 + 9) * 2.2;
  }

  const geo = t.geo(new BufferGeometry());
  geo.setAttribute("position", new BufferAttribute(positions, 3));
  geo.setAttribute("aSeed", new BufferAttribute(seeds, 1));
  geo.setAttribute("aSize", new BufferAttribute(sizes, 1));

  const material = t.mat(
    new ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDark: { value: initialDark ? 1 : 0 },
      },
      vertexShader: DUST_VERT,
      fragmentShader: DUST_FRAG,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );

  const points = new Points(geo, material);
  points.name = "STUDIO_DUST_MOTES";
  points.raycast = () => {};
  return { points, material };
}

/**
 * Cheap Real-Time Fake Subsurface Scattering / Backlit Translucency patch (<0.1ms GPU).
 * Ideal for Washi paper lanterns, emerald banker's glass shades, and backlit bamboo leaves.
 */
export function applyFakeTranslucencyPatch(
  mat: MeshStandardMaterial,
  glowHex: number,
  strength: { value: number },
): void {
  const glowColor = new Color(glowHex);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSssColor = { value: glowColor };
    shader.uniforms.uSssStrength = strength;
    shader.fragmentShader =
      `uniform vec3 uSssColor;\nuniform float uSssStrength;\n` +
      shader.fragmentShader.replace(
        "#include <dithering_fragment>",
        `
        vec3 sssView = normalize(vViewPosition);
        float sssRim = pow(1.0 - abs(dot(normalize(normal), sssView)), 1.65);
        gl_FragColor.rgb += uSssColor * (0.22 + 0.78 * sssRim) * uSssStrength;
        #include <dithering_fragment>
        `,
      );
  };
  mat.customProgramCacheKey = () => `desk-sss-${glowHex.toString(16)}`;
  mat.needsUpdate = true;
}

/**
 * Injects Dual-State Baked GI + Contact AO Lightmaps (UV1) with smooth Midnight <-> Morning crossfade.
 * Uses Three.js r188 `lightMap` / `uv1` convention with zero real-time shadow recalculation overhead.
 */
export function applyDualLightmapPatch(
  mat: MeshStandardMaterial,
  nightMap: Texture,
  dayMap: Texture,
  darkBlendUniform: { value: number },
): void {
  nightMap.channel = 1;
  dayMap.channel = 1;
  mat.lightMap = nightMap;
  mat.lightMapIntensity = 1.0;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uDayLightMap = { value: dayMap };
    shader.uniforms.uDarkBlend = darkBlendUniform;
    shader.fragmentShader =
      `uniform sampler2D uDayLightMap;\nuniform float uDarkBlend;\n` +
      shader.fragmentShader.replace(
        "vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );",
        `vec4 nightLm = texture2D( lightMap, vLightMapUv );
         vec4 dayLm = texture2D( uDayLightMap, vLightMapUv );
         vec4 lightMapTexel = mix( dayLm, nightLm, uDarkBlend );`,
      );
  };
  mat.customProgramCacheKey = () => "desk-dual-uv1-lightmap-v6";
  mat.needsUpdate = true;
}
