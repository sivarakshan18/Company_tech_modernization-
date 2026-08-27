import type { StateCreator } from 'zustand';

import type { AppState, FocusRequest, SceneSlice } from './types';
import { SceneStep } from './types';

// Dolly limits. The lower bound stops the user pulling back so far that the site
// disappears into the fog band; the upper bound stops them pushing the near plane through
// the geometry they were trying to inspect. Both are deliberately generous — this is a
// viewer control, not a guided-tour rail.
//
// Widened from 0.4..3 for the bigger site: 0.25 pulls far enough back from a close step to
// take in the whole airport, and 8 gets right up to a single aircraft's livery. The near
// plane is 0.5 and MIN_CAMERA_HEIGHT is 0.8, so 8x cannot push the camera through the
// apron even from the tightest authored framing.
export const ZOOM_MIN = 0.25;
export const ZOOM_MAX = 8;

// How far the drag gesture may slide the view from the step's authored centre, in world
// units on the ground plane. Sized to the site in lib/three/airportLayout.ts, which spans
// roughly 456 x 288 units: 160 lets the user explore well beyond any one zone while still
// making it impossible to lose the airport off-screen entirely. (It was 60, sized to the
// 48-unit site that existed before Phase 13.)
export const PAN_LIMIT = 160;

// Orbit limits, in radians of offset from the step's authored angle. Yaw is unbounded —
// swinging all the way round a zone is exactly the point. Pitch is bounded so the gesture
// cannot fight the polar clamp CameraDirector applies when it rebuilds the eye vector.
export const ORBIT_PITCH_LIMIT = 1;

function clampZoom(zoom: number): number {
  // Guard the multiplication in zoomBy: a NaN factor would otherwise persist a NaN
  // into the store and put NaN into a camera transform, which blanks the scene.
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom));
}

// Same NaN reasoning as clampZoom, and the same stakes: pan is added straight into a
// camera position, so one non-finite value blanks the scene until the next step change.
// The drag gesture raycasts against the ground plane, and a ray that is nearly parallel
// to it can produce a huge or infinite intersection, so this is a real path, not a
// theoretical one — PanControls guards it too, but the store is the last line.
function clampPanAxis(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(PAN_LIMIT, Math.max(-PAN_LIMIT, value));
}

const CENTERED_PAN = { x: 0, z: 0 };
const NEUTRAL_ORBIT = { yaw: 0, pitch: 0 };

/**
 * Monotonic sequence behind every focus key.
 *
 * The sequence is what makes re-clicking the SAME object re-frame it: its bounds may genuinely
 * have moved (an aircraft that taxied, an apron that grew a row), and a key of just
 * `kind:id` would compare equal and the camera would sit still.
 */
let focusSequence = 0;
function nextFocusKey(request: FocusRequest): string {
  focusSequence += 1;
  return `${focusSequence}:${request.kind}:${request.id}`;
}

function clampPitch(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(ORBIT_PITCH_LIMIT, Math.max(-ORBIT_PITCH_LIMIT, value));
}

// Keep yaw in (-PI, PI] instead of letting it accumulate: an unbounded float that grows
// every drag eventually loses precision, and the wrapped value is visually identical.
function wrapYaw(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const wrapped = (value + Math.PI) % (Math.PI * 2);
  return (wrapped < 0 ? wrapped + Math.PI * 2 : wrapped) - Math.PI;
}

export const createSceneSlice: StateCreator<AppState, [], [], SceneSlice> = (set, get) => ({
  sceneStep: SceneStep.OpenAirport,
  previousStep: null,
  isTransitioning: false,
  transitionProgress: 0,
  zoom: 1,
  pan: CENTERED_PAN,
  isPanned: false,
  orbit: NEUTRAL_ORBIT,
  isOrbited: false,
  focus: null,
  focusKey: null,

  focusOn: (request) =>
    set({
      focus: request,
      focusKey: nextFocusKey(request),
      isTransitioning: true,
      transitionProgress: 0,
      // The viewer offsets are RELATIVE modifiers applied on top of the camera's base pose,
      // so a 3x zoom or a half-turn of orbit carried into a computed framing means the
      // framing that was computed is not the framing that is seen. Reset them here exactly as
      // goToStep does — they stay fully live afterwards, which is what "orbit still works
      // after focusing" means. Focus itself NEVER writes zoom/pan/orbit; it writes the base
      // pose, and PanControls remains their only other writer.
      zoom: 1,
      pan: CENTERED_PAN,
      isPanned: false,
      orbit: NEUTRAL_ORBIT,
      isOrbited: false,
    }),

  clearFocus: () => {
    if (get().focus === null) return;
    set({ focus: null, focusKey: null, isTransitioning: true, transitionProgress: 0 });
  },

  goToStep: (step, focus = null) => {
    const state = get();
    const current = state.sceneStep;
    const focusKey = focus ? nextFocusKey(focus) : null;
    // A bare goToStep CLEARS focus: every step is an authored framing, and carrying a focus
    // into it is the same failure the zoom/pan/orbit reset exists to prevent. The guard has to
    // account for that, or re-entering the current step with a focus would be a no-op.
    if (step === current && focusKey === state.focusKey) return;
    // Reset the dolly, the pan AND the orbit on every step change: each step's keyframe
    // is an authored framing, and carrying a 3x zoom, a 160-unit slide or a half-turn of
    // orbit into it would land the user inside the terminal wall or looking at empty
    // apron. The GSAP tween then runs from wherever the camera actually is, so this reads
    // as part of the transition rather than as a snap.
    set({
      previousStep: current,
      sceneStep: step,
      focus,
      focusKey,
      isTransitioning: true,
      transitionProgress: 0,
      zoom: 1,
      pan: CENTERED_PAN,
      isPanned: false,
      orbit: NEUTRAL_ORBIT,
      isOrbited: false,
    });
  },
  setTransitioning: (isTransitioning) => set({ isTransitioning }),
  setTransitionProgress: (transitionProgress) => set({ transitionProgress }),
  setZoom: (zoom) => set({ zoom: clampZoom(zoom) }),
  zoomBy: (factor) => set((state) => ({ zoom: clampZoom(state.zoom * factor) })),
  resetZoom: () => set({ zoom: 1 }),
  panBy: (dx, dz) =>
    set((state) => {
      const x = clampPanAxis(state.pan.x + dx);
      const z = clampPanAxis(state.pan.z + dz);
      // Bail out without writing when the clamp already had us pinned and the drag is
      // pushing further into the same wall — otherwise every pointermove at the limit
      // publishes an identical object and wakes every subscriber for nothing.
      if (x === state.pan.x && z === state.pan.z) return state;
      return { pan: { x, z }, isPanned: x !== 0 || z !== 0 };
    }),
  resetPan: () => set({ pan: CENTERED_PAN, isPanned: false }),
  orbitBy: (dYaw, dPitch) =>
    set((state) => {
      const yaw = wrapYaw(state.orbit.yaw + dYaw);
      const pitch = clampPitch(state.orbit.pitch + dPitch);
      // Same early-return as panBy: at the pitch limit a continuing drag would otherwise
      // republish an identical object on every pointermove.
      if (yaw === state.orbit.yaw && pitch === state.orbit.pitch) return state;
      return { orbit: { yaw, pitch }, isOrbited: yaw !== 0 || pitch !== 0 };
    }),
  resetOrbit: () => set({ orbit: NEUTRAL_ORBIT, isOrbited: false }),
});
