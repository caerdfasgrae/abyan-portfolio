import {
  MathUtils,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  type Scene,
} from "three";

export interface MatchaTerraceSurface {
  triggerRipple: (uvX: number, uvY: number) => void;
  update: (
    dt: number,
    elapsed: number,
    pointerUvX: number,
    pointerUvY: number,
    pointerActive: boolean,
  ) => void;
  setTheme: (isDark: boolean) => void;
  dispose: () => void;
}

/**
 * Single-draw-call 3D Matcha Tea-Terrace Topographic Sheet.
 * - Named Three.js imports only for production tree-shaking
 * - Broad isometric feathered sheet (cosine-diamond envelope, never a round dome)
 * - Sweeping asymmetric twin Ciwidey/Uji tea ridges + diagonal valley saddle + subtle terrace steps
 * - Anti-aliased fwidth() topographic elevation contours + whisper-thin cartographic survey grid
 * - Meditative low-frequency breathing + localized spring-damped hover & click water-tea ripples
 */
export function createMatchaTerraceSurface(
  scene: Scene,
  initialDark: boolean,
  constrainedDevice: boolean,
): MatchaTerraceSurface {
  const segX = constrainedDevice ? 64 : 112;
  const segY = constrainedDevice ? 52 : 92;

  const geometry = new PlaneGeometry(5.6, 4.8, segX, segY);
  geometry.rotateX(-Math.PI * 0.5);

  const smoothPointer = new Vector2(0.5, 0.5);
  let pointerStrength = 0;

  const uniforms = {
    uTime: { value: 0 },
    uDark: { value: initialDark ? 1.0 : 0.0 },
    uPointerUv: { value: smoothPointer },
    uPointerStrength: { value: 0 },
    uClickUv: { value: new Vector2(-2, -2) },
    uClickAge: { value: 12 },
  };

  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform vec2 uPointerUv;
      uniform float uPointerStrength;
      uniform vec2 uClickUv;
      uniform float uClickAge;

      varying vec2 vUv;
      varying float vElev;
      varying float vSheetMask;
      varying float vRippleGlow;
      varying float vHoverGlow;
      varying vec3 vNormalDir;

      // Broad feathered architectural sheet mask (preserves wide sculpted terrain, zero hard edges)
      float calcSheetMask(vec2 p) {
        float ex = smoothstep(1.0, 0.62, abs(p.x));
        float ey = smoothstep(1.0, 0.62, abs(p.y));
        float corner = smoothstep(1.22, 0.72, length(p));
        float m = ex * ey * corner;
        return m * m * (3.0 - 2.0 * m);
      }

      float sampleHeight(vec2 uv, out float rippleOut, out float hoverOut) {
        vec2 p = (uv - 0.5) * 2.0;
        float mask = calcSheetMask(p);

        // Rotate coordinates 28deg for sweeping diagonal Ciwidey/Uji tea-plantation ridges
        mat2 rot = mat2(0.883, -0.469, 0.469, 0.883);
        vec2 rp = rot * p;

        // Primary elongated back-right ridge
        vec2 d1 = rp - vec2(0.36, 0.18);
        float ridgeA = exp(-dot(d1 * vec2(1.55, 2.75), d1 * vec2(1.55, 2.75))) * 0.86;

        // Secondary flowing front-left counter-ridge
        vec2 d2 = rp - vec2(-0.34, -0.24);
        float ridgeB = exp(-dot(d2 * vec2(1.75, 2.60), d2 * vec2(1.75, 2.60))) * 0.66;

        // Gentle shoulder crest on upper-left
        vec2 d3 = rp - vec2(-0.18, 0.42);
        float ridgeC = exp(-dot(d3 * vec2(2.15, 2.40), d3 * vec2(2.15, 2.40))) * 0.34;

        // Serene diagonal tea-valley trough carving between ridges
        float valley = exp(-pow((rp.y + 0.04 + sin(rp.x * 2.4) * 0.14) * 4.4, 2.0)) * 0.24;

        // Slow, meditative multi-harmonic ocean/tea-canopy swell
        float t = uTime * 0.22;
        float swell =
          sin(rp.x * 2.8 + rp.y * 1.4 - t) * 0.11 +
          cos(rp.x * 1.9 - rp.y * 2.6 + t * 0.72) * 0.075 +
          sin((rp.x - rp.y) * 4.0 + t * 0.45) * 0.028;

        float raw = max(0.0, ridgeA + ridgeB + ridgeC - valley + swell + 0.16);

        // Subtle sculpted terrace contour stepping (tea plantation tiers)
        float tiers = 6.0;
        float tierPhase = raw * tiers;
        float terraced = (floor(tierPhase) + smoothstep(0.20, 0.80, fract(tierPhase))) / tiers;
        float h = mix(raw, terraced, 0.28);

        // Localized spring-damped pointer depression + delicate rim bloom
        vec2 hp = (uv - uPointerUv) * vec2(1.18, 1.0);
        float hDist = length(hp);
        float hoverZone = smoothstep(0.30, 0.0, hDist) * uPointerStrength;
        float hoverRim = exp(-pow((hDist - 0.17) * 11.5, 2.0)) * uPointerStrength;
        h += (-hoverZone * 0.20 + hoverRim * 0.055);
        hoverOut = hoverZone;

        // Single calm concentric water-tea click ripple
        rippleOut = 0.0;
        if (uClickAge < 3.4) {
          vec2 cp = (uv - uClickUv) * vec2(1.18, 1.0);
          float cDist = length(cp);
          float ringR = uClickAge * 0.38;
          float rEnv = exp(-pow((cDist - ringR) * 6.8, 2.0));
          float decay = exp(-uClickAge * 1.38);
          float wave = sin((cDist - ringR) * 19.0) * rEnv * decay;
          h += wave * 0.15;
          rippleOut = rEnv * decay;
        }

        // Keep outer margin gently resting near 0 while interior stays richly sculpted
        float heightEnv = smoothstep(1.0, 0.36, max(abs(p.x), abs(p.y))) * smoothstep(1.25, 0.48, length(p));
        return max(0.0, h) * mix(mask, heightEnv, 0.35);
      }

      void main() {
        vUv = uv;
        vec2 p = (uv - 0.5) * 2.0;
        vSheetMask = calcSheetMask(p);

        float rippleGlow = 0.0;
        float hoverGlow = 0.0;
        float h = sampleHeight(uv, rippleGlow, hoverGlow);

        // Analytical finite-difference normal for silk-smooth architectural lighting
        float eps = 0.010;
        float dR = 0.0;
        float dH = 0.0;
        float hR = sampleHeight(uv + vec2(eps, 0.0), dR, dH);
        float hL = sampleHeight(uv - vec2(eps, 0.0), dR, dH);
        float hU = sampleHeight(uv + vec2(0.0, eps), dR, dH);
        float hD = sampleHeight(uv - vec2(0.0, eps), dR, dH);

        float scaleX = 5.6 * 2.0 * eps;
        float scaleZ = 4.8 * 2.0 * eps;
        float heightScale = 0.88;
        vec3 tangentX = vec3(scaleX, (hR - hL) * heightScale, 0.0);
        vec3 tangentZ = vec3(0.0, (hU - hD) * heightScale, -scaleZ);
        vNormalDir = normalize(cross(tangentX, tangentZ));

        vElev = h;
        vRippleGlow = rippleGlow * vSheetMask;
        vHoverGlow = hoverGlow * vSheetMask;

        vec3 displaced = position;
        displaced.y += h * heightScale;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDark;

      varying vec2 vUv;
      varying float vElev;
      varying float vSheetMask;
      varying float vRippleGlow;
      varying float vHoverGlow;
      varying vec3 vNormalDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        if (vSheetMask < 0.015) discard;

        vec3 n = normalize(vNormalDir);

        // Warm morning Komorebi studio directional light + cool sky fill
        vec3 sunDir = normalize(vec3(0.58, 0.74, 0.34));
        vec3 fillDir = normalize(vec3(-0.60, 0.55, 0.58));
        float ndl = clamp(dot(n, sunDir), 0.0, 1.0);
        float fill = clamp(dot(n, fillDir), 0.0, 1.0);
        float slope = clamp(1.0 - n.y, 0.0, 1.0);

        float hNorm = clamp(vElev * 1.12, 0.0, 1.0);

        // Light Mode: Sculpted Washi & Ceremonial Matcha palette (#f4f6f1 -> #5a8c67 -> #27543a)
        vec3 lMist = vec3(0.905, 0.930, 0.895);   // Valley mist paper
        vec3 lSage = vec3(0.655, 0.780, 0.680);   // Fresh matcha shoot
        vec3 lMatcha = vec3(0.235, 0.445, 0.320); // Ceremonial matcha
        vec3 lSunCrest = vec3(0.790, 0.855, 0.725); // Warm sunlit ridge top
        vec3 lightBase = mix(lMist, lSage, smoothstep(0.05, 0.34, hNorm));
        lightBase = mix(lightBase, lMatcha, smoothstep(0.26, 0.70, hNorm));
        lightBase = mix(lightBase, lSunCrest, smoothstep(0.72, 1.0, hNorm) * 0.55);
        vec3 lightCol = lightBase * (0.84 + ndl * 0.26 + fill * 0.10) + vec3(0.98, 0.96, 0.86) * (slope * ndl * 0.22);

        // Dark Mode: Deep Nocturnal Pine & Moonlit Ceremonial Sage (#0e1a19 -> #27543a -> #7ac496)
        vec3 dFloor = vec3(0.068, 0.132, 0.125);
        vec3 dMid = vec3(0.135, 0.295, 0.220);
        vec3 dCrest = vec3(0.410, 0.680, 0.515);
        vec3 darkBase = mix(dFloor, dMid, smoothstep(0.05, 0.46, hNorm));
        darkBase = mix(darkBase, dCrest, smoothstep(0.38, 0.96, hNorm));
        vec3 darkCol = darkBase * (0.76 + ndl * 0.38 + fill * 0.12) + vec3(0.58, 0.86, 0.68) * (slope * 0.26);

        vec3 col = mix(lightCol, darkCol, uDark);

        // Whisper-thin cartographic mesh grid lines (subtle engineering precision)
        vec2 gridUv = vUv * vec2(24.0, 20.0);
        vec2 gridDist = abs(fract(gridUv - 0.5) - 0.5) / max(fwidth(gridUv), vec2(0.001));
        float gridLine = 1.0 - min(min(gridDist.x, gridDist.y), 1.0);
        vec3 gridCol = mix(vec3(0.15, 0.33, 0.23), vec3(0.54, 0.82, 0.64), uDark);
        col = mix(col, gridCol, gridLine * 0.085 * vSheetMask);

        // Crisp anti-aliased topographic elevation contour lines via screen-space derivatives
        float minorFreq = 14.5;
        float minorCoord = vElev * minorFreq;
        float minorDist = abs(fract(minorCoord - 0.5) - 0.5) / max(fwidth(minorCoord), 0.0008);
        float minorLine = (1.0 - smoothstep(0.55, 1.35, minorDist)) * smoothstep(0.04, 0.16, hNorm);

        float majorFreq = 3.625;
        float majorCoord = vElev * majorFreq;
        float majorDist = abs(fract(majorCoord - 0.5) - 0.5) / max(fwidth(majorCoord), 0.0008);
        float majorLine = (1.0 - smoothstep(0.75, 1.65, majorDist)) * smoothstep(0.04, 0.14, hNorm);

        vec3 minorCol = mix(vec3(0.125, 0.275, 0.190), vec3(0.585, 0.855, 0.685), uDark);
        vec3 majorCol = mix(vec3(0.965, 0.970, 0.935), vec3(0.865, 0.965, 0.900), uDark);

        col = mix(col, minorCol, minorLine * mix(0.28, 0.26, uDark));
        col = mix(col, majorCol, majorLine * mix(0.56, 0.52, uDark));

        // Warm Komorebi luminous glow along hover cushion & concentric water-tea click ripple
        vec3 pulseTint = mix(vec3(0.97, 0.94, 0.82), vec3(0.70, 0.94, 0.80), uDark);
        float tactileLight = clamp(vHoverGlow * 0.22 + vRippleGlow * 0.44, 0.0, 0.48);
        col = mix(col, pulseTint, tactileLight);

        // Static non-flickering fine washi grain
        float grain = (hash(floor(vUv * 420.0)) - 0.5) * 0.014;
        col += grain;

        // Soft feathered edge alpha melting completely into the surrounding washi canvas
        float alpha = smoothstep(0.02, 0.44, vSheetMask) * 0.95;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const mesh = new Mesh(geometry, material);
  mesh.position.set(0, -0.20, 0);
  scene.add(mesh);

  const triggerRipple = (uvX: number, uvY: number) => {
    uniforms.uClickUv.value.set(
      MathUtils.clamp(uvX, 0.08, 0.92),
      MathUtils.clamp(uvY, 0.08, 0.92),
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

    const ptrLerp = 1 - Math.exp(-dt * 7.5);
    if (pointerActive) {
      smoothPointer.x += (MathUtils.clamp(pointerUvX, 0.05, 0.95) - smoothPointer.x) * ptrLerp;
      smoothPointer.y += (MathUtils.clamp(pointerUvY, 0.05, 0.95) - smoothPointer.y) * ptrLerp;
    }

    const strengthTarget = pointerActive ? 1 : 0;
    pointerStrength += (strengthTarget - pointerStrength) * (1 - Math.exp(-dt * 5.5));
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

  return { triggerRipple, update, setTheme, dispose };
}
