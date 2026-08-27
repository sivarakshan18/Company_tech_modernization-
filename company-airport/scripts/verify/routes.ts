// Geometry check for the departure and delivery routes.
//
// WHY THIS IS A NODE SCRIPT AND NOT A SCREENSHOT: this scene renders at roughly one frame
// per second headlessly, so confirming "the aircraft lands on the strip" by eye costs
// minutes per attempt. Every claim below is a property of the curve, and a curve can be
// sampled in milliseconds. Screenshots are for what the route LOOKS like; this is for
// whether it is correct.
//
//   node --experimental-strip-types --import ./scripts/verify/_resolve-hook.mjs \
//        scripts/verify/routes.ts

import { Vector3 } from 'three';
import {
  CLIENT_AIRPORT,
  RUNWAY_1,
  RUNWAY_2,
  RUNWAY_WAYPOINTS,
  TAXIWAY_ALPHA,
} from '../../lib/three/airportLayout.ts';
import {
  HERO_DEPARTURE_START,
  destinationStandPose,
  getDeliveryRoute,
  getDepartureStartPosition,
  getTaxiPose,
  getTaxiRoute,
  getDestinationPosition,
  getOnwardRoute,
  runwayFor,
  type DepartureOrigin,
  type GroundStand,
} from '../../lib/three/departureLayout.ts';
import { destinationTowers } from '../../lib/three/destinationCity.ts';
import { computeStandLayout } from '../../lib/three/gateLayout.ts';
import { AIRCRAFT_PARK_HEIGHT } from '../../lib/three/aircraftLayout.ts';

