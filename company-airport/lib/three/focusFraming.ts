import { Vector3 } from 'three';

import type { CameraTarget } from '@/lib/three/cameraKeyframes';
import {
  boundsCentre,
  boundsCorners,
  boundsSize,
  boundsAreFinite,
  type FocusBounds,
} from '@/lib/three/objectBounds';

// Click-to-focus: turning an object's real bounds into a camera pose that frames it.
//
// THE FIT IS NOT `maxDimension * multiplier`, and this repo already documents why twice
// (cameraKeyframes' portfolioTarget, and the "fit a camera's WIDTH against the horizontal fov"
// gotcha in CLAUDE.md). Two separate things go wrong with the naive form:
//
//   * three's `PerspectiveCamera.fov` is the VERTICAL fov. Fitting a subject's width against
//     it over-pulls by the aspect ratio — about 58% on a 16:10 viewport — so everything ends
//     up a speck in an empty frame.
//   * a single "max dimension" is direction-blind. Runway 1 is 260 long and 5 wide; viewed
//     down its own axis it subtends ~39 units of screen height, and the other 122 units are
//     DEPTH toward the camera. Feeding 260 into a distance formula frames a runway from four
//     times too far away, while ignoring the depth puts the eye inside the pavement.
//
// So the subject's corners are projected onto the camera's own basis, width is fitted against
// the horizontal fov and height against the vertical, and the half-depth is added on.

export type FocusKind =
  | 'aircraft'
  | 'heroAircraft'
  | 'groupOfFlights'
  | 'terminal'
  | 'controlTower'
  | 'departureBoard'
  | 'runway'
  | 'destination'
  | 'servicePad'
  | 'fuelFarm'
  | 'clientReception'
  | 'statsBoard'
  | 'person'
  | 'small';

export interface FocusProfile {
  /** Direction from the subject TOWARD the eye. Normalised here, so magnitude is free. */
  viewDirection: [number, number, number];
  fov: number;
  /** Margin on the fitted distance. 1.0 means the subject exactly fills the frame. */
  framingMultiplier: number;
  minDistance: number;
  maxDistance: number;
  /** Look-at lift as a fraction of the subject's HEIGHT. Positive frames it taller. */
  verticalOffset: number;
  /** Look-at slide along camera-right, as a fraction of the subject's on-screen half-width. */
  horizontalOffset: number;
  duration: number;
  ease: string;
}

const EASE = 'power2.inOut';

/**
 * Per-kind framing. An EXHAUSTIVE Record for the same reason CAMERA_KEYFRAMES and
 * STEP_FOCUS_ZONE are: adding a kind then makes the compiler enumerate every site that has to
 * account for it, which a Partial or a defaulted lookup would not.
 *
 * The distances these produce form a deliberate ladder — person 6, stats board 10, parked
 * aircraft ~15, hero aircraft ~23, board ~28, tower ~36, terminal ~56, apron ~172, runway ~234.
 * That ladder IS the requirement that big and small things are not framed from one distance,
 * and scripts/verify/focus.ts asserts it is monotonic.
 */
