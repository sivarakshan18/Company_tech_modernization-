'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type gsap from 'gsap';
import type { PerspectiveCamera } from 'three';

import { tweenCameraTo, tweenCameraVia, type CameraProxy } from '@/lib/gsap/cameraTimeline';
import {
  FLIGHT_BREAKDOWN_ORBIT_ANGULAR_SPEED,
  FLIGHT_BREAKDOWN_ORBIT_HEIGHT,
  FLIGHT_BREAKDOWN_ORBIT_RADIUS,
  destinationArrivalCamera,
  featureStandFor,
  resolveCameraTarget,
  type CameraTarget,
} from '@/lib/three/cameraKeyframes';
import { CLIENT_AIRPORT, OVERVIEW_POSE } from '@/lib/three/airportLayout';
import {
  FOCUS_PROFILES,
  FOCUS_VIA_DISTANCE,
  computeFocusTarget,
  focusDuration,
} from '@/lib/three/focusFraming';
import {
  computeDeliveryProgress,
  computeOnwardProgress,
  getDeliveryPose,
  getDeliveryRoute,
  getOnwardPose,
  getOnwardRoute,
  resolveDepartureStart,
} from '@/lib/three/departureLayout';
import { deliveryCeiling } from '@/lib/hud/readiness';
import { SceneStep, useAppStore } from '@/store';

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

// Step 9's camera chases the aircraft the whole way and then settles at the CLIENT's
// airport to watch it land, taxi in and be received.
//
// THIS REPLACED A PULL-BACK OVER THE ORIGIN AIRPORT. That shot framed the company aerodrome
// while the aircraft climbed away from it, and the sequence then simply never ended — the
// lerp saturated and the camera sat there. It was the right shot for a step that was about
// leaving; this step is about arriving somewhere, so the payoff has to be the arrival.
//
// The blend starts a little BEFORE touchdown so the camera is already settled when the
// wheels meet the strip, rather than still swinging into place over the moment it exists to
// show.
const ARRIVAL_BLEND_LEAD = 0.06;

// Keep the dollied camera above the apron: at high zoom the authored eye point can sit
// low enough that scaling it toward the look-at target would push it under the ground
// plane, which reads as the scene flipping inside out.
const MIN_CAMERA_HEIGHT = 0.8;
// Polar-angle clamp for the orbit gesture, measured from straight up. Stops the user
// orbiting under the apron at one end or through the zenith (where azimuth degenerates)
// at the other.
/**
 * Below this the camera is already where a re-resolved target wants it, in world units and in
 * degrees of fov alike. Small enough that no authored move is mistaken for a no-op, large
 * enough to absorb float drift in the proxy.
 */
const CAMERA_SETTLED_EPSILON = 0.05;
const ORBIT_POLAR_MIN = 0.12;
const ORBIT_POLAR_MAX = 1.45;
// Wheel deltas are wildly inconsistent across browsers/devices (pixels vs. lines vs.
// pages), so treat deltaY as a direction-and-rough-magnitude signal and run it through
// an exponential: equal wheel movement then produces equal *proportional* zoom, which
// is what makes the control feel linear to the user at every distance.
const WHEEL_ZOOM_SENSITIVITY = 0.0012;

// Viewer input is SMOOTHED before it reaches the camera. The store holds the target the
// wheel/drag has asked for; the camera eases toward it, so a wheel notch reads as a glide
// rather than a jump and an orbit drag keeps moving for a beat after the pointer stops.
// Authored as a fraction per 60fps frame and corrected for the real frame time below, so
// the feel is identical at any refresh rate.
const VIEW_SMOOTHING_PER_FRAME = 0.22;

