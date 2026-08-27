'use client';

import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { type BufferGeometry, type Mesh, type MeshStandardMaterial } from 'three';

import { AIRCRAFT_MODEL_URL } from '@/lib/three/aircraftLayout';
// De-quantize/bake/merge live in one shared module — see the note there. This file used to
// carry a private copy; lib/three/personModel.ts carried a second, and instancedModel.ts
// would have been a third. Every failure mode in that code is silent, so three copies meant
// three places a fix could land in two of them.
import { bakeMesh, intersectAttributes } from '@/lib/three/bakedGeometry';

/**
 * The whole airframe as ONE world-space BufferGeometry.
 *
 * WHY THIS EXISTS — two traps, both silent, both compounding.
 *
 * Both consumers need a raw BufferGeometry: AircraftInstances feeds it to drei's
 * <Instances> for GPU instancing, and ExplodedAircraft needs a single addressable body
 * mesh. Neither can render a positioned sub-tree, so both used to read
 * `nodes.airframe.geometry` and discard everything around it. That threw away two things:
 *
 *   1. THE NODE'S TRANSFORM. Meshopt compression (scripts/compress-glb-assets.mjs) runs a
 *      `quantize` pass, which rescales every POSITION into a fixed range and compensates by
 *      putting a scale on the NODE. The shipped airframe's nodes carry scale ~1.73, so the
 *      bare geometry measured 2.0 units where the model measures 3.46.
 *
 *   2. MOST OF THE AEROPLANE. The normalizer names every mesh child `airframe`, and this
 *      model has two of them (2081 and 1072 vertices, sharing one material). drei's `nodes`
 *      map is keyed by name, so the second silently overwrote the first and the runtime
 *      rendered whichever half won — roughly the wings and fin, without the fuselage.
 *
 * Neither failed loudly. Aircraft rendered small and oddly shaped, which read as a styling
 * choice, and everything downstream — fleet scale, gate spacing, camera distances — got
 * tuned around it. What gave it away was the exploded view: the tech-part offsets in
 * lib/three/explodedAircraftLayout.ts are authored against the documented 3.46-unit hull,
 * so on a partial 2.0-unit hull they floated in mid-air with nothing holding them.
 *
 * Traversing the scene and merging every mesh, each baked through its own `matrixWorld`,
 * is immune to both. It assumes only "some meshes", not a node name, a hierarchy, or an
 * authoring scale — the same asset-agnostic rule the other structures follow. Do not
 * "simplify" this back to a bare `nodes[name].geometry` read.
 */
export function useAirframe(): { geometry: BufferGeometry; liveryMap: MeshStandardMaterial['map'] } {
  const { scene } = useGLTF(AIRCRAFT_MODEL_URL);

  return useMemo(() => {
    scene.updateWorldMatrix(true, true);

    const geometries: BufferGeometry[] = [];
    let liveryMap: MeshStandardMaterial['map'] = null;

    scene.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh || !mesh.geometry) return;
      // bakeMesh de-quantizes and THEN applies matrixWorld; the order is load-bearing and
      // the single call is what makes it impossible to invert. See bakedGeometry.ts.
      geometries.push(bakeMesh(mesh));
      if (!liveryMap) {
        const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as MeshStandardMaterial;
        liveryMap = material?.map ?? null;
      }
    });

    if (geometries.length === 0) {
      throw new Error(`${AIRCRAFT_MODEL_URL} contains no meshes — the airframe cannot be built.`);
    }
    if (geometries.length === 1) return { geometry: geometries[0], liveryMap };

    intersectAttributes(geometries);
    const merged = mergeGeometries(geometries, false);
    if (merged) {
      for (const geometry of geometries) geometry.dispose();
      // Derive normals from the merged hull rather than trusting the source ones.
      // See bakedGeometry.ts: meshopt pads and quantizes normals, and any error in
      // reconstructing them renders as a perfectly-shaped, completely unlit black
      // silhouette. Recomputing costs one pass over ~3k vertices, once, and cannot be wrong.
      merged.computeVertexNormals();
      return { geometry: merged, liveryMap };
    }

    // A replacement asset could still defeat the merge; render the largest piece rather
    // than crashing the whole canvas on a null return.
    console.warn(
      `${AIRCRAFT_MODEL_URL}: could not merge ${geometries.length} meshes. Falling back to the ` +
        'largest one — the aircraft will be incomplete.',
    );
    return {
      geometry: geometries.reduce((a, b) =>
        (a.getAttribute('position')?.count ?? 0) >= (b.getAttribute('position')?.count ?? 0) ? a : b,
      ),
      liveryMap,
    };
  }, [scene]);
}

useGLTF.preload(AIRCRAFT_MODEL_URL);
