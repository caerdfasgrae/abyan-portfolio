import * as THREE from "three";

export interface HeroLivingCanvas {
  triggerRipple: (uvX: number, uvY: number) => void;
  update: (
    dt: number,
    elapsed: number,
    pointerUvX: number,
    pointerUvY: number,
    pointerActive: boolean,
    pointerVelX: number,
    pointerVelY: number,
    scrollProgress: number,
  ) => void;
  resize: (width: number, height: number) => void;
  setTheme: (isDark: boolean) => void;
  dispose: () => void;
}

const TRAIL_LEN = 10;
const PLANE_Z = -2.4;
const CAM_Z = 8.6;
const FOV_RAD = THREE.MathUtils.degToRad(40);
const IMG_ASPECT = 1344 / 756;

/**
 * Unified GPU Living Landscape Shader for the Hero section.
 * - Samples matcha-valley.webp directly as sampler2D uTexture with exact CSS object-cover UV math
 * - Applies Maxime Heckel / Codrops optical dew-lens refraction + micro chromatic dispersion + click shockwave
 * - Projects dramatic yet natural Komorebi morning sunbeams & saturation boost under the cursor
 * - Renders Inigo Quilez two-stage Domain-Warped FBM Valley Mist anchored to the tea-valley basin (y=0.30..0.74)
 */
