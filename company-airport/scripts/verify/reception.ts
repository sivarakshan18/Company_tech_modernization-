import {
  AERODROME_AREA, AIRPORT_ZONES, CLIENT_RECEPTION, CONTENT_BOUNDS, GREEN_BELT_BOUNDS,
  RECEPTION_ROUTES, RUNWAY_1, ZONE_IDS, zoneEnvelope,
} from '@/lib/three/airportLayout';

const r = CLIENT_RECEPTION;
let failed = 0;
const check = (ok: boolean, label: string, detail = '') => {
  if (!ok) failed += 1;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
};

console.log('== building ==');
console.log(`  centre ${r.centre.map((v) => v.toFixed(1)).join(', ')}  size ${r.width.toFixed(1)} x ${r.height.toFixed(1)} x ${r.depth.toFixed(1)}`);
console.log(`  yaw ${(r.yaw * 180 / Math.PI).toFixed(1)} deg  facing ${r.facing.map((v) => v.toFixed(3)).join(', ')}`);
console.log(`  door ${r.doorFace.map((v) => v.toFixed(1)).join(', ')}  forecourt ${r.forecourt.map((v) => v.toFixed(1)).join(', ')}`);

// The doors must look down the road they open onto — one straight run to the runway, on the
// building's own centreline.
const bearing: [number, number] = [RUNWAY_1.centreX - r.centre[0], r.forecourt[2] - r.centre[2]];
const dot = (r.facing[0] * bearing[0] + r.facing[1] * bearing[1]) / Math.hypot(bearing[0], bearing[1]);
check(dot > 0.9999, 'the doors point exactly at runway 1', `cos ${dot.toFixed(5)}`);
check(Math.abs((r.yaw % (Math.PI / 2))) < 1e-9, 'the building is square to the site grid', `yaw ${(r.yaw * 180 / Math.PI).toFixed(1)} deg`);
const lineZ = [r.forecourt[2], RECEPTION_ROUTES.toRunway[0][2], RECEPTION_ROUTES.toRunway[1][2]];
check(lineZ.every((z) => Math.abs(z - r.centre[2]) < 1e-9), 'the doors, the forecourt and the whole road share ONE line', `z ${r.centre[2]}`);

// Still facing the establishing shot's camera, or the entrance is never seen.
const eye = [3.1, 216.1];
const toEye = [eye[0] - r.centre[0], eye[1] - r.centre[2]];
const eyeDot = (r.facing[0] * toEye[0] + r.facing[1] * toEye[1]) / Math.hypot(toEye[0], toEye[1]);
check(eyeDot > 0, 'the facade turns toward the establishing shot', `cos ${eyeDot.toFixed(3)}`);

console.log('\n== it stands at the end of the ground ==');
// It stands past the western edge of everything BUILT, with a real skirt of planted ground
// beyond it — not at the belt's rim, where a hard light/dark ground edge would run past its
// front door and read as the site simply ending.
check(r.centre[0] + r.halfX < CONTENT_BOUNDS.minX, 'the whole building stands outside the built site\'s western edge', `east face at x ${(r.centre[0] + r.halfX).toFixed(1)}, site edge ${CONTENT_BOUNDS.minX}`);
const beltGap = r.footprint.minX - GREEN_BELT_BOUNDS.minX;
check(beltGap > 25, 'there is open planted ground beyond it, not a rim at its door', `${beltGap.toFixed(1)} units of belt to the west`);
// Measured against the apron's PAINTED CONCRETE, not its clearance ring, because the
// concrete is what a viewer sees the aircraft standing on. The forecourt's own pad reaches
// a little into the apron's x column, which is fine — the two are 13 units apart in z and
// the column test would fail on correct geometry.
const apron = AIRPORT_ZONES.gateApron;
const apronBox = {
  minX: apron.centre[0] - apron.footprint[0] / 2, maxX: apron.centre[0] + apron.footprint[0] / 2,
  minZ: apron.centre[2] - apron.footprint[1] / 2, maxZ: apron.centre[2] + apron.footprint[1] / 2,
};
const body = {
  minX: r.centre[0] - r.halfX, maxX: r.centre[0] + r.halfX,
  minZ: r.centre[2] - r.halfZ, maxZ: r.centre[2] + r.halfZ,
};
const apronGap = Math.hypot(
  Math.max(apronBox.minX - body.maxX, body.minX - apronBox.maxX, 0),
  Math.max(apronBox.minZ - body.maxZ, body.minZ - apronBox.maxZ, 0),
);
check(apronGap > 40, 'the building stands clear of the group of flights', `${apronGap.toFixed(1)} units of open ground`);

/** Is a world point inside the building's ROTATED rectangle (plus a margin)? */
function insideBuilding(x: number, z: number, margin: number): boolean {
  const dx = x - r.centre[0];
  const dz = z - r.centre[2];
  const cos = Math.cos(r.yaw), sin = Math.sin(r.yaw);
  return Math.abs(dx * cos - dz * sin) < r.width / 2 + margin && Math.abs(dx * sin + dz * cos) < r.depth / 2 + margin;
}

