import { CatmullRomCurve3, Vector3 } from 'three';

import {
  AIRPORT_ZONES,
  COMPANY_STATS_BOARD,
  CREW_WALK,
  TERMINAL_FOOTPRINT,
} from '@/lib/three/airportLayout';

// The check-in hall: where the entrance gates are, and where the people waiting to use them
// queue.
//
// There are no check-in DESKS any more. They were a downloaded self-service kiosk, then a
// procedural counter with a coloured bay board, and both were removed at the user's request:
// at this camera distance they read as machinery, and the coloured boards were the loudest
// thing in a step that is about people. What is left is the honest shape of the interaction —
// a roped line per gate, and people walking forward through the doors into the terminal.
//
// So a LANE IS A GATE. One rope line per doorway, the head of the line just outside it, and
// the walk-out goes straight ahead through the door rather than sideways around furniture.
// components/scene/TerminalGates.tsx, CheckInCanopy.tsx, EmployeeCrowd.tsx and
// QueueBarriers.tsx all read from here rather than each carrying their own copy.
//
// Coordinates below are TERMINAL-LOCAL where noted (Terminal.tsx renders the desks inside a
// group at the checkIn zone centre; the downloaded building is grounded by useFittedModel, so
// local ground IS the group origin) and world elsewhere. lib/three/airportLayout.ts remains
// the source of truth for where the zone itself is, and TERMINAL_FOOTPRINT there is what
// every desk and queue number below is measured from.

const [ZONE_X, , ZONE_Z] = AIRPORT_ZONES.checkIn.centre;

/** The clear width and depth one gate and its queue occupy. */
// The bay is the doorway's surround, so it follows the door: at 5 wide it framed an opening
// that was itself too large for the people walking through it (see TerminalGates).
export const GATE_BAY_WIDTH = 3.2;
export const GATE_BAY_DEPTH = 2.4;

/** How many entrance gates the hall has. Lanes are opened centre-out from these. */
export const GATE_COUNT: number = 5;

/**
 * How much of the facade the desk row leaves clear at each end.
 *
 * The row used to be the hand-typed [-12, -6, 0, 6, 12], which spanned wider than the
 * building itself, so the outer bays stood off the ends of the terminal on open apron.
 * Spreading a count across the MEASURED facade makes that impossible for any building this
 * asset slot is ever filled with.
 */
const GATE_END_MARGIN = 4;

/**
 * Terminal-local x of each check-in bay, spread evenly across the measured facade.
 *
 * Derived, never typed: TERMINAL_FOOTPRINT.width is what the building actually is, so the
 * desks follow it when the asset or its bay changes.
 */
export const GATE_X_OFFSETS: number[] = (() => {
  const usable = Math.max(TERMINAL_FOOTPRINT.width - GATE_END_MARGIN * 2, GATE_BAY_WIDTH);
  if (GATE_COUNT === 1) return [0];
  const pitch = usable / (GATE_COUNT - 1);
  return Array.from({ length: GATE_COUNT }, (_, i) => -usable / 2 + i * pitch);
})();

/** Distance between neighbouring gate centrelines. The rope lines are sized against it. */
export const GATE_PITCH =
  GATE_X_OFFSETS.length > 1 ? GATE_X_OFFSETS[1] - GATE_X_OFFSETS[0] : GATE_BAY_WIDTH;

/**
 * Terminal-local z of the gate line — the doorways in the facade itself.
 *
 * Measured off TERMINAL_FOOTPRINT.frontFaceZ rather than assumed, so the gates stay in the
 * wall whatever building fills the slot.
 */
export const GATE_LOCAL_Z = TERMINAL_FOOTPRINT.frontFaceZ;
/**
 * Terminal-local floor height.
 *
 * Zero, not -2.5: the old generated shell was placed with its centre at half the shell
 * height, so terminal-local ground was 2.5 BELOW the group origin. The downloaded building
 * is grounded by useFittedModel (min y = 0) and its group sits on the apron, so local ground
 * and group origin are the same plane. Left at -2.5 the desks and the whole queue sank
 * underground.
 */
export const GATE_FLOOR_Y = 0;