export const FOCUS_PROFILES: Record<FocusKind, FocusProfile> = {
  // Close three-quarter view. The parked hull is ~6.9 x 2.2 x 7.5 at FLEET_SCALE.
  aircraft: {
    viewDirection: [0.62, 0.42, 0.66],
    fov: 38,
    framingMultiplier: 1.25,
    minDistance: 12,
    maxDistance: 48,
    verticalOffset: 0.05,
    horizontalOffset: 0,
    duration: 1.2,
    ease: EASE,
  },
  // The same lens on the towed, HERO_SCALE aircraft — half again as large.
  heroAircraft: {
    viewDirection: [0.62, 0.42, 0.66],
    fov: 38,
    framingMultiplier: 1.25,
    minDistance: 12,
    maxDistance: 60,
    verticalOffset: 0.05,
    horizontalOffset: 0,
    duration: 1.4,
    ease: EASE,
  },
  // Medium-wide over the whole apron. Sub-1.0 for the reason APRON_FRAME_FILL is 0.92: at a
  // generous margin a small fleet reads as specks on a lot of concrete.
  groupOfFlights: {
    viewDirection: [0.3, 0.58, 0.76],
    fov: 48,
    framingMultiplier: 0.95,
    minDistance: 60,
    maxDistance: 340,
    verticalOffset: 0,
    horizontalOffset: 0,
    duration: 2,
    ease: EASE,
  },
  // The client reception, from the front quarter on its +Z facade — the side that carries the
  // alcove, the sign and the figures. The building is 22 x 13.9 x 10.7, so it sits between the
  // control tower and the terminal on the distance ladder: wider than the tower, well short of
  // the terminal's 44-unit frontage.
  clientReception: {
    // Front-quarter on the building's +X facade — it stands square to the grid facing due
    // east, so the side carrying the doors, the sign and the people is the one on +X. A
    // +Z-leaning direction here would frame its blank flank.
    viewDirection: [0.82, 0.38, 0.42],
    // 38, not 42, and 1.3 rather than 1.2. At the wider lens this 22-unit facade fitted at 43
    // units — INSIDE the control tower's 47, i.e. a bigger building framed closer than a
    // smaller one, which is exactly what the ladder assertion in scripts/verify/focus.ts
    // exists to catch. A longer lens also flattens the perspective, which suits architecture.
    fov: 46,
    framingMultiplier: 1.3,
    minDistance: 20,
    maxDistance: 120,
    // A shade of lift, so the rooftop sign is inside the frame rather than clipped by its top
    // edge — it stands proud of the roof the fit is measured to.
    verticalOffset: 0.06,
    horizontalOffset: 0,
    duration: 1.7,
    ease: EASE,
  },
  // Wide architectural, from the concourse (+Z) side — where the doors, the crew walk and
  // step 2's camera all are. The facade is 44 x 20 x 26.
  terminal: {
    viewDirection: [-0.18, 0.4, 0.9],
    fov: 45,
    // 1.32, not 1.15. The MEASURED model is larger than TERMINAL_FOOTPRINT's declared
    // 44 x 20 x 26 — the roof shell curves out past the shell the footprint describes — so a
    // margin tuned against the declared size framed the real building with its base cropped.
    // A measured subject deserves more headroom than a declared one.
    framingMultiplier: 1.32,
    minDistance: 30,
    maxDistance: 180,
    // Halved with the margin: lifting the aim as well as tightening the frame pushed the
    // building's base off the bottom edge.
    verticalOffset: 0.05,
    horizontalOffset: 0,
    duration: 2,
    ease: EASE,
  },
  // Medium distance with the look-at riding high, so the mast rises through the frame rather
  // than sitting centred — the "slight upward framing" a tower wants.
  controlTower: {
    viewDirection: [0.55, 0.42, 0.72],
    fov: 40,
    framingMultiplier: 1.25,
    minDistance: 22,
    maxDistance: 120,
    verticalOffset: 0.18,
    horizontalOffset: 0,
    duration: 1.8,
    ease: EASE,
  },
  // Front-facing and readable. A longer lens (36, not 44) flattens the perspective so the
  // canvas-drawn rows stay legible, and the look-at slides left of centre to clear the panel
  // that opens in the left rail — the same job offsetLookAt does for the step-6 keyframe.
  departureBoard: {
    viewDirection: [0.1, 0.28, 0.955],
    fov: 36,
    framingMultiplier: 1.12,
    minDistance: 18,
    maxDistance: 90,
    verticalOffset: 0,
    horizontalOffset: -0.12,
    duration: 1.6,
    ease: EASE,
  },
  // Long-axis, from the northern threshold departures actually enter. This is the case that
  // proves the projected fit is necessary: 260 units of length become ~39 of screen height
  // and ~122 of depth.
  runway: {
    viewDirection: [0.18, 0.3, -0.94],
    fov: 42,
    framingMultiplier: 1.1,
    minDistance: 80,
    maxDistance: 420,
    verticalOffset: 0,
    horizontalOffset: 0,
    duration: 2.4,
    ease: EASE,
  },
  // The whole delivery area. Distinct from CLIENT_AIRPORT.cameraArrival, which is step 9's
  // close arrival shot of one aircraft on the stand — a different subject.
  destination: {
    viewDirection: [0.62, 0.48, 0.62],
    fov: 46,
    framingMultiplier: 1.15,
    minDistance: 40,
    maxDistance: 260,
    verticalOffset: 0,
    horizontalOffset: 0,
    duration: 2.4,
    ease: EASE,
  },
  // The hangar's mouth faces -Z toward its stand, so that is the only side worth looking from.
  servicePad: {
    viewDirection: [0.6, 0.42, -0.68],
    fov: 42,
    framingMultiplier: 1.2,
    minDistance: 24,
    maxDistance: 130,
    verticalOffset: 0.05,
    horizontalOffset: 0,
    duration: 1.8,
    ease: EASE,
  },
  fuelFarm: {
    viewDirection: [0.45, 0.45, 0.77],
    fov: 42,
    framingMultiplier: 1.2,
    minDistance: 20,
    maxDistance: 110,
    verticalOffset: 0,
    horizontalOffset: 0,
    duration: 1.6,
    ease: EASE,
  },
  // Small and front-facing: the fit wants ~8 units and the minimum is what actually decides.
  statsBoard: {
    viewDirection: [0.05, 0.2, 0.98],
    fov: 34,
    framingMultiplier: 1.1,
    minDistance: 10,
    maxDistance: 50,
    verticalOffset: 0,
    horizontalOffset: 0,
    duration: 1.4,
    ease: EASE,
  },
  // A 1.7-unit figure. minDistance is what stops the camera ending up inside someone's head;
  // CAMERA_NEAR is 0.5 and the eye floor is 0.8.
  person: {
    viewDirection: [0.55, 0.3, 0.78],
    fov: 36,
    framingMultiplier: 1.3,
    minDistance: 6,
    maxDistance: 30,
    verticalOffset: 0,
    horizontalOffset: 0,
    duration: 1.2,
    ease: EASE,
  },
  small: {
    viewDirection: [0.5, 0.4, 0.77],
    fov: 40,
    framingMultiplier: 1.25,
    minDistance: 8,
    maxDistance: 60,
    verticalOffset: 0,
    horizontalOffset: 0,
    duration: 1.4,
    ease: EASE,
  },
};

