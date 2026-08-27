'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Plane, Raycaster, Vector2, Vector3 } from 'three';

import { consumeDragFlag, markDragged } from '@/lib/three/dragGesture';
import { useAppStore } from '@/store';

// Google-Earth-style grab-panning: press on the ground, drag, and the point you grabbed
// stays under the cursor while the whole view slides with it.
//
// The gesture is a RAYCAST against the ground plane, not a pixels-to-world ratio. On
// pointerdown we record where the cursor's ray meets y=0; each frame we raycast again and
// pan by the difference, which puts the grabbed point back under the cursor. Doing it
// this way makes the control automatically correct at any camera yaw, pitch, height and
// zoom — there is no sensitivity constant to tune, and it stays correct on the step-5
// orbit and the step-9 chase, where the camera is already moving on its own.
//
// Phase 13 added the other half of the viewer controls: ORBIT. A bigger airport is one
// you have to be able to look around in, not just slide across, so right-drag (or
// shift + left-drag, for trackpads and anyone whose right button is spoken for) swings
// the eye around the step's look-at point. Left-drag still pans, pinch still zooms.
//
// This component owns the INPUT only. The resulting offsets live in sceneSlice and are
// applied to the camera by CameraDirector, which is the one component allowed to touch
// the camera.

// Below this the gesture is a click, not a drag. Small enough that a deliberate drag is
// never mistaken for a click, large enough to absorb the hand tremor in a normal press —
// without it, every aircraft click would also nudge the view a pixel or two.
const DRAG_THRESHOLD_PX = 4;

// A ray that is nearly parallel to the ground meets it enormously far away, or never.
// Both guards exist because that intersection is what the pan delta is computed from: an
// unguarded near-horizon drag produces a delta in the thousands and the view jumps
// straight to the clamp limit in one frame.
const MIN_RAY_VERTICAL = 0.05;
const MAX_RAY_DISTANCE = 2000;

// Post-release glide. 0.9 per 60fps frame decays to roughly a tenth over ~22 frames,
// which reads as weight rather than as slipperiness. Below MIN_GLIDE_SPEED (world units
// per second) the motion is sub-pixel and only costs store writes, so it stops.
const GLIDE_DECAY = 0.9;
const MIN_GLIDE_SPEED = 0.02;

// Radians of orbit per pixel dragged. Tuned so a drag across roughly a third of a
// 1440px viewport swings a quarter turn — enough to get behind a structure in one
// gesture without the view spinning away from a small correction.
const ORBIT_YAW_PER_PX = 0.005;
const ORBIT_PITCH_PER_PX = 0.004;

const GROUND_PLANE = new Plane(new Vector3(0, 1, 0), 0);

// The grab/grabbing cursor is CSS on the viewport frame in ExperienceRoot, not something
// this component assigns. Writing gl.domElement.style here trips react-hooks/immutability
// (mutating a value returned from a hook), and `cursor-grab active:cursor-grabbing` is
// both simpler and more responsive — :active flips on press rather than waiting for the
// drag threshold to be crossed.

