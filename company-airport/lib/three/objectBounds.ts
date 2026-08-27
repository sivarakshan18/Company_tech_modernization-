import { Box3, Matrix4, Vector3, type Object3D, type InstancedMesh, type Mesh } from 'three';

import type { Envelope } from '@/lib/three/airportLayout';

// World-space bounds of a live scene object — the measurement half of click-to-focus.
//
// WHY THIS IS NOT `new Box3().setFromObject(root)`
//
// Two behaviours of three's own implementation disqualify it here, and both are silent:
//
//   1. `expandByObject` includes INVISIBLE objects. This scene hides things constantly (the
//      de-instanced hero aircraft, the crowd's figures while inside the terminal, day/night
//      fixtures), and a box that swallows them frames empty air.
//   2. For an InstancedMesh it uses `object.boundingBox`, computing it once and never
//      invalidating it. drei writes instance matrices in `useFrame` — i.e. AFTER that first
//      cache fill — so the cached box is the one computed while every instance was still at
//      the origin. This is the very same stale cache that forces `frustumCulled={false}` on
//      every `<Instances>` in this repo (see AircraftInstances). A bounds walk built on it
//      returns a box at the world origin and nothing warns.
//
// So the walk below is manual: it reads GEOMETRY-level boxes (geometry is static; transforms
// are not) and pushes them through each node's own `matrixWorld`, expanding instanced meshes
// one instance at a time.

/** World-space AABB as plain arrays, so a focus request can live in Zustand. */
export interface FocusBounds {
  min: [number, number, number];
  max: [number, number, number];
}

/**
 * Marker for `userData`: anything carrying it is skipped by the bounds walk.
 *
 * Needed because a pick proxy must be `opacity={0}` rather than `visible={false}` — an
 * invisible object is skipped by the raycaster, so the repo's pick discs and row planes are
 * genuinely visible and would otherwise inflate every measurement. The focus highlight itself
 * carries it too, or focusing twice would grow the box each time.
 */
export const FOCUS_IGNORE = 'focusIgnore';

const scratchBox = new Box3();
const scratchMatrix = new Matrix4();
const scratchVector = new Vector3();

function isFinitePoint(v: Vector3): boolean {
  return Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);
}

/**
 * World-space bounds of an object and its descendants, or null if it has nothing to measure.
 *
 * Returns null — never a degenerate or NaN box — for the cases the caller must handle:
 * an object with no geometry anywhere, an entirely invisible subtree, or a transform that has
 * gone non-finite. A NaN reaching the camera proxy blanks the whole scene, so this is the
 * boundary where that gets stopped.
 */
export function worldBoundsOf(object: Object3D | null | undefined): FocusBounds | null {
  if (!object) return null;

  // Parents AND children: Box3 only refreshes descendants, but this object may itself sit
  // under a group whose matrix has not been flushed this frame.
  object.updateWorldMatrix(true, true);

  const box = new Box3();
  box.makeEmpty();

  object.traverse((node) => {
    // `traverse` does not honour visibility, so this check is what implements "skip
    // invisible". It deliberately does not prune the subtree: a hidden wrapper group with
    // visible children is a real pattern here.
    if (!node.visible) return;
    if (node.userData?.[FOCUS_IGNORE]) return;

    const mesh = node as Mesh;
    const geometry = mesh.geometry;
    if (!geometry) return;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    const local = geometry.boundingBox;
    if (!local) return;

    const instanced = node as InstancedMesh;
    if (instanced.isInstancedMesh) {
      for (let i = 0; i < instanced.count; i += 1) {
        instanced.getMatrixAt(i, scratchMatrix);
        scratchBox.copy(local).applyMatrix4(scratchMatrix).applyMatrix4(instanced.matrixWorld);
        box.union(scratchBox);
      }
      return;
    }

    scratchBox.copy(local).applyMatrix4(mesh.matrixWorld);
    box.union(scratchBox);
  });

  if (box.isEmpty()) return null;
  if (!isFinitePoint(box.min) || !isFinitePoint(box.max)) return null;

  return {
    min: [box.min.x, box.min.y, box.min.z],
    max: [box.max.x, box.max.y, box.max.z],
  };
}

/** Bounds around a known centre and size — for objects this repo places analytically. */
export function boundsFromCentreSize(
  centre: readonly [number, number, number],
  size: readonly [number, number, number],
): FocusBounds {
  const half: [number, number, number] = [
    Math.abs(size[0]) / 2,
    Math.abs(size[1]) / 2,
    Math.abs(size[2]) / 2,
  ];
  return {
    min: [centre[0] - half[0], centre[1] - half[1], centre[2] - half[2]],
    max: [centre[0] + half[0], centre[1] + half[1], centre[2] + half[2]],
  };
}

/**
 * Bounds from one of the layout module's ground envelopes, given a height band.
 *
 * Preferred over measuring for anything this repo computes rather than loads: the runway, the
 * apron, the client's airfield. Measuring those would fold in whatever happened to be parked
 * on them at the time, and would change frame to frame.
 */
export function boundsFromEnvelope(envelope: Envelope, minY: number, maxY: number): FocusBounds {
  return {
    min: [envelope.minX, Math.min(minY, maxY), envelope.minZ],
    max: [envelope.maxX, Math.max(minY, maxY), envelope.maxZ],
  };
}

export function boundsCentre(b: FocusBounds): [number, number, number] {
  return [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2];
}

export function boundsSize(b: FocusBounds): [number, number, number] {
  return [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]];
}

/** Half the diagonal — the radius of the sphere that contains the box. */
export function boundsRadius(b: FocusBounds): number {
  const [x, y, z] = boundsSize(b);
  return Math.hypot(x, y, z) / 2;
}

/** All eight corners, for projecting the box onto a camera basis. */
export function boundsCorners(b: FocusBounds): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (const x of [b.min[0], b.max[0]]) {
    for (const y of [b.min[1], b.max[1]]) {
      for (const z of [b.min[2], b.max[2]]) out.push([x, y, z]);
    }
  }
  return out;
}

export function boundsAreFinite(b: FocusBounds): boolean {
  scratchVector.set(b.min[0], b.min[1], b.min[2]);
  if (!isFinitePoint(scratchVector)) return false;
  scratchVector.set(b.max[0], b.max[1], b.max[2]);
  return isFinitePoint(scratchVector);
}
