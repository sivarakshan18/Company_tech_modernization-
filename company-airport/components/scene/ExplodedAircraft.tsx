'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Html, Outlines } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import { BufferAttribute, Group, LineBasicMaterial, Mesh, MeshStandardMaterial, Object3D } from 'three';

import { AIRCRAFT_PARK_HEIGHT, AIRCRAFT_SCALE, HERO_SCALE } from '@/lib/three/aircraftLayout';
import { useAirframe } from '@/lib/three/airframeGeometry';
import { FEATURE_STAND_HEADING } from '@/lib/three/airportLayout';
import { featureStandFor } from '@/lib/three/cameraKeyframes';
import { damp } from '@/lib/three/damp';
import {
  CLIENT_BOARDING_SECONDS,
  computeDeliveryProgress,
  computeDepartureSpeed,
  computeOnwardProgress,
  destinationStandPose,
  getDeliveryPose,
  getDeliveryRoute,
  getDeliveryState,
  getOnwardPose,
  getOnwardRoute,
  getOnwardState,
  getTaxiPose,
  getTaxiRoute,
  resolveDepartureStart,
} from '@/lib/three/departureLayout';
import type { GroundStand, TaxiRoute } from '@/lib/three/departureLayout';
import { ScenePartLabel } from '@/components/ui/ops/SceneCallout';
import { getPartLayout, getPartSlot, getTechMaterial } from '@/lib/three/explodedAircraftLayout';
import { canDepart, deliveryCeiling, getReadiness } from '@/lib/hud/readiness';
import { PALETTE } from '@/lib/three/palette';
import { liveryColorFor } from '@/lib/three/sceneTheme';
import { SceneStep, useAppStore } from '@/store';
import type { AircraftInstanceState } from '@/store/types';

/** Roll produced per radian of heading change in one frame, before smoothing. */
const BANK_PER_RADIAN_PER_FRAME = 9;
/** Bank easing rate, per SECOND. It was 0.08 per FRAME, which made the aircraft
 *  roll into its turns at a speed that depended entirely on the frame rate. */
const BANK_LAMBDA = 5;
const MAX_BANK = 0.2; // ~11 degrees
/**
 * How long the aircraft stands on the client's stand before the hand-over begins.
 *
 * Long enough for the client party to walk out and meet it (ClientAirport runs the same
 * ~3 s walk), short enough that the journey is not waiting on nothing. What it promotes
 * to is 'boarding', not the end of the story: the party then boards for
 * CLIENT_BOARDING_SECONDS and the aircraft continues to the project's final destination.
 */
const DELIVERY_HANDOVER_SECONDS = 3.6;

/** The instance states that belong to the ONWARD leg (client airport onward). */
const ONWARD_STATES = new Set<AircraftInstanceState['state']>([
  'onward',
  'finalApproach',
  'atDestination',
]);

function clampRoll(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(MAX_BANK, Math.max(-MAX_BANK, value));
}

/**
 * How fast the rendered heading chases the route's, per second.
 *
 * The aircraft used to be pointed straight down the route's tangent every frame, which was
 * fine while every departure began by rolling forward: the parked heading and the first leg
 * agreed. A departure off the single-flight pad leaves EAST while the aircraft is parked
 * nose-north, so the same code snapped it through ninety degrees on its first frame. Easing
 * the heading turns that into what it should be — the aeroplane turning out of its stand.
 * Everywhere else the route's heading changes slowly enough that the lag is invisible.
 */
const YAW_LAMBDA = 3.5;

/**
 * Fraction of a tow at which the heading starts easing onto the stand's own.
 *
 * A taxi arrives on the tangent of its last leg, which is rarely the heading an aircraft
 * parks on. Turning it over the last of the run reads as being turned on to the stand;
 * snapping it at the end would undo the whole point of taxiing there.
 */
const TOW_SETTLE_FROM = 0.86;

/** Wraps a heading delta into [-PI, PI] so a turn through north does not spin the model. */
function shortestAngle(delta: number): number {
  if (!Number.isFinite(delta)) return 0;
  return Math.atan2(Math.sin(delta), Math.cos(delta));
}

const DEINSTANCED_STEPS = new Set([
  SceneStep.SelectFlight,
  SceneStep.FlightBreakdown,
  SceneStep.Optimization,
  SceneStep.TakeoffDestination,
]);

/**
 * Which STAND a step puts the aircraft on — the ground truth the taxi network routes between.
 *
 * Step 9 is deliberately absent: a departure owns its own pose from its first frame, and the
 * stand it leaves from is resolveDepartureStart's answer, not this one's. Every step that is
 * not de-instanced means the aircraft is back in the fleet, i.e. at its gate.
 */