export function PanControls() {
  const gl = useThree((state) => state.gl);
  // Read only — raycasting reads the camera's matrices and never writes to it, so this is
  // not the mutation react-hooks/immutability guards against (CameraDirector reads the
  // same value the same way).
  const camera = useThree((state) => state.camera);
  const panBy = useAppStore((state) => state.panBy);
  const zoomBy = useAppStore((state) => state.zoomBy);
  const orbitBy = useAppStore((state) => state.orbitBy);

  // Per-gesture scratch state, deliberately in refs: it changes at pointer rate and
  // nothing renders from it, so React state (or the store) would re-render this component
  // continuously through every drag for no visible reason.
  const grabPointRef = useRef<Vector3 | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const startClientRef = useRef({ x: 0, y: 0 });
  const passedThresholdRef = useRef(false);
  /** Latest pointer position, consumed once per frame — see the useFrame note below. */
  const pendingClientRef = useRef<{ x: number; y: number } | null>(null);
  const velocityRef = useRef({ x: 0, z: 0 });
  // Pinch state, kept alongside so a second finger cleanly takes the gesture over.
  const pinchDistanceRef = useRef<number | null>(null);
  const activePointersRef = useRef(new Map<number, { x: number; y: number }>());
  // Published by the effect so useFrame reuses exactly the same raycast, and the same
  // guards, rather than duplicating them.
  const groundPointAtRef = useRef<((clientX: number, clientY: number) => Vector3 | null) | null>(null);
  // Orbit gesture state. Accumulated here and flushed once per frame for the same reason
  // the pan is: a browser can deliver several pointermoves between frames, and one store
  // write per frame is all the camera can consume anyway.
  const orbitPointerRef = useRef<number | null>(null);
  const orbitLastRef = useRef({ x: 0, y: 0 });
  const pendingOrbitRef = useRef({ dx: 0, dy: 0 });

  useEffect(() => {
    const canvas = gl.domElement;
    const raycaster = new Raycaster();
    const ndc = new Vector2();
    const hit = new Vector3();

    /** Where this pointer's ray meets y=0, or null when the ray is too shallow to trust. */
    const groundPointAt = (clientX: number, clientY: number): Vector3 | null => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (Math.abs(raycaster.ray.direction.y) < MIN_RAY_VERTICAL) return null;
      const point = raycaster.ray.intersectPlane(GROUND_PLANE, hit);
      if (!point) return null;
      if (!Number.isFinite(point.x) || !Number.isFinite(point.z)) return null;
      if (raycaster.ray.origin.distanceTo(point) > MAX_RAY_DISTANCE) return null;
      return point;
    };

    const stopGlide = () => {
      velocityRef.current.x = 0;
      velocityRef.current.z = 0;
    };

    const endGesture = () => {
      grabPointRef.current = null;
      activePointerRef.current = null;
      passedThresholdRef.current = false;
      pendingClientRef.current = null;
    };

    const endOrbit = () => {
      orbitPointerRef.current = null;
      pendingOrbitRef.current.dx = 0;
      pendingOrbitRef.current.dy = 0;
    };

    /** Right button, or shift + left for trackpads and anyone whose right button is taken. */
    const isOrbitGesture = (event: PointerEvent) => event.button === 2 || (event.button === 0 && event.shiftKey);

    // Without this, a right-drag pops the browser menu mid-gesture.
    const onContextMenu = (event: MouseEvent) => event.preventDefault();

    const onPointerDown = (event: PointerEvent) => {
      // Read straight off the store rather than through a selector: subscribing would
      // rebind every listener each time step 7 hands off to the DOM dashboard, and this
      // component renders nothing, so there is nothing for a subscription to update.
      if (!useAppStore.getState().canvasInteractive) return;

      if (isOrbitGesture(event)) {
        // An orbit cancels any in-flight pan rather than running both off one pointer.
        stopGlide();
        endGesture();
        orbitPointerRef.current = event.pointerId;
        orbitLastRef.current = { x: event.clientX, y: event.clientY };
        canvas.setPointerCapture(event.pointerId);
        return;
      }

      // Primary button only — middle is left to the browser and to any future gesture
      // rather than being silently claimed here.
      if (event.button !== 0) return;

      // Clear any flag left over from a drag that ended away from a clickable object.
      // Without this the NEXT genuine click would be swallowed as "that was a drag".
      consumeDragFlag();

      activePointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (activePointersRef.current.size === 2) {
        // A second finger converts the gesture into a pinch. Drop the in-flight pan
        // rather than letting one finger fight the zoom.
        const [a, b] = [...activePointersRef.current.values()];
        pinchDistanceRef.current = Math.hypot(a.x - b.x, a.y - b.y);
        stopGlide();
        endGesture();
        return;
      }
      if (activePointersRef.current.size > 2) return;

      const point = groundPointAt(event.clientX, event.clientY);
      if (!point) return;

      // Grabbing again cancels any glide still running.
      stopGlide();

      grabPointRef.current = point.clone();
      activePointerRef.current = event.pointerId;
      startClientRef.current = { x: event.clientX, y: event.clientY };
      passedThresholdRef.current = false;
      pendingClientRef.current = null;
      canvas.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (orbitPointerRef.current === event.pointerId) {
        const dx = event.clientX - orbitLastRef.current.x;
        const dy = event.clientY - orbitLastRef.current.y;
        orbitLastRef.current = { x: event.clientX, y: event.clientY };
        pendingOrbitRef.current.dx += dx;
        pendingOrbitRef.current.dy += dy;
        // Same reason the pan marks it: a gesture that happens to finish over an aircraft
        // is the user looking around, not picking a project.
        if (Math.abs(dx) + Math.abs(dy) > 0) markDragged();
        return;
      }

      if (activePointersRef.current.has(event.pointerId)) {
        activePointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      }

      // Pinch-to-zoom rides the existing dolly action, so touch zoom adds no new state.
      if (activePointersRef.current.size === 2 && pinchDistanceRef.current !== null) {
        const [a, b] = [...activePointersRef.current.values()];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance > 0 && pinchDistanceRef.current > 0) {
          zoomBy(distance / pinchDistanceRef.current);
        }
        pinchDistanceRef.current = distance;
        return;
      }

      if (grabPointRef.current === null || activePointerRef.current !== event.pointerId) return;

      if (!passedThresholdRef.current) {
        const dx = event.clientX - startClientRef.current.x;
        const dy = event.clientY - startClientRef.current.y;
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
        passedThresholdRef.current = true;
      }
      // Re-marked every move, not once at the crossing: a click handler may consume (and
      // therefore clear) the flag part-way through a gesture that is still going.
      markDragged();

      // Record and return — the raycast and the store write happen once per frame, in
      // useFrame. Doing them here would be a correctness bug, not just extra work: see
      // the explanation there.
      pendingClientRef.current = { x: event.clientX, y: event.clientY };
    };

    const onPointerUp = (event: PointerEvent) => {
      if (orbitPointerRef.current === event.pointerId) {
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
        endOrbit();
        return;
      }
      activePointersRef.current.delete(event.pointerId);
      if (activePointersRef.current.size < 2) pinchDistanceRef.current = null;
      if (activePointerRef.current !== event.pointerId) return;
      // A press that never crossed the threshold was a click — leave no residual
      // velocity, or a stationary tap would drift the view afterwards.
      if (!passedThresholdRef.current) stopGlide();
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      endGesture();
    };

    const onPointerCancel = (event: PointerEvent) => {
      if (orbitPointerRef.current === event.pointerId) endOrbit();
      activePointersRef.current.delete(event.pointerId);
      pinchDistanceRef.current = null;
      stopGlide();
      if (activePointerRef.current === event.pointerId) endGesture();
    };

    // A drag interrupted by alt-tab never receives its pointerup, so without this the
    // gesture would stay open and the next move would pan from a stale grab point.
    const onBlur = () => {
      activePointersRef.current.clear();
      pinchDistanceRef.current = null;
      stopGlide();
      endGesture();
      endOrbit();
    };

    groundPointAtRef.current = groundPointAt;
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('blur', onBlur);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('blur', onBlur);
      groundPointAtRef.current = null;
    };
  }, [camera, gl, panBy, zoomBy]);

  useFrame((_state, delta) => {
    // Flush the orbit gesture first: it is independent of the pan's raycast loop, and
    // doing it here rather than in the pointermove handler keeps store writes to one per
    // frame, matching how CameraDirector consumes them.
    const orbitDelta = pendingOrbitRef.current;
    if (orbitDelta.dx !== 0 || orbitDelta.dy !== 0) {
      orbitBy(-orbitDelta.dx * ORBIT_YAW_PER_PX, -orbitDelta.dy * ORBIT_PITCH_PER_PX);
      orbitDelta.dx = 0;
      orbitDelta.dy = 0;
    }

    const groundPointAt = groundPointAtRef.current;
    const grabPoint = grabPointRef.current;
    const pending = pendingClientRef.current;

    // THE ONCE-PER-FRAME RULE.
    //
    // Translating the camera on the ground axes moves the ray's origin but not its
    // direction, so the point it hits on y=0 moves by exactly the same vector. That makes
    // `pan += grabPoint - currentHit` exact — but only while the camera the raycast used
    // already reflects the pan currently in the store. CameraDirector applies pan once
    // per frame, so a browser that delivers three pointermove events between two frames
    // would raycast three times against a camera stuck at the first value, each time
    // measuring the same uncorrected error and adding it again. The view would then
    // travel several times the distance the cursor did.
    //
    // Consuming only the newest pointer position, once per frame, keeps store and camera
    // exactly one step apart at all times, which is what makes the arithmetic exact.
    if (grabPoint !== null && pending !== null && groundPointAt !== null) {
      pendingClientRef.current = null;
      const point = groundPointAt(pending.x, pending.y);
      if (point) {
        const deltaX = grabPoint.x - point.x;
        const deltaZ = grabPoint.z - point.z;
        panBy(deltaX, deltaZ);
        // Release velocity in world units per second, for the glide below. `delta` is
        // R3F's own frame time and is never zero, so there is no divide-by-zero here.
        velocityRef.current.x = deltaX / Math.max(delta, 1 / 240);
        velocityRef.current.z = deltaZ / Math.max(delta, 1 / 240);
      }
      return;
    }

    // Post-release glide. Costs one null check and one hypot per frame when idle.
    if (grabPoint !== null) return;
    const velocity = velocityRef.current;
    const speed = Math.hypot(velocity.x, velocity.z);
    if (speed < MIN_GLIDE_SPEED) {
      if (speed !== 0) {
        velocity.x = 0;
        velocity.z = 0;
      }
      return;
    }
    panBy(velocity.x * delta, velocity.z * delta);
    // Frame-rate independent decay: GLIDE_DECAY is authored per 60fps frame, so raise it
    // to however many such frames this delta actually represents.
    const decay = Math.pow(GLIDE_DECAY, delta * 60);
    velocity.x *= decay;
    velocity.z *= decay;
  });

  return null;
}
