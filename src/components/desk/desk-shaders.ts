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
  st.y += time * (0.24 + colRand * 0.20) + colRand * 7.0;
  vec2 cellId = floor(st);
  vec2 f = fract(st) - 0.5;
  float n = h21(cellId + grid.y * 13.0);

  float cycle = fract(time * (0.15 + n * 0.13) + n * 6.283);
  float dropY = 0.42 - cycle * 0.84 - sin(cycle * 6.283) * 0.035;
  float wiggle = sin(uv.y * 18.0 + colId * 3.1 + n * 6.28) * 0.12;
  vec2 d = f - vec2(wiggle, dropY);
  d.x *= grid.y / grid.x;

  // Sharper optical droplet silhouette + crisp lens highlight
  float bead = 1.0 - smoothstep(0.018, 0.068, length(d));
  float glint = 1.0 - smoothstep(0.008, 0.042, length(d - vec2(-0.014, -0.020)));

  float above = step(dropY, f.y);
  float trailFade = 1.0 - smoothstep(0.0, 0.42, f.y - dropY);
  float trail = (1.0 - smoothstep(0.006, 0.028, abs(d.x))) * above * trailFade * 0.42;
  float dropMask = step(0.34, n);
  return vec3(bead, trail, glint) * dropMask;
}

void main() {
  vec3 l1 = rainLayer(vUv, uTime * 1.08, vec2(15.0, 5.5));
  vec3 l2 = rainLayer(vUv + vec2(0.37, 0.19), uTime * 0.76, vec2(26.0, 10.0));

  vec2 microGrid = vUv * vec2(52.0, 34.0);
  vec2 mId = floor(microGrid);
  vec2 mF = fract(microGrid) - 0.5;
  float mSeed = h21(mId);
  float micro = (1.0 - smoothstep(0.035, 0.14, length(mF - (vec2(mSeed, fract(mSeed * 19.3)) - 0.5) * 0.45)))
    * step(0.68, mSeed);

  // Subtle top/side corner condensation only — keep lower sill band crisp and unobstructed!
  float cornerDist = length((vUv - vec2(0.5, 0.46)) * vec2(1.0, 1.15));
  float edgeMist = smoothstep(0.34, 0.78, cornerDist) * smoothstep(0.06, 0.24, vUv.y);

  float rainBeads = clamp(l1.x + l2.x * 0.75 + micro * 0.30, 0.0, 1.0) * uRain;
  float rainTrails = clamp(l1.y + l2.y * 0.68, 0.0, 1.0) * uRain;
  float rainGlint = clamp(l1.z + l2.z * 0.85 + micro * 0.28, 0.0, 1.0) * uRain;

  // Optical droplet lens refraction: warm tungsten rim + cool moon top caustic
  float lensCaustic = smoothstep(0.24, 0.90, rainBeads) * (1.0 - rainGlint * 0.35);
  vec3 warmCaustic = vec3(1.0, 0.78, 0.48) * smoothstep(0.60, 0.14, vUv.x) * lensCaustic * 0.34;
  vec3 moonCaustic = vec3(0.68, 0.88, 1.0) * smoothstep(0.30, 0.85, vUv.y) * rainGlint * 0.62;

  vec3 nightTint = vec3(0.062, 0.092, 0.118);
  vec3 beadColor = mix(vec3(0.64, 0.80, 0.94), vec3(1.0, 0.84, 0.60), 0.30);
  vec3 nightCol = mix(nightTint, beadColor, clamp(rainBeads * 0.50 + rainGlint * 0.90, 0.0, 1.0)) + warmCaustic + moonCaustic;
  float nightAlpha = 0.045 + edgeMist * 0.11 * (0.35 + 0.65 * uRain) + rainTrails * 0.11 + rainBeads * 0.20 + rainGlint * 0.32;

  // Crisp clear daytime architectural glass (no milky haze washing out outdoor bamboo or sill)
  float sheen = smoothstep(0.32, 0.92, sin((vUv.x * 0.85 + vUv.y * 0.42) * 3.14159));
  vec3 dayCol = mix(vec3(0.92, 0.95, 0.94), vec3(1.0, 1.0, 0.99), clamp(sheen * 0.45 + rainGlint * 0.65, 0.0, 1.0));
  float dayAlpha = 0.018 + sheen * 0.022 + edgeMist * 0.018 + rainBeads * 0.08 + rainTrails * 0.05 + rainGlint * 0.16;

  vec3 col = mix(dayCol, nightCol, uDark);
  float alpha = mix(dayAlpha, nightAlpha, uDark);
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.56));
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
uniform float uRain;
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
  float nightStrength = mix(0.036, 0.016, uRain);
  float strength = mix(0.072, nightStrength, uDark);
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
  float t = uTime * (0.20 + aSeed * 0.14) + aSeed * 6.2831;
  pos.x += sin(t * 0.85 + aSeed * 9.0) * 0.028;
  pos.y += mod(uTime * (0.009 + aSeed * 0.009) + aSeed * 0.42, 0.42) - 0.21;
  pos.z += cos(t * 0.65 + aSeed * 5.0) * 0.018;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = clamp(aSize * (96.0 / max(0.45, -mvPosition.z)), 1.4, 3.6);
  vAlpha = 0.30 + 0.70 * (0.5 + 0.5 * sin(uTime * (0.7 + aSeed * 1.2) + aSeed * 21.0));
  gl_Position = projectionMatrix * mvPosition;
}
`;

const DUST_FRAG = /* glsl */ `
uniform float uDark;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float glow = 1.0 - smoothstep(0.12, 0.5, d);
  glow *= glow;
  vec3 col = mix(vec3(0.94, 0.88, 0.74), vec3(1.0, 0.84, 0.60), uDark);
  float baseOpacity = mix(0.05, 0.13, uDark);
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
      uRain: { value: initialDark ? 1 : 0 },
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
  const count = 26;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (hash(i * 11 + 1) - 0.5) * 1.04;
    positions[i * 3 + 1] = 0.36 + hash(i * 19 + 3) * 0.40;
    positions[i * 3 + 2] = -0.30 + hash(i * 29 + 5) * 0.25;
    seeds[i] = hash(i * 37 + 7);
    sizes[i] = 1.1 + hash(i * 47 + 9) * 1.6;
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
 * Ideal for Washi paper lanterns, emerald banker's glass shades, succulent tips, and backlit bamboo leaves.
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
 * Injects Dual-State Cycles Indirect-Only GI Lightmaps (UV1) + Dynamic Lamp Bounce Gate (`uLampBlend`)
 * + Multiplicative Cycles Contact Ambient Occlusion (`aoMap` on UV1).
 * Eliminates lamp-off ghost glow and prevents additive lightmap white clipping on Three.js r188.
 */
