import { BufferAttribute, type BufferGeometry, type Mesh } from 'three';

/**
 * The shared core for turning a loaded .glb into raw, world-space BufferGeometry.
 *
 * This code was written once for the airframe and copied a second time for the crowd. This
 * module is the single copy the third consumer (instancedModel.ts) made worth extracting —
 * and it is worth extracting precisely because every failure mode below is SILENT. A
 * divergence between two copies would not throw, would not warn, and would only ever show
 * up as a wrong-looking frame, which is the same reason `lib/hud/insights.ts` was deleted
 * rather than left as a second implementation of a judgement the API already made.
 *
 * The traps, all of them consequences of the Meshopt `quantize` pass that
 * scripts/compress-glb-assets.mjs runs over every shipped asset:
 *
 *   1. INTERLEAVING. Decoded attributes share one buffer holding position, normal and uv
 *      together, so reading `attribute.array[i * itemSize + axis]` reads across neighbouring
 *      attributes and returns nonsense. The accessor API (`getX`/`getY`/`getZ`) is the only
 *      correct way to read a buffer whose layout you do not control — it resolves
 *      interleaving AND normalization.
 *
 *   2. NORMALIZED INTEGERS. POSITION ships as normalized Int16.
 *      `BufferGeometry.applyMatrix4` writes transformed floats straight back through
 *      `setXYZ` — into those Int16 slots — so baking a world matrix into a still-quantized
 *      attribute truncates every vertex. De-quantize FIRST, then bake.
 *
 *   3. PADDING. NORMAL commonly arrives with four components and a dead w. Preserving that
 *      hands the shader a vec4 where it expects a vec3: the geometry renders as a
 *      perfectly-shaped, completely unlit BLACK SILHOUETTE — correct outline, zero lighting
 *      response, no warning anywhere. If you ever see a black model, look here first.
 *
 *   4. MERGING. `mergeGeometries` refuses inputs whose backing arrays differ in type, and
 *      quantize encodes each mesh's UVs however suits that mesh, so two halves of one model
 *      arrive in different integer formats.
 */

/**
 * How many components each attribute is actually allowed to have — the fix for trap 3.
 */
export const CANONICAL_ITEM_SIZE: Record<string, number> = {
  position: 3,
  normal: 3,
  tangent: 4,
  uv: 2,
  uv1: 2,
  uv2: 2,
  color: 3,
};

/**
 * Copy ONE attribute into a plain Float32 buffer, resolving quantization and interleaving.
 * The per-attribute half of dequantizeGeometry, for callers that rebuild a geometry
 * attribute by attribute rather than cloning one (personModel bakes skinned vertices, so it
 * has no source geometry to clone).
 */
export function dequantizeAttribute(
  source: { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number; getW(i: number): number },
  itemSize: number,
): BufferAttribute {
  const { count } = source;
  const values = new Float32Array(count * itemSize);
  for (let i = 0; i < count; i += 1) {
    const base = i * itemSize;
    values[base] = source.getX(i);
    if (itemSize > 1) values[base + 1] = source.getY(i);
    if (itemSize > 2) values[base + 2] = source.getZ(i);
    if (itemSize > 3) values[base + 3] = source.getW(i);
  }
  return new BufferAttribute(values, itemSize, false);
}

/** Rewrite every attribute as a plain, un-normalized, de-interleaved Float32 attribute. */
export function dequantizeGeometry(geometry: BufferGeometry): BufferGeometry {
  const out = geometry.clone();
  for (const name of Object.keys(out.attributes)) {
    const attribute = out.getAttribute(name);
    const itemSize = Math.min(attribute.itemSize, CANONICAL_ITEM_SIZE[name] ?? attribute.itemSize);
    const { count } = attribute;
    const values = new Float32Array(count * itemSize);
    for (let i = 0; i < count; i += 1) {
      const base = i * itemSize;
      values[base] = attribute.getX(i);
      if (itemSize > 1) values[base + 1] = attribute.getY(i);
      if (itemSize > 2) values[base + 2] = attribute.getZ(i);
      if (itemSize > 3) values[base + 3] = attribute.getW(i);
    }
    out.setAttribute(name, new BufferAttribute(values, itemSize, false));
  }
  return out;
}

/**
 * De-quantize a mesh's geometry AND bake its world matrix, in that order.
 *
 * Deliberately ONE function rather than two exported steps: the order is load-bearing
 * (trap 2) and inverting it typechecks, lints, throws nothing and truncates every vertex.
 * Callers cannot get it wrong if they are never handed the halves.
 */
export function bakeMesh(mesh: Mesh): BufferGeometry {
  return dequantizeGeometry(mesh.geometry).applyMatrix4(mesh.matrixWorld);
}

/** Keep only the attributes every input declares — mergeGeometries requires them to match. */
export function intersectAttributes(geometries: BufferGeometry[]): void {
  const shared = Object.keys(geometries[0].attributes).filter((name) =>
    geometries.every((geometry) => geometry.getAttribute(name)),
  );
  for (const geometry of geometries) {
    for (const name of Object.keys(geometry.attributes)) {
      if (!shared.includes(name)) geometry.deleteAttribute(name);
    }
  }
}
