'use client';

import { useMemo, useRef } from 'react';
import { Html, Instance, Instances, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Color, type Mesh, type MeshBasicMaterial, type Object3D } from 'three';

import { hashToUnitInterval } from '@/lib/hash';
import {
  buildCheckInQueues,
  checkInQueuePose,
  CHECK_IN_ENTRANCE,
  type CrewStation,
  type CrowdPose,
} from '@/lib/three/checkInLayout';
import { computeStandLayout, createGateStand } from '@/lib/three/gateLayout';
import { consumeDragFlag } from '@/lib/three/dragGesture';
import { usePersonModel } from '@/lib/three/personModel';
import { PALETTE } from '@/lib/three/palette';
import { getColdQuality, useQuality } from '@/lib/three/quality';
import { identityFor, identityHueFor } from '@/lib/three/sceneTheme';
import { SceneCallout } from '@/components/ui/ops/SceneCallout';
import { useAppStore } from '@/store';
import type { EmployeeInstanceState } from '@/store/types';

// Instanced check-in crowd (step 2). One figure per employee, QUEUEING at the desks.
//
// They wait rather than wander: the line steps forward together every few seconds, whoever
// reaches the desk is served and walks the loop back to the tail, and everyone else stands
// still. Standing still is the point — a hall of people circulating on a spline reads as a
// concourse, and what the check-in step is about is the queue.
//
// The figure is a real character asset rather than the capsule-and-sphere stand-in it
// replaces, baked into flat instanceable geometry by lib/three/personModel.ts (three.js
// cannot GPU-instance a SkinnedMesh). That costs one draw call per material — a fixed handful
// for the whole crowd, where cloning the loaded scene per person would have been that many
// EACH. All parts are driven from ONE pose computation in a single useFrame; there is never a
// useFrame per instance.
//
// The count is still exactly the number of real employees. Padding the hall with extra
// figures would look better and would be a lie: every visual in this scene is derived from
// real data, and a person here means a person in the roster. Furniture (the rope line in
// QueueBarriers) is scenery and is fair game; people are not.

/**
 * COLD setting: the figure is chosen once per page load, never mid-session.
 *
 * Swapping this URL at runtime would re-suspend useGLTF and, because the crowd sits inside
 * the shared Suspense boundary, null the terminal, tower, hangar and entire fleet until the
 * new asset resolved. The quality watchdog is therefore forbidden from touching it — see
 * the hot/cold split in lib/three/quality.ts.
 */
const PERSON_MODEL_URL = getColdQuality().personModelUrl;
/** Where the selected person's ID callout floats, in world units above the apron. */
const LABEL_HEIGHT = 2.4;
/**
 * How long a figure takes to reach its place after the roster changes, in seconds.
 *
 * A roster change re-deals every lane, so without this an added employee appears from
 * nowhere and everyone already queueing jumps a slot sideways. Blending from where each
 * person WAS to where they now belong turns that into people walking to their places, which
 * is the whole reason the panel's add button is worth watching.
 */
const ENTRY_SECONDS = 3.6;
/**
 * The invisible cylinder that actually catches the pointer.
 *
 * A baked figure is a handful of thin parts — hair, a sleeve, a shoe — and at step 2's
 * camera distance each is a few pixels wide, so picking a person by their own geometry
 * means hunting. One generous proxy per employee turns that into a target you cannot miss,
 * and it carries the pointer handlers for the whole figure instead of duplicating them
 * across all seven part blocks.
 */
const PICK_RADIUS = 0.55;
const PICK_HEIGHT = 2.0;
/** Ground rings marking the hovered and selected person. */
const RING_INNER = 0.52;
const RING_OUTER = 0.72;
/** How fast a ring fades in or out — high enough to feel immediate, low enough to glide. */
const RING_FADE_PER_SECOND = 6;
/**
 * Sized against the check-in desks rather than against the airfield's 1-unit-to-9-metres
 * convention: the hall is authored at human scale (a desk bay is 5 units wide) and a figure
 * that obeyed the airfield scale would be knee-high to its own counter.
 */