/**
 * World z of the gate line, and of the first person in a queue.
 *
 * The head of the line stands just outside its own doorway, facing it. That is the whole
 * interaction now: queue, reach the front, walk in.
 */
export const GATE_Z = ZONE_Z + GATE_LOCAL_Z;
const GATE_QUEUE_CLEARANCE = 2.4;
export const QUEUE_HEAD_Z = GATE_Z + GATE_QUEUE_CLEARANCE;
/** Gap between people standing in line. One pace at check-in-hall scale. */
export const QUEUE_SLOT_SPACING = 1.9;
/** Half-width of a lane, i.e. how far the rope line stands off the centreline. */
export const QUEUE_LANE_HALF_WIDTH = 1.5;
/**
 * How far the walk-out loop swings clear of its own lane.
 *
 * Derived from the ACTUAL desk pitch, not a literal. Every lane swings the same way, so the
 * return aisle has to clear its own rope line (QUEUE_LANE_HALF_WIDTH) and still stop short
 * of the neighbouring lane's rope. Halfway between the two ropes is the only offset that
 * holds for any pitch — a hand-tuned 2.8 against a 6-unit pitch left two aisles 0.4 units
 * apart the last time the spacing moved.
 */
const QUEUE_AISLE_OFFSET = Math.max(
  QUEUE_LANE_HALF_WIDTH + 0.6,
  Math.min(GATE_PITCH / 2, QUEUE_LANE_HALF_WIDTH + (GATE_PITCH / 2 - QUEUE_LANE_HALF_WIDTH) / 2),
);

/**
 * Seconds between advances. The whole line steps forward together, the way a real queue
 * does — which is also what keeps two people from ever occupying one slot (see below).
 */
export const QUEUE_STEP_PERIOD = 6;
/** Fraction of each period spent standing still before the step. */
/**
 * Extra ring slots beyond the standing line, spent walking the loop back to the tail. It has
 * to be at least one — that spare slot is what guarantees no two people ever share a
 * position — and every extra one takes another person out of the line, so one it is: with
 * three to a lane that keeps a visible queue standing at each desk rather than a scattering.
 */
/**
 * Transit slots on the ring — TWO, not one.
 *
 * A served person now walks off the desk, through the terminal's automatic doors, spends a
 * beat inside the building, and rejoins the back of the line from landside. One away slot
 * gave that whole journey a single step period; two give it room to read as leaving and
 * arriving rather than as a person skidding around the outside of their own queue.
 */
const QUEUE_AWAY_SLOTS = 2;

/** People per lane before another desk is opened. */
const PREFERRED_LANE_SIZE = 3;

export interface QueueLane {
  /** Index into GATE_X_OFFSETS — which gate this line is for. */
  gateIndex: number;
  /** World x of the lane centreline. */
  x: number;
  /** How many people are assigned to this lane. */
  size: number;
  /** Ring length: standing slots plus the away slots. Always > size, so slots never collide. */
  ringSlots: number;
  /** World z of the last standing position. */
  tailZ: number;
  /** Desk -> through the terminal doors. Walked by whoever has just been served. */
  walkOut: CatmullRomCurve3;
  /** Landside -> the back of the line. Walked by whoever is next to join. */
  walkIn: CatmullRomCurve3;
}

/**
 * Where a newly added employee walks in from: landside, on the hall's centreline, a few
 * paces behind the longest queue.
 *
 * Landside rather than the terminal doors on purpose — the doors are BEHIND the desks now
 * that the building is full size, so a figure entering there would walk out through the
 * furniture. A passenger arrives at the back of the line, which is also the direction step
 * 2's camera looks from, so the walk-in happens in frame.
 */
/** How the walk-out meets the door, and how far past it "inside" is. */
const GATE_APPROACH = 0.9;
const INSIDE_DEPTH = 2.5;
/** How far behind the tail an arriving person appears. */
const ARRIVAL_SETBACK = 7;

export const CHECK_IN_ENTRANCE: readonly [number, number] = [
  ZONE_X,
  QUEUE_HEAD_Z + QUEUE_SLOT_SPACING * 4,
];

export interface CheckInQueues {
  lanes: QueueLane[];
  /** Per person, in the order they were given: which lane, and their slot on its ring. */
  assignments: { lane: number; slot: number }[];
}