export function applyDualLightmapPatch(
  mat: MeshStandardMaterial,
  nightMap: Texture,
  dayMap: Texture,
  darkBlendUniform: { value: number },
  lampMap?: Texture | null,
  lampBlendUniform?: { value: number },
  aoMap?: Texture | null,
): void {
  nightMap.channel = 1;
  dayMap.channel = 1;
  mat.lightMap = nightMap;
  mat.lightMapIntensity = 0.44;

  if (aoMap) {
    aoMap.channel = 1;
    mat.aoMap = aoMap;
    mat.aoMapIntensity = 0.86;
  }

  if (lampMap) {
    lampMap.channel = 1;
  }

  const lampUniform = lampBlendUniform ?? { value: 1 };
  const hasLampMap = Boolean(lampMap);

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uDayLightMap = { value: dayMap };
    shader.uniforms.uDarkBlend = darkBlendUniform;
    shader.uniforms.uLampBlend = lampUniform;
    if (lampMap) {
      shader.uniforms.uLampLightMap = { value: lampMap };
    }
    const header = hasLampMap
      ? `uniform sampler2D uDayLightMap;\nuniform sampler2D uLampLightMap;\nuniform float uDarkBlend;\nuniform float uLampBlend;\n`
      : `uniform sampler2D uDayLightMap;\nuniform float uDarkBlend;\n`;
    const body = hasLampMap
      ? `vec4 nightLm = texture2D( lightMap, vLightMapUv );
         vec4 dayLm = texture2D( uDayLightMap, vLightMapUv );
         vec4 lampLm = texture2D( uLampLightMap, vLightMapUv );
         vec4 lightMapTexel = mix( dayLm, nightLm, uDarkBlend ) + lampLm * uLampBlend * 0.72;`
      : `vec4 nightLm = texture2D( lightMap, vLightMapUv );
         vec4 dayLm = texture2D( uDayLightMap, vLightMapUv );
         vec4 lightMapTexel = mix( dayLm, nightLm, uDarkBlend );`;

    shader.fragmentShader =
      header +
      shader.fragmentShader.replace(
        "vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );",
        body,
      );
  };
  mat.customProgramCacheKey = () => (hasLampMap ? "desk-dual-uv1-lightmap-v7-lamp" : "desk-dual-uv1-lightmap-v7");
  mat.needsUpdate = true;
}