const ROUTES: [string, [number, number, number][]][] = [
  ['toRunway', RECEPTION_ROUTES.toRunway as unknown as [number, number, number][]],
  ['fromApron', RECEPTION_ROUTES.fromApron as unknown as [number, number, number][]],
];

console.log('\n== routes clear the building they serve ==');
for (const [name, route] of ROUTES) {
  let worst = Infinity, worstAt = '';
  let hit = false;
  for (let i = 0; i < route.length - 1; i += 1) {
    const [ax, , az] = route[i];
    const [bx, , bz] = route[i + 1];
    for (let s = 0; s <= 400; s += 1) {
      const t = s / 400;
      const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      // the forecourt end is MEANT to touch the building's apron, so ignore the last 8 units
      if (Math.hypot(x - r.doorFace[0], z - r.doorFace[2]) < 8.5) continue;
      if (insideBuilding(x, z, RECEPTION_ROUTES.width / 2)) { hit = true; worstAt = `(${x.toFixed(1)}, ${z.toFixed(1)})`; }
      const dx = x - r.centre[0], dz = z - r.centre[2];
      const cos = Math.cos(r.yaw), sin = Math.sin(r.yaw);
      const clear = Math.max(
        Math.abs(dx * cos - dz * sin) - r.width / 2,
        Math.abs(dx * sin + dz * cos) - r.depth / 2,
      );
      if (clear < worst) worst = clear;
    }
  }
  check(!hit, `${name} never runs through the building`, hit ? `crosses at ${worstAt}` : `closest approach ${worst.toFixed(1)}`);
}

// A road is allowed to touch the zone it SERVES — that is what connecting means, and it is
// why collectRouteOffenders() excludes a departure route's own origin zone. CREW_WALK ends
// inside the apron's ring for the same reason. Everything else is off limits.
// A road may touch the zone it SERVES — that is what connecting means. apronToStand serves
// both ends, and standToRoad leaves from the stand.
const ORIGIN: Record<string, string[]> = { toRunway: [], fromApron: ['gateApron'] };
console.log('\n== routes clear every zone envelope except the one they serve ==');
for (const [name, route] of ROUTES) {
  let worst = Infinity, worstId = '';
  for (let i = 0; i < route.length - 1; i += 1) {
    const [ax, , az] = route[i], [bx, , bz] = route[i + 1];
    for (let s = 0; s <= 800; s += 1) {
      const t = s / 800, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      for (const id of ZONE_IDS) {
        if (ORIGIN[name].includes(id)) continue;
        const b = zoneEnvelope(AIRPORT_ZONES[id]);
        const d = Math.hypot(Math.max(b.minX - x, x - b.maxX, 0), Math.max(b.minZ - z, z - b.maxZ, 0));
        if (d < worst) { worst = d; worstId = id; }
      }
    }
  }
  check(worst > RECEPTION_ROUTES.width, `${name} stays out of every zone envelope`, `nearest ${worstId} at ${worst.toFixed(1)}`);
}

// DIRECT means direct: the road does not call at the fuel centre and does not stop at the
// operations compound. What it must never do is run over a structure, so the check is against
// the two compound zones' painted footprints — it crosses the southern strip of their shared
// hardstanding, which is already paved, and passes clear of everything standing on it.
console.log('\n== the road goes straight past the compound, not into it ==');
{
  const route = RECEPTION_ROUTES.toRunway as unknown as [number, number, number][];
  let worst = Infinity, worstId = '';
  for (let i = 0; i < route.length - 1; i += 1) {
    const [ax, , az] = route[i], [bx, , bz] = route[i + 1];
    for (let sN = 0; sN <= 1200; sN += 1) {
      const t = sN / 1200, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      for (const id of ['servicePad', 'fuelFarm'] as const) {
        const zone = AIRPORT_ZONES[id];
        const b = {
          minX: zone.centre[0] - zone.footprint[0] / 2, maxX: zone.centre[0] + zone.footprint[0] / 2,
          minZ: zone.centre[2] - zone.footprint[1] / 2, maxZ: zone.centre[2] + zone.footprint[1] / 2,
        };
        const d = Math.hypot(Math.max(b.minX - x, x - b.maxX, 0), Math.max(b.minZ - z, z - b.maxZ, 0));
        if (d < worst) { worst = d; worstId = id; }
      }
    }
  }
  check(worst > RECEPTION_ROUTES.width + 2, 'it clears the upgrade hangar and the fuel tanks', `nearest ${worstId} at ${worst.toFixed(1)}`);
  check(Math.abs(RECEPTION_ROUTES.toRunway[1][0] - AERODROME_AREA.maxX) > 1, 'it does not terminate at the compound', `it ends at x ${RECEPTION_ROUTES.toRunway[1][0]}`);

}