/** How many desks are staffed, given how many people there are to serve. */
export function checkInLaneCount(peopleCount: number): number {
  if (peopleCount <= 0) return 0;
  return Math.min(GATE_X_OFFSETS.length, Math.max(1, Math.round(peopleCount / PREFERRED_LANE_SIZE)));
}

/**
 * Lays out one queue per staffed desk and deals the people between them.
 *
 * `preferredLanes` is each person's own desk preference, in the same order — the
 * `laneIndex` carried on EmployeeInstanceState, which in turn honours a server-supplied
 * `assignedLaneIndex` when there is one. It was computed and read by nothing before this;
 * a queue that ignores its own assignment is a queue nobody can direct.
 *
 * Anything missing or out of range falls back to round-robin, which is also what an
 * unassigned roster gets. Round-robin rather than "fill lane 1, then lane 2" so the lines
 * stay even at any roster size — one 8-deep queue beside four empty desks reads as broken.
 */
export function buildCheckInQueues(
  peopleCount: number,
  preferredLanes?: readonly number[],
): CheckInQueues {
  const laneCount = checkInLaneCount(peopleCount);
  if (laneCount === 0) return { lanes: [], assignments: [] };

  // Staff the middle desks outward, so a small roster clusters at the centre of the hall
  // rather than at one end of it.
  const firstGate = Math.floor((GATE_X_OFFSETS.length - laneCount) / 2);

  // Resolve every person's lane FIRST, then size the lanes by counting — the sizes have to
  // describe where people actually stand, or the ring maths puts two of them in one slot.
  const laneOf = Array.from({ length: peopleCount }, (_, index) => {
    const preferred = preferredLanes?.[index];
    return preferred !== undefined && Number.isInteger(preferred) && preferred >= 0
      ? preferred % laneCount
      : index % laneCount;
  });

  const sizes = Array.from(
    { length: laneCount },
    (_, lane) => laneOf.filter((value) => value === lane).length,
  );

  const lanes: QueueLane[] = sizes.map((size, lane) => {
    const gateIndex = firstGate + lane;
    const x = ZONE_X + GATE_X_OFFSETS[gateIndex];
    const tailZ = QUEUE_HEAD_Z + Math.max(size - 1, 0) * QUEUE_SLOT_SPACING;
    // Every loop swings the SAME way, into the gap on its +x side. Alternating the side
    // per lane looks tidier written down and is wrong: lane n's right-hand aisle and lane
    // n+1's left-hand aisle end up almost touching, and two returning walkers pass through
    // each other. QUEUE_AISLE_OFFSET is derived from the real pitch for the same reason.
    const aisleX = x + QUEUE_AISLE_OFFSET;
    return {
      gateIndex,
      x,
      size,
      ringSlots: size + QUEUE_AWAY_SLOTS,
      tailZ,
      // THE OUTBOUND JOURNEY: start inside the building, step out through your own
      // doorway, cross the forecourt to the muster point, then follow the crew walk to the
      // group of flights. The whole cast is on this one path, staggered, which is what
      // "the company's people are going to work on the aircraft" looks like.
      //
      // Straight out through the door first — a figure that veers sideways the moment it
      // clears the threshold does not read as having come THROUGH it.
      walkOut: new CatmullRomCurve3(
        [
          new Vector3(x, 0, GATE_Z - INSIDE_DEPTH),
          new Vector3(x, 0, GATE_Z - INSIDE_DEPTH * 0.4),
          new Vector3(x, 0, GATE_Z + GATE_APPROACH),
          new Vector3(x, 0, QUEUE_HEAD_Z + QUEUE_SLOT_SPACING),
          // Converge on the muster point, then hand over to the shared walk.
          new Vector3((x + CREW_WALK.muster[0]) / 2, 0, CREW_WALK.muster[2] - 2),
          new Vector3(CREW_WALK.muster[0], 0, CREW_WALK.muster[2]),
          ...CREW_WALK.waypoints.slice(1).map((p) => new Vector3(p[0], 0, p[2])),
        ],
        false,
        'catmullrom',
        0.5,
      ),
      // Unused by the outbound flow, kept so the barrier builder still has a lane shape to
      // line. The return leg happens out of sight — see crowdPoseAt.
      walkIn: new CatmullRomCurve3(
        [
          new Vector3(aisleX, 0, tailZ + ARRIVAL_SETBACK),
          new Vector3(x, 0, tailZ),
        ],
        false,
        'catmullrom',
        0.5,
      ),
    };
  });

  const nextSlot = new Array<number>(laneCount).fill(0);
  const assignments = laneOf.map((lane) => ({ lane, slot: nextSlot[lane]++ }));

  return { lanes, assignments };
}

