import {
  CubicBezierCurve3,
  CurvePath,
  LineCurve3,
  QuadraticBezierCurve3,
  Vector3,
} from 'three';

import {
  AERODROME_AREA,
  AIRPORT_ZONES,
  CLIENT_AIRPORT,
  RUNWAY_1,
  RUNWAY_2,
  RUNWAY_DEPARTURE_END,
  RUNWAY_WAYPOINTS,
  SERVICE_STAND_POSITION,
  TAXIWAY_ALPHA,
  ZONE_IDS,
  zoneEnvelope,
} from '@/lib/three/airportLayout';
import type { RunwaySpec } from '@/lib/three/airportLayout';
import { AIRCRAFT_PARK_HEIGHT } from '@/lib/three/aircraftLayout';
import { computeStandLayout } from '@/lib/three/gateLayout';
import { hashToUnitInterval } from '@/lib/hash';
import { SceneStep } from '@/store';
import type { Flight } from '@/types';

// Step 9 (Takeoff & Destination).
//
// The route is a CurvePath of STRAIGHT legs joined by small fillets, not one
// CatmullRomCurve3. That is the whole fix for the departure the user filmed:
//
//   * A Catmull-Rom smooths *through* its waypoints, so the aircraft cut the corner at the
//     runway threshold and drifted off the centreline during the roll. An aeroplane taxis in
//     straight lines and turns on a radius; straight legs plus fillets is that, exactly, and
//     it keeps the take-off roll on the paint.
//   * The taxi leg used to run from the service stand at x = 152 straight down to Taxiway
//     Alpha, which is a line through the middle of the fuel farm (centred at (152, -66)).
//     The route now steps WEST of the fuel farm's envelope before turning south.
//
// Shared by ExplodedAircraft (the flying aircraft), CameraDirector (the chase) and
// ClientAirport (the arrival site), so all of them read the same position each frame
// without a per-frame store write.

export type DepartureState =
  | 'parked'
  | 'taxiing'
  | 'holding'
  | 'airborne'
  /** Wheels are back on the ground, at the CLIENT's airport — rolling out or taxiing in. */
  | 'landing'
  /** Stopped on the client's stand. The delivery has physically happened. */
  | 'arrived';

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** Measured from the departure end of the runway, not from the origin. */
const DESTINATION_MIN_DISTANCE = 90;
const DESTINATION_MAX_DISTANCE = 220;
const DESTINATION_MIN_ALTITUDE = 12;
const DESTINATION_MAX_ALTITUDE = 75;
/** Keep arrivals inside a forward cone of the departure heading rather than a full circle. */
const DESTINATION_HEADING_SPREAD = Math.PI / 5; // +/- 36 degrees off runway heading

/**
 * How far along its journey a project has physically travelled, 0..1.
 *
 * This is THE progress encoding for the whole experience: the destination's distance from
 * the airport is a function of it, so "distance still to fly" and "work still to do" are the
 * same quantity. A viewer reads progress from where the aeroplane is, not from a number.
 *
 * Piecewise-linear against the bands the product asks for (0-20 near the start, 20-50 early,
 * 50-80 middle, 80-99 near the destination, 100 arrived) rather than a straight
 * proportion, so the difference between 85% and 95% — the part anyone cares about — is
 * visible rather than being ten pixels.
 */
const JOURNEY_KNOTS: [pct: number, fraction: number][] = [
  [0, 0],
  [20, 0.15],
  [50, 0.45],
  [80, 0.8],
  [99, 0.97],
  [100, 1],
];

export function journeyFraction(progressPct: number): number {
  const pct = clamp(progressPct, 0, 100);
  for (let i = 1; i < JOURNEY_KNOTS.length; i += 1) {
    const [prevPct, prevFraction] = JOURNEY_KNOTS[i - 1];
    const [nextPct, nextFraction] = JOURNEY_KNOTS[i];
    if (pct <= nextPct) {
      const span = nextPct - prevPct;
      const t = span === 0 ? 0 : (pct - prevPct) / span;
      return prevFraction + t * (nextFraction - prevFraction);
    }
  }
  return 1;
}

/** Reading of the same fraction, for the HUD. */
export function journeyBandLabel(progressPct: number): string {
  const pct = clamp(progressPct, 0, 100);
  if (pct >= 100) return 'arrived';
  if (pct >= 80) return 'near destination';
  if (pct >= 50) return 'middle of the journey';
  if (pct >= 20) return 'early journey';
  return 'leaving the stand';
}

/**
 * Where this project's destination sits.
 *
 * DISTANCE is data — it encodes completion. Heading and altitude stay hash-derived so four
 * projects at similar completion do not stack into one point, and altitude is additionally
 * scaled by distance: a destination 90 units out at altitude 75 would need a climb angle no
 * airliner flies.
 */
export function getDestinationPosition(
  flightId: string,
  progressPct: number,
): [number, number, number] {
  const headingSeed = hashToUnitInterval(`${flightId}:heading`);
  const altitudeSeed = hashToUnitInterval(`${flightId}:altitude`);
  const fraction = journeyFraction(progressPct);

  const heading = (headingSeed * 2 - 1) * DESTINATION_HEADING_SPREAD;
  const distance = DESTINATION_MIN_DISTANCE + fraction * (DESTINATION_MAX_DISTANCE - DESTINATION_MIN_DISTANCE);
  const altitudeCeiling =
    DESTINATION_MIN_ALTITUDE + fraction * (DESTINATION_MAX_ALTITUDE - DESTINATION_MIN_ALTITUDE);
  const altitude = DESTINATION_MIN_ALTITUDE + altitudeSeed * (altitudeCeiling - DESTINATION_MIN_ALTITUDE);

  // Departures roll SOUTH, so a project's destination recedes along +Z from the departure
  // end, fanned within a cone either side of that heading.
  return [
    RUNWAY_DEPARTURE_END[0] + Math.sin(heading) * distance,
    altitude,
    RUNWAY_DEPARTURE_END[2] + Math.cos(heading) * distance,
  ];
}

const MIN_SPEED_MULTIPLIER = 0.55;
const MAX_SPEED_MULTIPLIER = 1.8;

// The score is API-derived (src/projects/velocity.ts: schedule adherence, skill coverage,
// team size, relevant experience, status) and, per CLAUDE.md's Gotchas, must be clamped
// defensively — a future nullable/NaN value must never propagate into a 3D transform.
function speedMultiplierFrom(velocity: number): number {
  const safe = Number.isFinite(velocity) ? velocity : 1;
  return clamp(safe, MIN_SPEED_MULTIPLIER, MAX_SPEED_MULTIPLIER);
}

export function computeDepartureSpeed(velocity: number): number {
  return speedMultiplierFrom(velocity);
}