console.log('\n== the road actually connects, end to end ==');
check(Math.hypot(RECEPTION_ROUTES.toRunway[0][0] - r.forecourt[0], RECEPTION_ROUTES.toRunway[0][2] - r.forecourt[2]) < 0.01, 'it starts at the reception\'s doors');
const end = RECEPTION_ROUTES.toRunway[1];
check(Math.abs(end[0] - (RUNWAY_1.centreX - RUNWAY_1.width)) < 0.01, 'it ends on runway 1\'s pavement edge', `x ${end[0]}`);
check(end[2] > RUNWAY_1.minZ && end[2] < RUNWAY_1.maxZ, 'meeting the runway along its length, not past an end', `z ${end[2]} in [${RUNWAY_1.minZ}, ${RUNWAY_1.maxZ}]`);
check(RECEPTION_ROUTES.toRunway.length === 2, 'it is ONE unbroken straight leg', `${RECEPTION_ROUTES.toRunway.length - 1} leg(s)`);

const apronEdgeZ = AIRPORT_ZONES.gateApron.centre[2] + AIRPORT_ZONES.gateApron.footprint[1] / 2;
check(Math.abs(RECEPTION_ROUTES.fromApron[0][2] - apronEdgeZ) < 0.01, 'the apron link starts on the apron edge', `z ${RECEPTION_ROUTES.fromApron[0][2]}`);
const link = RECEPTION_ROUTES.fromApron[RECEPTION_ROUTES.fromApron.length - 1];
check(Math.abs(link[2] - r.forecourt[2]) < 0.01, 'the apron link lands on that road', `z ${link[2]}`);
check(link[0] > r.forecourt[0] && link[0] < end[0], 'it joins between the doors and the runway', `x ${link[0]}`);
check(Math.abs(link[0] - AIRPORT_ZONES.gateApron.centre[0]) < 0.01, 'on the apron\'s own centreline', `x ${link[0]}`);
check(RECEPTION_ROUTES.fromApron.length === 2, 'the apron link is a single straight leg', `${RECEPTION_ROUTES.fromApron.length - 1} leg(s)`);

console.log('\n== the two roads cross where they say they do ==');
{
  // The roundabout and its gate guard were removed; what remains must still be a real
  // crossing of the two legs, not a point either road misses.
  const j = RECEPTION_ROUTES.junction;
  const linkEnd = RECEPTION_ROUTES.fromApron[RECEPTION_ROUTES.fromApron.length - 1];
  check(Math.hypot(j[0] - linkEnd[0], j[2] - linkEnd[2]) < 0.01, 'the crossing is where the apron link ends', `(${j[0]}, ${j[2]})`);
  check(Math.abs(j[2] - RECEPTION_ROUTES.toRunway[0][2]) < 0.01, 'and on the runway road\'s own line', `z ${j[2]}`);
  check(j[0] > RECEPTION_ROUTES.toRunway[0][0] && j[0] < RECEPTION_ROUTES.toRunway[1][0], 'between the reception and the runway, not off an end', `x ${j[0]}`);
  let worst = Infinity, worstId = '';
  for (const id of ZONE_IDS) {
    const b = zoneEnvelope(AIRPORT_ZONES[id]);
    const d = Math.hypot(Math.max(b.minX - j[0], j[0] - b.maxX, 0), Math.max(b.minZ - j[2], j[2] - b.maxZ, 0));
    if (d < worst) { worst = d; worstId = id; }
  }
  check(worst > RECEPTION_ROUTES.width, 'the crossing stands clear of every zone', `nearest ${worstId} at ${worst.toFixed(1)}`);
}

const orthogonal = ROUTES.every(([, route]) => route.slice(0, -1).every((a, i) => {
  const b = route[i + 1];
  return Math.abs(a[0] - b[0]) < 1e-9 || Math.abs(a[2] - b[2]) < 1e-9;
}));
check(orthogonal, 'every road leg runs on an axis, not a diagonal');

console.log('\n== everything stays on the ground that is drawn ==');
const pts = [...RECEPTION_ROUTES.fromApron, ...RECEPTION_ROUTES.toRunway, r.centre];
const inside = pts.every((p) => p[0] > GREEN_BELT_BOUNDS.minX && p[0] < GREEN_BELT_BOUNDS.maxX && p[2] > GREEN_BELT_BOUNDS.minZ && p[2] < GREEN_BELT_BOUNDS.maxZ);
check(inside, 'building and roads are inside GREEN_BELT_BOUNDS');
check(r.footprint.minX > GREEN_BELT_BOUNDS.minX, 'its hardstanding does not overhang the planted belt', `belt ends at ${GREEN_BELT_BOUNDS.minX}, pad at ${r.footprint.minX.toFixed(1)}`);

console.log(failed ? `\n${failed} CHECK(S) FAILED.` : '\nAll reception checks passed.');
if (failed) process.exit(1);