/**
 * A WORK POST at a parked aircraft — where somebody stands, which way they face, and whether
 * they walk a beat there.
 *
 * The caller (EmployeeCrowd) owns the geometry: this module owns the PATH from the terminal
 * doors and how a post is held once someone arrives at it. Facing is carried rather than
 * derived here because only the caller knows where the aircraft is; a post on the far side of
 * a hull faces the opposite way from one on the near side, and both must face the work.
 */
export interface CrewStation {
  x: number;
  z: number;
  /** Which way to face while working — the caller aims this at the aircraft. */
  yaw: number;
  /**
   * Half-length of a slow walk along the hull, in world units. 0 is a fixed post.
   *
   * This is what makes the stand read as WORK rather than as a group photograph. A ring of
   * people standing perfectly still around an aeroplane is a queue that has lost its desk;
   * two of them pacing the length of the fuselage is a walkaround.
   */
  patrol: number;
  /** Unit direction that walk runs along. */
  patrolDir: readonly [number, number];
}

export interface CrowdPose {
  x: number;
  z: number;
  yaw: number;
  /** 0 standing still, peaking at 1 mid-stride — drives the walk bob. */
  motion: number;
  /**
   * True only for the first stride out of the doorway, while the figure is still geometrically
   * BEHIND the facade. The caller hides them for those few frames because there is no interior
   * to stand in and a person sliding through a wall is worse than one not yet drawn.
   *
   * It is no longer a recycling state. People used to spend the first 18% of a loop parked
   * inside the building, invisible, waiting to walk out again — so the apron was never
   * populated and the same cast marched out forever.
   */
  inside: boolean;
}


/**
 * The BAKED figure faces +Z.
 *
 * This is the opposite of what this file asserted for two phases, and the opposite of the
 * -Z-forward convention Ready Player Me exports use — because lib/three/personModel.ts does
 * not render the asset, it bakes it: every vertex goes through `mesh.matrixWorld`, and this
 * glb carries a half-turn on an ancestor node. Whatever the file's own convention is, the
 * geometry that reaches the InstancedMesh points at +Z.
 *
 * Consequences, all of which were wrong until it was checked against a magnified frame:
 * a figure queueing for a gate at LOWER z needs a half turn, not zero; and a walker's yaw
 * is the plain `atan2(tangent.x, tangent.z)` with NO offset. Verify this from a close crop
 * where collars and shirt fronts are legible — from above, a person facing away and a
 * person facing you are the same silhouette, which is exactly how it survived this long.
 */
const FACING_GATE_YAW = Math.PI;
const MODEL_FORWARD_OFFSET = 0;


const scratchPoint = new Vector3();
const scratchTangent = new Vector3();

/**
 * Where one person is right now.
 *
 * ── A ONE-WAY JOURNEY, not a loop ─────────────────────────────────────────────
 * This has been reversed twice, and the second reversal is the important one.
 *
 * It began as a queue pointing INTO the terminal: stand in line, reach the front, walk through
 * the doors, disappear, rejoin the back from landside. That told the company's story backwards
 * — the terminal IS the company, its people are already inside it, and the work is out on the
 * apron. So the flow turned outward.
 *
 * But it stayed a LOOP: walk out, reach the apron, vanish, reappear at the door. The result was
 * an apron that was never actually populated. The people were always in transit and never
 * anywhere, and the one place the story says they are going — standing with the projects they
 * build — was permanently empty.
 *
 * So the journey now ENDS. Each person steps out of their doorway, crosses the forecourt,
 * walks the crew route to the group of flights, and then STANDS at their station and stays
 * there. `station` is where they end up, and the caller chooses it — see EmployeeCrowd, which
 * puts each person beside the aircraft of the project they are actually assigned to. This
 * module owns the PATH; who stands where is project data and does not belong here.
 *
 * The stagger is by slot, so the cast leaves in a stream rather than a block, and progress
 * SATURATES at 1: once someone has arrived they are simply there, for the rest of the session.
 */
