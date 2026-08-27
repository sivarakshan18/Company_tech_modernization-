'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { DirectionalLight } from 'three';

import { AIRPORT_ZONES, SITE_CENTRE } from '@/lib/three/airportLayout';
import { STEP_FOCUS_ZONE } from '@/lib/three/cameraKeyframes';
import { useScenePalette } from '@/lib/three/sceneTheme';
import { useAppStore } from '@/store';
import { boundsCentre, boundsSize } from '@/lib/three/objectBounds';

/**
 * Moves the key light's shadow frustum onto whatever the current step is looking at.
 *
 * One directional light cannot hold usable shadow resolution over a 456 x 288 site. At
 * the old 48-unit scale a single +/-60 frustum covered everything comfortably; stretched
 * over the current site the same 2048px map works out to roughly four times fewer texels
 * per metre, and every contact shadow turns to mush.
 *
 * Rather than adding lights, the one shadow caster follows the action: its target tracks
 * the active zone's centre and its frustum stays tight, so shadow detail is always spent
 * where the camera is. Steps that are not about one place (the establishing shot, the
 * departure) fall back to the site centre with a wide frustum, where soft shadows are the
 * correct look anyway.
 *
 * Implemented imperatively for two reasons. The light's `target` is an Object3D that must
 * be in the scene graph and have its world matrix updated by hand after a move, and the
 * shadow camera needs `updateProjectionMatrix()` after its bounds change — neither is
 * something React reconciliation does. The renderer objects are read off the `useFrame`
 * callback's state argument rather than a top-level `useThree()` destructure, matching
 * ExposureSync and every other imperative bridge here, because `react-hooks/immutability`
 * rejects writing to a value returned from a hook.
 */

/**
 * Offset from the shadow target to the light itself — i.e. THE SUN'S DIRECTION.
 *
 * Moving the light WITH its target keeps that direction fixed as the frustum travels;
 * leaving the light at a fixed world position instead would swing the sun through 180
 * degrees between the west terminal and the east service pad, and every shadow in the scene
 * would rotate with it.
 *
 * It used to be the constant below, which is why day and night had identical shadows. It is
 * now `palette.sunOffset`, because a LOW sun is the single biggest difference between
 * "daylight, re-graded" and golden hour: it lengthens every shadow across the aprons and
 * rakes the structures from the side. Night and day still read this exact triple.
 */
const DEFAULT_SUN_OFFSET: [number, number, number] = [70, 110, 55];

/** Half-width of the shadow frustum when focused on a single zone. */
const FOCUSED_EXTENT = 60;
/** Fallback for steps with no single subject. Softer, but nothing is in close-up either. */
const WIDE_EXTENT = 190;
/** How fast the frustum slides between zones, in world units per second. */
const FOLLOW_SPEED = 240;

export function ShadowFocus({ lightRef }: { lightRef: React.RefObject<DirectionalLight | null> }) {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const palette = useScenePalette();
  const current = useRef({ x: SITE_CENTRE[0], z: SITE_CENTRE[2], extent: WIDE_EXTENT });
  // Eased, not snapped, for the same reason the frustum's own travel is: a theme change
  // would otherwise swing every shadow in frame through ninety degrees on one frame. The
  // dissolve covers most of it, but a sun that arrives already in place is what makes the
  // scene look settled when the veil lifts.
  const sun = useRef<[number, number, number]>([...DEFAULT_SUN_OFFSET]);

  useFrame((_, delta) => {
    const light = lightRef.current;
    if (!light) return;

    const targetSun = palette.sunOffset;
    const sunBlend = Math.min(1, delta * 2.5);
    sun.current[0] += (targetSun[0] - sun.current[0]) * sunBlend;
    sun.current[1] += (targetSun[1] - sun.current[1]) * sunBlend;
    sun.current[2] += (targetSun[2] - sun.current[2]) * sunBlend;

    // A FOCUS wins over the step's zone. Without this the focused object is very often
    // outside the shadow frustum entirely — focus the runway (x 100) while in the fleet mode
    // (apron centre x -82) and the subject is 182 units from a frustum only 60 wide, so it
    // casts and receives nothing and reads as flat cardboard. Worse for the runway and the
    // client's airfield, which have no zone at all.
    const focus = useAppStore.getState().focus;
    const zoneId = STEP_FOCUS_ZONE[sceneStep];
    const zone = zoneId ? AIRPORT_ZONES[zoneId] : null;
    let targetX = zone ? zone.centre[0] : SITE_CENTRE[0];
    let targetZ = zone ? zone.centre[2] : SITE_CENTRE[2];
    let targetExtent = zone ? FOCUSED_EXTENT : WIDE_EXTENT;
    if (focus) {
      const centre = boundsCentre(focus.bounds);
      const size = boundsSize(focus.bounds);
      targetX = centre[0];
      targetZ = centre[2];
      // Cover the subject plus room for its own shadow to fall. Clamped to the same band the
      // zone path uses, so the derived normalBias and radius below stay in their tested range.
      targetExtent = Math.min(
        WIDE_EXTENT,
        Math.max(FOCUSED_EXTENT, Math.max(size[0], size[2]) * 0.9 + 25),
      );
    }

    // Ease rather than snap: a step change would otherwise pop every shadow in frame on
    // the first frame of the transition, before the camera has even started moving.
    const step = Math.min(1, (FOLLOW_SPEED * delta) / Math.max(1, Math.hypot(targetX - current.current.x, targetZ - current.current.z)));
    const blend = Math.min(1, Math.max(step, delta * 2));
    current.current.x += (targetX - current.current.x) * blend;
    current.current.z += (targetZ - current.current.z) * blend;
    current.current.extent += (targetExtent - current.current.extent) * blend;

    const { x, z, extent } = current.current;
    light.position.set(x + sun.current[0], sun.current[1], z + sun.current[2]);
    light.target.position.set(x, 0, z);
    // The target is not part of any React-rendered subtree, so nothing else will update
    // its world matrix for us.
    light.target.updateMatrixWorld();

    const shadowCamera = light.shadow.camera;
    if (Math.abs(shadowCamera.right - extent) > 0.5) {
      shadowCamera.left = -extent;
      shadowCamera.right = extent;
      shadowCamera.top = extent;
      shadowCamera.bottom = -extent;
      shadowCamera.updateProjectionMatrix();

      // Softness and acne suppression are DERIVED from the frustum that was just written,
      // because this is the only place that knows the current texel density. Typing them
      // as constants would make them silently wrong the moment the extent changes — the
      // same reason the departure's arc-length gates are sampled rather than hand-tuned.
      //
      // normalBias is measured in world units and must scale with the texel footprint;
      // radius is measured in TEXELS and is the softness lever on three's current PCF
      // path (a 5-tap Vogel disk rotated by per-pixel noise). PCFSoftShadowMap is
      // deprecated in this version and silently coerced, so radius is what remains.
      const mapSize = light.shadow.mapSize.x || 2048;
      const texelWorld = (extent * 2) / mapSize;
      light.shadow.normalBias = texelWorld * 1.5;
      light.shadow.radius = extent > 120 ? 6 : 3;
    }
  });

  return null;
}