// ---------------------------------------------------------------------------
// Phase-weighted journey timing
// ---------------------------------------------------------------------------
//
// Progress along a CurvePath is uniform by ARC LENGTH, so a single duration for a whole
// route makes the aircraft taxi at cruise speed: on a high-velocity project the entire
// ground route blurred past in ~5 seconds and the user read it as the aircraft never
// using the taxiway at all. These speeds (world units/second, scaled by the project's
// velocity multiplier) give each PHASE its own pace — a taxi that reads as a vehicle on
// the ground, a cruise that reads as flight, a landing roll that visibly decelerates.
// One function shared by ExplodedAircraft and CameraDirector, for the usual reason:
// two consumers of one route need one clock.

/** Ground taxi, world units/second at velocity multiplier 1. */
const TAXI_SPEED = 10;
/** Airborne (climb/cruise/descent). */
const AIR_SPEED = 55;
/** Landing roll and taxi-in — faster than a taxi, far slower than flight. */
const ROLLOUT_SPEED = 14;

/** Elapsed-time -> arc-length fraction, warped so each phase moves at its own speed. */
function phasedProgress(
  elapsedSeconds: number,
  velocity: number,
  path: CurvePath<Vector3>,
  rotateProgress: number,
  touchdownProgress: number,
  airSpeed: number,
): number {
  const m = speedMultiplierFrom(velocity);
  const total = path.getLength(); // cached by CurvePath after the first call
  const groundLen = total * rotateProgress;
  const airLen = total * (touchdownProgress - rotateProgress);
  const rollLen = total * (1 - touchdownProgress);
  const tGround = groundLen / (TAXI_SPEED * m);
  const tAir = airLen / (airSpeed * m);
  const tRoll = rollLen / (ROLLOUT_SPEED * m);

  const safe = Number.isFinite(elapsedSeconds) ? Math.max(0, elapsedSeconds) : 0;
  if (tGround > 0 && safe <= tGround) return (safe / tGround) * rotateProgress;
  if (tAir > 0 && safe <= tGround + tAir) {
    return rotateProgress + ((safe - tGround) / tAir) * (touchdownProgress - rotateProgress);
  }
  if (tRoll > 0 && safe <= tGround + tAir + tRoll) {
    return touchdownProgress + ((safe - tGround - tAir) / tRoll) * (1 - touchdownProgress);
  }
  return 1;
}

/** The delivery run's clock: taxi slow, fly fast, roll out slow. Monotone, so the
 *  hold-short clock-freeze pattern works on it unchanged. */
export function computeDeliveryProgress(
  elapsedSeconds: number,
  velocity: number,
  route: DeliveryRoute,
): number {
  return phasedProgress(
    elapsedSeconds,
    velocity,
    route.path,
    route.rotateProgress,
    route.touchdownProgress,
    AIR_SPEED,
  );
}

const GROUND_Y = AIRCRAFT_PARK_HEIGHT;
/** Turn radius for the taxi corners. Roughly an airliner's own length at this scale. */
const FILLET_RADIUS = 7;
/** How far west of the fuel farm's reserved clearance the taxi lane runs. */
const FUEL_FARM_BYPASS_MARGIN = 4;

/**
 * Builds a path of straight legs with rounded corners.
 *
 * Each interior corner is replaced by a quadratic Bezier that leaves the incoming leg a
 * radius short of the corner and rejoins the outgoing leg a radius past it, using the corner
 * itself as the control point. The straights in between stay perfectly straight — which is
 * the property the runway roll needs and the property a Catmull-Rom cannot give.
 */
function roundedPath(points: Vector3[], radius: number): CurvePath<Vector3> {
  const path = new CurvePath<Vector3>();
  let cursor = points[0].clone();

  for (let i = 1; i < points.length - 1; i += 1) {
    const corner = points[i];
    const next = points[i + 1];

    const inDir = new Vector3().subVectors(corner, cursor);
    const outDir = new Vector3().subVectors(next, corner);
    const inLength = inDir.length();
    const outLength = outDir.length();
    if (inLength < 1e-4 || outLength < 1e-4) continue;
    inDir.divideScalar(inLength);
    outDir.divideScalar(outLength);

    // Never eat more than half a leg, or two adjacent fillets would overlap and the path
    // would double back on itself.
    const fillet = Math.min(radius, inLength / 2, outLength / 2);
    const start = new Vector3().copy(corner).addScaledVector(inDir, -fillet);
    const end = new Vector3().copy(corner).addScaledVector(outDir, fillet);

    if (start.distanceTo(cursor) > 1e-4) path.add(new LineCurve3(cursor.clone(), start));
    path.add(new QuadraticBezierCurve3(start, corner.clone(), end));
    cursor = end;
  }

  const last = points[points.length - 1];
  if (last.distanceTo(cursor) > 1e-4) path.add(new LineCurve3(cursor.clone(), last));
  return path;
}

/**
 * Ground route, every waypoint derived from lib/three/airportLayout.ts.
 *
 * The westward step is not decoration: the fuel farm's reserved envelope reaches x = 124,
 * and the old route ran straight through it at x = 152.
 */
/**
 * Taxi route from a GATE stand rather than the service pad.
 *
 * Gates sit on the apron north of Taxiway Alpha, so the route is simply south onto Alpha at
 * the stand's own x, then the same backtrack east to the hold-short that every departure
 * uses. No fuel-farm bypass is needed — the farm is 170 units east of the furthest gate.
 */
export type DepartureOrigin = 'servicePad' | 'gate' | 'heroStand';

/**
 * WHICH RUNWAY THIS DEPARTURE USES — the company's two delivery streams.
 *
 * Runway 1 is the standard stream: everything that departs from its gate, which is every
 * ordinary delivery and everything the portfolio view simulates. Runway 2 is the
 * Optimization stream: a project taken to the service pad, worked on and launched from
 * there. One pure function of state that BOTH ExplodedAircraft and CameraDirector already
 * derive, for the same reason resolveDepartureStart and departureCeiling are shared — two
 * consumers of one route need one answer, or the chase films an empty runway.
 *
 * Note this is a genuine improvement to the service route as well as a second runway: the
 * old one backtracked 25 units EAST along Alpha to runway 1's hold short before rolling the
 * whole length back west. Runway 2's threshold is west of the fuel-farm bypass, so the
 * aircraft now turns south straight onto it.
 */
export function runwayFor(origin: DepartureOrigin): RunwaySpec {
  // Only the service stream uses runway 2. A departure off the single-flight pad is an
  // ordinary delivery that happens to start one stand further east, so it joins the
  // standard stream on runway 1 exactly as a gate departure does.
  return origin === 'servicePad' ? RUNWAY_2 : RUNWAY_1;
}

