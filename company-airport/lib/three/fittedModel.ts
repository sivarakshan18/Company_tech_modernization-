'use client';

import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3, Vector3, type Mesh, type Object3D } from 'three';

/**
 * Load a .glb and fit it to the footprint the scene reserves for it.
 *
 * Source assets arrive at arbitrary authoring scale, origin and orientation — Sketchfab
 * models are commonly metres-tall but just as often centimetre- or inch-authored, and are
 * rarely origin-centred at their base. Rather than hand-tuning magic numbers per asset,
 * every structure here declares the BAY it has to fit inside and the model is scaled to
 * that, then grounded on its own bounding box.
 *
 * Fitting on every supplied axis rather than one "target width" is deliberate. The
 * check-in desk originally scaled `max(size.x, size.z)` to a target width; the shipped
 * asset happened to be deeper (6.23) than it was wide (4.78), so the target landed on its
 * DEPTH, the desk ended up 2.4 deep, and it intersected the terminal facade. Bounding
 * every axis the caller cares about makes that class of collision impossible for any
 * replacement asset.
 *
 * This is what lets an arbitrary downloaded model drop into an asset slot with no code
 * change: nothing here assumes a node name, a hierarchy, or an authoring scale — only
 * "some geometry".
 */

export interface ModelBay {
  /** Maximum x extent, in world units. */
  width?: number;
  /** Maximum z extent. */
  depth?: number;
  /** Maximum y extent. */
  height?: number;
}

export interface FittedModel {
  /** The shared cached scene from useGLTF. Clone it if it needs to appear more than once. */
  scene: Object3D;
  /** Uniform scale to apply to the group wrapping the model. */
  scale: number;
  /** Applied INSIDE the scaled group: recentres on x/z and lifts the model onto y = 0. */
  offset: [number, number, number];
  /** Extent after scaling, so callers can place things against the model's real faces. */
  size: [number, number, number];
}

export function useFittedModel(url: string, bay: ModelBay): FittedModel {
  const { scene } = useGLTF(url);
  const { width, depth, height } = bay;

  const fitted = useMemo(() => {
    // Measured before any cloning so the box reflects the asset's own authored transform,
    // and guarded against a degenerate box so a malformed asset can never put NaN into a
    // transform and blank the scene.
    const box = new Box3().setFromObject(scene);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const safe = (value: number) => (Number.isFinite(value) ? value : 0);

    const ratios: number[] = [];
    if (width && Number.isFinite(size.x) && size.x > 1e-6) ratios.push(width / size.x);
    if (depth && Number.isFinite(size.z) && size.z > 1e-6) ratios.push(depth / size.z);
    if (height && Number.isFinite(size.y) && size.y > 1e-6) ratios.push(height / size.y);
    const scale = ratios.length > 0 ? Math.min(...ratios) : 1;

    return {
      scale,
      // Centring before any Y-rotation keeps it centred after it (a rotation about the
      // origin preserves a point already at the origin), and a Y-rotation never disturbs
      // the grounding.
      offset: [-safe(center.x), -safe(box.min.y), -safe(center.z)] as [number, number, number],
      size: [safe(size.x) * scale, safe(size.y) * scale, safe(size.z) * scale] as [number, number, number],
    };
  }, [scene, width, depth, height]);

  // glTF carries no shadow-casting concept, so these flags do not survive an
  // export/reload round-trip. Set once on the cached graph — useGLTF returns the SAME
  // Object3D for a given URL across every call, so doing this per render would be pure
  // waste, and doing it in a per-mount ref would fight other mounts.
  useEffect(() => {
    scene.traverse((object) => {
      const mesh = object as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [scene]);

  return { scene, ...fitted };
}