function standForStep(step: SceneStep | null): GroundStand | null {
  if (step === SceneStep.SelectFlight || step === SceneStep.FlightBreakdown) return 'heroStand';
  if (step === SceneStep.Optimization) return 'servicePad';
  return null;
}

// The one selected aircraft's "de-instanced" representation for steps 4/5/8/9 — pulled
// out of AircraftInstances' InstancedMesh so it can be individually addressed. Step 5 is
// the only step that actually explodes it; step 4 renders the same parts closed.
//
// Phase 13 gave this aircraft a place of its own. It used to render at fleet size, in the
// gate grid, so the signature step looked exactly like the step before it. Now it is
// scaled by HERO_SCALE and it MOVES: towed out to the isolated hero stand when selected,
// taxied to the service pad to be refuelled in step 8, then out onto the runway in step 9.
//
// Because the airframe and its procedural tech parts share one group, scaling that group
// scales the part offsets in lib/three/explodedAircraftLayout.ts along with the geometry —
// there is no second multiplier to keep in sync.
export function ExplodedAircraft() {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const theme = useAppStore((state) => state.theme);
  const towerClearances = useAppStore((state) => state.towerClearances);
  const previousStep = useAppStore((state) => state.previousStep);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  const flight = useAppStore((state) =>
    state.selectedFlightId ? state.flights[state.selectedFlightId] : null,
  );
  const technologies = useAppStore((state) => state.technologies);
  const explodedPartId = useAppStore((state) => state.explodedPartId);
  const hoveredPartId = useAppStore((state) => state.hoveredPartId);
  const isTransitioning = useAppStore((state) => state.isTransitioning);
  const setExplodedPart = useAppStore((state) => state.setExplodedPart);
  const setHoveredPart = useAppStore((state) => state.setHoveredPart);
  const setExplodedView = useAppStore((state) => state.setExplodedView);
  const updateAircraftInstance = useAppStore((state) => state.updateAircraftInstance);
  const arrivedFlights = useAppStore((state) => state.arrivedFlights);
  const replayFlightId = useAppStore((state) => state.replayFlightId);
  const setReplayFlight = useAppStore((state) => state.setReplayFlight);
  const markFlightArrived = useAppStore((state) => state.markFlightArrived);

  // The de-instanced body is the same baked airframe geometry the fleet instances, drawn
  // with the glb's own livery texture so the selected aircraft keeps its paint rather than
  // reverting to untextured grey the moment it is selected.
  const { geometry: airframeGeometry, liveryMap } = useAirframe();

  const explodeAmountRef = useRef(0);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const partRefs = useRef<(Object3D | null)[]>([]);
  const materialRefs = useRef<(MeshStandardMaterial | null)[]>([]);
  const clockRef = useRef(0);
  const groupRef = useRef<Group | null>(null);
  // Leader lines: one segment per part, from where it belongs on the hull to where it has
  // exploded to. Without them the parts read as a cluster of coloured boxes hanging beside
  // an aeroplane; with them the step reads as what it is, an exploded diagram. All of them
  // live in ONE LineSegments — the endpoints are already being computed in the part loop, so
  // this is a buffer write per part and a single draw call for the whole set.
  const leaderRef = useRef<BufferAttribute | null>(null);
  const leaderMaterialRef = useRef<LineBasicMaterial | null>(null);
  // Ground pose is imperative rather than a JSX `position` prop because it is tweened
  // (the tow between stands) and then overwritten per-frame during the departure. One
  // owner for the whole life of the aircraft avoids the two fighting on step changes.
  const poseRef = useRef({ x: 0, y: AIRCRAFT_PARK_HEIGHT, z: 0, yaw: FEATURE_STAND_HEADING });
  const towRef = useRef<gsap.core.Tween | null>(null);
  /**
   * The taxi currently under way, and the arc-length fraction along it.
   *
   * GSAP owns the sequencing and drives the plain `{ u }` proxy; useFrame reads the pose off
   * the path and applies it. That is the same division of labour CameraDirector uses for the
   * camera — GSAP never touches an Object3D here.
   */
  const towRouteRef = useRef<TaxiRoute | null>(null);
  const towProgressRef = useRef({ u: 0 });
  const takeoffStartRef = useRef<number | null>(null);
  const lastYawRef = useRef(0);
  const rollRef = useRef(0);
  const lastWrittenDepartureStateRef = useRef<AircraftInstanceState['state'] | null>(null);
  /**
   * Which flight the state above was written FOR.
   *
   * Needed because a departure can be abandoned two ways — leaving step 9, or selecting a
   * different project while still in it — and in the second case the ref would otherwise be
   * cleared while the store still holds the previous aircraft mid-run.
   */
  const lastWrittenFlightIdRef = useRef<string | null>(null);
  /**
   * Seconds the aircraft has stood on the client's stand. A per-frame scalar, so it stays
   * local — only the discrete 'arrived' -> 'boarding' transition it produces crosses into
   * the store. The pause is what gives the client party time to walk out and meet it, so
   * the hand-over lands after they arrive rather than the instant the wheels stop.
   */
  const arrivalDwellRef = useRef(0);
  /** clock.elapsedTime when boarding began — times the party's walk aboard. */
  const boardingStartRef = useRef<number | null>(null);
  /**
   * clock.elapsedTime when the onward leg began. CameraDirector captures its own copy on
   * the first frame it observes state 'onward' — the store write is synchronous and both
   * callbacks run in the same rAF tick off the same clock, so the two land identically
   * (the same lockstep pattern takeoffStartRef already uses).
   */
  const onwardStartRef = useRef<number | null>(null);

  // Sized from the tech stack rather than from `layouts`, which is derived further down:
  // the two counts are the same (layouts maps techStack one-for-one) and this keeps every
  // hook above the component's early returns.
  const partCount = flight?.techStack?.length ?? 0;
  const leaderPositions = useMemo(() => new Float32Array(Math.max(partCount, 1) * 6), [partCount]);

  const isExploding = sceneStep === SceneStep.FlightBreakdown;
  const isOptimizing = sceneStep === SceneStep.Optimization;
  const isInteractive = isExploding || isOptimizing;
  const isTakingOff = sceneStep === SceneStep.TakeoffDestination;
  // A project the customer already has. Either the aircraft physically completed the WHOLE
  // journey this session (arrivedFlights is only written at the final destination), or the
  // project's status says the delivery happened at some point in the past — both mean "it
  // is at its destination", and neither should be re-flown on a revisit. This is also why
  // markFlightArrived must not fire at the client stand: it did once, and the flip of this
  // very flag aborted the live run mid-journey and snapped the aircraft to the reopen pose.
  // ...unless the user has explicitly asked to watch it again: Take off on a delivered
  // project sets replayFlightId, and this branch is what it excuses. Nothing is written by a
  // replay — DeliveryRecorder refuses a project that is already Arrived.
  const alreadyDelivered = Boolean(
    flight &&
      (arrivedFlights[flight.id] || flight.status === 'Arrived') &&
      replayFlightId !== flight.id,
  );

  useEffect(() => {
    setExplodedView(isExploding);
  }, [isExploding, setExplodedView]);

  useEffect(() => {
    if (!isInteractive) {
      setExplodedPart(null);
      setHoveredPart(null);
    }
  }, [isInteractive, setExplodedPart, setHoveredPart]);

  // Reset the takeoff clock whenever we're not in step 9 so re-entering it always
  // starts a fresh departure run (CameraDirector mirrors this exact reset pattern so
  // both land on the same state.clock.elapsedTime on the first frame after the GSAP
  // arrival tween completes, keeping the aircraft and camera in sync with no shared
  // per-frame store write).
  //
  // It also PARKS an abandoned run. Nothing ever wrote an instance back to 'parked' — the
  // scene only writes states forward — so leaving step 9 mid-climb left the store claiming
  // that aircraft was airborne for the rest of the session, while it sat visibly at its gate.
  // That already over-counted the tower's "flights moving" figure, and the lifecycle vocabulary
  // makes it worse: the departure board would print "En route" for a parked aircraft.
  //
  // 'atDestination' and 'delivered' are never reset — those are the terminal facts the
  // recorder and the story beat both key off. 'arrived' deliberately IS reset now: under
  // the extended journey the client stand is mid-route, not the end of the story, and
  // abandoning after the hand-over but before the record was written honestly re-parks the
  // aircraft — nothing was recorded, so the board returning to "Ready to deploy" is the truth.
  useEffect(() => {
    const abandonedId = lastWrittenFlightIdRef.current;
    const abandonedState = lastWrittenDepartureStateRef.current;
    const stillRunning = isTakingOff && abandonedId === flight?.id;
    if (
      !stillRunning &&
      abandonedId !== null &&
      abandonedState !== null &&
      abandonedState !== 'atDestination' &&
      abandonedState !== 'delivered'
    ) {
      updateAircraftInstance(abandonedId, { state: 'parked', speed: 0 });
    }

    if (!stillRunning) {
      takeoffStartRef.current = null;
      lastWrittenDepartureStateRef.current = null;
      lastWrittenFlightIdRef.current = null;
      arrivalDwellRef.current = 0;
      boardingStartRef.current = null;
      onwardStartRef.current = null;
    }

    // A replay is a request, not a fact: it lasts exactly as long as the run it was asked
    // for. Leaving step 9, or selecting a different project while in it, drops it — and the
    // aircraft goes back to standing at its destination, which is the truth about a project
    // that has been delivered.
    if (!isTakingOff || flight?.id !== replayFlightId) setReplayFlight(null);
  }, [isTakingOff, flight?.id, replayFlightId, setReplayFlight, updateAircraftInstance]);

  // A replay restarts the journey from the stand: the run's clocks go back to zero and the
  // pose is seeded at the departure's own first point, so the aircraft is standing where it
  // is about to taxi from rather than jumping there on the first moving frame.
  useEffect(() => {
    if (!flight || replayFlightId !== flight.id) return;
    const { startPos } = resolveDepartureStart(previousStep, flight);
    towRef.current?.kill();
    towRouteRef.current = null;
    poseRef.current.x = startPos[0];
    poseRef.current.y = AIRCRAFT_PARK_HEIGHT;
    poseRef.current.z = startPos[2];
    takeoffStartRef.current = null;
    lastWrittenDepartureStateRef.current = null;
    lastWrittenFlightIdRef.current = null;
    arrivalDwellRef.current = 0;
    boardingStartRef.current = null;
    onwardStartRef.current = null;
    updateAircraftInstance(flight.id, { state: 'parked', speed: 0 });
    // previousStep is read at the moment the replay is asked for and must not restart this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayFlightId, flight?.id]);

  // TAXI the selected aircraft between stands whenever the step changes.
  //
  // This was a straight-line GSAP tween on the pose, which is what made every reposition
  // read as a slide: the aeroplane crossed grass, parked rows and the fuel farm sideways,
  // on whatever bearing the two stands happened to make. It follows the paving now
  // (getTaxiRoute — apron, single-flight pad and compound are joined by real taxiway arms),
  // at a taxi's pace, turning on a radius and settling on to the stand's own heading.
  //
  // Depends on the selected flight's ID, never on the flight OBJECT: hydrate() rebuilds
  // the flights record on every refresh (the 60 s poll, and every refreshStore() after a
  // write — creating a project fires several in a row), and an object dependency killed
  // and re-ran this effect each time. Because previousStep still said "came from the
  // fleet", each re-run RE-SEEDED the pose at the gate and restarted the 2 s tow — on a
  // slow renderer the tow then never completed, and the hero stand sat empty while the
  // aircraft waited at its gate. Same trap, same fix as CameraDirector's transition
  // effect; the flight is read with getState() inside instead.
  useEffect(() => {
    if (!selectedFlightId || !DEINSTANCED_STEPS.has(sceneStep)) return;
    const towedFlight = useAppStore.getState().flights[selectedFlightId];
    if (!towedFlight) return;
    const pose = poseRef.current;
    towRef.current?.kill();

    // A DEPARTURE owns its own pose from its first frame — whichever stand it leaves from.
    // Towing it anywhere first would drag it off across the airfield for the duration of the
    // camera's arrival tween and then snap it back on the first un-transitioning frame.
    // Seeding the pose here is also what makes the take-off continuous with the taxi that
    // brought the aircraft to that stand: the departure route's first point IS this point.
    if (sceneStep === SceneStep.TakeoffDestination) {
      const { startPos } = resolveDepartureStart(previousStep, towedFlight);
      towRouteRef.current = null;
      pose.x = startPos[0];
      pose.y = AIRCRAFT_PARK_HEIGHT;
      pose.z = startPos[2];
      return;
    }

    const to = standForStep(sceneStep);
    if (!to) return;
    // Anything that is not a de-instanced step means the aircraft was in the fleet, so the
    // taxi starts from its own gate — which is what makes selecting a project read as an
    // aeroplane being pulled out of the row rather than appearing on the pad.
    const from = standForStep(previousStep) ?? 'gate';
    const route =
      from === to
        ? null
        : getTaxiRoute(from, to, [
            towedFlight.parkingSlotPosition[0],
            AIRCRAFT_PARK_HEIGHT,
            towedFlight.parkingSlotPosition[2],
          ]);

    if (!route) {
      // Nowhere to travel — step 4 to step 5 is the same stand. Sit on it.
      const [standX, , standZ] = featureStandFor(sceneStep);
      towRouteRef.current = null;
      pose.x = standX;
      pose.y = AIRCRAFT_PARK_HEIGHT;
      pose.z = standZ;
      pose.yaw = FEATURE_STAND_HEADING;
      return;
    }

    towProgressRef.current.u = 0;
    towRouteRef.current = route;
    // Eased at both ends: a taxi that starts and stops at full speed reads as a jump cut.
    // The duration is the ROUTE's (length / TOW_SPEED), so a long haul across the apron
    // takes longer than a hop, instead of every move taking the same two seconds however
    // far it actually is.
    towRef.current = gsap.to(towProgressRef.current, {
      u: 1,
      duration: route.seconds,
      ease: 'power1.inOut',
    });

    return () => {
      towRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneStep, selectedFlightId]);

  useEffect(() => {
    tweenRef.current?.kill();
    tweenRef.current = gsap.to(explodeAmountRef, {
      // Step 8 sits at a PARTIAL explode rather than fully seated. At 0 the parts are flush
      // with the hull and read as boxes stuck to the fuselage roof; lifting them a third of
      // the way out — with the leader lines faintly drawn — reads as components pulled far
      // enough to be serviced, which is what that step is asking the user to do.
      current: isExploding ? 1 : isOptimizing ? 0.34 : 0,
      duration: 1.2,
      ease: 'power2.inOut',
    });
    return () => {
      tweenRef.current?.kill();
    };
  }, [isExploding, isOptimizing]);

  const categoryOccurrence: Partial<Record<string, number>> = {};
  const layouts = (flight?.techStack ?? []).map((mapping) => {
    const technology = technologies[mapping.technologyId];
    const category = technology?.category ?? 'infrastructure';
    const occurrenceIndex = categoryOccurrence[category] ?? 0;
    categoryOccurrence[category] = occurrenceIndex + 1;
    return { mapping, technology, category, ...getPartLayout(category, occurrenceIndex) };
  });

  useFrame((frameState, delta) => {
    clockRef.current += delta;
    const amount = explodeAmountRef.current;
    layouts.forEach(({ restOffset, explodeDir, explodeDistance }, index) => {
      const x = restOffset[0] + explodeDir[0] * explodeDistance * amount;
      const y = restOffset[1] + explodeDir[1] * explodeDistance * amount;
      const z = restOffset[2] + explodeDir[2] * explodeDistance * amount;

      const part = partRefs.current[index];
      if (part) {
        part.position.set(x, y, z);
      }

      const leader = leaderRef.current;
      if (leader) {
        leader.setXYZ(index * 2, restOffset[0], restOffset[1], restOffset[2]);
        leader.setXYZ(index * 2 + 1, x, y, z);
      }
      // No per-part emissive pulse any more. It used to throb on any deprecated
      // technology, which made the exploded view a lifecycle alarm; parts are now painted
      // by category and say nothing about whether a technology should be replaced.
    });

    if (leaderRef.current) leaderRef.current.needsUpdate = true;
    if (leaderMaterialRef.current) {
      // Fade in with the explosion: at rest (step 8) every segment has zero length anyway,
      // and a line drawn between two coincident points is a stray pixel on the hull.
      leaderMaterialRef.current.opacity = amount * 0.5;
    }

    const group = groupRef.current;
    if (!group || !flight) return;

    /**
     * Point the hull along the route and bank it into its turns.
     *
     * ONE owner of the aircraft's orientation for every leg of every journey, because the
     * three departure branches below were each doing their own version of it and only one of
     * them could be right about the two things that actually matter:
     *
     *   * the heading is EASED onto the route's, never snapped — see YAW_LAMBDA;
     *   * the bank is driven by the heading actually rendered, and only in the air. A
     *     taxiing aeroplane does not lean into a corner, and the tighter the turn out of a
     *     stand the more obviously wrong it looked.
     *
     * Explicit Euler, NOT lookAt. lookAt aims an object's +Z axis, and this airframe's nose
     * is at +X with its wingspan on z — pointing +Z down the runway flew it sideways for an
     * entire phase. Order 'YZX' applies roll about the longitudinal axis (x) first, then
     * pitch (z), then heading (y), which is the order these actually compose in.
     */
    const applyHeading = (targetYaw: number, pitch: number, airborne: boolean) => {
      const error = shortestAngle(targetYaw - lastYawRef.current);
      const yaw = lastYawRef.current + error * (1 - Math.exp(-YAW_LAMBDA * delta));
      const yawDelta = shortestAngle(yaw - lastYawRef.current);
      lastYawRef.current = yaw;
      const targetRoll = airborne ? clampRoll(-yawDelta * BANK_PER_RADIAN_PER_FRAME) : 0;
      rollRef.current = damp(rollRef.current, targetRoll, BANK_LAMBDA, delta);
      group.rotation.set(rollRef.current, yaw, pitch, 'YZX');
    };

    // Which leg of the journey this frame belongs to, decided by the last state THIS
    // component wrote for THIS flight — the journey only ever moves forward, so the last
    // discrete write is the phase.
    const writtenState =
      lastWrittenFlightIdRef.current === flight.id ? lastWrittenDepartureStateRef.current : null;

    if (isTakingOff && !isTransitioning && !alreadyDelivered && writtenState === 'boarding') {
      // CLIENT BOARDING. The aircraft stands still on the client's stand at the delivery
      // route's own settle pose while ClientAirport walks the party aboard; after the
      // shared boarding window the onward leg begins. The clock needs no freeze — nothing
      // gates this dwell.
      const { origin, startPos } = resolveDepartureStart(previousStep, flight);
      const pose = getDeliveryPose(startPos, 1, origin);
      group.position.set(pose.position[0], pose.position[1], pose.position[2]);
      applyHeading(pose.yaw, 0, false);

      if (boardingStartRef.current === null) boardingStartRef.current = frameState.clock.elapsedTime;
      if (frameState.clock.elapsedTime - boardingStartRef.current >= CLIENT_BOARDING_SECONDS) {
        onwardStartRef.current = frameState.clock.elapsedTime;
        lastWrittenDepartureStateRef.current = 'onward';
        lastWrittenFlightIdRef.current = flight.id;
        updateAircraftInstance(flight.id, {
          state: 'onward',
          speed: computeDepartureSpeed(flight.velocity.score),
        });
      }
    } else if (
      isTakingOff &&
      !isTransitioning &&
      !alreadyDelivered &&
      writtenState !== null &&
      ONWARD_STATES.has(writtenState)
    ) {
      // THE ONWARD LEG: client stand -> backtrack -> hop -> the project's own destination.
      // No ceiling and no clock freeze — only a completed, cleared flight can be here, by
      // construction (see getOnwardRoute).
      if (onwardStartRef.current === null) onwardStartRef.current = frameState.clock.elapsedTime;
      const onwardElapsed = frameState.clock.elapsedTime - onwardStartRef.current;
      const route = getOnwardRoute(flight.id);
      const progress = computeOnwardProgress(onwardElapsed, flight.velocity.score, route);
      const pose = getOnwardPose(flight.id, progress);

      group.position.set(pose.position[0], pose.position[1], pose.position[2]);
      applyHeading(
        pose.yaw,
        pose.pitch,
        progress > route.rotateProgress && progress < route.touchdownProgress,
      );

      const onwardState: AircraftInstanceState['state'] = getOnwardState(progress, route);
      if (onwardState !== lastWrittenDepartureStateRef.current) {
        lastWrittenDepartureStateRef.current = onwardState;
        lastWrittenFlightIdRef.current = flight.id;
        updateAircraftInstance(flight.id, {
          state: onwardState,
          speed: onwardState === 'atDestination' ? 0 : computeDepartureSpeed(flight.velocity.score),
        });
        // The journey's physical end — the ONE place the session arrival fact is written.
        // The flip of arrivedFlights hands the frame after this one to the already-
        // delivered branch below, which snaps to destinationStandPose — the identical
        // pose, because the route's last leg is flown along the same approach direction.
        if (onwardState === 'atDestination') markFlightArrived(flight.id);
      }
    } else if (isTakingOff && !isTransitioning && !alreadyDelivered) {
      if (takeoffStartRef.current === null) {
        takeoffStartRef.current = frameState.clock.elapsedTime;
      }
      const elapsed = frameState.clock.elapsedTime - takeoffStartRef.current;
      // Where this departure begins decides which taxi route it flies, and therefore which
      // RUNWAY it uses: off the service pad if the aircraft was just worked on there
      // (runway 2, the Optimization stream), off its own gate if it was launched from the
      // departure board or the panel (runway 1, the standard delivery stream).
      // CameraDirector derives the same answer from the same state, so the chase and the
      // aircraft cannot disagree about the route.
      const { origin, startPos } = resolveDepartureStart(previousStep, flight);
      const route = getDeliveryRoute(startPos, origin);

      // The Control Tower decides whether this project may move forward, and the aircraft
      // obeys it physically rather than the HUD merely saying so:
      //   ready / cleared / complete -> flies the whole route
      //   review                      -> taxis out and STOPS at the hold-short until cleared
      //   hold                        -> never leaves the stand
      //
      // deliveryCeiling, not departureCeiling: an unfinished project also stops at the
      // hold-short, because a delivery run is a claim that the work is done. The plain
      // departureCeiling is shared with the PORTFOLIO view, where every project is in the air
      // at once and route length IS the completion encoding — teaching it about completion
      // would empty that sky.
      const readiness = getReadiness(flight);
      const granted = Boolean(towerClearances[flight.id]);
      const cleared = canDepart(readiness, granted);
      const replaying = replayFlightId === flight.id;
      const ceiling = deliveryCeiling(flight, granted, route.holdShortProgress, replaying);

      const rawProgress = computeDeliveryProgress(elapsed, flight.velocity.score, route);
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

      group.position.set(pose.position[0], pose.position[1], pose.position[2]);
      // Bank into the turn, eased — an aeroplane that changes heading without rolling reads
      // as a model on a turntable. Rate-driven, so the line-up and the climb-out both bank
      // and the straights sit level; on the ground it stays level, because a taxiing
      // aeroplane does not lean into a corner.
      applyHeading(
        pose.yaw,
        pose.pitch,
        progress > route.rotateProgress && progress < route.touchdownProgress,
      );

      // `ceiling < 1` matters: without it a run that is allowed the whole route reports
      // itself as HOLDING the moment it arrives, and the hand-over never begins.
      const held =
        !cleared && readiness.level === 'review' && ceiling < 1 && progress >= ceiling - 1e-4;
      let departureState: AircraftInstanceState['state'] = held
        ? 'holding'
        : getDeliveryState(progress, route);

      // The hand-over moment. Once the aircraft is stopped on the client's stand, hold for
      // a beat while the client walks out to meet it, then promote 'arrived' to 'boarding'
      // — the party climbs aboard, and the journey continues to the final destination.
      // A discrete, once-only store write, never a per-frame one.
      if (departureState === 'arrived') {
        arrivalDwellRef.current += delta;
        if (arrivalDwellRef.current >= DELIVERY_HANDOVER_SECONDS) {
          departureState = 'boarding';
          boardingStartRef.current = frameState.clock.elapsedTime;
        }
      } else {
        arrivalDwellRef.current = 0;
      }

      if (departureState !== lastWrittenDepartureStateRef.current) {
        lastWrittenDepartureStateRef.current = departureState;
        lastWrittenFlightIdRef.current = flight.id;
        updateAircraftInstance(flight.id, {
          state: departureState,
          speed: computeDepartureSpeed(flight.velocity.score),
        });
      }
    } else if (isTakingOff && alreadyDelivered) {
      // ALREADY DELIVERED: show it standing at the project's DESTINATION instead of
      // replaying the flight — the aircraft finished the whole journey, and a re-run says
      // it did not. destinationStandPose is the same helper the live route's final leg is
      // built from, so when the recorder's refreshStore flips status to 'Arrived' mid-scene
      // this branch takes over at the IDENTICAL pose — no snap.
      const standPose = destinationStandPose(flight.id);
      group.position.set(standPose.position[0], AIRCRAFT_PARK_HEIGHT, standPose.position[2]);
      group.rotation.set(0, standPose.yaw, 0, 'YZX');
      lastYawRef.current = standPose.yaw;
      rollRef.current = 0;
      towRouteRef.current = null;
      if (lastWrittenDepartureStateRef.current !== 'delivered') {
        lastWrittenDepartureStateRef.current = 'delivered';
        lastWrittenFlightIdRef.current = flight.id;
        updateAircraftInstance(flight.id, { state: 'delivered', speed: 0 });
      }
    } else {
      // Static steps: apply the ground pose, which also clears any pitch or roll the
      // departure left behind. If a taxi is under way, that pose comes off the route —
      // GSAP has advanced the arc-length fraction, and this reads the position and heading
      // out of it. The route is dropped on arrival so the pose stops being overwritten and
      // whatever set it next (a departure seed, the next taxi) owns it cleanly.
      const pose = poseRef.current;
      const taxi = towRouteRef.current;
      if (taxi) {
        const u = Math.min(1, Math.max(0, towProgressRef.current.u));
        const taxiPose = getTaxiPose(taxi, u);
        pose.x = taxiPose.position[0];
        pose.y = AIRCRAFT_PARK_HEIGHT;
        pose.z = taxiPose.position[2];
        // Ease off the last leg's tangent and on to the stand's own heading over the end of
        // the run — an aircraft is turned on to its stand, and snapping the last few degrees
        // is the one thing that would still read as a teleport at the end of a smooth taxi.
        const settle = Math.min(1, Math.max(0, (u - TOW_SETTLE_FROM) / (1 - TOW_SETTLE_FROM)));
        const eased = settle * settle * (3 - 2 * settle);
        pose.yaw = taxiPose.yaw + shortestAngle(FEATURE_STAND_HEADING - taxiPose.yaw) * eased;
        if (u >= 1) towRouteRef.current = null;
      }
      group.position.set(pose.x, pose.y, pose.z);
      group.rotation.set(0, pose.yaw, 0, 'YZX');
      lastYawRef.current = pose.yaw;
      rollRef.current = 0;
    }
  });

  if (!flight || !selectedFlightId || !DEINSTANCED_STEPS.has(sceneStep)) return null;

  // HERO_SCALE on top of the per-type tier scale. Position and rotation are set in
  // useFrame from poseRef, so no `position` prop here — see the ref's comment.
  const [scaleX, scaleY, scaleZ] = AIRCRAFT_SCALE[flight.aircraftType];

  return (
    <group ref={groupRef} scale={[scaleX * HERO_SCALE, scaleY * HERO_SCALE, scaleZ * HERO_SCALE]}>
      <mesh castShadow>
        <primitive object={airframeGeometry} attach="geometry" />
        {/* The base airframe keeps its own livery — in the reference the focused object
            is picked out by lighting and outline, never by repainting it. `color` is
            left at white because it multiplies the texture, so tinting it (as this did
            when the airframe was an untextured shell) would wash the paint out. */}
        {/* Same livery colour the instanced fleet uses, from the same shared helper — the
            hero aircraft is the SAME aeroplane that was parked at the gate a moment ago,
            and it must not change colour on being towed out. */}
        <meshStandardMaterial
          map={liveryMap}
          color={liveryColorFor(theme, flight.projectType)}
          roughness={0.55}
          metalness={0.15}
        />
      </mesh>

      {isInteractive && layouts.length > 0 && (
        <lineSegments frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute
              ref={leaderRef}
              attach="attributes-position"
              args={[leaderPositions, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial
            ref={leaderMaterialRef}
            color={PALETTE.accent}
            transparent
            opacity={0}
            depthWrite={false}
            toneMapped={false}
          />
        </lineSegments>
      )}

      {/* The tech parts belong to the two steps that are ABOUT the tech stack: the
          breakdown (step 5) and project optimization (step 8). Step 4 is the hero detail shot and
          step 9 is the departure — rendering the parts there left a row of coloured boxes
          glued to the fuselage roof of an otherwise clean aircraft, which reads as broken
          geometry rather than as a component diagram. `isInteractive` is already exactly
          those two steps, and gating on it also means nothing is pickable that is not
          also visible. */}
      {isInteractive &&
        layouts.map(({ mapping, technology, category }, index) => {
          const slot = getPartSlot(category);
          const material = getTechMaterial(technology?.category ?? 'backend');
          const isHovered = hoveredPartId === mapping.techSlotId;
          const isSelected = explodedPartId === mapping.techSlotId;

          return (
            <mesh
              key={mapping.techSlotId}
              ref={(object: Mesh | null) => {
                partRefs.current[index] = object;
              }}
              rotation={slot.rotation}
              castShadow
              onPointerOver={(event) => {
                if (!isInteractive) return;
                event.stopPropagation();
                setHoveredPart(mapping.techSlotId);
              }}
              onPointerOut={(event) => {
                if (!isInteractive) return;
                event.stopPropagation();
                setHoveredPart(null);
              }}
              onClick={(event) => {
                if (!isInteractive) return;
                event.stopPropagation();
                setExplodedPart(isSelected ? null : mapping.techSlotId);
              }}
            >
              {slot.shape === 'cylinder' ? (
                <cylinderGeometry args={[slot.size[0], slot.size[1], slot.size[2], 16]} />
              ) : (
                <boxGeometry args={slot.size} />
              )}
              <meshStandardMaterial
                ref={(mat: MeshStandardMaterial | null) => {
                  materialRefs.current[index] = mat;
                }}
                color={isHovered || isSelected ? '#ffffff' : material.color}
                emissive={material.color}
                emissiveIntensity={isHovered || isSelected ? material.emissiveIntensity * 1.5 : material.emissiveIntensity}
                roughness={material.roughness}
                metalness={0.4}
              />
              {isInteractive && (isHovered || isSelected) && (
                <Outlines thickness={3} color={isSelected ? '#ffffff' : PALETTE.accent} transparent opacity={0.9} />
              )}
              {/* No distanceFactor on the label below: constant screen size keeps it crisp,
                  and scaling DOM by depth softens it badly (it would also inherit HERO_SCALE).

                  Every part is labelled while the view is exploded, not just the hovered
                  one — a breakdown whose parts are anonymous until you find them with the
                  pointer is a puzzle, not a diagram. Hover promotes a label rather than
                  creating it. */}
              {isInteractive && (
                <Html center occlude={false} zIndexRange={isHovered ? [40, 30] : [25, 15]}>
                  <ScenePartLabel
                    title={technology?.name ?? mapping.techSlotId}
                    detail={slot.label}
                    accent={material.color}
                    active={isHovered || isSelected}
                  />
                </Html>
              )}
              </mesh>
            );
        })}
    </group>
  );
}