const PERSON_HEIGHT = 1.7;

/**
 * One character mesh stands in for the whole roster, so without per-person colour every
 * employee is visibly the same man eight times over.
 *
 * The previous attempt at this multiplied near-white tints into the suit's own albedo, which
 * could only ever darken it — the crowd varied by a few percent of brightness and read as
 * identical. lib/three/personModel.ts now strips the base colour map from clothing parts, so
 * the instance colour below sets the garment outright and the hues actually land.
 *
 * Colours come from the IDENTITY family, not the status family: what someone is wearing is
 * not a status, and a person in emerald must not read as "on time".
 */
/** Per-person lightness jitter, so two people who hash to one hue are not twins. */
/**
 * ── WHERE A CREW MEMBER ACTUALLY WORKS ───────────────────────────────────────
 *
 * Offsets from the stand centre, with the parked aircraft's NOSE toward -Z (STAND_HEADING in
 * gateLayout.ts). The hull reaches 3.46 fore and aft and 3.74 to each wingtip at FLEET_SCALE,
 * so everything here sits just outside its silhouette — near enough to be working on it, far
 * enough not to be swallowed by it (the documented trap: at 5.2 from the centre the crew
 * stood INSIDE the outline and were invisible even though they were exactly where they
 * belonged).
 *
 * This replaces a single row of people at +8.5 on Z. That put the whole team in a line eight
 * units BEHIND the tail — off the stand, out on the apron taxilane, facing away from the
 * aeroplane they were supposedly assigned to. It read as a queue that had wandered outside,
 * which is exactly what it looked like: the constant's own comment claimed it was "in front
 * of the nose", written before the stand heading was settled, and it had been wrong ever
 * since.
 *
 * The posts are the real ones a turnaround has, in the order a small team fills them, so a
 * two-person crew gets the nose and the forward door rather than two arbitrary spots.
 */
interface CrewWorkPost {
  /** Offset from the stand centre. */
  dx: number;
  dz: number;
  /** Half-length of a walkaround along the hull. 0 is a fixed post. */
  patrol: number;
  /** Which way that walk runs. */
  patrolDir: readonly [number, number];
}

const NOSE_TO_TAIL: readonly [number, number] = [0, 1];
const ACROSS: readonly [number, number] = [1, 0];

const CREW_WORK_POSTS: CrewWorkPost[] = [
  // THE WALKAROUNDS COME FIRST, and the order is the whole point.
  //
  // This portfolio has 28 people across 25-odd staffed projects, so almost every crew is one
  // or two people — which means almost every stand only ever fills the first post or two.
  // With the fixed posts at the head of the list the entire apron was people standing
  // perfectly still, and "the employee is doing some work" was true of nobody visible. A lone
  // engineer pacing the length of the fuselage is the most legible unit of work an airport
  // has, and it is exactly what one person on their own would be doing.
  { dx: -5.4, dz: 0.6, patrol: 2.4, patrolDir: NOSE_TO_TAIL },
  // On the headset at the nose, where the tug connects.
  { dx: 0, dz: -5.0, patrol: 0, patrolDir: ACROSS },
  // Starboard walkaround, offset so a pair never mirrors each other exactly.
  { dx: 5.4, dz: -1.0, patrol: 2.4, patrolDir: NOSE_TO_TAIL },
  // Forward door, port side — the boarding position.
  { dx: -4.9, dz: -2.6, patrol: 0, patrolDir: NOSE_TO_TAIL },
  // Aft hold, starboard — loading.
  { dx: 4.9, dz: 2.6, patrol: 0, patrolDir: NOSE_TO_TAIL },
  // Tail check.
  { dx: 0, dz: 5.2, patrol: 0, patrolDir: ACROSS },
];

