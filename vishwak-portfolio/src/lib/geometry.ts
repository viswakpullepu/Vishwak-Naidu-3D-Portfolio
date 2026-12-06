import * as THREE from "three";

type TypedArray = Float32Array;

function isSculptureHierarchy(object: THREE.Object3D): boolean {
  let curr: THREE.Object3D | null = object;
  while (curr) {
    if (curr.userData?.isSculpture) return true;
    curr = curr.parent;
  }
  return false;
}

function copyVec3(arr: ArrayLike<number>, idx: number, out: THREE.Vector3): THREE.Vector3 {
  return out.set(arr[idx * 3], arr[idx * 3 + 1], arr[idx * 3 + 2]);
}

function pushVec3(dst: number[], v: THREE.Vector3): void {
  dst.push(v.x, v.y, v.z);
}

function pushVec2(dst: number[], x: number, y: number): void {
  dst.push(x, y);
}

/**
 * Splits each indexed quad pair (a, b, d) + (b, c, d) into four triangles
 * fanned around the quad center (a, b, m), (b, c, m), (c, d, m), (d, a, m).
 * Preserves sharp face normals, edge watertightness, UVs, and material groups.
 */
function splitIndexedQuadsToFourTriangles(src: THREE.BufferGeometry): THREE.BufferGeometry | null {
  const index = src.getIndex();
  const posAttr = src.getAttribute("position");
  const normAttr = src.getAttribute("normal");
  const uvAttr = src.getAttribute("uv");
  if (!index || !posAttr || index.count % 6 !== 0) return null;

  const idxArr = index.array;
  const posArr = posAttr.array as TypedArray;
  const normArr = normAttr ? (normAttr.array as TypedArray) : null;
  const uvArr = uvAttr ? (uvAttr.array as TypedArray) : null;

  const quadCount = index.count / 6;
  const origVertCount = posAttr.count;
  const nextPos = new Float32Array((origVertCount + quadCount) * 3);
  nextPos.set(posArr);

  const nextNorm = normArr ? new Float32Array((origVertCount + quadCount) * 3) : null;
  if (nextNorm && normArr) nextNorm.set(normArr);

  const nextUv = uvArr ? new Float32Array((origVertCount + quadCount) * 2) : null;
  if (nextUv && uvArr) nextUv.set(uvArr);

  const nextIdx = new Uint32Array(index.count * 2);

  for (let q = 0; q < quadCount; q++) {
    const base = q * 6;
    const a = idxArr[base];
    const b = idxArr[base + 1];
    const d = idxArr[base + 2];
    const b2 = idxArr[base + 3];
    const c = idxArr[base + 4];
    const d2 = idxArr[base + 5];

    if (b !== b2 || d !== d2) return null;

    const m = origVertCount + q;
    nextPos[m * 3] = (posArr[a * 3] + posArr[b * 3] + posArr[c * 3] + posArr[d * 3]) * 0.25;
    nextPos[m * 3 + 1] =
      (posArr[a * 3 + 1] + posArr[b * 3 + 1] + posArr[c * 3 + 1] + posArr[d * 3 + 1]) * 0.25;
    nextPos[m * 3 + 2] =
      (posArr[a * 3 + 2] + posArr[b * 3 + 2] + posArr[c * 3 + 2] + posArr[d * 3 + 2]) * 0.25;

    if (nextNorm && normArr) {
      let nx = normArr[a * 3] + normArr[b * 3] + normArr[c * 3] + normArr[d * 3];
      let ny = normArr[a * 3 + 1] + normArr[b * 3 + 1] + normArr[c * 3 + 1] + normArr[d * 3 + 1];
      let nz = normArr[a * 3 + 2] + normArr[b * 3 + 2] + normArr[c * 3 + 2] + normArr[d * 3 + 2];
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
      nextNorm[m * 3] = nx;
      nextNorm[m * 3 + 1] = ny;
      nextNorm[m * 3 + 2] = nz;
    }

    if (nextUv && uvArr) {
      nextUv[m * 2] = (uvArr[a * 2] + uvArr[b * 2] + uvArr[c * 2] + uvArr[d * 2]) * 0.25;
      nextUv[m * 2 + 1] =
        (uvArr[a * 2 + 1] + uvArr[b * 2 + 1] + uvArr[c * 2 + 1] + uvArr[d * 2 + 1]) * 0.25;
    }

    const out = q * 12;
    nextIdx[out] = a;
    nextIdx[out + 1] = b;
    nextIdx[out + 2] = m;

    nextIdx[out + 3] = b;
    nextIdx[out + 4] = c;
    nextIdx[out + 5] = m;

    nextIdx[out + 6] = c;
    nextIdx[out + 7] = d;
    nextIdx[out + 8] = m;

    nextIdx[out + 9] = d;
    nextIdx[out + 10] = a;
    nextIdx[out + 11] = m;
  }

  const outGeom = new THREE.BufferGeometry();
  outGeom.setAttribute("position", new THREE.BufferAttribute(nextPos, 3));
  if (nextNorm) outGeom.setAttribute("normal", new THREE.BufferAttribute(nextNorm, 3));
  if (nextUv) outGeom.setAttribute("uv", new THREE.BufferAttribute(nextUv, 2));
  outGeom.setIndex(new THREE.BufferAttribute(nextIdx, 1));
  for (const grp of src.groups) {
    outGeom.addGroup(grp.start * 2, grp.count * 2, grp.materialIndex);
  }
  outGeom.computeBoundingBox();
  outGeom.computeBoundingSphere();
  return outGeom;
}