/**
 * The clear east-west corridor between the gate apron and the landside row.
 *
 * A stand cannot simply taxi east to Alpha: the hero stand ("single flight") sits directly
 * between the apron and the taxiway, which is exactly what the site plan asks for, so a
 * straight line from most stands would run through it. Every gate departure therefore runs
 * NORTH out of the apron first, into the gap between the apron's envelope (z -66) and the
 * landside row's (z -91), and crosses to Alpha there. assertGroundRouteClear() is what keeps
 * this honest if any of those three move.
 */
const GATE_EXIT_LANE_Z = -78;

/**
 * The corridor the service stream uses, south of the aprons and north of the company's own
 * operations area — clear of the fuel farm, which sits directly east of the service pad.
 */
const SERVICE_EXIT_LANE_Z = 60;

/**
 * Taxi route from a GATE stand.
 *
 * North out of the apron onto the exit lane, east to Taxiway Alpha, then north along Alpha
 * to the hold short at the runway's northern threshold — the backtrack a real departure
 * flies — and finally onto the runway for a southbound roll past the whole airport.
 */
function gateGroundWaypoints(startPos: [number, number, number], runway: RunwaySpec): Vector3[] {
  const y = GROUND_Y;
  const marks = RUNWAY_WAYPOINTS[runway.id];
  return [
    new Vector3(startPos[0], y, startPos[2]),
    // North out of the apron on the stand's own centreline.
    new Vector3(startPos[0], y, GATE_EXIT_LANE_Z),
    // East along the exit lane to Taxiway Alpha.
    new Vector3(TAXIWAY_ALPHA.centreX, y, GATE_EXIT_LANE_Z),
    // North along Alpha to the hold short, abeam the threshold.
    new Vector3(marks.holdShort[0], y, marks.holdShort[2]),
    // Turn onto the runway and line up on the centreline.
    new Vector3(marks.threshold[0], y, marks.threshold[2]),
    // Take-off roll, southbound, still on the ground to the rotation point.
    new Vector3(marks.rotate[0], y, marks.rotate[2]),
  ];
}

/**
 * The paved arm the single-flight pad already has, and the latitude it runs at.
 *
 * The pad's zone declares `link: { kind: 'taxiway', point: [TAXIWAY_ALPHA.centreX, 0, 5] }`
 * and Airfield draws that strip; the apron's own link comes in on the same latitude from the
 * west. So the pad is not an island the aircraft has to be lifted off — it is a stand with a
 * taxiway either side of it, and both the tow and the departure now use them.
 */
const HERO_STAND_X = AIRPORT_ZONES.heroStand.centre[0];
const HERO_LINK_Z = AIRPORT_ZONES.heroStand.centre[2];

/**
 * Taxi route from the SINGLE-FLIGHT PAD — the stand the selected aircraft is actually on.
 *
 * Straight EAST along the pad's own link to Taxiway Alpha, then north up Alpha to runway 1's
 * hold short and the usual line-up. This is the route the user pointed at: the aircraft
 * leaves the stand it is standing on, rather than being teleported back to its gate the
 * instant Take off is pressed — which is what the previous behaviour did, because every
 * non-service departure resolved to origin 'gate' however far the aircraft had been towed.
 */
function heroGroundWaypoints(startPos: [number, number, number], runway: RunwaySpec): Vector3[] {
  const y = GROUND_Y;
  const marks = RUNWAY_WAYPOINTS[runway.id];
  return [
    new Vector3(startPos[0], y, startPos[2]),
    // East along the pad's own paved arm to Taxiway Alpha.
    new Vector3(TAXIWAY_ALPHA.centreX, y, startPos[2]),
    // North along Alpha to the hold short, abeam the threshold.
    new Vector3(marks.holdShort[0], y, marks.holdShort[2]),
    // Turn onto the runway and line up on the centreline.
    new Vector3(marks.threshold[0], y, marks.threshold[2]),
    // Take-off roll, southbound.
    new Vector3(marks.rotate[0], y, marks.rotate[2]),
  ];
}

/**
 * Taxi route from the SERVICE PAD — the Optimization stream, onto runway 2.
 *
 * The fuel farm sits directly east of the service pad, so the aircraft steps north onto its
 * own exit lane before crossing to Alpha. The eastward leg onto runway 2 happens at that
 * runway's threshold, which is staggered fifteen units north of runway 1's end — so the
 * crossing is over grass rather than over runway 1's pavement.
 */
function groundWaypoints(startPos: [number, number, number], runway: RunwaySpec): Vector3[] {
  const marks = RUNWAY_WAYPOINTS[runway.id];
  const bypassZ = zoneEnvelope(AIRPORT_ZONES.fuelFarm).minZ - FUEL_FARM_BYPASS_MARGIN;
  // North of the fuel farm, and never further north than the exit lane the apron uses.
  const turnZ = Math.min(SERVICE_EXIT_LANE_Z, bypassZ);
  const y = GROUND_Y;

  return [
    // Push back off the service stand.
    new Vector3(startPos[0], y, startPos[2]),
    // Step north, clear of the fuel farm, before turning east.
    new Vector3(startPos[0], y, turnZ),
    // East to Taxiway Alpha.
    new Vector3(TAXIWAY_ALPHA.centreX, y, turnZ),
    // North along Alpha to runway 2's hold short.
    new Vector3(marks.holdShort[0], y, marks.holdShort[2]),
    // East onto the runway, clear of runway 1's northern end.
    new Vector3(marks.threshold[0], y, marks.threshold[2]),
    // Take-off roll, southbound.
    new Vector3(marks.rotate[0], y, marks.rotate[2]),
  ];
}

/**
 * The ONE place an origin is turned into ground legs.
 *
 * Both route builders read it, so a new origin cannot be taught to the departure route and
 * forgotten by the delivery run — which would fly one path and measure another.
 */
function groundWaypointsFor(
  origin: DepartureOrigin,
  startPos: [number, number, number],
  runway: RunwaySpec,
): Vector3[] {
  if (origin === 'gate') return gateGroundWaypoints(startPos, runway);
  if (origin === 'heroStand') return heroGroundWaypoints(startPos, runway);
  return groundWaypoints(startPos, runway);
}

export interface DepartureStart {
  origin: DepartureOrigin;
  startPos: [number, number, number];
}

/**
 * Where THIS departure begins, and therefore which taxi route it flies.
 *
 * A flight reached via the refuel stand pushes back off the service pad, as it always did.
 * A flight launched from the departure board has never left its gate, so it must push back
 * off that gate — starting it on the service pad would teleport it across the airfield the
 * moment the step opened.
 *
 * DERIVED from previousStep rather than stored: ExplodedAircraft (the aircraft) and
 * CameraDirector (the chase) run on separate per-frame clocks over this same route, and a
 * pure function of state both already read is what keeps them in lockstep — exactly the
 * reason departureCeiling() is shared rather than duplicated. Two consumers of one route
 * need one answer.
 */