/**
 * How far a second ring of posts is pushed out when a team is larger than the post table.
 *
 * Radial, so an eighth crew member stands just outside the first person on the same post
 * rather than inside them. Six posts covers every team this portfolio has today; this is what
 * keeps a bigger one from stacking people in one spot.
 */
const CREW_RING_STEP = 1.9;

/**
 * Where somebody with NO project waits.
 *
 * They used to stop wherever the crew route ended, which is the middle of the manoeuvring
 * area — so the apron's most visible open concrete was a scatter of people standing around
 * holding cases, in among aircraft, doing nothing. That is the thing that read as wrong: the
 * apron is where work happens, and the only people standing still on it were the ones with no
 * work to stand still about.
 *
 * They muster at the CREATE GATE instead — the empty stand that is, by construction, exactly
 * where the next project will park. People without a project, waiting at the gate the next
 * project will use, is the truthful picture and it is also the one that puts them somewhere
 * deliberate rather than in the way.
 */
const MUSTER_ROW_SPACING = 1.7;
/** Clear of the create gate's own marker ring, on the camera side of it. */
const MUSTER_OFFSET_Z = 6.4;
/** People to a row before the queue folds back into a second one. */
const MUSTER_ROW_LENGTH = 5;

/**
 * One rendered figure. Usually one per employee — but a person staffed on two projects gets
 * one post per assignment, so they stand at both aircraft.
 */
interface CrewPost {
  /** Stable per figure, so the walk-in blend does not confuse a person's two posts. */
  key: string;
  instance: EmployeeInstanceState;
  /** Where this figure ends up. Every figure has one — a project's aircraft, or the muster. */
  station: CrewStation;
  /** True when the station is a project's aircraft rather than the create-gate muster. */
  working: boolean;
}

const OUTFIT_JITTER = 0.16;
/**
 * How much of the identity hue's saturation clothing keeps. The family is tuned for
 * liveries and signage, where full strength is right; worn head to toe at full strength it
 * reads as hi-vis workwear. Pulling it back lands on business dress that is still plainly
 * coloured.
 */
const OUTFIT_SATURATION = 0.58;