/**
 * Splits every triangle along its longest edge, doubling triangle count 2x
 * while preserving exact winding, silhouettes, and UVs.
 */
function bisectTrianglesAlongLongestEdge(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const flat = src.index ? src.toNonIndexed() : src;
  const posAttr = flat.getAttribute("position");
  const normAttr = flat.getAttribute("normal");
  const uvAttr = flat.getAttribute("uv");

  const posArr = posAttr.array as TypedArray;
  const normArr = normAttr ? (normAttr.array as TypedArray) : null;
  const uvArr = uvAttr ? (uvAttr.array as TypedArray) : null;
  const triCount = Math.floor(posAttr.count / 3);

  const outPos: number[] = [];
  const outNorm: number[] = [];
  const outUv: number[] = [];

  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const pm = new THREE.Vector3();
  const n0 = new THREE.Vector3();
  const n1 = new THREE.Vector3();
  const n2 = new THREE.Vector3();
  const nm = new THREE.Vector3();

  for (let t = 0; t < triCount; t++) {
    const i0 = t * 3;
    const i1 = i0 + 1;
    const i2 = i0 + 2;

    copyVec3(posArr, i0, p0);
    copyVec3(posArr, i1, p1);
    copyVec3(posArr, i2, p2);

    const d01 = p0.distanceToSquared(p1);
    const d12 = p1.distanceToSquared(p2);
    const d20 = p2.distanceToSquared(p0);

    if (normArr) {
      copyVec3(normArr, i0, n0);
      copyVec3(normArr, i1, n1);
      copyVec3(normArr, i2, n2);
    }

    const emitVertex = (p: THREE.Vector3, n: THREE.Vector3, u: number, v: number) => {
      pushVec3(outPos, p);
      if (normArr) pushVec3(outNorm, n);
      if (uvArr) pushVec2(outUv, u, v);
    };

    const u0 = uvArr ? uvArr[i0 * 2] : 0;
    const v0 = uvArr ? uvArr[i0 * 2 + 1] : 0;
    const u1 = uvArr ? uvArr[i1 * 2] : 0;
    const v1 = uvArr ? uvArr[i1 * 2 + 1] : 0;
    const u2 = uvArr ? uvArr[i2 * 2] : 0;
    const v2 = uvArr ? uvArr[i2 * 2 + 1] : 0;

    if (d01 >= d12 && d01 >= d20) {
      pm.addVectors(p0, p1).multiplyScalar(0.5);
      if (normArr) nm.addVectors(n0, n1).normalize();
      const um = (u0 + u1) * 0.5;
      const vm = (v0 + v1) * 0.5;

      emitVertex(p0, n0, u0, v0);
      emitVertex(pm, nm, um, vm);
      emitVertex(p2, n2, u2, v2);

      emitVertex(pm, nm, um, vm);
      emitVertex(p1, n1, u1, v1);
      emitVertex(p2, n2, u2, v2);
    } else if (d12 >= d01 && d12 >= d20) {
      pm.addVectors(p1, p2).multiplyScalar(0.5);
      if (normArr) nm.addVectors(n1, n2).normalize();
      const um = (u1 + u2) * 0.5;
      const vm = (v1 + v2) * 0.5;

      emitVertex(p0, n0, u0, v0);
      emitVertex(p1, n1, u1, v1);
      emitVertex(pm, nm, um, vm);

      emitVertex(p0, n0, u0, v0);
      emitVertex(pm, nm, um, vm);
      emitVertex(p2, n2, u2, v2);
    } else {
      pm.addVectors(p2, p0).multiplyScalar(0.5);
      if (normArr) nm.addVectors(n2, n0).normalize();
      const um = (u2 + u0) * 0.5;
      const vm = (v2 + v0) * 0.5;

      emitVertex(p0, n0, u0, v0);
      emitVertex(p1, n1, u1, v1);
      emitVertex(pm, nm, um, vm);

      emitVertex(pm, nm, um, vm);
      emitVertex(p1, n1, u1, v1);
      emitVertex(p2, n2, u2, v2);
    }
  }

  if (flat !== src) flat.dispose();

  const outGeom = new THREE.BufferGeometry();
  outGeom.setAttribute("position", new THREE.Float32BufferAttribute(outPos, 3));
  if (normArr) outGeom.setAttribute("normal", new THREE.Float32BufferAttribute(outNorm, 3));
  if (uvArr) outGeom.setAttribute("uv", new THREE.Float32BufferAttribute(outUv, 2));
  outGeom.computeBoundingBox();
  outGeom.computeBoundingSphere();
  return outGeom;
}

