// Click-to-focus: bounds measurement and camera framing, checked in plain node.
//
//   node --experimental-strip-types --import ./scripts/verify/_resolve-hook.mjs scripts/verify/focus.ts
//
// Every claim here is a property of geometry, and geometry can be sampled in milliseconds. At
// the ~1 fps this scene renders headlessly, confirming a framing by screenshot costs two
// minutes per candidate; screenshots are for what the shot LOOKS like, this is for whether it
// is correct.

import {
  BoxGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Vector3,
} from 'three';

import {
  boundsFromCentreSize,
  boundsFromEnvelope,
  worldBoundsOf,
  FOCUS_IGNORE,
  type FocusBounds,
} from '../../lib/three/objectBounds.ts';
import {
  computeFocusTarget,
  FOCUS_PROFILES,
  aircraftBounds,
  type FocusKind,
} from '../../lib/three/focusFraming.ts';
import {
  AIRPORT_ZONES,
  CONTROL_TOWER_MARKS,
  CLIENT_RECEPTION,
  CLIENT_AIRPORT,
  COMPANY_STATS_BOARD,
  RUNWAY_1,
  TERMINAL_FOOTPRINT,
  zoneFootprintBounds,
} from '../../lib/three/airportLayout.ts';
import { gateApronFootprint } from '../../lib/three/gateLayout.ts';