export function resolveDepartureStart(
  previousStep: SceneStep | null,
  flight: Pick<Flight, 'parkingSlotPosition'>,
): DepartureStart {
  if (previousStep === SceneStep.Optimization) {
    return { origin: 'servicePad', startPos: getDepartureStartPosition() };
  }
  // Launched from the panel while the aircraft stands on the single-flight pad — which is
  // where selecting a project puts it, and therefore the commonest way anyone reaches step
  // 9. It departs FROM there, along the pad's own taxiway arm.
  if (previousStep === SceneStep.SelectFlight || previousStep === SceneStep.FlightBreakdown) {
    return { origin: 'heroStand', startPos: [HERO_STAND_X, GROUND_Y, HERO_LINK_Z] };
  }
  return {
    origin: 'gate',
    startPos: [flight.parkingSlotPosition[0], GROUND_Y, flight.parkingSlotPosition[2]],
  };
}

export interface DepartureRoute {
  path: CurvePath<Vector3>;
  /** Arc-length fraction at which the wheels leave the ground. */
  rotateProgress: number;
  /** Arc-length fraction of the hold-short point, where an uncleared flight waits. */
  holdShortProgress: number;
}

const routeCache = new Map<string, DepartureRoute>();

/** Nearest arc-length fraction to a world point, by sampling. Used for the two gate marks. */
function progressAt(path: CurvePath<Vector3>, target: Vector3, samples = 600): number {
  let best = 0;
  let bestDistance = Infinity;
  const point = new Vector3();
  for (let i = 0; i <= samples; i += 1) {
    const u = i / samples;
    path.getPointAt(u, point);
    const distance = point.distanceToSquared(target);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = u;
    }
  }
  return best;
}

export function getDepartureRoute(
  startPos: [number, number, number],
  destinationPos: [number, number, number],
  /** Each origin takes its own taxi route out to a hold-short — see groundWaypointsFor. */
  origin: DepartureOrigin = 'servicePad',
): DepartureRoute {
  const key = `${origin}|${startPos.join()}|${destinationPos.map((v) => v.toFixed(1)).join()}`;
  const cached = routeCache.get(key);
  if (cached) return cached;

  const runway = runwayFor(origin);
  const marks = RUNWAY_WAYPOINTS[runway.id];
  const ground = groundWaypointsFor(origin, startPos, runway);
  const path = roundedPath(ground, FILLET_RADIUS);

  // Climb-out. A cubic Bezier rather than another straight leg: the controls hold the
  // aircraft on the runway heading as it rotates, then let it ease onto the destination
  // bearing, which is what makes the climb read as flown rather than hinged.
  const rotate = ground[ground.length - 1];
  const destination = new Vector3(destinationPos[0], destinationPos[1], destinationPos[2]);
  // Controls are scaled by how far this destination actually is. With fixed controls a
  // short journey overshoots its own destination and hooks back to it — the aeroplane
  // flying past where it was going and turning round.
  const reach = clamp(
    Math.abs(destination.z - marks.departureEnd[2]) / DESTINATION_MAX_DISTANCE,
    0.25,
    1,
  );
  // Controls hold the runway's own centreline (x = runway.centreX) as the aircraft rotates,
  // then let it ease onto the destination bearing — the climb reads as flown, not hinged.
  path.add(
    new CubicBezierCurve3(
      rotate.clone(),
      new Vector3(
        runway.centreX,
        GROUND_Y + 16 * reach,
        rotate.z + (marks.departureEnd[2] - rotate.z) * 0.45 * reach,
      ),
      new Vector3(
        runway.centreX,
        GROUND_Y + 40 * reach,
        rotate.z + (marks.departureEnd[2] - rotate.z) * reach,
      ),
      destination,
    ),
  );

  const route: DepartureRoute = {
    path,
    // Computed from the built path, never hand-tuned: the leg lengths change whenever a
    // zone moves, and a stale fraction would put the wheels up before the runway.
    rotateProgress: progressAt(path, rotate),
    holdShortProgress: progressAt(
      path,
      new Vector3(marks.holdShort[0], GROUND_Y, marks.holdShort[2]),
    ),
  };
  routeCache.set(key, route);
  return route;
}

// ---------------------------------------------------------------------------
// The taxi network — ground moves between the three stands
// ---------------------------------------------------------------------------
//
// Selecting a project, testing it and optimising it all MOVE the aircraft between stands.
// That move used to be a straight-line GSAP tween on the pose — so the aeroplane slid
// sideways across grass, through the apron and over the fuel farm, at whatever angle the two
// stands happened to make. It is a taxi now, and it follows the paving that is already
// drawn: apron -> single-flight pad -> company compound is a CHAIN of paved arms, so a route
// is just the legs between two links of it.
//
// Same construction as every other ground route here: straight legs with filleted corners,
// never a Catmull-Rom, so the aircraft turns on a radius and runs straight in between.

/** The three stands an aircraft is ever towed between, in the order the paving joins them. */
export type GroundStand = 'gate' | 'heroStand' | 'servicePad';
const TAXI_CHAIN: GroundStand[] = ['gate', 'heroStand', 'servicePad'];

/**
 * The lane across the compound's NORTHERN edge.
 *
 * It has to thread two envelopes: the fuel farm starts at z 92 and the service pad at z 89,
 * so the crossing runs north of both and turns south into the pad at its own x. Derived from
 * AERODROME_AREA rather than typed, because the compound is what it is paving.
 */
const COMPOUND_LANE_Z = AERODROME_AREA.minZ + 4;

/** Apron stand -> the pad: out along the stand's own column, then east on the paved arm. */
function gateToHeroLeg(gatePos: [number, number, number]): Vector3[] {
  const y = GROUND_Y;
  return [
    new Vector3(gatePos[0], y, gatePos[2]),
    new Vector3(gatePos[0], y, HERO_LINK_Z),
    new Vector3(HERO_STAND_X, y, HERO_LINK_Z),
  ];
}

/** The pad -> the service stand: south on the compound strip, then west across its head. */
function heroToServiceLeg(): Vector3[] {
  const y = GROUND_Y;
  const [serviceX, , serviceZ] = SERVICE_STAND_POSITION;
  return [
    new Vector3(HERO_STAND_X, y, HERO_LINK_Z),
    new Vector3(HERO_STAND_X, y, COMPOUND_LANE_Z),
    new Vector3(serviceX, y, COMPOUND_LANE_Z),
    new Vector3(serviceX, y, serviceZ),
  ];
}

