import * as THREE from "three";

/**
 * Builds a sculpted 3D Camellia sinensis (matcha tea) leaf with organic curvature
 * along both its length (gentle arch) and width (subtle V-cup fold).
 */
export function createCurvedTeaLeafGeometry(
  length = 1.15,
  width = 0.44,
): THREE.BufferGeometry {
  const segL = 14;
  const segW = 6;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segL; i++) {
    const u = i / segL;
    const silhouette = Math.sin(Math.pow(u, 0.78) * Math.PI);
    const halfW = width * 0.5 * silhouette;
    const zCoord = (u - 0.5) * length;
    const archY = Math.sin(u * Math.PI) * 0.14 - Math.pow(u - 0.45, 2) * 0.12;

    for (let j = 0; j <= segW; j++) {
      const v = j / segW;
      const s = v * 2 - 1;
      const xCoord = s * halfW;
      const cupY = Math.abs(s) * silhouette * 0.085;
      const twist = Math.sin(u * Math.PI) * s * 0.03;

      positions.push(xCoord, archY + cupY + twist, zCoord);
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

export function createMidribGeometry(length = 1.12): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const z = (u - 0.5) * length;
    const y = Math.sin(u * Math.PI) * 0.14 - Math.pow(u - 0.45, 2) * 0.12 + 0.008;
    pts.push(new THREE.Vector3(0, y, z));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}
