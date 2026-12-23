import { BufferGeometry, Float32BufferAttribute } from "three";

export function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Sculpts a curved 3D botanical tea leaf or camellia petal mesh
 * with configurable silhouette fullness, longitudinal arch, midrib V-fold, and wind twist.
 * Uses named Three.js imports only for production tree-shaking.
 */
export function createLeafMeshGeometry(options: {
  length: number;
  width: number;
  arch: number;
  cup: number;
  twist: number;
  tipPower?: number;
  isPetal?: boolean;
}): BufferGeometry {
  const { length, width, arch, cup, twist, tipPower = 0.8, isPetal = false } = options;
  const segL = 16;
  const segW = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segL; i++) {
    const u = i / segL;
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

  const geom = new BufferGeometry();
  geom.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}