export function createHeroLivingCanvas(
  scene: THREE.Scene,
  initialWidth: number,
  initialHeight: number,
  initialDark: boolean,
): HeroLivingCanvas {
  const trail = Array.from({ length: TRAIL_LEN }, () => new THREE.Vector3(-2, -2, 0));
  let trailCursor = 0;
  let trailTimer = 0;
  let textureReadyTarget = 0;
  let disposed = false;

  // 1x1 neutral fallback texture until matcha-valley.webp finishes uploading to GPU
  const fallbackData = new Uint8Array([244, 246, 241, 255]);
  const fallbackTex = new THREE.DataTexture(fallbackData, 1, 1);
  fallbackTex.needsUpdate = true;

  let loadedTexture: THREE.Texture | null = null;
  const loader = new THREE.TextureLoader();
  loader.load(
    "/scenes/matcha-valley.webp",
    (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.needsUpdate = true;
      loadedTexture = tex;
      uniforms.uTexture.value = tex;
      textureReadyTarget = 1;
    },
    undefined,
    () => {
      // Keep graceful SSR <img> backdrop if texture load fails
      textureReadyTarget = 0;
    },
  );

  const uniforms = {
    uTexture: { value: fallbackTex as THREE.Texture },
    uTexReady: { value: 0 },
    uTime: { value: 0 },
    uAspect: { value: initialWidth / Math.max(1, initialHeight) },
    uImgAspect: { value: IMG_ASPECT },
    uDark: { value: initialDark ? 1.0 : 0.0 },
    uScroll: { value: 0 },
    uPointer: { value: new THREE.Vector2(0.68, 0.55) },
    uPointerActive: { value: 0 },
    uPointerVel: { value: new THREE.Vector2(0, 0) },
    uClickPos: { value: new THREE.Vector2(-2, -2) },
    uClickAge: { value: 99 },
    uTrail: { value: trail },
  };

  const geometry = new THREE.PlaneGeometry(1, 1, 1, 1);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexture;
      uniform float uTexReady;
      uniform float uTime;
      uniform float uAspect;
      uniform float uImgAspect;
      uniform float uDark;
      uniform float uScroll;
      uniform vec2 uPointer;
      uniform float uPointerActive;
      uniform vec2 uPointerVel;
      uniform vec2 uClickPos;
      uniform float uClickAge;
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
        float amp = 0.52;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += amp * noise(p);
          p = rot * p * 2.04 + vec2(1.7, 9.2);
          amp *= 0.50;
        }
        return v;
      }

      // Exact CSS object-fit: cover UV mapping
      vec2 coverUv(vec2 uv, float viewAspect, float imgAspect) {
        vec2 c = uv - 0.5;
        if (viewAspect > imgAspect) {
          c.y *= imgAspect / viewAspect;
        } else {
          c.x *= viewAspect / imgAspect;
        }
        return clamp(c + 0.5, 0.002, 0.998);
      }

      vec3 adjustSaturation(vec3 col, float sat) {
        float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
        return mix(vec3(luma), col, sat);
      }

      void main() {
        if (uTexReady < 0.01) discard;

        vec2 uv = vUv;
        vec2 aspectScale = vec2(uAspect, 1.0);

        // 1. Unified cursor trail field + velocity-driven liquid dew refraction
        float trailField = 0.0;
        vec2 disp = vec2(0.0);

        for (int i = 0; i < ${TRAIL_LEN}; i++) {
          vec3 pt = uTrail[i];
          if (pt.z > 0.01) {
            vec2 diff = (uv - pt.xy) * aspectScale;
            float d = length(diff);
            float rad = 0.27 + 0.06 * pt.z;
            float influence = smoothstep(rad, 0.0, d) * pt.z;
            trailField = max(trailField, influence);
            if (d > 0.001 && d < rad) {
              float wave = sin(d * 28.0 - uTime * 4.2) * 0.5 + 0.5;
              vec2 dir = diff / d;
              disp += dir * influence * (0.009 + 0.007 * wave) * vec2(1.0 / max(0.5, uAspect), 1.0);
            }
          }
        }

        // Velocity wake drag along cursor motion
        vec2 pDiff = (uv - uPointer) * aspectScale;
        float pDist = length(pDiff);
        float pointerHalo = smoothstep(0.36, 0.0, pDist) * uPointerActive;
        disp -= uPointerVel * pointerHalo * 0.0065;

        // 2. Dramatic Click Ripple Shockwave expanding across the tea hills
        float clickWave = 0.0;
        if (uClickAge < 2.2) {
          vec2 cDiff = (uv - uClickPos) * aspectScale;
          float cDist = length(cDiff);
          float ringRadius = uClickAge * 0.62;
          float ringBand = exp(-pow((cDist - ringRadius) * 14.0, 2.0));
          float ringDecay = exp(-uClickAge * 1.45);
          clickWave = ringBand * ringDecay;
          if (cDist > 0.001) {
            disp += (cDiff / cDist) * clickWave * 0.028 * vec2(1.0 / max(0.5, uAspect), 1.0);
          }
        }

        // 3. Sample matcha-valley.webp with optical refraction + micro chromatic dispersion (Maxime Heckel)
        vec2 baseUv = coverUv(uv, uAspect, uImgAspect);
        vec2 warpedUv = clamp(baseUv + disp, 0.002, 0.998);
        float chromaStrength = (trailField * 0.0014 + clickWave * 0.0028);
        vec2 chromaOffset = normalize(disp + vec2(0.0001)) * chromaStrength;

        float rCh = texture2D(uTexture, clamp(warpedUv + chromaOffset, 0.002, 0.998)).r;
        float gCh = texture2D(uTexture, warpedUv).g;
        float bCh = texture2D(uTexture, clamp(warpedUv - chromaOffset, 0.002, 0.998)).b;
        vec3 sceneCol = vec3(rCh, gCh, bCh);

        // Apply subtle dark-mode mood grading to the photo itself
        vec3 darkGraded = adjustSaturation(sceneCol, 0.88) * vec3(0.42, 0.54, 0.50);
        sceneCol = mix(sceneCol, darkGraded, uDark);

        // 4. Dramatic Komorebi Sunbeam & Diagonal Sun-Shafts illuminating the tea terraces under cursor
        vec2 sunOrigin = vec2(0.76, 0.78);
        vec2 rayDir = normalize((uPointer - sunOrigin) * aspectScale + vec2(0.0001));
        vec2 fragFromSun = (uv - sunOrigin) * aspectScale;
        float proj = dot(fragFromSun, rayDir);
        float perp = length(fragFromSun - rayDir * max(0.0, proj));
        float sunShaft = smoothstep(0.26, 0.0, perp) * smoothstep(0.0, 0.25, proj) * smoothstep(1.35, 0.15, proj) * uPointerActive;

        float lightEnergy = clamp(pointerHalo * 0.95 + trailField * 0.55 + sunShaft * 0.45 + clickWave * 0.85, 0.0, 1.35);

        // Boost chlorophyll vibrance + golden Komorebi sunlight (Light) or moonlit matcha luminescence (Dark)
        sceneCol = adjustSaturation(sceneCol, 1.0 + lightEnergy * 0.52);
        vec3 sunTint = mix(vec3(1.00, 0.94, 0.78), vec3(0.48, 0.88, 0.66), uDark);
        sceneCol += sunTint * (pointerHalo * 0.19 + sunShaft * 0.11 + clickWave * 0.22);
        sceneCol *= (1.0 + lightEnergy * mix(0.14, 0.28, uDark));

        // 5. Inigo Quilez Two-Stage Domain-Warped Valley Mist (anchored to valley basin y=0.28..0.76)
        vec2 p = vec2(uv.x * uAspect * 1.65, uv.y * 2.15) - disp * 8.0;
        vec2 q = vec2(
          fbm(p + vec2(uTime * 0.045, -uTime * 0.015)),
          fbm(p + vec2(5.2, 1.3) + vec2(-uTime * 0.032, uTime * 0.018))
        );
        vec2 r = vec2(
          fbm(p + 3.2 * q + vec2(1.7, 9.2) + vec2(uTime * 0.055, 0.0)),
          fbm(p + 3.2 * q + vec2(8.3, 2.8) + vec2(-uTime * 0.04, uTime * 0.02))
        );
        float mistF = fbm(p + 2.8 * r);

        // Valley topography mask: thick curling mist settles in the mid-valley basin, lighter over foreground tea rows
        float valleyBand = smoothstep(0.14, 0.44, uv.y) * smoothstep(0.95, 0.58, uv.y);
        float upperHaze = smoothstep(0.55, 1.0, uv.y) * 0.35;
        float mistDensity = smoothstep(0.26, 0.82, mistF) * (valleyBand * 0.92 + upperHaze + 0.10);

        // Part the valley mist dramatically along cursor trail & click shockwave
        float textColumn = smoothstep(0.64, 0.12, uv.x);
        float mistParting = clamp((trailField * 0.92 + pointerHalo * 0.65 + clickWave * 0.85) * mix(1.0, 0.48, textColumn), 0.0, 0.96);
        mistDensity *= (1.0 - mistParting);

        // Shade mist with internal q & r vectors (Inigo Quilez coloring technique: cool shadow vs sunlit ridge)
        vec3 mistShadow = mix(vec3(0.86, 0.91, 0.88), vec3(0.05, 0.10, 0.095), uDark);
        vec3 mistHighlight = mix(vec3(0.98, 0.97, 0.93), vec3(0.16, 0.28, 0.25), uDark);
        vec3 mistColor = mix(mistShadow, mistHighlight, clamp(r.y * 1.15 + q.x * 0.25, 0.0, 1.0));
        // Warm golden scattering along the parted mist boundary
        float mistEdge = smoothstep(0.12, 0.46, trailField) * (1.0 - smoothstep(0.46, 0.88, trailField)) * (0.4 + 0.6 * mistF);
        mistColor = mix(mistColor, sunTint, clamp(mistEdge * 0.55, 0.0, 0.55));

        float mistAlpha = clamp(mistDensity * mix(0.62, 0.58, uDark), 0.0, 0.68);
        vec3 composed = mix(sceneCol, mistColor, mistAlpha);

        // 6. Left-column AAA typography readability veil (protects headline & bio contrast in both themes)
        vec3 canvasBg = mix(vec3(0.957, 0.965, 0.945), vec3(0.055, 0.102, 0.098), uDark);
        float leftVeil = smoothstep(0.76, 0.04, uv.x) * mix(0.74, 0.72, uDark);
        float topVeil = smoothstep(0.45, 1.0, uv.y) * mix(0.32, 0.28, uDark);
        float safetyAlpha = clamp(max(leftVeil, topVeil) * (1.0 - pointerHalo * 0.18), 0.0, 0.78);
        composed = mix(composed, canvasBg, safetyAlpha);

        gl_FragColor = vec4(composed, uTexReady * (1.0 - clamp(uScroll * 0.15, 0.0, 0.15)));
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0, PLANE_Z);
  mesh.renderOrder = -3;
  scene.add(mesh);

  const resize = (width: number, height: number) => {
    const aspect = width / Math.max(1, height);
    const dist = CAM_Z - PLANE_Z;
    const frustumH = 2 * dist * Math.tan(FOV_RAD * 0.5) * 1.04;
    const frustumW = frustumH * aspect;
    mesh.scale.set(frustumW, frustumH, 1);
    uniforms.uAspect.value = aspect;
  };
  resize(initialWidth, initialHeight);

  const triggerRipple = (uvX: number, uvY: number) => {
    uniforms.uClickPos.value.set(uvX, uvY);
    uniforms.uClickAge.value = 0;
  };

  const update = (
    dt: number,
    elapsed: number,
    pointerUvX: number,
    pointerUvY: number,
    pointerActive: boolean,
    pointerVelX: number,
    pointerVelY: number,
    scrollProgress: number,
  ) => {
    uniforms.uTime.value = elapsed;
    uniforms.uScroll.value = scrollProgress;
    uniforms.uTexReady.value += (textureReadyTarget - uniforms.uTexReady.value) * Math.min(1, dt * 6);
    uniforms.uPointer.value.set(pointerUvX, pointerUvY);
    uniforms.uPointerActive.value += ((pointerActive ? 1 : 0) - uniforms.uPointerActive.value) * Math.min(1, dt * 7);
    uniforms.uPointerVel.value.set(pointerVelX, -pointerVelY);

    if (uniforms.uClickAge.value < 5) {
      uniforms.uClickAge.value += dt;
    }

    const decay = Math.exp(-dt * 1.05);
    for (let i = 0; i < TRAIL_LEN; i++) {
      trail[i]!.z *= decay;
    }

    if (pointerActive) {
      trailTimer += dt;
      const speed = Math.hypot(pointerVelX, pointerVelY);
      const strength = THREE.MathUtils.clamp(0.74 + speed * 0.22, 0.74, 1.0);
      const current = trail[trailCursor]!;
      current.x += (pointerUvX - current.x) * Math.min(1, dt * 18);
      current.y += (pointerUvY - current.y) * Math.min(1, dt * 18);
      current.z = Math.max(current.z, strength);

      if (trailTimer >= 0.045) {
        trailTimer = 0;
        trailCursor = (trailCursor + 1) % TRAIL_LEN;
        trail[trailCursor]!.set(pointerUvX, pointerUvY, strength);
      }
    }
  };

  const setTheme = (isDark: boolean) => {
    uniforms.uDark.value = isDark ? 1.0 : 0.0;
  };

  const dispose = () => {
    disposed = true;
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
    fallbackTex.dispose();
    if (loadedTexture) {
      loadedTexture.dispose();
      loadedTexture = null;
    }
  };

  return { triggerRipple, update, resize, setTheme, dispose };
}