export interface TaxiRoute {
  path: CurvePath<Vector3>;
  /** Arc length in world units — what the duration below is derived from. */
  length: number;
  /** How long this move should take. See TOW_SPEED. */
  seconds: number;
}

/**
 * Ground repositioning speed, world units/second.
 *
 * Deliberately faster than the departure's TAXI_SPEED. That one is a cinematic the camera is
 * watching; this one happens WHILE the camera is tweening to the next mode, and the far
 * corner of the apron is 230 units from the pad — a genuine 10 u/s taxi would leave the user
 * looking at an empty stand for twenty seconds. The clamp keeps a short hop from being
 * instant and a long one from outstaying the transition.
 */
const TOW_SPEED = 34;
const MIN_TOW_SECONDS = 1.2;
const MAX_TOW_SECONDS = 7;

const taxiCache = new Map<string, TaxiRoute>();

/**
 * The paved route between two stands, or null when there is nothing to travel.
 *
 * `gatePos` is only consulted when one end is a gate; the other two stands are fixed points
 * of the layout.
 */
export function getTaxiRoute(
  from: GroundStand,
  to: GroundStand,
  gatePos: [number, number, number],
): TaxiRoute | null {
  if (from === to) return null;
  const key = `${from}>${to}|${gatePos.map((v) => v.toFixed(2)).join()}`;
  const cached = taxiCache.get(key);
  if (cached) return cached;

  const fromIndex = TAXI_CHAIN.indexOf(from);
  const toIndex = TAXI_CHAIN.indexOf(to);
  if (fromIndex < 0 || toIndex < 0) return null;

  // Walk the chain between the two links and concatenate the legs, dropping the shared
  // waypoint where two legs meet. Reversing the whole list is what gives every route its
  // return journey, so there is one description of each leg rather than two.
  const points: Vector3[] = [];
  for (let i = Math.min(fromIndex, toIndex); i < Math.max(fromIndex, toIndex); i += 1) {
    const leg = i === 0 ? gateToHeroLeg(gatePos) : heroToServiceLeg();
    for (const point of leg) {
      if (points.length === 0 || point.distanceTo(points[points.length - 1]) > 1e-4) {
        points.push(point);
      }
    }
  }
  if (points.length < 2) return null;
  if (fromIndex > toIndex) points.reverse();

  const path = roundedPath(points, FILLET_RADIUS);
  const length = path.getLength();
  const route: TaxiRoute = {
    path,
    length,
    seconds: clamp(length / TOW_SPEED, MIN_TOW_SECONDS, MAX_TOW_SECONDS),
  };
  taxiCache.set(key, route);
  return route;
}

/** Pose along a taxi route — the same +X-forward orientation rules as every other route. */
export function getTaxiPose(route: TaxiRoute, progress: number): DeparturePose {
  return poseAlong(route.path, progress);
}

// ---------------------------------------------------------------------------
// The delivery run — company aerodrome to the client's airport
// ---------------------------------------------------------------------------

/** Cruise height between the two airports. */
const CRUISE_ALTITUDE = 52;

export interface DeliveryRoute extends DepartureRoute {
  /**
   * Arc-length fraction at which the wheels touch the CLIENT's strip. Everything after this
   * is roll-out and taxi-in — the aircraft is on their ground, and the delivery is happening.
   */
  touchdownProgress: number;
}

const deliveryCache = new Map<string, DeliveryRoute>();

/**
 * THE DELIVERY RUN: gate or service pad -> runway -> climb -> cruise -> descent -> land at
 * the client's airport -> taxi onto their stand.
 *
 * WHY THIS IS A SEPARATE FUNCTION FROM getDepartureRoute, and not a replacement for it.
 * The two answer different questions and both are still true:
 *
 *   * getDepartureRoute flies to getDestinationPosition(), whose DISTANCE encodes the
 *     project's completion. That is the portfolio view's whole language — every project in
 *     the air at once, each as far along its route as it is along its delivery. A project at
 *     30% must be seen 30% of the way there, never landing.
 *   * getDeliveryRoute is the step-9 cinematic: this project, flown all the way to the
 *     customer and handed over. Step 9 has always flown its route to completion and written
 *     'arrived' at progress 1 regardless of the project's percentage; what changes here is
 *     that the end of it is a ground-level landing at a real place instead of a hover beside
 *     a floating ring.
 *
 * Readiness still gates it physically and unchanged: holdShortProgress < rotateProgress <
 * touchdownProgress, so departureCeiling() clamping a `review` flight at the hold short
 * makes reaching the landing phase impossible by construction, not by convention.
 */
export function getDeliveryRoute(
  startPos: [number, number, number],
  origin: DepartureOrigin = 'servicePad',
): DeliveryRoute {
  const key = `${origin}|${startPos.map((v) => v.toFixed(2)).join()}`;
  const cached = deliveryCache.get(key);
  if (cached) return cached;

  const runway = runwayFor(origin);
  const marks = RUNWAY_WAYPOINTS[runway.id];
  const strip = CLIENT_AIRPORT.strip;
  const y = GROUND_Y;

  const ground = groundWaypointsFor(origin, startPos, runway);
  const path = roundedPath(ground, FILLET_RADIUS);
  const rotate = ground[ground.length - 1];

  // Touch down a little inside the client's northern threshold — they land SOUTHBOUND, on
  // the same heading they departed on, which is why their strip runs along Z like the
  // company's runways. Only the lateral offset between the two is flown out, on the descent.
  const touchdown = new Vector3(strip.centreX, y, strip.minZ + 4);
  const apex = new Vector3(
    runway.centreX,
    CRUISE_ALTITUDE,
    (marks.departureEnd[2] + touchdown.z) / 2,
  );

  // Climb: hold the runway's centreline through rotation, then ease up to cruise.
  path.add(
    new CubicBezierCurve3(
      rotate.clone(),
      new Vector3(runway.centreX, y + 18, rotate.z + (marks.departureEnd[2] - rotate.z) * 0.5),
      new Vector3(runway.centreX, CRUISE_ALTITUDE, marks.departureEnd[2] + 40),
      apex,
    ),
  );

  // Descent and flare. The final control sits NORTH of the touchdown at low altitude, which
  // is what makes the aircraft arrive shallow, wings level and pointing down the strip
  // rather than diving onto it. This leg is also where the lateral offset between the
  // company runway and the client's strip is flown out.
  path.add(
    new CubicBezierCurve3(
      apex.clone(),
      new Vector3(runway.centreX, CRUISE_ALTITUDE, apex.z + 55),
      new Vector3(strip.centreX, y + 5, touchdown.z - 46),
      touchdown.clone(),
    ),
  );

  // Roll-out along the strip, then vacate and taxi onto the client's stand.
  // Far enough short of the strip's end that the turn onto the stand has real legs to
  // fillet: at 16 the final leg was two units long and the corner radius ate all of it.
  const vacateZ = strip.maxZ - 24;
  const clientGround = roundedPath(
    [
      touchdown.clone(),
      new Vector3(strip.centreX, y, vacateZ),
      new Vector3(CLIENT_AIRPORT.stand[0], y, vacateZ),
      new Vector3(CLIENT_AIRPORT.stand[0], y, CLIENT_AIRPORT.stand[2]),
    ],
    5,
  );
  for (const curve of clientGround.curves) path.add(curve);

  // 2400 samples, not the 600 the departure route uses: this path is roughly 900 units
  // long, so a 600-sample scan resolves the markers only to ~1.5 units — enough for the
  // rotate mark to land a fraction PAST the wheels-up point and put the "still on the
  // ground" phase a few centimetres in the air. Sampling is done once per route and cached.
  const MARKER_SAMPLES = 2400;
  const route: DeliveryRoute = {
    path,
    rotateProgress: progressAt(path, rotate, MARKER_SAMPLES),
    holdShortProgress: progressAt(
      path,
      new Vector3(marks.holdShort[0], GROUND_Y, marks.holdShort[2]),
      MARKER_SAMPLES,
    ),
    touchdownProgress: progressAt(path, touchdown, MARKER_SAMPLES),
  };
  deliveryCache.set(key, route);
  return route;
}

