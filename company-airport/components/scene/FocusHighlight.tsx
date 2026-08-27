'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, Float32BufferAttribute, type Mesh, type MeshBasicMaterial } from 'three';

import { boundsCentre, boundsSize, FOCUS_IGNORE } from '@/lib/three/objectBounds';
import { PALETTE } from '@/lib/three/palette';
import { useAppStore } from '@/store';

// What the camera is focused on, marked in the scene.
//
// GEOMETRY ONLY — no material anywhere in the scene is touched. That is not fastidiousness:
// useGLTF hands out ONE shared Object3D per URL across every mount, so a highlight that wrote
// emissive or opacity onto a structure's material would leak into every other use of that
// model and drift further on each remount. It is exactly the failure useThemedStructureTint's
// WeakMap of pre-write originals exists to prevent, and the cheapest way to be certain is to
// add geometry rather than modify any.
//
// Corner brackets rather than a full wireframe box: a closed box around a 260-unit runway is a
// cage, while brackets read as a viewfinder and stay legible at any subject size.

/** Bracket arm length as a fraction of the subject's smallest side, clamped to world units. */
const ARM_FRACTION = 0.18;
const ARM_MIN = 0.3;
const ARM_MAX = 8;
/** Slack so the brackets sit just off the subject rather than z-fighting its surface. */
const INFLATE = 0.04;
const FADE_LAMBDA = 6;

function buildBrackets(size: [number, number, number]): BufferGeometry {
  const hx = size[0] / 2 + Math.max(size[0], 1) * INFLATE;
  const hy = size[1] / 2 + Math.max(size[1], 1) * INFLATE;
  const hz = size[2] / 2 + Math.max(size[2], 1) * INFLATE;
  const arm = Math.min(ARM_MAX, Math.max(ARM_MIN, Math.min(size[0], size[1], size[2]) * ARM_FRACTION));

  const points: number[] = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const x = sx * hx;
        const y = sy * hy;
        const z = sz * hz;
        // Three arms per corner, one down each axis — 24 segments for the box.
        points.push(x, y, z, x - sx * arm, y, z);
        points.push(x, y, z, x, y - sy * arm, z);
        points.push(x, y, z, x, y, z - sz * arm);
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  return geometry;
}

export function FocusHighlight() {
  // The scalar key, never the focus object — the same dependency discipline CameraDirector uses.
  const focusKey = useAppStore((state) => state.focusKey);

  const bracketsRef = useRef<Mesh | null>(null);
  const ringRef = useRef<Mesh | null>(null);
  const bracketMaterialRef = useRef<MeshBasicMaterial | null>(null);
  const ringMaterialRef = useRef<MeshBasicMaterial | null>(null);

  const shape = useMemo(() => {
    const focus = useAppStore.getState().focus;
    if (!focus) return null;
    const size = boundsSize(focus.bounds);
    return {
      geometry: buildBrackets(size),
      centre: boundsCentre(focus.bounds),
      groundY: focus.bounds.min[1],
      ringRadius: Math.max(1.2, Math.hypot(size[0], size[2]) / 2 + 1.5),
    };
    // focusKey is the value form of the focus object; see the store's note on why.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey]);

  // Geometry we create is ours to dispose. (The useGLTF originals elsewhere are shared and
  // must not be.)
  useEffect(() => {
    const geometry = shape?.geometry;
    return () => geometry?.dispose();
  }, [shape]);

  useFrame((_, delta) => {
    const target = shape ? 1 : 0;
    // Frame-rate-correct easing. A per-FRAME constant snaps at 120 Hz and crawls at the ~1 fps
    // this scene renders at headlessly.
    const blend = 1 - Math.exp(-FADE_LAMBDA * Math.min(delta, 0.1));
    if (bracketMaterialRef.current) {
      const m = bracketMaterialRef.current;
      m.opacity += (target * 0.85 - m.opacity) * blend;
      if (bracketsRef.current) bracketsRef.current.visible = m.opacity > 0.01;
    }
    if (ringMaterialRef.current) {
      const m = ringMaterialRef.current;
      m.opacity += (target * 0.4 - m.opacity) * blend;
      if (ringRef.current) ringRef.current.visible = m.opacity > 0.01;
    }
  });

  if (!shape) return null;

  return (
    <group userData={{ [FOCUS_IGNORE]: true }}>
      {/* raycast disabled on both: the highlight must never swallow the very clicks that set
          focus, and FOCUS_IGNORE keeps it out of any later bounds walk. */}
      <lineSegments
        ref={bracketsRef as never}
        geometry={shape.geometry}
        position={shape.centre}
        raycast={() => null}
        renderOrder={4}
      >
        <lineBasicMaterial
          ref={bracketMaterialRef}
          color={PALETTE.accent}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </lineSegments>

      {/* A ground ring, because a focused object often sits outside the baked contact-shadow
          pool and would otherwise read as floating. Same eased-ring pattern the crowd and the
          client's stand already use. */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[shape.centre[0], shape.groundY + 0.05, shape.centre[2]]}
        raycast={() => null}
        renderOrder={3}
      >
        <ringGeometry args={[shape.ringRadius, shape.ringRadius + 0.5, 64]} />
        <meshBasicMaterial
          ref={ringMaterialRef}
          color={PALETTE.accent}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