let failures = 0;
function check(label: string, ok: boolean, detail = '') {
  if (!ok) failures += 1;
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? ` — ${detail}` : ''}`);
}

const GROUND_Y = AIRCRAFT_PARK_HEIGHT;
const GROUND_TOLERANCE = 0.05;
const GROUND_CEILING = GROUND_Y + GROUND_TOLERANCE;

function sample(path: { getPointAt: (u: number, v: Vector3) => Vector3 }, u: number): Vector3 {
  return path.getPointAt(u, new Vector3());
}

for (const origin of ['gate', 'heroStand', 'servicePad'] as DepartureOrigin[]) {
  const runway = runwayFor(origin);
  const marks = RUNWAY_WAYPOINTS[runway.id];
  const start =
    origin === 'servicePad'
      ? getDepartureStartPosition()
      : origin === 'heroStand'
        ? HERO_DEPARTURE_START
        : ([computeStandLayout(6)[0].position[0], 0.4, computeStandLayout(6)[0].position[2]] as [
            number,
            number,
            number,
          ]);

  console.log(`\n== ${origin} -> ${runway.id} (${runway.designators.join('/')}) ==`);
  const route = getDeliveryRoute(start, origin);
  const { holdShortProgress: hs, rotateProgress: rot, touchdownProgress: td } = route;

  check(
    'marker ordering 0 < holdShort < rotate < touchdown < 1',
    0 < hs && hs < rot && rot < td && td < 1,
    `hs=${hs.toFixed(3)} rot=${rot.toFixed(3)} td=${td.toFixed(3)}`,
  );

  // Ground-out: everything up to rotation is on the deck.
  let maxGroundY = -Infinity;
  for (let i = 0; i <= 300; i += 1) {
    const p = sample(route.path, (i / 300) * rot);
    maxGroundY = Math.max(maxGroundY, p.y);
  }
  check('taxi + roll stays on the ground', maxGroundY < GROUND_CEILING, `maxY=${maxGroundY.toFixed(3)}`);

  // The hold short is on Taxiway Alpha.
  const hsPoint = sample(route.path, hs);
  // Tolerance is a fillet radius, not sloppiness: holdShortProgress is the nearest point on
  // the ROUNDED path to the hold-short waypoint, and the corner there is cut by up to
  // FILLET_RADIUS. What matters is that a held aircraft waits beside the taxiway rather than
  // out on the runway, which this bounds.
  check(
    'hold short sits by Taxiway Alpha',
    Math.abs(hsPoint.x - TAXIWAY_ALPHA.centreX) < 7,
    `x=${hsPoint.x.toFixed(2)} vs ${TAXIWAY_ALPHA.centreX}`,
  );
  check(
    'hold short is short of the runway',
    Math.abs(hsPoint.x - runway.centreX) > runway.width,
    `x=${hsPoint.x.toFixed(2)} vs runway ${runway.centreX}`,
  );

  // The take-off roll is on the assigned runway's centreline.
  let maxRollOffset = 0;
  for (let i = 0; i <= 120; i += 1) {
    const u = hs + ((rot - hs) * i) / 120;
    const p = sample(route.path, u);
    // Past the turn-on fillet — before that the aircraft is still rounding the corner from
    // the taxiway and is legitimately off the centreline.
    if (p.z > marks.threshold[2] + 12) {
      maxRollOffset = Math.max(maxRollOffset, Math.abs(p.x - runway.centreX));
    }
  }
  check(
    `roll stays on ${runway.id} centreline (x=${runway.centreX})`,
    maxRollOffset < 1.5,
    `max offset ${maxRollOffset.toFixed(2)}`,
  );

  // Touchdown is on the client's strip.
  const tdPoint = sample(route.path, td);
  const onStrip =
    tdPoint.z > CLIENT_AIRPORT.strip.minZ &&
    tdPoint.z < CLIENT_AIRPORT.strip.maxZ &&
    Math.abs(tdPoint.x - CLIENT_AIRPORT.strip.centreX) < CLIENT_AIRPORT.strip.width;
  check('touchdown is on the client strip', onStrip, `(${tdPoint.x.toFixed(1)}, ${tdPoint.z.toFixed(1)})`);
  check('touchdown is at ground level', tdPoint.y < GROUND_CEILING, `y=${tdPoint.y.toFixed(3)}`);

  // Client-side ground portion never leaves the deck.
  let maxClientY = -Infinity;
  for (let i = 0; i <= 200; i += 1) {
    const u = td + ((1 - td) * i) / 200;
    maxClientY = Math.max(maxClientY, sample(route.path, u).y);
  }
  check('roll-out and taxi-in stay on the ground', maxClientY < GROUND_CEILING, `maxY=${maxClientY.toFixed(3)}`);

  // It ends ON the stand.
  const end = sample(route.path, 1);
  const standErr = Math.hypot(end.x - CLIENT_AIRPORT.stand[0], end.z - CLIENT_AIRPORT.stand[2]);
  check('route ends on the client stand', standErr < 0.5, `off by ${standErr.toFixed(3)}`);

  // Cruise actually gets up.
  let peak = -Infinity;
  for (let i = 0; i <= 400; i += 1) peak = Math.max(peak, sample(route.path, i / 400).y);
  check('cruise reaches altitude', peak > 30, `peak=${peak.toFixed(1)}`);

  // Monotonic southward travel once airborne — no doubling back.
  let backtrack = 0;
  let prevZ = sample(route.path, rot).z;
  for (let i = 1; i <= 200; i += 1) {
    const u = rot + ((td - rot) * i) / 200;
    const z = sample(route.path, u).z;
    if (z < prevZ - 0.01) backtrack += prevZ - z;
    prevZ = z;
  }
  check('airborne leg never doubles back north', backtrack < 1, `backtrack=${backtrack.toFixed(2)}`);
}

// The staggered-threshold claim: the SERVICE stream taxis east to runway 2, and that
// crossing must clear runway 1's pavement entirely — over grass north of its end.
console.log('\n== runway separation ==');
const serviceRoute = getDeliveryRoute(getDepartureStartPosition(), 'servicePad');
let worstCrossing: number | null = null;
for (let i = 0; i <= 3000; i += 1) {
  const p = sample(serviceRoute.path, (i / 3000) * serviceRoute.rotateProgress);
  // While over runway 1's lateral band, how far north of its end are we?
  if (Math.abs(p.x - RUNWAY_1.centreX) < RUNWAY_1.width) {
    const margin = RUNWAY_1.minZ - p.z;
    if (worstCrossing === null || margin < worstCrossing) worstCrossing = margin;
  }
}
check(
  'service route crosses runway 1 north of its threshold, over grass',
  worstCrossing === null || worstCrossing > 0,
  worstCrossing === null
    ? 'never crosses runway 1'
    : `clears its end by ${worstCrossing.toFixed(1)}`,
);
check(
  'runways are laterally separated',
  Math.abs(RUNWAY_1.centreX - RUNWAY_2.centreX) > RUNWAY_1.width + RUNWAY_2.width,
  `${Math.abs(RUNWAY_1.centreX - RUNWAY_2.centreX)} apart`,
);

// ---------------------------------------------------------------------------
// The onward leg — client stand to the destination's ground point.
//
// The destination is hash-placed, so the geometry differs per project id. Scan a spread of
// synthetic ids and test the extremes of the fan (westernmost, easternmost, median) plus two
// fixed ids, so the degenerate short hop near the fan's west edge is always covered.
// ---------------------------------------------------------------------------
console.log('\n== onward leg (client stand -> destination) ==');

const SCAN = 500;
const scanned = Array.from({ length: SCAN }, (_, i) => {
  const id = `scan-${i}`;
  return { id, x: getDestinationPosition(id, 100)[0] };
}).sort((a, b) => a.x - b.x);
const onwardIds = [
  scanned[0].id,
  scanned[Math.floor(SCAN / 2)].id,
  scanned[SCAN - 1].id,
  'assert',
  'onward-fixed',
];

for (const id of onwardIds) {
  const dest = getDestinationPosition(id, 100);
  console.log(`\n-- ${id} -> destination (${dest[0].toFixed(0)}, ${dest[2].toFixed(0)}) --`);
  const route = getOnwardRoute(id);
  const { rotateProgress: rot, finalApproachProgress: fa, touchdownProgress: td } = route;

  check(
    'marker ordering 0 < rotate < finalApproach < touchdown < 1',
    0 < rot && rot < fa && fa < td && td < 1,
    `rot=${rot.toFixed(3)} fa=${fa.toFixed(3)} td=${td.toFixed(3)}`,
  );

  // The route starts on the client stand, and its first motion is SOUTHBOUND (+Z) —
  // continuous with the delivery route's final leg, so the settled aircraft never snaps.
  const start = sample(route.path, 0);
  const startErr = Math.hypot(start.x - CLIENT_AIRPORT.stand[0], start.z - CLIENT_AIRPORT.stand[2]);
  check('starts on the client stand', startErr < 0.3, `off by ${startErr.toFixed(3)}`);
  const early = sample(route.path, 0.002);
  const startDir = new Vector3().subVectors(early, start).normalize();
  check('leaves the stand heading south (+Z)', startDir.z > 0.7, `dir z=${startDir.z.toFixed(2)}`);

  // Ground portion: on the deck, clear of the client terminal, reaching the backtrack.
  let maxTaxiY = -Infinity;
  let minTaxiZ = Infinity;
  let insideTerminal = false;
  let maxHeadingDelta = 0;
  let prevHeading: number | null = null;
  const block = CLIENT_AIRPORT.terminalBlock;
  const inflate = 1.5;
  // 0.995: rotateProgress is resolved by nearest-point sampling and can land a sample-width
  // PAST true wheels-up on a short hop, where the climb rises fastest — the marker-resolution
  // caveat progressAt's own comment documents. The sweep stays on the taxi, not the climb.
  for (let i = 0; i <= 400; i += 1) {
    const u = (i / 400) * rot * 0.995;
    const p = sample(route.path, u);
    maxTaxiY = Math.max(maxTaxiY, p.y);
    minTaxiZ = Math.min(minTaxiZ, p.z);
    if (
      Math.abs(p.x - block.centre[0]) < block.size[0] / 2 + inflate &&
      Math.abs(p.z - block.centre[2]) < block.size[2] / 2 + inflate
    ) {
      insideTerminal = true;
    }
    if (i > 0) {
      const prev = sample(route.path, ((i - 1) / 400) * rot * 0.995);
      const heading = Math.atan2(p.z - prev.z, p.x - prev.x);
      if (prevHeading !== null) {
        let delta = Math.abs(heading - prevHeading);
        if (delta > Math.PI) delta = 2 * Math.PI - delta;
        maxHeadingDelta = Math.max(maxHeadingDelta, delta);
      }
      prevHeading = heading;
    }
  }
  check('taxi loop stays on the ground', maxTaxiY < GROUND_CEILING, `maxY=${maxTaxiY.toFixed(3)}`);
  check('taxi loop clears the client terminal', !insideTerminal);
  check(
    'taxi loop reaches the backtrack turnaround',
    minTaxiZ < CLIENT_AIRPORT.strip.minZ + 3,
    `min z=${minTaxiZ.toFixed(1)}`,
  );
  check(
    'no instantaneous reversal in the taxi loop',
    maxHeadingDelta < 1.2,
    `max per-sample turn ${maxHeadingDelta.toFixed(2)} rad`,
  );

  // The take-off roll is on the client strip's centreline, south of the turnaround.
  let maxRollOff = 0;
  for (let i = 0; i <= 120; i += 1) {
    const u = fa * 0 + rot * (i / 120); // 0..rot
    const p = sample(route.path, u);
    if (p.z > CLIENT_AIRPORT.strip.minZ + 10 && p.z < CLIENT_AIRPORT.strip.maxZ - 10 && u > rot * 0.7) {
      maxRollOff = Math.max(maxRollOff, Math.abs(p.x - CLIENT_AIRPORT.strip.centreX));
    }
  }
  check('roll is on the client strip centreline', maxRollOff < 1.5, `max offset ${maxRollOff.toFixed(2)}`);

  // Airborne: gets up, comes down inside the disc, and stops exactly on the stand pose.
  let peak = -Infinity;
  for (let i = 0; i <= 400; i += 1) peak = Math.max(peak, sample(route.path, i / 400).y);
  check('hop reaches altitude', peak > 7.5, `peak=${peak.toFixed(1)}`);

  const standPoseEarly = destinationStandPose(id);
  const tdPoint = sample(route.path, td);
  const tdDist = Math.hypot(
    tdPoint.x - standPoseEarly.position[0],
    tdPoint.z - standPoseEarly.position[2],
  );
  check('touchdown is on the approach pad, short of the stand', tdDist > 10 && tdDist < 20, `dist=${tdDist.toFixed(1)}`);
  check('touchdown is at ground level', tdPoint.y < GROUND_CEILING, `y=${tdPoint.y.toFixed(3)}`);

  // The stand sits in FRONT of the skyline, and neither the roll nor the parked aircraft
  // may thread through a tower — the arrival shot films the city as a backdrop, never the
  // back of a tower.
  const towers = destinationTowers(id, dest[0], dest[2]);
  let minTowerClearance = Infinity;
  for (let i = 0; i <= 60; i += 1) {
    const p = sample(route.path, td + ((1 - td) * i) / 60);
    for (const tower of towers) {
      const clearance =
        Math.hypot(p.x - tower.position[0], p.z - tower.position[2]) - tower.scale[0] / 2;
      minTowerClearance = Math.min(minTowerClearance, clearance);
    }
  }
  check(
    'the landing roll clears every tower',
    minTowerClearance > 3,
    `min clearance ${minTowerClearance.toFixed(1)}`,
  );

  let maxRollY = -Infinity;
  for (let i = 0; i <= 100; i += 1) {
    maxRollY = Math.max(maxRollY, sample(route.path, td + ((1 - td) * i) / 100).y);
  }
  check('landing roll stays on the ground', maxRollY < GROUND_CEILING, `maxY=${maxRollY.toFixed(3)}`);

  const end = sample(route.path, 1);
  const standPose = standPoseEarly;
  const endErr = Math.hypot(end.x - standPose.position[0], end.z - standPose.position[2]);
  check('route ends on the destination stand', endErr < 0.5, `off by ${endErr.toFixed(3)}`);

  // The live settle heading equals the reopen heading — the no-snap claim.
  const nearEnd = sample(route.path, 0.999);
  const endTangent = new Vector3().subVectors(end, nearEnd).normalize();
  const liveYaw = Math.atan2(-endTangent.z, endTangent.x);
  let yawErr = Math.abs(liveYaw - standPose.yaw);
  if (yawErr > Math.PI) yawErr = 2 * Math.PI - yawErr;
  check('settle heading matches destinationStandPose', yawErr < 0.05, `off by ${yawErr.toFixed(3)} rad`);

  // No doubling back along the approach axis after touchdown.
  const approach = new Vector3(dest[0] - CLIENT_AIRPORT.strip.centreX, 0, dest[2] - CLIENT_AIRPORT.strip.maxZ).normalize();
  let rollBacktrack = 0;
  let prevAlong = sample(route.path, td).dot(approach);
  for (let i = 1; i <= 100; i += 1) {
    const along = sample(route.path, td + ((1 - td) * i) / 100).dot(approach);
    if (along < prevAlong - 0.01) rollBacktrack += prevAlong - along;
    prevAlong = along;
  }
  check('landing roll never doubles back', rollBacktrack < 1, `backtrack=${rollBacktrack.toFixed(2)}`);
}

// ---------------------------------------------------------------------------
// The taxi network — the ground moves between stands
// ---------------------------------------------------------------------------
//
// These used to be a straight-line tween on the pose, which is why there was nothing to
// check: a straight line is always "correct" and always wrong. Now that a tow follows the
// paving, the same properties the departures are held to apply — it stays on the deck, it
// starts and ends exactly on the two stands, and it never doubles back on itself.

const TAXI_STANDS: [GroundStand, [number, number, number]][] = [
  ['gate', [computeStandLayout(6)[0].position[0], GROUND_Y, computeStandLayout(6)[0].position[2]]],
  ['heroStand', HERO_DEPARTURE_START],
  ['servicePad', getDepartureStartPosition()],
];

for (const [from, fromPos] of TAXI_STANDS) {
  for (const [to, toPos] of TAXI_STANDS) {
    if (from === to) {
      check(`${from} -> ${to} is not a journey`, getTaxiRoute(from, to, fromPos) === null);
      continue;
    }
    const gatePos = from === 'gate' ? fromPos : toPos;
    const route = getTaxiRoute(from, to, gatePos);
    console.log(`\n-- taxi ${from} -> ${to} --`);
    if (!route) {
      check('a route exists', false);
      continue;
    }

    const startErr = Math.hypot(
      sample(route.path, 0).x - fromPos[0],
      sample(route.path, 0).z - fromPos[2],
    );
    const endErr = Math.hypot(
      sample(route.path, 1).x - toPos[0],
      sample(route.path, 1).z - toPos[2],
    );
    check('starts on the stand it leaves', startErr < 0.01, `off by ${startErr.toFixed(3)}`);
    check('ends on the stand it is going to', endErr < 0.01, `off by ${endErr.toFixed(3)}`);

    let maxY = -Infinity;
    for (let i = 0; i <= 200; i += 1) maxY = Math.max(maxY, sample(route.path, i / 200).y);
    check('never leaves the ground', maxY < GROUND_CEILING, `maxY=${maxY.toFixed(3)}`);

    // A tow that reverses mid-route reads as the aircraft being shunted, not taxied. The
    // fillets bound how sharply the heading may change between samples.
    let maxTurn = 0;
    let previous = getTaxiPose(route, 0).yaw;
    for (let i = 1; i <= 400; i += 1) {
      const yaw = getTaxiPose(route, i / 400).yaw;
      const delta = Math.abs(Math.atan2(Math.sin(yaw - previous), Math.cos(yaw - previous)));
      maxTurn = Math.max(maxTurn, delta);
      previous = yaw;
    }
    check('turns on a radius, never on the spot', maxTurn < 0.35, `max ${maxTurn.toFixed(2)} rad/sample`);

    check(
      'the move is paced, not a blink or a wait',
      route.seconds >= 1.2 && route.seconds <= 7,
      `${route.length.toFixed(0)} units in ${route.seconds.toFixed(1)}s`,
    );
  }
}

console.log(failures === 0 ? '\nAll route checks passed.' : `\n${failures} CHECK(S) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