/** Shortest signed angle from `from` to `to`, so a yaw lerp never takes the long way round. */
function shortestAngleDelta(from: number, to: number): number {
  return ((to - from + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
}

/** Jumps of more than one step route up over the site instead of driving through it. */
const VIA_POINT_STEP_DISTANCE = 1;

// Owns the camera/scene state-machine transitions. GSAP tweens a plain proxy object;
// this component's useFrame applies it to the real camera every frame — the only place
// CameraDirector touches Three.js directly.
export function CameraDirector() {
  const { camera } = useThree();
  const sceneStep = useAppStore((state) => state.sceneStep);
  const previousStep = useAppStore((state) => state.previousStep);
  const isTransitioning = useAppStore((state) => state.isTransitioning);
  const towerClearances = useAppStore((state) => state.towerClearances);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  // The KEY, never the focus object — an object dependency here is the hydrate() identity trap
  // that has already cost this component, ExplodedAircraft and the tow effect a bug each.
  const focusKey = useAppStore((state) => state.focusKey);
  const selectedFlight = useAppStore((state) =>
    state.selectedFlightId ? state.flights[state.selectedFlightId] : null,
  );
  const fleetSize = useAppStore((state) => state.flightOrder.length);
  const setTransitioning = useAppStore((state) => state.setTransitioning);
  const setTransitionProgress = useAppStore((state) => state.setTransitionProgress);
  const zoomBy = useAppStore((state) => state.zoomBy);
  const gl = useThree((state) => state.gl);

  const proxyRef = useRef<CameraProxy>({
    px: camera.position.x,
    py: camera.position.y,
    pz: camera.position.z,
    lx: 0,
    ly: 0,
    lz: 0,
    fov: (camera as PerspectiveCamera).fov ?? 50,
  });
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const hasIntroPlayed = useRef(false);
  const orbitAngleRef = useRef(0);
  // Eased copies of the store's viewer-control targets. Refs, not state: they change every
  // frame and nothing renders from them.
  const smoothedViewRef = useRef({ zoom: 1, yaw: 0, pitch: 0 });
  const takeoffStartRef = useRef<number | null>(null);
  /**
   * clock.elapsedTime when the onward leg's chase began. Captured on the first frame the
   * chase OBSERVES instance state 'onward' — ExplodedAircraft writes that state and its own
   * copy of this ref synchronously inside the same rAF tick, and both callbacks read the
   * same clock, so the two land identically with no shared per-frame store write.
   */
  const onwardStartRef = useRef<number | null>(null);
  // Incremented on every transition and captured by that transition's callbacks, so a
  // tween that completes after a newer one has already started cannot write stale state.
  const transitionIdRef = useRef(0);
  /**
   * Live viewport aspect, kept in a ref rather than a dependency.
   *
   * A focus fit has to divide the subject's on-screen width by the HORIZONTAL fov, which needs
   * the real aspect — every other fit in this repo hard-codes an assumed one. It must not be a
   * dep: a resize mid-move would kill the in-flight timeline and, on a transition slower than
   * the resize, leave isTransitioning stuck true with every nav control disabled.
   */
  const aspectRef = useRef(1.6);

  useEffect(() => {
    // Read imperatively rather than through a selector, and deliberately NOT a dependency
    // of this effect.
    //
    // The 60-second data refresh calls hydrate(), which rebuilds the flights record, so
    // subscribing here would give this effect a new object identity every minute — killing
    // the in-flight timeline and restarting the tween from wherever the camera had got to.
    // Whenever a transition takes longer than the refresh interval (trivially true on a
    // software renderer, and possible on any slow machine) the camera then NEVER arrives,
    // which reads as a hung scene with every nav button stuck disabled.
    const {
      flights: flightsById,
      flightOrder,
      towerClearances: clearances,
      arrivedFlights,
      replayFlightId,
    } = useAppStore.getState();
    const allFlights = flightOrder.map((id) => flightsById[id]).filter(Boolean);
    // The SELECTED flight is read here too, not taken from the subscription above, and this
    // effect depends on its ID rather than on the object. hydrate() rebuilds the flights
    // record every 60 seconds, so depending on the object identity killed and restarted the
    // timeline on every poll — and any transition slower than the refresh interval then
    // never completed at all, leaving isTransitioning stuck true and every nav button
    // disabled. That is the same trap the flights list above was already moved off; the
    // selection had simply been missed. It bites hardest on the long jumps that route
    // through the overview via-point, such as departure board -> takeoff.
    const selected = selectedFlightId ? (flightsById[selectedFlightId] ?? null) : null;
    const stepTarget = resolveCameraTarget(
      sceneStep,
      selected,
      fleetSize,
      allFlights,
      clearances,
      previousStep,
      arrivedFlights,
      replayFlightId,
    );
    // ONE decision point, ONE timeline, no second controller: a focus is just a different
    // answer to "what should the camera be looking at", resolved here and then tweened by the
    // same machinery every authored keyframe uses. If the framing maths fails on a degenerate
    // subject it returns null and the step's own pose is used, so a bad measurement can never
    // blank the scene.
    const focus = useAppStore.getState().focus;
    const focusTarget = focus
      ? computeFocusTarget(focus.bounds, FOCUS_PROFILES[focus.kind], aspectRef.current)
      : null;
    const base = focusTarget ?? stepTarget;

    // Distance the eye actually has to travel. A focus does NOT change sceneStep, so the
    // step-distance test below would read zero and send the camera in a straight line — which
    // across this site clips through the terminal or the tower and reads as a teleport. That
    // is the same reason non-adjacent step jumps route through the overview.
    const travel = Math.hypot(
      base.position[0] - proxyRef.current.px,
      base.position[1] - proxyRef.current.py,
      base.position[2] - proxyRef.current.pz,
    );
    // Spread into a fresh object: resolveCameraTarget's fall-through returns the SHARED
    // CAMERA_KEYFRAMES entry, which must never be mutated.
    const target: CameraTarget = focusTarget
      ? { ...base, duration: focusDuration(base.duration, travel) }
      : base;

    timelineRef.current?.kill();

    const transitionId = transitionIdRef.current + 1;
    transitionIdRef.current = transitionId;

    // A RE-RUN WITH NOWHERE TO GO.
    //
    // This effect depends on the selection as well as the step, because most steps frame the
    // selected project. Several do not — the departure board frames the BOARD, and picking a
    // row there deliberately does not change the mode — so selecting a project re-ran this
    // with a target the camera was already sitting on exactly.
    //
    // That was not harmless. `stepDistance` is measured against `previousStep`, which is the
    // step before the CURRENT one and does not change when only the selection does; entering
    // the board from the overview leaves it reading five steps of separation forever, so every
    // row click rebuilt the long timeline and sent the camera on a full round trip out to the
    // overview via-point and back to the pose it started from. From the viewer's side, picking
    // a row off the board threw the whole scene away for several seconds and brought it back.
    // It also held `isTransitioning` true for the duration, which greys out the nav rail.
    //
    // Travel is the honest test — it is measured, where the step distance is a proxy for it.
    const lookTravel = Math.hypot(
      target.lookAt[0] - proxyRef.current.lx,
      target.lookAt[1] - proxyRef.current.ly,
      target.lookAt[2] - proxyRef.current.lz,
    );
    const alreadyThere =
      hasIntroPlayed.current &&
      travel < CAMERA_SETTLED_EPSILON &&
      lookTravel < CAMERA_SETTLED_EPSILON &&
      Math.abs(target.fov - proxyRef.current.fov) < CAMERA_SETTLED_EPSILON;
    if (alreadyThere) {
      if (sceneStep === SceneStep.FlightBreakdown) {
        const [x, , z] = featureStandFor(sceneStep);
        orbitAngleRef.current = Math.atan2(proxyRef.current.pz - z, proxyRef.current.px - x);
      }
      setTransitionProgress(1);
      setTransitioning(false);
      return;
    }

    if (!hasIntroPlayed.current) {
      // Cinematic open (step 1): start further out along the same view axis and swoop in,
      // instead of cutting straight to the static overview shot. Scaling the eye *relative
      // to the look-at point* rather than multiplying the raw coordinates matters now that
      // the site is centred away from the origin — the old `position * 1.8` would fling the
      // camera 340 units up and hundreds of units off-axis.
      hasIntroPlayed.current = true;
      const [lx, ly, lz] = target.lookAt;
      const swoop = 1.45;
      Object.assign(proxyRef.current, {
        px: lx + (target.position[0] - lx) * swoop,
        py: ly + (target.position[1] - ly) * swoop * 1.1,
        pz: lz + (target.position[2] - lz) * swoop,
        lx,
        ly,
        lz,
        fov: target.fov,
      });
    }

    const onUpdate = () => {
      if (transitionIdRef.current !== transitionId) return;
      setTransitionProgress(timelineRef.current?.progress() ?? 0);
    };
    const onComplete = () => {
      if (transitionIdRef.current !== transitionId) return;
      setTransitioning(false);
      if (sceneStep === SceneStep.FlightBreakdown) {
        // Seed the orbit from wherever the arrival tween actually left the camera, so the
        // continuous orbit picks up without a jump.
        const [x, , z] = featureStandFor(sceneStep);
        orbitAngleRef.current = Math.atan2(proxyRef.current.pz - z, proxyRef.current.px - x);
      }
    };

    setTransitioning(true);

    const stepDistance = previousStep === null ? 0 : Math.abs(sceneStep - previousStep);
    const needsViaPoint =
      hasIntroPlayed.current &&
      (focusTarget ? travel > FOCUS_VIA_DISTANCE : stepDistance > VIA_POINT_STEP_DISTANCE);

    timelineRef.current = needsViaPoint
      ? tweenCameraVia(proxyRef.current, OVERVIEW_POSE, target, { onUpdate, onComplete })
      : tweenCameraTo(proxyRef.current, target, { onUpdate, onComplete });

    return () => {
      timelineRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneStep, selectedFlightId, fleetSize, focusKey]);

  // Reset the takeoff clock whenever we're not in step 9 — ExplodedAircraft resets its
  // own takeoff-clock ref the same way, on the same [sceneStep] dependency, so both
  // land on the same state.clock.elapsedTime on the first frame after this step's GSAP
  // arrival tween completes without needing a shared per-frame store write.
  useEffect(() => {
    if (sceneStep !== SceneStep.TakeoffDestination) {
      takeoffStartRef.current = null;
      onwardStartRef.current = null;
    }
  }, [sceneStep]);

  // Wheel-to-dolly. Bound to the canvas element rather than the window so scrolling a
  // HUD panel never moves the camera, and non-passive so the page itself can't scroll
  // out from under the gesture. The store write is per wheel *event*, not per frame —
  // discrete, UI-relevant state, which is exactly what the Zustand bridge is for.
  useEffect(() => {
    const canvas = gl.domElement;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      zoomBy(Math.exp(-event.deltaY * WHEEL_ZOOM_SENSITIVITY));
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [gl, zoomBy]);

  useFrame((state, delta) => {
    const p = proxyRef.current;

    // ONE getState() for the whole frame, as before — now also carrying `focus`, because the
    // two per-frame proxy overwrites below must stand down while a focus owns the pose.
    const { pan, zoom, orbit, focus } = useAppStore.getState();

    // Track the live viewport for the focus fit. Read here rather than subscribed: see aspectRef.
    const liveAspect = state.viewport.aspect;
    if (Number.isFinite(liveAspect) && liveAspect > 0.2 && liveAspect < 8) {
      aspectRef.current = liveAspect;
    }

    // Step 5's camera keeps orbiting the exploded aircraft once the GSAP arrival tween
    // finishes — a continuous per-frame mechanic layered on top of the proxy, not
    // something GSAP tweens toward. It orbits the hero stand, which is where the selected
    // aircraft now physically is, rather than the gate it came from.
    // `!focus`: a focus pose is the camera's base for as long as it is set, so the step-5
    // orbit must not stomp it every frame. Clearing the focus re-runs the transition effect,
    // whose existing onComplete re-seeds orbitAngleRef from the arrival pose — so the orbit
    // resumes without a jump, through code that is already there.
    if (sceneStep === SceneStep.FlightBreakdown && selectedFlight && !isTransitioning && !focus) {
      orbitAngleRef.current += delta * FLIGHT_BREAKDOWN_ORBIT_ANGULAR_SPEED;
      const [x, y, z] = featureStandFor(sceneStep);
      p.px = x + FLIGHT_BREAKDOWN_ORBIT_RADIUS * Math.cos(orbitAngleRef.current);
      p.pz = z + FLIGHT_BREAKDOWN_ORBIT_RADIUS * Math.sin(orbitAngleRef.current);
      p.py = y + FLIGHT_BREAKDOWN_ORBIT_HEIGHT;
      p.lx = x;
      p.ly = y + 2;
      p.lz = z;
    }

    // Step 9's camera chases the departing aircraft down the runway, then eases toward a
    // static wide pull-back for the climb-out — computed from the same departure-pose maths
    // ExplodedAircraft uses, so the camera and aircraft stay in sync without a shared
    // per-frame store write.
    // A project the customer already has is STANDING at their airport — there is no
    // departure left to chase. Without this guard the camera would fly the entire delivery
    // route while the aircraft sat on the client's stand: the same class of bug as chasing
    // a held flight down an empty runway, which departureCeiling exists to prevent.
    // Read through getState() rather than a subscription for the same reason previousStep
    // is: this runs every frame and must add no render dependency.
    // A replay excuses it — the user asked to watch this delivery again, so there IS a
    // departure to chase. Same read, same frame, as the aircraft's own check: both must
    // agree or the camera films an empty stand while the aeroplane flies.
    const deliveredAlready =
      selectedFlight != null &&
      (useAppStore.getState().arrivedFlights[selectedFlight.id] ||
        selectedFlight.status === 'Arrived') &&
      useAppStore.getState().replayFlightId !== selectedFlight.id;

    // Which leg the journey is on. Read per-frame through getState() — like previousStep,
    // this must add no render dependency.
    const liveInstanceState =
      sceneStep === SceneStep.TakeoffDestination && selectedFlight
        ? useAppStore
            .getState()
            .aircraftInstances.find((instance) => instance.flightId === selectedFlight.id)?.state
        : undefined;
    const onwardLive =
      liveInstanceState === 'onward' ||
      liveInstanceState === 'finalApproach' ||
      liveInstanceState === 'atDestination';

    if (
      sceneStep === SceneStep.TakeoffDestination &&
      selectedFlight &&
      !isTransitioning &&
      !deliveredAlready &&
      !focus &&
      onwardLive
    ) {
      // THE ONWARD LEG'S CHASE — the same shape as leg 1's below, over the onward route.
      // Two extra blends: OUT of the client arrival pose over the first part of the taxi
      // loop (a raw chase through the on-pad turnaround would whip the camera half a turn),
      // and INTO the destination's own arrival pose over the final approach — the same
      // derived pose the already-delivered branch tweens to, so the live settle and a
      // reopen agree.
      if (onwardStartRef.current === null) {
        onwardStartRef.current = state.clock.elapsedTime;
      }
      const onwardElapsed = state.clock.elapsedTime - onwardStartRef.current;
      const route = getOnwardRoute(selectedFlight.id);
      const progress = computeOnwardProgress(onwardElapsed, selectedFlight.velocity.score, route);
      const pose = getOnwardPose(selectedFlight.id, progress);

      const chasePosition = {
        x: pose.position[0] - pose.lookAtDir[0] * 14,
        y: pose.position[1] + 7,
        z: pose.position[2] - pose.lookAtDir[2] * 14 + 4,
      };

      const clientArrival = CLIENT_AIRPORT.cameraArrival;
      const departBlend = clamp01(progress / Math.max(1e-4, route.rotateProgress * 0.6));
      const heldX = lerp(clientArrival.position[0], chasePosition.x, departBlend);
      const heldY = lerp(clientArrival.position[1], chasePosition.y, departBlend);
      const heldZ = lerp(clientArrival.position[2], chasePosition.z, departBlend);
      const heldLx = lerp(clientArrival.lookAt[0], pose.position[0], departBlend);
      const heldLy = lerp(clientArrival.lookAt[1], pose.position[1], departBlend);
      const heldLz = lerp(clientArrival.lookAt[2], pose.position[2], departBlend);
      const heldFov = lerp(clientArrival.fov, 44, departBlend);

      const destArrival = destinationArrivalCamera(selectedFlight.id);
      const blendStart = Math.max(0, route.touchdownProgress - ARRIVAL_BLEND_LEAD);
      const arrivalBlend = clamp01((progress - blendStart) / Math.max(1e-4, 1 - blendStart));
      p.px = lerp(heldX, destArrival.position[0], arrivalBlend);
      p.py = lerp(heldY, destArrival.position[1], arrivalBlend);
      p.pz = lerp(heldZ, destArrival.position[2], arrivalBlend);
      p.lx = lerp(heldLx, destArrival.lookAt[0], arrivalBlend);
      p.ly = lerp(heldLy, destArrival.lookAt[1], arrivalBlend);
      p.lz = lerp(heldLz, destArrival.lookAt[2], arrivalBlend);
      p.fov = lerp(heldFov, destArrival.fov, arrivalBlend);
    } else if (
      sceneStep === SceneStep.TakeoffDestination &&
      selectedFlight &&
      !isTransitioning &&
      !deliveredAlready &&
      // Same reason as step 5: the chase rewrites the whole proxy per frame.
      !focus
    ) {
      if (takeoffStartRef.current === null) {
        takeoffStartRef.current = state.clock.elapsedTime;
      }
      const elapsed = state.clock.elapsedTime - takeoffStartRef.current;
      // The SAME origin the aircraft resolved, from the same state — a gate departure and a
      // service-pad one fly different taxi routes, and a chase computed against the other
      // one is a tracking shot of empty concrete. `previousStep` is read off the store here
      // rather than through the subscription above for the same reason pan/zoom are: this
      // runs every frame and must create no extra render dependency.
      const { origin, startPos } = resolveDepartureStart(
        useAppStore.getState().previousStep,
        selectedFlight,
      );
      const route = getDeliveryRoute(startPos, origin);

      // The chase obeys the SAME Control Tower gate the aircraft does. Without this the
      // camera flew the whole departure while a held aircraft never moved, and step 9 became
      // a tracking shot of an empty runway.
      // The SAME gate the aircraft uses — deliveryCeiling, not departureCeiling. Two
      // consumers of one route need one answer, or the chase films an empty runway.
      const ceiling = deliveryCeiling(
        selectedFlight,
        Boolean(towerClearances[selectedFlight.id]),
        route.holdShortProgress,
        useAppStore.getState().replayFlightId === selectedFlight.id,
      );
      const rawProgress = computeDeliveryProgress(elapsed, selectedFlight.velocity.score, route);
      // While the flight is held, FREEZE the departure clock by sliding the start time
      // forward. Without this the clock keeps running behind a clamped progress, so granting
      // clearance after a wait would snap the aircraft from the hold-short to wherever the
      // elapsed time had reached — a teleport into mid-climb. Frozen, it resumes from exactly
      // where it stopped.
      if (rawProgress > ceiling && takeoffStartRef.current !== null) {
        takeoffStartRef.current += delta;
      }
      const progress = Math.min(rawProgress, ceiling);
      const pose = getDeliveryPose(startPos, progress, origin);

      // Sit behind and above the aircraft along its own heading. The lateral +4 keeps the
      // airframe off dead centre so the runway ahead of it stays visible.
      const chasePosition = {
        x: pose.position[0] - pose.lookAtDir[0] * 14,
        y: pose.position[1] + 7,
        z: pose.position[2] - pose.lookAtDir[2] * 14 + 4,
      };

      // Ease from the chase into the client's arrival pose over the final approach.
      //
      // A REVIEW FLIGHT CAN NEVER REACH THIS BLEND, by construction rather than by care:
      // deliveryCeiling clamps it at holdShortProgress, which is far below touchdown, so
      // its shot stays the pure chase it has always been. That is the same invariant that
      // keeps the aircraft on the ground, read from the same route.
      const blendStart = Math.max(0, route.touchdownProgress - ARRIVAL_BLEND_LEAD);
      const arrivalBlend = clamp01((progress - blendStart) / Math.max(1e-4, 1 - blendStart));
      const arrival = CLIENT_AIRPORT.cameraArrival;
      p.px = lerp(chasePosition.x, arrival.position[0], arrivalBlend);
      p.py = lerp(chasePosition.y, arrival.position[1], arrivalBlend);
      p.pz = lerp(chasePosition.z, arrival.position[2], arrivalBlend);
      p.lx = lerp(pose.position[0], arrival.lookAt[0], arrivalBlend);
      p.ly = lerp(pose.position[1], arrival.lookAt[1], arrivalBlend);
      p.lz = lerp(pose.position[2], arrival.lookAt[2], arrivalBlend);
      // Tighten slightly into the arrival: the subject is one aircraft and a small stand,
      // not a whole airfield.
      p.fov = lerp(44, arrival.fov, arrivalBlend);
    }

    // Read the live camera off the R3F frame-loop state rather than the `camera`
    // closed over above — R3F's whole animation model is imperative mutation of
    // the scene graph inside useFrame, which is what this line intentionally does.
    const activeCamera = state.camera as PerspectiveCamera;

    // Viewer controls are applied HERE, on top of the proxy, rather than being tweened
    // into it: GSAP owns the proxy for the duration of a step transition, so writing them
    // into the proxy would have the tween fight the user's input. Composing at apply-time
    // means the authored keyframes, the step-5 orbit and the step-9 chase all inherit
    // orbit/zoom/pan correctly without knowing they exist.
    //
    // They are read with getState() rather than selectors: PanControls writes orbit and
    // pan at pointermove rate, and a subscription would re-render this component ~60x/s
    // during every drag. Reading in the frame loop creates no subscription at all, while
    // writes still go through slice actions, so the store's ownership rules hold.

    // Ease toward the requested zoom/orbit. goToStep resets both to neutral, so this also
    // makes a step change glide out of whatever the user was doing instead of snapping.
    const smoothed = smoothedViewRef.current;
    const blend = 1 - Math.pow(1 - VIEW_SMOOTHING_PER_FRAME, Math.min(delta, 0.1) * 60);
    smoothed.zoom += (zoom - smoothed.zoom) * blend;
    smoothed.yaw += shortestAngleDelta(smoothed.yaw, orbit.yaw) * blend;
    smoothed.pitch += (orbit.pitch - smoothed.pitch) * blend;

    const offsetX = p.px - p.lx;
    const offsetY = p.py - p.ly;
    const offsetZ = p.pz - p.lz;
    const radius = Math.hypot(offsetX, offsetY, offsetZ);

    let eyeX: number;
    let eyeY: number;
    let eyeZ: number;
    if (radius < 1e-4) {
      // Degenerate pose (eye on the look-at point): spherical conversion is undefined, so
      // leave the offset alone rather than emitting NaN into the camera transform.
      eyeX = offsetX;
      eyeY = offsetY;
      eyeZ = offsetZ;
    } else {
      // Rebuild the eye vector in spherical space so orbit and zoom compose as one move.
      // With a neutral orbit this round-trips exactly to `offset * (1 / zoom)`.
      const azimuth = Math.atan2(offsetZ, offsetX) + smoothed.yaw;
      const polar = Math.min(
        ORBIT_POLAR_MAX,
        Math.max(ORBIT_POLAR_MIN, Math.acos(Math.min(1, Math.max(-1, offsetY / radius))) - smoothed.pitch),
      );
      const scaled = radius / Math.max(smoothed.zoom, 1e-3);
      const sinPolar = Math.sin(polar);
      eyeX = scaled * sinPolar * Math.cos(azimuth);
      eyeY = scaled * Math.cos(polar);
      eyeZ = scaled * sinPolar * Math.sin(azimuth);
    }

    // Pan is added AFTER the orbit/zoom rebuild, not before: applying it to the raw offset
    // would multiply the slide by the zoom factor, so the ground point the user dragged
    // into view would drift away again as they zoomed. Eye and look-at take the same
    // offset, which makes this a pure translation — the framing angle and the
    // MIN_CAMERA_HEIGHT floor are both left untouched.
    activeCamera.position.set(
      p.lx + eyeX + pan.x,
      Math.max(MIN_CAMERA_HEIGHT, p.ly + eyeY),
      p.lz + eyeZ + pan.z,
    );
    activeCamera.lookAt(p.lx + pan.x, p.ly, p.lz + pan.z);
    if (activeCamera.isPerspectiveCamera) {
      activeCamera.fov = p.fov;
      activeCamera.updateProjectionMatrix();
    }
  });

  return null;
}