let failures = 0;
function check(label: string, ok: boolean, detail = '') {
  if (!ok) failures += 1;
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? ` — ${detail}` : ''}`);
}
const log = (m: string) => console.log(`\n== ${m} ==`);

const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

// ── Bounds ───────────────────────────────────────────────────────────────────
log('world bounds');

{
  // Nested group: parent translated and scaled, child rotated inside it.
  const root = new Group();
  root.position.set(10, 0, 0);
  root.scale.setScalar(2);
  const child = new Mesh(new BoxGeometry(2, 2, 2), new MeshBasicMaterial());
  child.position.set(1, 0, 0);
  root.add(child);
  const b = worldBoundsOf(root);
  check(
    'nested group + scale composes into world space',
    b !== null && near(b.min[0], 10, 1e-6) && near(b.max[0], 14, 1e-6) && near(b.max[1], 2, 1e-6),
    b ? `x ${b.min[0]}..${b.max[0]}, y ${b.min[1]}..${b.max[1]}` : 'null',
  );
}

{
  // Invisible children are excluded; a visible sibling still counts.
  const root = new Group();
  const hidden = new Mesh(new BoxGeometry(100, 100, 100), new MeshBasicMaterial());
  hidden.visible = false;
  const shown = new Mesh(new BoxGeometry(2, 2, 2), new MeshBasicMaterial());
  root.add(hidden, shown);
  const b = worldBoundsOf(root);
  check(
    'invisible objects are skipped',
    b !== null && near(b.max[0], 1, 1e-6),
    b ? `maxX ${b.max[0]}` : 'null',
  );
}

{
  // The FOCUS_IGNORE marker, which is how invisible-but-visible pick proxies stay out.
  const root = new Group();
  const pick = new Mesh(new BoxGeometry(100, 100, 100), new MeshBasicMaterial());
  pick.userData[FOCUS_IGNORE] = true;
  const real = new Mesh(new BoxGeometry(2, 2, 2), new MeshBasicMaterial());
  root.add(pick, real);
  const b = worldBoundsOf(root);
  check('FOCUS_IGNORE subtrees are skipped', b !== null && near(b.max[0], 1, 1e-6));
}

{
  // THE REGRESSION TEST. Instance matrices are written AFTER a first bounding-box computation,
  // exactly as drei does in useFrame. `Box3.setFromObject` caches that first box and never
  // invalidates it, so it would report a box at the origin. The manual walk must not.
  const geometry = new BoxGeometry(1, 1, 1);
  const mesh = new InstancedMesh(geometry, new MeshBasicMaterial(), 3);
  mesh.computeBoundingBox(); // fill the cache while every instance is still identity
  const m = new Matrix4();
  for (let i = 0; i < 3; i += 1) {
    m.makeTranslation(i * 20, 0, 0);
    mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true;
  const b = worldBoundsOf(mesh);
  check(
    'InstancedMesh uses written matrices, not the stale cached box',
    b !== null && near(b.max[0], 40.5, 1e-6),
    b ? `maxX ${b.max[0]} (stale cache would give 0.5)` : 'null',
  );
}

{
  const empty = new Group();
  empty.add(new Group());
  check('a group with no geometry returns null', worldBoundsOf(empty) === null);
  check('null input returns null', worldBoundsOf(null) === null);
}

{
  const broken = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial());
  broken.position.set(Number.NaN, 0, 0);
  const b = worldBoundsOf(broken);
  check('a non-finite transform returns null, never a NaN box', b === null);
}

// ── Framing ──────────────────────────────────────────────────────────────────
log('framing: every kind fits its own subject');

const VIEW_W = 1440;
const VIEW_H = 900;
const ASPECT = VIEW_W / VIEW_H;

/** Representative real bounds per kind, taken from the layout modules rather than invented. */
const HULL: [number, number, number] = [3.46, 1.1, 3.74];
const SUBJECTS: Record<FocusKind, FocusBounds> = {
  aircraft: aircraftBounds([-82, 0, -22], HULL, 2, 0.6),
  heroAircraft: aircraftBounds(AIRPORT_ZONES.heroStand.centre, HULL, 3, 0.6),
  groupOfFlights: (() => {
    const [w, d] = gateApronFootprint(32);
    const c = AIRPORT_ZONES.gateApron.centre;
    return boundsFromCentreSize([c[0], 4, c[2]], [w, 8, d]);
  })(),
  terminal: boundsFromCentreSize(
    [TERMINAL_FOOTPRINT.centreX, TERMINAL_FOOTPRINT.height / 2, TERMINAL_FOOTPRINT.centreZ],
    [TERMINAL_FOOTPRINT.width, TERMINAL_FOOTPRINT.height, TERMINAL_FOOTPRINT.depth],
  ),
  // The DOWNLOADED tower's fitted extents, not the zone's pad: it is 30 units tall on a 7.7
  // footprint, where the generated cylinders it replaced were 13.5 on a 14-unit pad. A subject
  // built from the pad would tune the profile against a building shaped nothing like the one
  // on screen — the same trap the rotated reception hit.
  controlTower: boundsFromCentreSize(
    [
      AIRPORT_ZONES.controlTower.centre[0],
      CONTROL_TOWER_MARKS.height / 2,
      AIRPORT_ZONES.controlTower.centre[2],
    ],
    [CONTROL_TOWER_MARKS.footprint, CONTROL_TOWER_MARKS.height, CONTROL_TOWER_MARKS.footprint],
  ),
  departureBoard: boundsFromCentreSize([...AIRPORT_ZONES.departureBoard.centre], [24, 12, 3]),
  runway: boundsFromEnvelope(
    {
      minX: RUNWAY_1.centreX - RUNWAY_1.width / 2,
      maxX: RUNWAY_1.centreX + RUNWAY_1.width / 2,
      minZ: RUNWAY_1.minZ,
      maxZ: RUNWAY_1.maxZ,
    },
    0,
    0.5,
  ),
  destination: boundsFromEnvelope(CLIENT_AIRPORT.bounds, 0, 6),
  servicePad: boundsFromEnvelope(zoneFootprintBounds(AIRPORT_ZONES.servicePad), 0, 12),
  fuelFarm: boundsFromEnvelope(zoneFootprintBounds(AIRPORT_ZONES.fuelFarm), 0, 10),
  // The ROTATED extents, not the raw width/depth: the building stands square to the grid
  // facing east, so its 30-unit frontage is its world-z extent. worldBoundsOf() measures the
  // turned box at runtime, and a subject here that did not would be tuning against a
  // building shaped differently from the one on screen.
  clientReception: boundsFromCentreSize(
    [CLIENT_RECEPTION.centre[0], CLIENT_RECEPTION.height / 2, CLIENT_RECEPTION.centre[2]],
    [CLIENT_RECEPTION.halfX * 2, CLIENT_RECEPTION.height, CLIENT_RECEPTION.halfZ * 2],
  ),
  statsBoard: boundsFromCentreSize(
    [COMPANY_STATS_BOARD.position[0], COMPANY_STATS_BOARD.centreHeight, COMPANY_STATS_BOARD.position[2]],
    [COMPANY_STATS_BOARD.width, 4, 0.4],
  ),
  person: boundsFromCentreSize([-100, 0.85, 20], [0.6, 1.7, 0.6]),
  small: boundsFromCentreSize([0, 1, 0], [2, 2, 2]),
};

const KINDS = Object.keys(FOCUS_PROFILES) as FocusKind[];
const distances = new Map<FocusKind, number>();

for (const kind of KINDS) {
  const profile = FOCUS_PROFILES[kind];
  const bounds = SUBJECTS[kind];
  const target = computeFocusTarget(bounds, profile, ASPECT);
  if (!target) {
    check(`${kind}: produces a target`, false);
    continue;
  }

  const cam = new PerspectiveCamera(target.fov, ASPECT, 0.5, 900);
  cam.position.set(...target.position);
  cam.lookAt(new Vector3(...target.lookAt));
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();

  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;
  for (const [x, y, z] of [
    [bounds.min[0], bounds.min[1], bounds.min[2]],
    [bounds.max[0], bounds.min[1], bounds.min[2]],
    [bounds.min[0], bounds.max[1], bounds.min[2]],
    [bounds.max[0], bounds.max[1], bounds.min[2]],
    [bounds.min[0], bounds.min[1], bounds.max[2]],
    [bounds.max[0], bounds.min[1], bounds.max[2]],
    [bounds.min[0], bounds.max[1], bounds.max[2]],
    [bounds.max[0], bounds.max[1], bounds.max[2]],
  ]) {
    const p = new Vector3(x, y, z).project(cam);
    const u = (p.x + 1) / 2;
    const v = (1 - p.y) / 2;
    minU = Math.min(minU, u);
    maxU = Math.max(maxU, u);
    minV = Math.min(minV, v);
    maxV = Math.max(maxV, v);
  }

  const distance = Math.hypot(
    target.position[0] - target.lookAt[0],
    target.position[1] - target.lookAt[1],
    target.position[2] - target.lookAt[2],
  );
  distances.set(kind, distance);

  const inFrame = minU > -0.02 && maxU < 1.02 && minV > -0.02 && maxV < 1.02;
  const span = Math.max(maxU - minU, maxV - minV);
  check(
    `${kind}: subject is inside the frame`,
    inFrame,
    `u ${minU.toFixed(2)}..${maxU.toFixed(2)} v ${minV.toFixed(2)}..${maxV.toFixed(2)}`,
  );
  check(
    `${kind}: fills a sensible share of the frame`,
    span > 0.3 && span < 1.02,
    `span ${(span * 100).toFixed(0)}%, distance ${distance.toFixed(1)}`,
  );
  check(
    `${kind}: eye stays above the ground floor`,
    target.position[1] > 0.8,
    `y ${target.position[1].toFixed(2)}`,
  );
  check(
    `${kind}: distance within its configured band`,
    distance >= profile.minDistance - 0.01 && distance <= profile.maxDistance + 0.01,
    `${distance.toFixed(1)} in [${profile.minDistance}, ${profile.maxDistance}]`,
  );
}

// ── The ladder: NOT one fixed distance for everything ────────────────────────
log('distance ladder');
const LADDER: FocusKind[] = [
  'person',
  'statsBoard',
  'aircraft',
  'heroAircraft',
  'departureBoard',
  // controlTower sits AFTER clientReception, and the order changed when the tower did.
  //
  // It used to be two generated cylinders 13.5 units tall; it is now a downloaded building 30
  // units tall on a 7.7 footprint. HEIGHT is what binds its framing, and height projects
  // against the VERTICAL fov, which is narrower than the horizontal — so a tall thin tower
  // needs more standoff than the reception, which is 30 wide but only 18.9 tall and binds on
  // the roomier horizontal axis. This is the subject growing, not a profile authored by eye:
  // moving a rung to silence a failure is exactly what this assertion exists to prevent, so
  // the justification is recorded here rather than left as a shuffle.
  'clientReception',
  'controlTower',
  'terminal',
  'groupOfFlights',
  'runway',
];
let monotonic = true;
for (let i = 1; i < LADDER.length; i += 1) {
  const prev = distances.get(LADDER[i - 1]) ?? 0;
  const next = distances.get(LADDER[i]) ?? 0;
  if (next <= prev) monotonic = false;
}
check(
  'small subjects are framed closer than large ones, monotonically',
  monotonic,
  LADDER.map((k) => `${k} ${(distances.get(k) ?? 0).toFixed(0)}`).join(' < '),
);

// ── The aspect rule ──────────────────────────────────────────────────────────
log('aspect sensitivity (the horizontal-fov rule)');
{
  const wide = boundsFromCentreSize([0, 2, 0], [80, 4, 6]);
  const narrow = boundsFromCentreSize([0, 20, 0], [4, 40, 4]);
  const profile = FOCUS_PROFILES.terminal;
  const dist = (b: FocusBounds, aspect: number) => {
    const t = computeFocusTarget(b, profile, aspect);
    if (!t) return Number.NaN;
    return Math.hypot(
      t.position[0] - t.lookAt[0],
      t.position[1] - t.lookAt[1],
      t.position[2] - t.lookAt[2],
    );
  };
  const wideNarrowView = dist(wide, 1.0);
  const wideWideView = dist(wide, 1.9);
  check(
    'a wide subject needs more distance on a narrow viewport',
    wideNarrowView > wideWideView + 1,
    `aspect 1.0 -> ${wideNarrowView.toFixed(1)}, aspect 1.9 -> ${wideWideView.toFixed(1)}`,
  );
  const tallNarrowView = dist(narrow, 1.0);
  const tallWideView = dist(narrow, 1.9);
  check(
    'a tall subject is unaffected by aspect (height binds either way)',
    Math.abs(tallNarrowView - tallWideView) < 0.5,
    `${tallNarrowView.toFixed(1)} vs ${tallWideView.toFixed(1)}`,
  );
}

// ── Degenerate inputs ────────────────────────────────────────────────────────
log('degenerate inputs');
{
  const zero = boundsFromCentreSize([0, 0, 0], [0, 0, 0]);
  const t = computeFocusTarget(zero, FOCUS_PROFILES.small, ASPECT);
  check('a zero-size subject still yields a finite pose', t !== null && t.position.every(Number.isFinite));

  const huge = boundsFromCentreSize([0, 0, 0], [10000, 10000, 10000]);
  const h = computeFocusTarget(huge, FOCUS_PROFILES.runway, ASPECT);
  check(
    'an enormous subject is clamped to maxDistance',
    h !== null &&
      Math.hypot(h.position[0] - h.lookAt[0], h.position[1] - h.lookAt[1], h.position[2] - h.lookAt[2]) <=
        FOCUS_PROFILES.runway.maxDistance + 0.01,
  );

  const bad: FocusBounds = { min: [Number.NaN, 0, 0], max: [1, 1, 1] };
  check('non-finite bounds return null', computeFocusTarget(bad, FOCUS_PROFILES.small, ASPECT) === null);
}

// ── Cross-check against the shipped keyframes ────────────────────────────────
log('agreement with the authored keyframes');
{
  const approachLength = (id: 'checkIn' | 'departureBoard') => {
    const [ax, ay, az] = AIRPORT_ZONES[id].approach;
    return Math.hypot(ax, ay, az);
  };
  const terminalDistance = distances.get('terminal') ?? 0;
  const boardDistance = distances.get('departureBoard') ?? 0;
  check(
    'terminal framing agrees with the authored check-in approach',
    Math.abs(terminalDistance - approachLength('checkIn')) / approachLength('checkIn') < 0.35,
    `focus ${terminalDistance.toFixed(1)} vs approach ${approachLength('checkIn').toFixed(1)}`,
  );
  check(
    'departure board framing agrees with its authored approach',
    Math.abs(boardDistance - approachLength('departureBoard')) / approachLength('departureBoard') < 0.4,
    `focus ${boardDistance.toFixed(1)} vs approach ${approachLength('departureBoard').toFixed(1)}`,
  );
}

console.log(failures === 0 ? '\nAll focus checks passed.' : `\n${failures} CHECK(S) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