/** Pose along the DELIVERY route. The twin of getDeparturePose, same +X-forward rules. */
export function getDeliveryPose(
  startPos: [number, number, number],
  progress: number,
  origin: DepartureOrigin = 'servicePad',
): DeparturePose {
  const route = getDeliveryRoute(startPos, origin);
  return poseAlong(route.path, progress);
}

/** Discrete state along the delivery route, including the client-side ground phases. */
export function getDeliveryState(progress: number, route: DeliveryRoute): DepartureState {
  if (progress <= 0) return 'parked';
  if (progress < route.rotateProgress) return 'taxiing';
  if (progress < route.touchdownProgress) return 'airborne';
  if (progress < 1) return 'landing';
  return 'arrived';
}

// ---------------------------------------------------------------------------
// The onward leg — client's airport to the project's final destination
// ---------------------------------------------------------------------------

/**
 * How long the client party spends receiving and boarding the aircraft on the client's
 * stand before the onward leg begins. Shared by ExplodedAircraft (the timer that promotes
 * 'boarding' to 'onward') and ClientAirport (the walking figures), so the choreography and
 * the state machine cannot drift apart.
 */
export const CLIENT_BOARDING_SECONDS = 7;

/** The hop flies lower and shorter than the delivery leg, so it also flies slower. */
const ONWARD_AIR_SPEED = 40;

/** How high the hop cruises: scaled to its length so a short hop stays low. */
const ONWARD_MIN_ALTITUDE = 8;
const ONWARD_MAX_ALTITUDE = 34;

/**
 * The stand sits this far SHORT of the destination's centre, in front of the skyline —
 * not at it. The towers are hash-scattered within CITY_RADIUS (20) of the centre, up to
 * 5.5 wide, so an aircraft stopped at the centre parks inside the city and the arrival
 * camera films the back of a tower. 30 keeps the nose (~2.8 at hero scale) clear of the
 * worst-case tower face (22.75) with the whole skyline standing behind the aircraft as
 * the arrival's backdrop.
 */
const ONWARD_STAND_SETBACK = 30;
/** Touchdown this far short of the destination STAND, on its approach pad. */
const ONWARD_TOUCHDOWN_SHORT = 14;

/** The onward leg's clock — the same phase-weighted timing as the delivery run. */
export function computeOnwardProgress(
  elapsedSeconds: number,
  velocity: number,
  route: OnwardRoute,
): number {
  return phasedProgress(
    elapsedSeconds,
    velocity,
    route.path,
    route.rotateProgress,
    route.touchdownProgress,
    ONWARD_AIR_SPEED,
  );
}

export interface OnwardRoute {
  path: CurvePath<Vector3>;
  /** Arc-length fraction at which the wheels leave the client's strip. */
  rotateProgress: number;
  /** Arc-length fraction of the hop's apex — the descent, and the 'finalApproach' state. */
  finalApproachProgress: number;
  /** Arc-length fraction at which the wheels touch the destination's ground. */
  touchdownProgress: number;
}

/** The onward states, past the whole of the delivery run's own vocabulary. */
export type OnwardState = 'onward' | 'finalApproach' | 'atDestination';

const onwardCache = new Map<string, OnwardRoute>();

/**
 * Where the aircraft finally stands, and the heading it stands at.
 *
 * The yaw is the approach direction's own heading, and the onward route's last leg is a
 * straight line flown along that same direction — so the pose an aircraft settles at when it
 * finishes the route LIVE and the pose the already-delivered branch snaps to on a revisit
 * are identical by construction. (The client stand had exactly this mismatch: the live
 * route settled at the final leg's tangent while the reopen used a hand-authored heading,
 * and the aircraft visibly spun between the two.)
 */
export function destinationStandPose(flightId: string): {
  position: [number, number, number];
  yaw: number;
} {
  const d = getDestinationPosition(flightId, 100);
  const dir = onwardApproachDir(flightId);
  return {
    position: [
      d[0] - dir.x * ONWARD_STAND_SETBACK,
      GROUND_Y,
      d[2] - dir.z * ONWARD_STAND_SETBACK,
    ],
    yaw: Math.atan2(-dir.z, dir.x),
  };
}

/** Unit direction from the client strip's departure end to the destination's ground point. */
function onwardApproachDir(flightId: string): Vector3 {
  const d = getDestinationPosition(flightId, 100);
  const strip = CLIENT_AIRPORT.strip;
  return new Vector3(d[0] - strip.centreX, 0, d[2] - strip.maxZ).normalize();
}

/**
 * THE ONWARD LEG: client stand -> taxi loop -> backtrack up the client strip -> southbound
 * roll -> a low hop east -> land inside the destination's disc -> roll to a stop at its
 * centre.
 *
 * A separate function from getDeliveryRoute for the same reason that one is separate from
 * getDepartureRoute: verify:routes pins the delivery route's endpoint to the client stand,
 * and the two answer different questions. This one has NO ceiling and no hold short —
 * deliberately. The only way an aircraft can be at the client's stand to fly it is having
 * completed the delivery run, and deliveryCeiling holds every non-eligible flight at or
 * before the hold-short (holdShort < rotate < touchdown < 1), so reaching this leg is
 * impossible by construction for anything under 100% or uncleared.
 *
 * The first legs leave the stand heading SOUTH, continuous with the delivery route's final
 * +Z leg — the settled aircraft is nose-south, and a route that started northbound would
 * snap it through half a turn on the first frame.
 */
