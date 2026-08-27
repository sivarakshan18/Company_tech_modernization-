'use client';

import { useGLTF } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import { Box3, Euler, Matrix4, Vector3 } from 'three';
import type { BufferGeometry, Material, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { bakeMesh, intersectAttributes } from '@/lib/three/bakedGeometry';
import type { ModelBay } from '@/lib/three/fittedModel';

/**
 * A downloaded .glb, baked into geometry that can be GPU-instanced many times.
 *
 * This sits between the two loaders that already existed. `useAirframe()` merges EVERYTHING
 * into one geometry, which is right for a single-material airliner and wrong for a
 * five-material truck; `usePersonModel()` returns one part per source MESH, which for a tree
 * authored as 449 branches would be 449 draw calls. This buckets by MATERIAL — the actual
 * unit of a draw call — and merges within each bucket.
 *
 * It also fits the model as ONE body (union of every bucket) rather than per part, because
 * fitting parts independently would scale a trunk and its canopy by different factors and
 * pull the tree apart.
 */

export interface InstancedModelOptions extends ModelBay {
  /** 'base' puts min.y at 0 (default, for anything standing on the ground). */
  anchor?: 'base' | 'centre';
  /**
   * Euler baked INTO the geometry before the fit — for correcting an AUTHORING convention
   * (this repo's vehicles run along +X, while the dump truck is authored along +Z). Never
   * for per-instance orientation, which belongs on `<Instance rotation>`.
   */
  rotation?: readonly [number, number, number];
  /**
   * Material-name pattern for parts whose colour the caller intends to set per-instance.
   * Matching parts get a CLONED material with its map removed and its base colour whitened.
   *
   * Both halves matter, and the second is the one that is easy to miss: per-instance colour
   * MULTIPLIES, so it can only ever darken. That is why the crowd's original per-person
   * tints did nothing — but the rule generalises past textures. A flat mid-green
   * `baseColorFactor` (what a SketchUp export gives a leaf) swallows an instance colour just
   * as thoroughly as a texture does. The base has to be WHITE, whatever kind of base it is.
   *
   * Painting also strips any emissive map — see the note at the clone site.
   *
   * A RegExp rather than a predicate function: it compares structurally in the memo deps,
   * where an inline arrow would re-bake the entire model on every render.
   */
  paint?: RegExp;
}

export interface InstancedPart {
  /** Stable React key — the SOURCE material's uuid, so it survives a paint-clone. */
  key: string;
  name: string;
  /** Baked, merged, fitted, grounded. Feed straight to an <Instances> block. */
  geometry: BufferGeometry;
  /** Either useGLTF's shared material or this hook's paint-clone. Never dispose it yourself. */
  material: Material;
  /** True when this part was cloned and whitened, so the caller may colour it freely. */
  painted: boolean;
  triangles: number;
}

export interface InstancedModel {
  parts: InstancedPart[];
  /** Post-fit extent, so callers can place things against the model's real faces. */
  size: [number, number, number];
  /** Total triangles for ONE instance. */
  triangles: number;
}

const EMPTY: InstancedModel = { parts: [], size: [0, 0, 0], triangles: 0 };

function triangleCount(geometry: BufferGeometry): number {
  const index = geometry.getIndex();
  return Math.floor((index ? index.count : (geometry.getAttribute('position')?.count ?? 0)) / 3);
}

export function useInstancedParts(url: string, options: InstancedModelOptions): InstancedModel {
  const { scene } = useGLTF(url);
  const { width, depth, height, anchor = 'base', rotation, paint } = options;
  const [rx = 0, ry = 0, rz = 0] = rotation ?? [];

  const model = useMemo<InstancedModel>(() => {
    scene.updateWorldMatrix(true, true);

    // ── Bucket by material ─────────────────────────────────────────────
    const buckets = new Map<string, { material: Material; geometries: BufferGeometry[] }>();

    scene.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh || !mesh.geometry) return;

      const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as
        | MeshStandardMaterial
        | undefined;
      if (!material) return;

      // Skip a collision proxy. Sketchfab asset packs routinely ship one — it draws nothing
      // but still counts toward the bounds this hook measures, which would shrink the
      // visible model for every instance at once.
      if (material.transparent && material.opacity === 0) return;

      const bucket = buckets.get(material.uuid) ?? { material, geometries: [] };
      bucket.geometries.push(bakeMesh(mesh));
      buckets.set(material.uuid, bucket);
    });

    if (buckets.size === 0) return EMPTY;

    // ── Merge within each bucket ───────────────────────────────────────
    const merged: { key: string; name: string; material: Material; geometry: BufferGeometry }[] = [];
    for (const [key, bucket] of buckets) {
      let geometry: BufferGeometry;
      if (bucket.geometries.length === 1) {
        geometry = bucket.geometries[0];
      } else {
        intersectAttributes(bucket.geometries);
        const result = mergeGeometries(bucket.geometries, false);
        if (!result) {
          // Never crash the canvas over one bucket — fall back to its largest piece and say
          // so, the same defensive posture useAirframe takes.
          console.warn(`[instancedModel] ${url}: merge failed for material "${bucket.material.name}"`);
          geometry = bucket.geometries.reduce((a, b) => (triangleCount(a) >= triangleCount(b) ? a : b));
        } else {
          for (const source of bucket.geometries) source.dispose();
          geometry = result;
        }
      }
      // Recomputed rather than trusted: meshopt pads and quantizes normals, and any error
      // there renders as a perfectly-shaped, completely unlit black silhouette.
      geometry.computeVertexNormals();
      merged.push({ key, name: bucket.material.name, material: bucket.material, geometry });
    }

    // ── Authoring-convention rotation, BEFORE the fit ──────────────────
    // so the fit measures the oriented model rather than its original bounding box.
    if (rx || ry || rz) {
      const matrix = new Matrix4().makeRotationFromEuler(new Euler(rx, ry, rz));
      for (const part of merged) part.geometry.applyMatrix4(matrix);
    }

    // ── Fit as ONE body ────────────────────────────────────────────────
    const bounds = new Box3();
    for (const part of merged) {
      part.geometry.computeBoundingBox();
      if (part.geometry.boundingBox) bounds.union(part.geometry.boundingBox);
    }
    const size = new Vector3();
    const centre = new Vector3();
    bounds.getSize(size);
    bounds.getCenter(centre);

    // Same Math.min-over-supplied-axes rule as useFittedModel, so a caller who knows
    // ModelBay already knows this. Bounding every axis the caller cares about is what stops
    // the class of bug where a model fitted on width overruns its bay in depth.
    const ratios: number[] = [];
    if (width && size.x > 1e-6) ratios.push(width / size.x);
    if (depth && size.z > 1e-6) ratios.push(depth / size.z);
    if (height && size.y > 1e-6) ratios.push(height / size.y);
    const scale = ratios.length > 0 ? Math.min(...ratios) : 1;

    const lift = anchor === 'base' ? -bounds.min.y : -centre.y;
    for (const part of merged) {
      part.geometry.translate(-centre.x, lift, -centre.z);
      part.geometry.scale(scale, scale, scale);
      part.geometry.computeBoundingSphere();
    }

    // ── Paint ──────────────────────────────────────────────────────────
    const parts: InstancedPart[] = merged.map((part) => {
      const painted = Boolean(paint && paint.test(part.name));
      let material = part.material;
      if (painted) {
        const clone = (part.material as MeshStandardMaterial).clone();
        clone.map = null;
        clone.color.set('#ffffff');
        // Self-illumination has to go too, not just the base map. This maple's leaf material
        // ships an emissiveTexture, so the canopy glowed a flat pale white at night no matter
        // what colour the instance asked for — a lit tree against the darkest structure on
        // the field. "Painted" means this hook owns the part's appearance, and a surface that
        // emits its own light cannot be coloured by an instance tint.
        clone.emissiveMap = null;
        clone.emissive.set('#000000');
        clone.emissiveIntensity = 0;
        clone.needsUpdate = true;
        material = clone;
      }
      return {
        key: part.key,
        name: part.name,
        geometry: part.geometry,
        material,
        painted,
        triangles: triangleCount(part.geometry),
      };
    });

    return {
      parts,
      size: [size.x * scale, size.y * scale, size.z * scale],
      triangles: parts.reduce((sum, part) => sum + part.triangles, 0),
    };
  }, [scene, url, width, depth, height, anchor, rx, ry, rz, paint]);

  // Dispose what THIS hook created, and only that: useGLTF's materials are shared across
  // every consumer of the url, so disposing one blanks the asset everywhere.
  useEffect(() => {
    const created = model.parts;
    return () => {
      for (const part of created) {
        part.geometry.dispose();
        if (part.painted) part.material.dispose();
      }
    };
  }, [model]);

  return model;
}