/** Seconds one person spends walking from the terminal doors to their station. */
const WALK_SECONDS = 26;
/** Seconds between one person setting off and the next. */
const DEPARTURE_STAGGER = 1.7;
/** Fraction of the journey spent on the final leg, walk-route end to the station itself. */
const STATION_LEG = 0.22;

/** Seconds for one there-and-back of a walkaround post. Slow: this is an inspection, not a jog. */
const PATROL_PERIOD = 14;

export function checkInQueuePose(
  lane: QueueLane,
  slot: number,
  time: number,
  out: CrowdPose,
  station?: CrewStation,
): CrowdPose {
  // Stagger by slot AND by lane, so five doorways do not all release someone on the same beat.
  const delay = (slot * GATE_COUNT + lane.gateIndex) * DEPARTURE_STAGGER;
  const progress = Math.min(1, Math.max(0, (time - delay) / WALK_SECONDS));

  if (progress <= 0) {
    // Not yet set off. Parked just behind their own doorway and not drawn, so the hall does
    // not fill up with people standing on the threshold waiting their turn.
    out.x = lane.x;
    out.z = GATE_Z - INSIDE_DEPTH;
    out.yaw = FACING_GATE_YAW;
    out.motion = 0;
    out.inside = true;
    return out;
  }

  // No station (nobody has told us where this person belongs): walk the route and stop at the
  // end of it, which is the apron's edge. Still on the apron, still not recycled.
  const walkEnd = station ? 1 - STATION_LEG : 1;

  if (progress < walkEnd) {
    const t = progress / walkEnd;
    lane.walkOut.getPointAt(t, scratchPoint);
    lane.walkOut.getTangentAt(t, scratchTangent);
    out.x = scratchPoint.x;
    out.z = scratchPoint.z;
    // The baked figure faces +Z, so a walker's yaw is the plain atan2 with NO offset.
    out.yaw = Math.atan2(scratchTangent.x, scratchTangent.z) + MODEL_FORWARD_OFFSET;
    out.motion = 1;
    // Still behind the facade for the first stride out of the door.
    out.inside = scratchPoint.z < GATE_Z - 0.2;
    return out;
  }

  lane.walkOut.getPointAt(1, scratchPoint);
  const handoverX = scratchPoint.x;
  const handoverZ = scratchPoint.z;
  out.inside = false;

  if (!station) {
    out.x = handoverX;
    out.z = handoverZ;
    out.yaw = FACING_GATE_YAW;
    out.motion = 0;
    return out;
  }

  // The last leg: off the crew route and out to the stand this person works at. A straight
  // walk rather than a curve — it is a few strides across open concrete, and a spline through
  // two points is a straight line anyway.
  // ARRIVAL IS TESTED ON `progress`, NOT ON THE DERIVED FRACTION, and that is a real bug fix
  // rather than a tidy-up. `walkEnd` is `1 - STATION_LEG` = 0.78, and in binary floating point
  // `(1 - 0.78) / 0.22` evaluates to 0.9999999999999999 — so `legT` never reached 1 and
  // nobody was EVER considered arrived. Every figure at a stand has been stuck in the
  // still-walking branch since the crew walk shipped: motion pinned at 1 (the documented
  // "jogging on the spot" read), yaw locked to the direction they arrived from rather than to
  // what they came to work on, and the cabin case never put down. It is invisible from any
  // elevated camera, which is how it survived — a figure walking on the spot and a figure
  // standing still have the same silhouette from above.
  const legT = progress >= 1 ? 1 : Math.min(1, (progress - walkEnd) / STATION_LEG);
  const dx = station.x - handoverX;
  const dz = station.z - handoverZ;

  if (legT < 1) {
    const ease = legT * legT * (3 - 2 * legT);
    out.x = handoverX + dx * ease;
    out.z = handoverZ + dz * ease;
    out.motion = 1;
    // Still walking: face the way you are going.
    out.yaw = Math.hypot(dx, dz) > 0.05 ? Math.atan2(dx, dz) : station.yaw;
    return out;
  }

  // ── At the post ───────────────────────────────────────────────────────────
  // Arrived, and facing the aircraft rather than the terminal. `station.yaw` is aimed at the
  // hull by the caller, so a team ringing an aeroplane all face IN — which is the difference
  // between people who happen to be standing near an aircraft and people working on one.
  if (station.patrol <= 0) {
    out.x = station.x;
    out.z = station.z;
    out.motion = 0;
    out.yaw = station.yaw;
    return out;
  }

  // A walkaround: pace the beat, turn, pace back. Phased off the lane and slot so two people
  // on the same aircraft are never in step — a synchronised pair reads as a glitch.
  const phase = slot * 0.37 + lane.gateIndex * 0.61;
  const angle = ((time / PATROL_PERIOD) + phase) * Math.PI * 2;
  const along = Math.sin(angle);
  out.x = station.x + station.patrolDir[0] * station.patrol * along;
  out.z = station.z + station.patrolDir[1] * station.patrol * along;
  // Speed is the derivative, so the stride eases to nothing at each turn instead of the
  // figure moonwalking through it.
  const speed = Math.cos(angle);
  out.motion = Math.min(1, Math.abs(speed) * 1.8);
  const heading = speed >= 0 ? 1 : -1;
  out.yaw = Math.atan2(station.patrolDir[0] * heading, station.patrolDir[1] * heading);
  return out;
}