export function EmployeeCrowd() {
  const quality = useQuality();
  const parts = usePersonModel(PERSON_MODEL_URL, PERSON_HEIGHT);
  const employeeInstances = useAppStore((state) => state.employeeInstances);
  const employees = useAppStore((state) => state.employees);
  const selectedEmployeeId = useAppStore((state) => state.selectedEmployeeId);
  const hoveredEmployeeId = useAppStore((state) => state.hoveredEmployeeId);
  const selectEmployee = useAppStore((state) => state.selectEmployee);
  const setHoveredEmployee = useAppStore((state) => state.setHoveredEmployee);

  // Lanes come from each instance's own laneIndex, so a desk assignment actually directs
  // where its owner queues. Keyed on the joined lanes rather than the array identity: the
  // array is rebuilt whenever the cast changes, and re-deriving the curves is not free.


  // Derived in the component body, not inside a Zustand selector — a selector returning a
  // fresh object every render trips subscribeWithSelector into an update loop.
  const theme = useAppStore((state) => state.theme);
  const flights = useAppStore((state) => state.flights);
  const flightOrder = useAppStore((state) => state.flightOrder);

  /**
   * WHERE EACH PERSON ENDS UP — beside the aircraft of the project they are assigned to.
   *
   * The crew walk used to be a loop: out of the doors, across the forecourt, to the apron,
   * vanish, repeat. So the apron was never populated — the people were always in transit and
   * never anywhere. Now the journey ends, and it ends somewhere that means something: the
   * project you are on. `flight.teamEmployeeIds` is the real assignment, the same join the
   * readiness and velocity rules are computed from, so a crowd standing at a stand is the
   * roster telling the truth about who works on what.
   *
   * Stand positions come from computeStandLayout — the same function that parks the aircraft,
   * so the people cannot drift away from the hulls they belong to. Several people share one
   * stand, so they fan out around its nose rather than stacking in one spot.
   *
   * Anyone unassigned gets no station and simply walks to the end of the crew route, which is
   * the apron's edge: on the apron, waiting for work, which is exactly what they are.
   */
  const posts = useMemo<CrewPost[]>(() => {
    const stands = computeStandLayout(flightOrder.length);
    const byEmployee = new Map<string, CrewStation[]>();
    flightOrder.forEach((flightId, flightIndex) => {
      const flight = flights[flightId];
      const stand = stands[flightIndex];
      if (!flight || !stand) return;
      const crew = flight.teamEmployeeIds;
      crew.forEach((employeeId, crewIndex) => {
        // Round the aircraft, one to a post, so a four-person team reads as a turnaround
        // rather than as one person with three standing inside them.
        const post = CREW_WORK_POSTS[crewIndex % CREW_WORK_POSTS.length];
        const ring = Math.floor(crewIndex / CREW_WORK_POSTS.length) * CREW_RING_STEP;
        const radius = Math.hypot(post.dx, post.dz) || 1;
        const dx = post.dx + (post.dx / radius) * ring;
        const dz = post.dz + (post.dz / radius) * ring;
        const station: CrewStation = {
          x: stand.position[0] + dx,
          z: stand.position[2] + dz,
          // Face the hull. The baked figure faces +Z, so a yaw of atan2(vx, vz) points it
          // along (vx, vz) — and the vector to the aircraft from a post at (dx, dz) is
          // simply the negation of that offset.
          yaw: Math.atan2(-dx, -dz),
          patrol: post.patrol,
          patrolDir: post.patrolDir,
        };
        const list = byEmployee.get(employeeId);
        if (list) list.push(station);
        else byEmployee.set(employeeId, [station]);
      });
    });

    // The create gate is where anybody without a project waits — see MUSTER_ROW_SPACING.
    // Seats are numbered up front rather than counted as the list is walked: a running
    // counter reassigned inside the flatMap below is what `react-hooks/immutability` rejects,
    // and a Map built here is the same shape as `byEmployee` above.
    const muster = createGateStand(flightOrder.length);
    const musterSeats = new Map<string, number>();
    for (const instance of employeeInstances) {
      if (!byEmployee.has(instance.employeeId) && !musterSeats.has(instance.employeeId)) {
        musterSeats.set(instance.employeeId, musterSeats.size);
      }
    }

    // ONE FIGURE PER ASSIGNMENT, not per employee. Somebody staffed on two projects stands at
    // both aircraft — the roster is what says where a person's work is, and a single figure
    // would have to pick one project and silently drop the other.
    //
    // NOTE: the API currently enforces one active project per employee (assignToProject closes
    // every other assignment), so in practice this produces exactly one figure each today. It
    // is written for the general case so relaxing that rule needs no change in the scene.
    const built = employeeInstances.flatMap<CrewPost>((instance) => {
      const stations = byEmployee.get(instance.employeeId);
      if (!stations || stations.length === 0) {
        // Nobody has assigned them yet, so they muster at the create gate rather than stopping
        // wherever the crew route happens to end. Still on the apron, still visibly waiting for
        // work — just not standing in the middle of it.
        const seat = musterSeats.get(instance.employeeId) ?? 0;
        const row = Math.floor(seat / MUSTER_ROW_LENGTH);
        const col = seat % MUSTER_ROW_LENGTH;
        const spread = (col - (MUSTER_ROW_LENGTH - 1) / 2) * MUSTER_ROW_SPACING;
        return [
          {
            key: instance.employeeId,
            instance,
            working: false,
            station: {
              x: muster.position[0] + spread,
              z: muster.position[2] + MUSTER_OFFSET_Z + row * MUSTER_ROW_SPACING,
              // Facing the empty stand they are waiting on, which is -Z from here.
              yaw: Math.PI,
              patrol: 0,
              patrolDir: NOSE_TO_TAIL,
            },
          },
        ];
      }
      return stations.map((station, n) => ({
        key: `${instance.employeeId}:${n}`,
        instance,
        station,
        working: true,
      }));
    });

    // WORKING CREW FIRST, and this is not cosmetic ordering.
    //
    // `quality.crowdMaxVisible` caps how many figures are DRAWN — 16 on the low tier against a
    // roster of ~29 — and the cap is applied to this list's tail. Left in roster order the
    // survivors were arbitrary: a stand with eight people on it could render none of them
    // while people waiting for work rendered instead, so on a weak machine the crowd said the
    // opposite of the truth about who works on what. Putting the crew at aircraft first means
    // the figures that survive the cap are the ones doing the work.
    //
    // Stable within each group (the roster's own order), so the cast does not reshuffle
    // between frames.
    return built
      .map((post, index) => ({ post, index }))
      .sort((a, b) => {
        const rank = Number(b.post.working) - Number(a.post.working);
        return rank !== 0 ? rank : a.index - b.index;
      })
      .map(({ post }) => post);
  }, [flights, flightOrder, employeeInstances]);

  const outfitColors = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const instance of employeeInstances) {
      const base = new Color(identityFor(theme, identityHueFor(instance.employeeId, 'outfit')));
      const hsl = { h: 0, s: 0, l: 0 };
      base.getHSL(hsl);
      const jitter = (hashToUnitInterval(`${instance.employeeId}:shade`) - 0.5) * OUTFIT_JITTER;
      base.setHSL(hsl.h, hsl.s * OUTFIT_SATURATION, Math.min(Math.max(hsl.l + jitter, 0.12), 0.86));
      colors[instance.employeeId] = `#${base.getHexString()}`;
    }
    return colors;
  }, [employeeInstances, theme]);

  // Lanes are sized from POSTS, not from the roster: two figures for one person need two
  // doorways' worth of queue slots, or they walk out on top of each other.
  const postLaneKey = posts.map((post) => post.instance.laneIndex).join();
  const queues = useMemo(
    () => buildCheckInQueues(posts.length, posts.map((post) => post.instance.laneIndex)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- postLaneKey is the value form
    [posts.length, postLaneKey],
  );

  // One ref array per part, keyed by the part's own key — the crowd's parts are discovered
  // from the asset, so this cannot be a fixed set of refs.
  const partRefs = useRef<Record<string, (Object3D | null)[]>>({});
  const labelRef = useRef<Object3D | null>(null);
  const clockRef = useRef(0);
  const poseRef = useRef<CrowdPose>({ x: 0, z: 0, yaw: 0, motion: 0, inside: false });
  /**
   * Per employee: where they were last drawn, and how far through their walk-in they are.
   *
   * Keyed by employee id rather than by index because the index of a given person changes
   * when the roster does — which is precisely the moment this has to remember them. Local
   * to the component and written every frame, never in Zustand (the standing rule for
   * continuous scalars).
   */
  const entryRef = useRef<Map<string, { x: number; z: number; t: number }>>(new Map());
  /** True only for the very first rendered frame — see the walk-in blend below. */
  const firstFrameRef = useRef(true);
  const pickRefs = useRef<(Object3D | null)[]>([]);
  const selectRingRef = useRef<Mesh | null>(null);
  const hoverRingRef = useRef<Mesh | null>(null);
  /** Eased 0..1 opacity for each ring, so they glide rather than blink. */
  const ringFadeRef = useRef({ select: 0, hover: 0 });

  useFrame((_, delta) => {
    clockRef.current += delta;
    const time = clockRef.current;
    const pose = poseRef.current;

    // Cleared every frame and re-raised by whichever instance is selected below, so the
    // callout cannot linger over an empty patch of apron after a deselect.
    if (labelRef.current) labelRef.current.visible = false;

    // Anyone removed from the roster stops being remembered, or the map grows for the life
    // of the session and a re-hired employee would resume from a stale slot.
    if (entryRef.current.size > posts.length) {
      const live = new Set(posts.map((post) => post.key));
      for (const id of entryRef.current.keys()) {
        if (!live.has(id)) entryRef.current.delete(id);
      }
    }

    let wantSelectRing = false;
    let wantHoverRing = false;

    posts.forEach((post, index) => {
      const instance = post.instance;
      const assignment = queues.assignments[index];
      const lane = assignment ? queues.lanes[assignment.lane] : undefined;
      if (!lane) return;

      checkInQueuePose(lane, assignment.slot, time, pose, post.station);

      // Walk in, rather than appear. `entry` runs 0 -> 1 from wherever this person was last
      // drawn to where the queue now wants them; someone who has never been drawn starts at
      // the terminal doors. Once it reaches 1 the blend is the identity, so the lockstep
      // queue keeps its exact timing and nothing is left permanently smoothed.
      let entry = entryRef.current.get(post.key);
      if (!entry) {
        entry = firstFrameRef.current
          ? // Initial load: everyone is already in the hall, so no walk-in at all.
            { x: pose.x, z: pose.z, t: 1 }
          : { x: CHECK_IN_ENTRANCE[0], z: CHECK_IN_ENTRANCE[1], t: 0 };
        entryRef.current.set(post.key, entry);
      }
      if (entry.t < 1) {
        entry.t = Math.min(1, entry.t + delta / ENTRY_SECONDS);
      }
      const ease = entry.t * entry.t * (3 - 2 * entry.t);
      const x = entry.x + (pose.x - entry.x) * ease;
      const z = entry.z + (pose.z - entry.z) * ease;
      // Once settled, the remembered point tracks the live pose, so the NEXT re-deal blends
      // from where this person actually stands rather than from a stale slot.
      if (entry.t >= 1) {
        entry.x = pose.x;
        entry.z = pose.z;
      }

      const baseScale = 0.94 + hashToUnitInterval(`${instance.employeeId}:height`) * 0.12;

      // Bob only while actually moving; sway only while standing. A figure that bobs on the
      // spot reads as jogging in place, and one that is perfectly rigid reads as a mannequin.
      // Someone still walking in is moving by definition, so they get the stride too.
      const walking = Math.max(pose.motion, entry.t < 1 ? 1 : 0);
      const stride = Math.abs(Math.sin(time * 6 + instance.phaseOffset * 6));
      const bob = walking * stride * 0.045;
      const sway = (1 - walking) * Math.sin(time * 0.55 + instance.phaseOffset * 7) * 0.07;
      // While walking in, face the direction of travel; the model's forward is -Z.
      const travelX = pose.x - entry.x;
      const travelZ = pose.z - entry.z;
      // No half-turn: the baked figure faces +Z (see checkInLayout's FACING_GATE_YAW).
      const walkInYaw =
        entry.t < 1 && Math.hypot(travelX, travelZ) > 0.05
          ? Math.atan2(travelX, travelZ)
          : pose.yaw;
      const yaw = walkInYaw + sway;

      // Inside the terminal there is no interior to stand in, so the figure is scaled away
      // rather than drawn sliding through the facade. Scale, not `visible`: drei writes an
      // instance's transform into the InstancedMesh matrix, and there is no per-instance
      // visibility flag to set.
      const shown = pose.inside ? 0 : baseScale;

      for (const part of parts) {
        const object = partRefs.current[part.key]?.[index];
        if (!object) continue;
        object.position.set(x, bob, z);
        object.rotation.y = yaw;
        object.scale.setScalar(shown);
      }

      // The pick proxy rides with the figure. It is not parented to one, because drei's
      // <Instance> is a matrix proxy rather than a scene node and cannot carry children.
      const pick = pickRefs.current[index];
      if (pick) {
        pick.position.set(x, PICK_HEIGHT / 2, z);
        // Collapsed while inside, so a doorway does not stay clickable after its owner has
        // walked through it.
        pick.scale.setScalar(pose.inside ? 0 : 1);
      }

      // The selected person's callout follows them: a queueing figure's world position
      // exists only inside this loop, so the anchor has to be written here rather than read
      // from the store. drei's <Instance> is a matrix proxy and cannot carry children, so
      // the label group is a sibling of the <Instances> blocks.
      if (instance.employeeId === selectedEmployeeId && !pose.inside) {
        if (labelRef.current) {
          labelRef.current.position.set(x, LABEL_HEIGHT, z);
          labelRef.current.visible = true;
        }
        if (selectRingRef.current) selectRingRef.current.position.set(x, 0.02, z);
        wantSelectRing = true;
      }
      // Only when it is someone ELSE — a hover ring stacked under the selection ring is
      // just a thicker selection ring, and says nothing.
      if (
        instance.employeeId === hoveredEmployeeId &&
        instance.employeeId !== selectedEmployeeId &&
        !pose.inside
      ) {
        if (hoverRingRef.current) hoverRingRef.current.position.set(x, 0.02, z);
        wantHoverRing = true;
      }
    });

    // Ease both rings toward where they should be. Written here rather than as React state
    // because it changes every frame; only the discrete hovered/selected ids cross into
    // Zustand.
    const fade = ringFadeRef.current;
    const step = delta * RING_FADE_PER_SECOND;
    fade.select += ((wantSelectRing ? 1 : 0) - fade.select) * Math.min(step, 1);
    fade.hover += ((wantHoverRing ? 1 : 0) - fade.hover) * Math.min(step, 1);

    if (selectRingRef.current) {
      const material = selectRingRef.current.material as MeshBasicMaterial;
      material.opacity = fade.select * 0.85;
      selectRingRef.current.visible = fade.select > 0.01;
    }
    if (hoverRingRef.current) {
      const material = hoverRingRef.current.material as MeshBasicMaterial;
      material.opacity = fade.hover * 0.42;
      hoverRingRef.current.visible = fade.hover > 0.01;
    }

    firstFrameRef.current = false;
  });

  const selectedEmployee = selectedEmployeeId ? employees[selectedEmployeeId] : undefined;
  const count = posts.length;
  // Cap what is DRAWN, not what exists: `limit` stays at the full roster so the
  // buffers are sized for it, and only `range` moves. The queue is already sorted
  // front-first, so the survivors are the figures nearest the gates.
  const visibleCount = Math.min(count, quality.crowdMaxVisible);
  const limit = Math.max(count, 1);
  if (count === 0 || parts.length === 0) return null;

  return (
    <group>
      {parts.map((part) => (
        <Instances
          // The limit is part of the KEY, not just a prop. drei sizes the InstancedMesh's
          // attribute buffers once, when the block mounts; raising `limit` on an existing
          // block does not reallocate them, so the frame after an employee is added writes
          // past the end and the console fills with
          // "WebGL: INVALID_VALUE: bufferSubData: srcOffset + length too large" — after
          // which the whole crowd renders a stale frame. Remounting on a capacity change is
          // what actually resizes the buffers.
          key={`${part.key}-${limit}`}
          limit={limit}
          range={visibleCount}
          frustumCulled={false}
          castShadow
          geometry={part.geometry}
          material={part.material}
        >
          {posts.map(({ key: postKey, instance }, index) => {
            const isSelected = instance.employeeId === selectedEmployeeId;
            // '#FFFFFF' means "leave this part's own texture alone" — instance colour
            // multiplies, so only the map-stripped clothing is actually being painted here.
            let tint = '#FFFFFF';
            if (part.role === 'outfit') {
              tint = outfitColors[instance.employeeId] ?? '#FFFFFF';
            }
            // Legwear and footwear keep their own textures untouched — the asset's trousers
            // and shoes are already a dark neutral, and instance colour can only ever
            // darken, so tinting them further just crushes them to black.
            // Deterministic height variation — a line of identically-tall people is the
            // other half of the cloned-figure tell.
            const scale = 0.94 + hashToUnitInterval(`${instance.employeeId}:height`) * 0.12;
            return (
              <Instance
                key={postKey}
                ref={(object: Object3D | null) => {
                  (partRefs.current[part.key] ??= [])[index] = object;
                }}
                scale={scale}
                // Selection recolours the figure; HOVER does not. Per-instance colour
                // multiplies, so it can only ever darken — there is no way to brighten a
                // hovered figure this way, and darkening one reads as dimming it. The
                // ground ring carries hover instead.
                color={isSelected ? PALETTE.accent : tint}
              />
            );
          })}
        </Instances>
      ))}

      {/* The selected person's identity card, tethered to them in 3D.
          A sibling of the <Instances> blocks, not a child of an <Instance>: drei's
          <Instance> writes a matrix into the InstancedMesh and is not a real scene node,
          so anything parented to one renders at the world origin.
          No distanceFactor — these stay a constant screen size so the ID reads at any
          camera distance (the documented drei <Html> blur trap). */}
      <group ref={labelRef} visible={false}>
        {selectedEmployee ? (
          <Html center zIndexRange={[30, 20]} occlude={false}>
            <SceneCallout
              title={selectedEmployee.name}
              active
              meta={[
                { icon: 'users', value: selectedEmployee.role },
                { icon: 'layers', value: selectedEmployee.team },
              ]}
              noteLabel="Employee ID"
              note={selectedEmployee.id}
            />
          </Html>
        ) : null}
      </group>

      {/* Pointer proxy: one invisible, generously sized cylinder per person, carrying the
          hover and click for the whole figure.
          `colorWrite={false}` rather than `visible={false}` — three.js skips invisible
          objects when raycasting, so a hidden proxy would catch nothing at all. This draws
          no pixels and still takes the pointer. */}
      <Instances key={`picks-${limit}`} limit={limit} range={visibleCount} frustumCulled={false}>
        <cylinderGeometry args={[PICK_RADIUS, PICK_RADIUS, PICK_HEIGHT, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        {posts.map(({ key: postKey, instance }, index) => (
          <Instance
            key={postKey}
            ref={(object: Object3D | null) => {
              pickRefs.current[index] = object;
            }}
            onClick={(event) => {
              event.stopPropagation();
              // A drag that happens to finish over a person is the user looking around, not
              // picking someone — the same guard AircraftInstances and ControlTower use.
              // PanControls raises the flag past its drag threshold.
              if (consumeDragFlag()) return;
              selectEmployee(instance.employeeId === selectedEmployeeId ? null : instance.employeeId);
            }}
            onPointerOver={(event) => {
              event.stopPropagation();
              setHoveredEmployee(instance.employeeId);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={(event) => {
              event.stopPropagation();
              setHoveredEmployee(null);
              document.body.style.cursor = '';
            }}
            userData={{ employeeName: employees[instance.employeeId]?.name }}
          />
        ))}
      </Instances>

      {/* Ground rings. Two, because "the one you are pointing at" and "the one you picked"
          are different answers and the step is about telling people apart. Their opacity is
          eased in the frame loop, so moving the pointer along a queue glides rather than
          strobes. Flat on the apron and unlit, so they read at any camera angle. */}
      <mesh ref={selectRingRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[RING_INNER, RING_OUTER, 40]} />
        <meshBasicMaterial color={PALETTE.accent} transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={hoverRingRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[RING_INNER, RING_OUTER * 0.94, 40]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0} depthWrite={false} />
      </mesh>

    </group>
  );
}

useGLTF.preload(PERSON_MODEL_URL);