export function getOnwardRoute(flightId: string): OnwardRoute {
  const cached = onwardCache.get(flightId);
  if (cached) return cached;

  const strip = CLIENT_AIRPORT.strip;
  const stand = CLIENT_AIRPORT.stand;
  const y = GROUND_Y;
  const vacateZ = strip.maxZ - 24;

  // Taxi out: forward (south) off the stand, curl west across the pad, north to the vacate
  // link, west onto the strip, backtrack NORTH up the centreline, teardrop turnaround at the
  // threshold, then the take-off roll south past the whole site.
  const rotate = new Vector3(strip.centreX, y, strip.maxZ - 8);
  const ground = roundedPath(
    [
      new Vector3(stand[0], y, stand[2]),
      new Vector3(stand[0], y, stand[2] + 4.5),
      new Vector3(stand[0] - 4.5, y, stand[2] + 6),
      new Vector3(stand[0] - 6, y, vacateZ),
      new Vector3(strip.centreX, y, vacateZ),
      new Vector3(strip.centreX, y, strip.minZ + 8),
      new Vector3(strip.centreX + 3, y, strip.minZ + 3),
      new Vector3(strip.centreX, y, strip.minZ + 1),
      rotate,
    ],
    4,
  );

  const path = new CurvePath<Vector3>();
  for (const curve of ground.curves) path.add(curve);

  // The hop. Altitude scales with length so the ~4% of destinations hashed close to the
  // client site fly a low bound instead of a climb-and-dive, and every control offset is
  // clamped against the leg's own length so a short hop cannot loop through its own curve.
  // The route ends on the STAND — short of the skyline, see ONWARD_STAND_SETBACK — with
  // the touchdown short of that again, on the approach pad DeliveryDestination paves.
  const destStand = destinationStandPose(flightId);
  const target = new Vector3(destStand.position[0], y, destStand.position[2]);
  const approach = onwardApproachDir(flightId);
  const touchdown = target.clone().addScaledVector(approach, -ONWARD_TOUCHDOWN_SHORT);
  const hopLength = touchdown.distanceTo(rotate);
  const hopAlt = clamp(hopLength * 0.12, ONWARD_MIN_ALTITUDE, ONWARD_MAX_ALTITUDE);
  const apex = new Vector3(
    (rotate.x + touchdown.x) / 2,
    hopAlt,
    (rotate.z + touchdown.z) / 2,
  );

  // Climb: hold the strip's own line through rotation, then ease east onto the approach.
  path.add(
    new CubicBezierCurve3(
      rotate.clone(),
      new Vector3(strip.centreX, y + Math.min(10, hopAlt * 0.75), strip.maxZ),
      new Vector3(
        rotate.x + (apex.x - rotate.x) * 0.55,
        hopAlt,
        rotate.z + (apex.z - rotate.z) * 0.55,
      ),
      apex,
    ),
  );

  // Descent: shallow and aligned with the final roll, the delivery flare's own pattern.
  path.add(
    new CubicBezierCurve3(
      apex.clone(),
      apex.clone().addScaledVector(approach, Math.min(20, hopLength * 0.2)),
      touchdown
        .clone()
        .addScaledVector(approach, -Math.min(30, hopLength * 0.35))
        .add(new Vector3(0, 4, 0)),
      touchdown.clone(),
    ),
  );

  // Ground roll to a stop at the destination stand. A straight line along the approach
  // direction, so the end tangent IS the approach direction — see destinationStandPose.
  path.add(new LineCurve3(touchdown.clone(), target));

  const MARKER_SAMPLES = 2400;
  const route: OnwardRoute = {
    path,
    rotateProgress: progressAt(path, rotate, MARKER_SAMPLES),
    finalApproachProgress: progressAt(path, apex, MARKER_SAMPLES),
    touchdownProgress: progressAt(path, touchdown, MARKER_SAMPLES),
  };
  onwardCache.set(flightId, route);
  return route;
}

/** Pose along the ONWARD route. Same +X-forward rules as every other pose here. */
export function getOnwardPose(flightId: string, progress: number): DeparturePose {
  return poseAlong(getOnwardRoute(flightId).path, progress);
}

/** Discrete state along the onward route. */
export function getOnwardState(progress: number, route: OnwardRoute): OnwardState {
  if (progress < route.finalApproachProgress) return 'onward';
  if (progress < 1) return 'finalApproach';
  return 'atDestination';
}

/**
 * Dev-only invariant, the taxi twin of assertZonesDisjoint().
 *
 * The aircraft flew through the fuel farm for an entire phase without anything complaining,
 * because nothing checked. This samples the ground portion of the route and throws if it
 * enters any zone's structures — its own servicePad excepted, which is where it starts.
 */
function collectRouteOffenders(
  route: Pick<DepartureRoute, 'path' | 'rotateProgress'>,
  /**
   * The zones the route STARTS and ENDS in — it is standing there, not crossing them. A
   * taxi route has one at each end, which is why this is a list rather than the single
   * origin id it began as.
   */
  ignore: string[],
  offenders: Set<string>,
): void {
  const point = new Vector3();
  for (let i = 0; i <= 400; i += 1) {
    const u = (i / 400) * route.rotateProgress;
    route.path.getPointAt(u, point);
    for (const id of ZONE_IDS) {
      if (ignore.includes(id)) continue;
      const box = zoneEnvelope(AIRPORT_ZONES[id]);
      if (point.x > box.minX && point.x < box.maxX && point.z > box.minZ && point.z < box.maxZ) {
        offenders.add(id);
      }
    }
  }
}