/** Nothing is framed as thinner than this. A runway's height is exactly zero. */
const MIN_SUBJECT_EXTENT = 0.5;
/** Matches CameraDirector's own floor, so the tween does not aim below where it can sit. */
const FOCUS_MIN_EYE_HEIGHT = 1.2;

/**
 * Straight-line camera travel past which a focus routes through the overview via-point.
 *
 * A focus does NOT change sceneStep, so the director's step-distance test would read zero and
 * send the camera in a straight line — which across this site clips through the terminal or
 * the tower and reads as a teleport. That is the same reason non-adjacent step jumps route
 * through the overview.
 */
export const FOCUS_VIA_DISTANCE = 130;

/** A long move should not take the same 1.4 s as a short one. */
export function focusDuration(base: number, travel: number): number {
  const stretch = Math.min(1.9, 1 + travel / 320);
  return base * stretch;
}

const forward = new Vector3();
const right = new Vector3();
const up = new Vector3();
const WORLD_UP = new Vector3(0, 1, 0);
const corner = new Vector3();
const centreVec = new Vector3();

/**
 * The camera pose that frames `bounds`.
 *
 * Returns null rather than a NaN pose if anything is degenerate — the caller falls back to the
 * step's authored keyframe. A non-finite value reaching the GSAP proxy blanks the scene.
 */