type GeometryBuilder = (geom: THREE.BufferGeometry) => THREE.BufferGeometry | null;

const SEGMENT_DOUBLERS: Record<string, GeometryBuilder> = {
  CylinderGeometry: (geom) => {
    const p = (geom as THREE.CylinderGeometry).parameters;
    return new THREE.CylinderGeometry(
      p.radiusTop,
      p.radiusBottom,
      p.height,
      p.radialSegments * 2,
      p.heightSegments,
      p.openEnded,
      p.thetaStart,
      p.thetaLength
    );
  },
  ConeGeometry: (geom) => {
    const p = (geom as THREE.ConeGeometry).parameters;
    return new THREE.ConeGeometry(
      p.radius,
      p.height,
      p.radialSegments * 2,
      p.heightSegments,
      p.openEnded,
      p.thetaStart,
      p.thetaLength
    );
  },
  SphereGeometry: (geom) => {
    const p = (geom as THREE.SphereGeometry).parameters;
    return new THREE.SphereGeometry(
      p.radius,
      p.widthSegments * 2,
      p.heightSegments,
      p.phiStart,
      p.phiLength,
      p.thetaStart,
      p.thetaLength
    );
  },
  TorusGeometry: (geom) => {
    const p = (geom as THREE.TorusGeometry).parameters;
    return new THREE.TorusGeometry(
      p.radius,
      p.tube,
      p.radialSegments,
      p.tubularSegments * 2,
      p.arc
    );
  },
  RingGeometry: (geom) => {
    const p = (geom as THREE.RingGeometry).parameters;
    return new THREE.RingGeometry(
      p.innerRadius,
      p.outerRadius,
      p.thetaSegments * 2,
      p.phiSegments,
      p.thetaStart,
      p.thetaLength
    );
  },
  CircleGeometry: (geom) => {
    const p = (geom as THREE.CircleGeometry).parameters;
    return new THREE.CircleGeometry(p.radius, p.segments * 2, p.thetaStart, p.thetaLength);
  },
  CapsuleGeometry: (geom) => {
    const p = (geom as THREE.CapsuleGeometry).parameters;
    return new THREE.CapsuleGeometry(
      p.radius,
      p.height,
      p.capSegments,
      p.radialSegments * 2,
      p.heightSegments
    );
  },
  PlaneGeometry: (geom) => {
    const p = (geom as THREE.PlaneGeometry).parameters;
    return new THREE.PlaneGeometry(p.width, p.height, p.widthSegments * 2, p.heightSegments);
  },
  BoxGeometry: (geom) => splitIndexedQuadsToFourTriangles(geom),
};

/**
 * Creates a new BufferGeometry with 2x the triangular face count of `geom`.
 * Curved primitives double radial/tubular tessellation for genuinely smoother edges;
 * boxes use quad-center splitting; polyhedra use longest-edge triangle bisection.
 */
export function doubleBufferGeometry(geom: THREE.BufferGeometry): THREE.BufferGeometry {
  const builder = SEGMENT_DOUBLERS[geom.type];
  const upgraded = builder ? builder(geom) : null;
  const result = upgraded ?? bisectTrianglesAlongLongestEdge(geom);
  result.userData.facesDoubled = true;
  return result;
}

/**
 * Traverses `root` and doubles the face count of every procedural mesh geometry,
 * skipping any mesh whose hierarchy is tagged with `userData.isSculpture = true`.
 */
export function doubleProceduralHouseFaces(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (isSculptureHierarchy(obj)) return;

    const current = obj.geometry;
    if (!(current instanceof THREE.BufferGeometry)) return;
    if (current.userData?.facesDoubled) return;

    const doubled = doubleBufferGeometry(current);
    obj.geometry = doubled;
    current.dispose();
  });
}