export function assertGroundRouteClear(): void {
  const destination = getDestinationPosition('assert', 100);
  const offenders = new Set<string>();

  collectRouteOffenders(
    getDepartureRoute(getDepartureStartPosition(), destination),
    ['servicePad'],
    offenders,
  );

  // The single-flight pad's own departure — the route the aircraft flies when Take off is
  // pressed while it is standing there, which is the commonest path through step 9.
  collectRouteOffenders(
    getDepartureRoute(HERO_DEPARTURE_START, destination, 'heroStand'),
    ['heroStand'],
    offenders,
  );
  collectRouteOffenders(getDeliveryRoute(HERO_DEPARTURE_START, 'heroStand'), ['heroStand'], offenders);

  // Gate departures had no invariant at all until the departure board started launching
  // flights straight off their stands. Checking the real stand layout rather than the
  // apron's padded envelope: a stand is where an aircraft ACTUALLY parks, and the envelope
  // includes a clearance ring no aeroplane ever stands in.
  for (const stand of computeStandLayout(ASSERT_FLEET_SIZE)) {
    collectRouteOffenders(
      getDepartureRoute([stand.position[0], GROUND_Y, stand.position[2]], destination, 'gate'),
      ['gateApron'],
      offenders,
    );
  }

  // The delivery run takes the same ground legs but on its own assigned runway, so a route
  // that is clear as a departure is not automatically clear as a delivery — the service
  // stream moved to runway 2 and turns south at a different x.
  collectRouteOffenders(getDeliveryRoute(getDepartureStartPosition(), 'servicePad'), ['servicePad'], offenders);
  for (const stand of computeStandLayout(ASSERT_FLEET_SIZE)) {
    collectRouteOffenders(
      getDeliveryRoute([stand.position[0], GROUND_Y, stand.position[2]], 'gate'),
      ['gateApron'],
      offenders,
    );
  }

  // The onward leg's taxi loop lives entirely at the client's airport, far west of every
  // zone — but the sweep is import-time cheap, and a zone growing toward it should be heard
  // about here rather than in a rendered frame.
  collectRouteOffenders(getOnwardRoute('assert'), [], offenders);

  // The taxi network. Its whole point is that an aircraft being repositioned uses the paving
  // instead of sliding across whatever lies between two stands, so it needs the same
  // invariant the departures have — with BOTH endpoint zones excused, since a taxi route
  // ends standing in one.
  const TAXI_ZONE: Record<GroundStand, string> = {
    gate: 'gateApron',
    heroStand: 'heroStand',
    servicePad: 'servicePad',
  };
  for (const stand of computeStandLayout(ASSERT_FLEET_SIZE)) {
    const gatePos: [number, number, number] = [stand.position[0], GROUND_Y, stand.position[2]];
    for (const [from, to] of TAXI_PAIRS) {
      const route = getTaxiRoute(from, to, gatePos);
      if (!route) continue;
      // Excused: every stand ON the chain between the two ends, not just the ends. The
      // apron reaches the compound by way of the single-flight pad, so a gate -> service
      // taxi is SUPPOSED to run across the pad — that is the paving it is following.
      const lo = Math.min(TAXI_CHAIN.indexOf(from), TAXI_CHAIN.indexOf(to));
      const hi = Math.max(TAXI_CHAIN.indexOf(from), TAXI_CHAIN.indexOf(to));
      collectRouteOffenders(
        { path: route.path, rotateProgress: 1 },
        TAXI_CHAIN.slice(lo, hi + 1).map((stop) => TAXI_ZONE[stop]),
        offenders,
      );
    }
  }

  if (offenders.size > 0) {
    throw new Error(
      `Ground route crosses reserved zone(s): ${[...offenders].join(', ')}. ` +
        'Route the taxi around them in lib/three/departureLayout.ts.',
    );
  }
}

/** Wide enough that the apron spans several rows, so the check covers its whole extent. */
const ASSERT_FLEET_SIZE = 12;

/** Where a single-flight-pad departure begins, for the assertion and for verify:routes. */
export const HERO_DEPARTURE_START: [number, number, number] = [HERO_STAND_X, GROUND_Y, HERO_LINK_Z];

/** Every ground move the tow can be asked for, in both directions. */
const TAXI_PAIRS: [GroundStand, GroundStand][] = [
  ['gate', 'heroStand'],
  ['heroStand', 'gate'],
  ['heroStand', 'servicePad'],
  ['servicePad', 'heroStand'],
  ['gate', 'servicePad'],
  ['servicePad', 'gate'],
];

if (process.env.NODE_ENV !== 'production') {
  assertGroundRouteClear();
}

export function getDepartureState(progress: number, rotateProgress: number): DepartureState {
  if (progress <= 0) return 'parked';
  if (progress < rotateProgress) return 'taxiing';
  if (progress < 1) return 'airborne';
  return 'arrived';
}

export interface DeparturePose {
  position: [number, number, number];
  /**
   * Heading for a +X-FORWARD hull. The airframe measures 3.46 along x (nose at +x) and 3.74
   * along z (wingspan), so the previous `Object3D.lookAt(position + tangent)` — which aims an
   * object's +Z axis — flew it wing-first down the runway. Never use lookAt to orient this
   * model; the camera is a genuine -Z-forward object and is the only thing here that may.
   */
  yaw: number;
  /** Nose-up angle, applied about the local Z axis for a +X-forward hull. */
  pitch: number;
  /** Direction of travel, for CameraDirector's chase (which does orient a real camera). */
  lookAtDir: [number, number, number];
}

/** Nose-up is capped: a 45-degree climb reads as a rocket, not an airliner. */
const MAX_PITCH = 0.22; // ~12.5 degrees

const scratchPoint = new Vector3();
const scratchTangent = new Vector3();

/** Shared by the departure and delivery poses — one set of orientation rules, not two. */
function poseAlong(path: CurvePath<Vector3>, progress: number): DeparturePose {
  const clamped = clamp(progress, 0, 1);
  path.getPointAt(clamped, scratchPoint);
  path.getTangentAt(clamped, scratchTangent);

  const horizontal = Math.hypot(scratchTangent.x, scratchTangent.z);
  // A rotation of theta about +Y maps the model's nose (+X) to (cos theta, 0, -sin theta),
  // so the heading that points the nose along the tangent is atan2(-z, x).
  const yaw = horizontal > 1e-5 ? Math.atan2(-scratchTangent.z, scratchTangent.x) : 0;
  const pitch = clamp(Math.asin(clamp(scratchTangent.y, -1, 1)), -MAX_PITCH, MAX_PITCH);

  return {
    position: [scratchPoint.x, Math.max(GROUND_Y, scratchPoint.y), scratchPoint.z],
    yaw,
    pitch,
    lookAtDir: [scratchTangent.x, scratchTangent.y, scratchTangent.z],
  };
}

export function getDeparturePose(
  startPos: [number, number, number],
  destinationPos: [number, number, number],
  progress: number,
  /**
   * MUST match the origin the caller used to build its route. This defaulted silently
   * before gate departures existed, which meant a caller could compute its gates and
   * ceiling against the gate route while the pose came off the service-pad one — the
   * aircraft flying a different path from the one being measured, with nothing to warn.
   */
  origin: DepartureOrigin = 'servicePad',
): DeparturePose {
  return poseAlong(getDepartureRoute(startPos, destinationPos, origin).path, progress);
}

/** Where a departing aircraft starts: the service pad it was refuelled on, not its gate. */
export function getDepartureStartPosition(): [number, number, number] {
  return [SERVICE_STAND_POSITION[0], GROUND_Y, SERVICE_STAND_POSITION[2]];
}