export function computeFocusTarget(
  bounds: FocusBounds,
  profile: FocusProfile,
  aspect: number,
): CameraTarget | null {
  if (!boundsAreFinite(bounds)) return null;

  const centre = boundsCentre(bounds);
  const size = boundsSize(bounds);
  const safeHeight = Math.max(size[1], MIN_SUBJECT_EXTENT);
  const safeAspect = Number.isFinite(aspect) && aspect > 0.2 && aspect < 8 ? aspect : 1.6;

  // Camera basis. `forward` points from the eye toward the subject.
  forward.set(...profile.viewDirection).normalize().multiplyScalar(-1);
  if (!Number.isFinite(forward.x) || forward.lengthSq() < 1e-6) return null;
  right.crossVectors(forward, WORLD_UP);
  // A straight-down view collapses the cross product; fall back to world +X.
  if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
  right.normalize();
  up.crossVectors(right, forward).normalize();

  // Project the corners onto that basis to get the subject's real on-screen half-extents.
  centreVec.set(centre[0], centre[1], centre[2]);
  let halfRight = 0;
  let halfUp = 0;
  let halfForward = 0;
  for (const point of boundsCorners(bounds)) {
    corner.set(point[0], point[1], point[2]).sub(centreVec);
    halfRight = Math.max(halfRight, Math.abs(corner.dot(right)));
    halfUp = Math.max(halfUp, Math.abs(corner.dot(up)));
    halfForward = Math.max(halfForward, Math.abs(corner.dot(forward)));
  }
  halfRight = Math.max(halfRight, MIN_SUBJECT_EXTENT);
  halfUp = Math.max(halfUp, MIN_SUBJECT_EXTENT);

  const halfFovY = (profile.fov / 2) * (Math.PI / 180);
  const tanY = Math.tan(halfFovY);
  if (!Number.isFinite(tanY) || tanY <= 1e-6) return null;

  // Width against the HORIZONTAL fov, height against the vertical, whichever needs more room.
  const fitted = Math.max(halfRight / (tanY * safeAspect), halfUp / tanY);
  // The fit places the subject's CENTRE at that distance; the near face is halfForward closer.
  const distance = Math.min(
    profile.maxDistance,
    Math.max(profile.minDistance, fitted * profile.framingMultiplier + halfForward),
  );
  if (!Number.isFinite(distance)) return null;

  // The offsets move the LOOK-AT, never the eye — moving the look-at preserves the authored
  // approach angle, which is the same trick offsetLookAt and OVERVIEW_POSE use.
  const lookAt: [number, number, number] = [
    centre[0] + up.x * profile.verticalOffset * safeHeight + right.x * profile.horizontalOffset * halfRight,
    centre[1] + up.y * profile.verticalOffset * safeHeight + right.y * profile.horizontalOffset * halfRight,
    centre[2] + up.z * profile.verticalOffset * safeHeight + right.z * profile.horizontalOffset * halfRight,
  ];

  const position: [number, number, number] = [
    lookAt[0] - forward.x * distance,
    Math.max(FOCUS_MIN_EYE_HEIGHT, lookAt[1] - forward.y * distance),
    lookAt[2] - forward.z * distance,
  ];

  if (position.some((v) => !Number.isFinite(v)) || lookAt.some((v) => !Number.isFinite(v))) {
    return null;
  }

  return { position, lookAt, fov: profile.fov, duration: profile.duration, ease: profile.ease };
}

/**
 * Bounds of one aircraft standing at a known place.
 *
 * Instanced aircraft have no addressable per-instance object to measure — every click path in
 * this repo closes over the flight id by map index rather than reading `event.instanceId` —
 * and the merged airframe geometry is shared by the whole fleet. Stand position plus the
 * hull's own measured extent is exact for a parked aircraft and needs no new plumbing.
 */
export function aircraftBounds(
  position: readonly [number, number, number],
  hullSize: readonly [number, number, number],
  scale: number,
  parkHeight: number,
): FocusBounds {
  const size: [number, number, number] = [
    hullSize[0] * scale,
    hullSize[1] * scale,
    hullSize[2] * scale,
  ];
  return {
    min: [position[0] - size[0] / 2, parkHeight, position[2] - size[2] / 2],
    max: [position[0] + size[0] / 2, parkHeight + size[1], position[2] + size[2] / 2],
  };
}