export interface QueueBarrier {
  posts: [number, number, number][];
  /** Consecutive post pairs a rope hangs between. */
  spans: [[number, number, number], [number, number, number]][];
}

export function buildQueueBarriers(lanes: QueueLane[]): QueueBarrier {
  const posts: [number, number, number][] = [];
  const spans: [[number, number, number], [number, number, number]][] = [];

  for (const lane of lanes) {
    for (const side of [-1, 1]) {
      const x = lane.x + side * QUEUE_LANE_HALF_WIDTH;
      // One post per standing slot plus a closing post past the tail, so every gap in the
      // line is bracketed by rope rather than left open at the back.
      const line: [number, number, number][] = [];
      for (let i = 0; i <= lane.size; i += 1) {
        line.push([x, 0, QUEUE_HEAD_Z - 1.1 + i * QUEUE_SLOT_SPACING]);
      }
      posts.push(...line);
      for (let i = 0; i < line.length - 1; i += 1) spans.push([line[i], line[i + 1]]);
    }
  }

  return { posts, spans };
}

/**
 * Dev-only invariant: the company stats board may not stand in a check-in queue.
 *
 * The board's first placement was expressed as a fraction of the facade width and landed
 * inside the westernmost lane, so it stood in the middle of a queue of people — visible
 * only from a low angle, and silent from every other one. The lanes are derived from the
 * measured terminal facade and the board is derived from the same facade, so either can
 * move the other into a collision the next time the building's bay changes.
 *
 * This lives here rather than in airportLayout.ts because this module already depends on
 * that one; the reverse would be an import cycle. Same reasoning, and same shape, as
 * assertZonesDisjoint() and assertGroundRouteClear().
 */
export function assertStatsBoardClearOfQueues(): void {
  const [boardX] = COMPANY_STATS_BOARD.position;
  const boardHalf = COMPANY_STATS_BOARD.width / 2 + 0.2;
  for (const offset of GATE_X_OFFSETS) {
    const laneX = TERMINAL_FOOTPRINT.centreX + offset;
    if (Math.abs(laneX - boardX) < boardHalf + QUEUE_LANE_HALF_WIDTH) {
      throw new Error(
        `Company stats board (x ${boardX.toFixed(1)}, half-width ${boardHalf.toFixed(1)}) stands in ` +
          `the check-in queue lane at x ${laneX.toFixed(1)}. Move COMPANY_STATS_BOARD outboard of ` +
          'the outermost lane in lib/three/airportLayout.ts.',
      );
    }
  }
}

if (process.env.NODE_ENV !== 'production') {
  assertStatsBoardClearOfQueues();
}
