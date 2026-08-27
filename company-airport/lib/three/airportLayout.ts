// The airport's master plan — the single source of truth for where everything is.
//
// WHY THIS FILE EXISTS
//
// World coordinates used to live in eleven places: gateLayout.ts, terminalWalkPath.ts,
// departureLayout.ts, cameraKeyframes.ts, Airport.tsx, Tarmac.tsx, Terminal.tsx,
// ControlTower.tsx, CheckInDesks.tsx, JetBridges.tsx and scripts/generate-glb-assets.mjs
// (GATE_ROW_Z alone was duplicated verbatim in three of them). Re-spacing an airport by
// editing eleven files independently is exactly how the terminal ended up 3 units from
// the nearest parked aircraft, and facing away from it.
//
// Everything positional now derives from AIRPORT_ZONES below.
//
// SCALE CONVENTION — 1 unit ~ 9 metres
//
// Fixed by the normalized airframe: AIRFRAME_LENGTH_X = 3.46 units for an A318 at 31 m
// (scripts/normalize-aircraft-model.mjs). Every other dimension follows from it, which is
// why runway 1 is 260 x 5 (2.3 km x 45 m) and the control tower is ~9 tall (80 m) rather
// than the 18.9 it used to be. Aircraft did not shrink and the check-in hall did not grow —
// the site spread out around them.
//
// ORIENTATION — the site plan, read as a plan drawing
//
// layout.png is the authority on placement, and the scene is built to it literally:
//
//     Terminal   Tower   Departure board        <- one ROW across the top (z ~ -118)
//
//     [ Group of flights ]   ( Single flight )    R   R
//                                                 W   W
//     [ Company aerodrome ]                       1   2   <- vertical pair, east (x 100/122)
//
// The runways and Taxiway Alpha therefore run along Z, and the service road — which serves
// the landside row — is the one piece of the spine that stays along X.

export type ZoneId =
  | 'checkIn'
  | 'departureBoard'
  | 'gateApron'
  | 'heroStand'
  | 'controlTower'
  | 'fuelFarm'
  | 'servicePad';

/** How a zone joins the airfield network: aircraft taxi, everything else drives. */
export interface ZoneLink {
  kind: 'taxiway' | 'road';
  /** Where the link meets the spine (Taxiway Alpha for taxiways, the perimeter road otherwise). */
  point: [number, number, number];
}

export interface Zone {
  id: ZoneId;
  /** Ground-plane centre of the zone. y is always 0 — structures sit on the apron. */
  centre: [number, number, number];
  /** x/z extent the structures and their apron actually occupy. */
  footprint: [number, number];
  /**
   * Reserved empty ring around the footprint that no other zone may intrude on. This is
   * the "architectural space" each component gets, and assertZonesDisjoint() enforces it
   * so the spacing cannot silently regress the next time a number is nudged.
   */
  clearance: number;
  /**
   * Y-rotation applied to this zone's structures ON TOP of their authored orientation.
   * 0 means "as the asset was authored" — most assets in this repo already face +Z.
   */
  yaw: number;
  /** Camera eye offset from `centre` for this zone's authored keyframe. */
  approach: [number, number, number];
  link: ZoneLink;
}

// ---------------------------------------------------------------------------
// Airfield spine
// ---------------------------------------------------------------------------

/**
 * A runway. There are TWO, and they run NORTH-SOUTH along Z on the east side of the site.
 *
 * THE AXIS IS Z, NOT X. The airfield used to run east-west across the far edge; the
 * authoritative site plan places the runways as a vertical parallel pair to the right of
 * everything else, with the terminal/tower/board row across the top and the aprons in the
 * middle. Field names say so explicitly (`centreX` is the lateral position, `minZ`/`maxZ`
 * the ends) precisely so that a consumer written against the old east-west model fails to
 * compile rather than silently drawing a runway across the aprons.
 *
 * `designators` is [low-Z end, high-Z end] — the number painted at each threshold, reading
 * to the aircraft lined up on it. Departures roll SOUTH (+Z, headingSign 1), entering at the
 * northern threshold, so the low-Z numeral is the one a departing aircraft sees.
 */
export interface RunwaySpec {
  id: 'runway1' | 'runway2';
  /** Lateral position. The runway's centreline is the line x = centreX. */
  centreX: number;
  minZ: number;
  maxZ: number;
  width: number;
  /** Departures roll toward +Z, so the delivery run continues south on the same heading. */
  headingSign: 1;
  /** [low-Z threshold, high-Z threshold]. */
  designators: [string, string];
}

/** Runway 1 — the primary, 260 x 5 units (2.3 km x 45 m), the western of the pair. */
export const RUNWAY_1: RunwaySpec = {
  id: 'runway1',
  centreX: 100,
  minZ: -130,
  maxZ: 130,
  width: 5,
  headingSign: 1,
  // Rolling south (heading 180), the pilot's right hand points west (-X). Runway 1 is the
  // WESTERN of the pair, so it is the right-hand runway on a southbound departure: 18R.
  designators: ['18R', '36L'],
};

/**
 * Runway 2 — the secondary, parallel and EAST of runway 1, serving the Optimization
 * (service-pad) departure stream.
 *
 * THE STAGGERED NORTHERN END IS LOAD-BEARING, not decoration. Runway 2 starts at z = -145,
 * fifteen units NORTH of runway 1's end, so its threshold sits at z = -135 — and the service
 * stream's taxi route, which crosses east from Alpha to reach it, crosses at that latitude,
 * clear of runway 1's pavement entirely. Pull runway 2's northern end back level with
 * runway 1's and that crossing becomes a live runway incursion. `verify:routes` asserts it.
 *
 * The shortened southern end (maxZ 100 against runway 1's 130) is the other half: a
 * secondary runway is shorter, and it keeps runway 2 clear of the southern departure path.
 */
export const RUNWAY_2: RunwaySpec = {
  id: 'runway2',
  centreX: 122,
  minZ: -145,
  maxZ: 100,
  width: 5,
  headingSign: 1,
  designators: ['18L', '36R'],
};

export const RUNWAYS: readonly RunwaySpec[] = [RUNWAY_1, RUNWAY_2];

/**
 * Back-compat alias. Every consumer that predates the second runway genuinely means the
 * primary, so this keeps those call sites correct rather than merely compiling.
 */
export const RUNWAY = RUNWAY_1;

/**
 * Taxiway Alpha — the full-length parallel taxiway, west of the runways and running along
 * the same axis. Every apron links onto it laterally.
 */
export const TAXIWAY_ALPHA = {
  centreX: 80,
  // Reaches -145 so it serves BOTH hold shorts: runway 2's threshold is staggered fifteen
  // units north of runway 1's, and a taxiway that stopped short of it would leave the
  // service stream holding on grass.
  minZ: -145,
  maxZ: 125,
  width: 2.6,
} as const;

/**
 * Perimeter service road, running EAST-WEST across the top of the site to connect the
 * landside row (terminal, tower, departure board) to each other and to the rest of the
 * network. It is the one piece of the spine that stays X-aligned, because the row it serves
 * is a row.
 *
 * The road itself stays. What was removed was the TRAFFIC on it — the service vehicles and
 * the contractor's parked plant.
 */
export const SERVICE_ROAD = {
  centreZ: -88,
  minX: -150,
  maxX: 70,
  width: 1.4,
} as const;

/**
 * The four points that define one runway's departure, per runway.
 *
 * Derived from the RunwaySpec rather than typed, so moving or shortening a runway moves its
 * hold short, threshold, rotate point and departure end with it. departureLayout.ts builds
 * every ground route and climb-out from these — a hand-typed waypoint silently stops meaning
 * what it meant the first time a runway is nudged.
 */
export interface RunwayWaypoints {
  /** Where a departing aircraft waits on Taxiway Alpha, abeam the threshold. */
  holdShort: [number, number, number];
  /** Runway entry, at the northern (low-Z) end. */
  threshold: [number, number, number];
  /** Where the nose lifts, roughly a third down the roll. */
  rotate: [number, number, number];
  /** Departure end — the southern (high-Z) end. */
  departureEnd: [number, number, number];
}

function runwayWaypointsFor(runway: RunwaySpec): RunwayWaypoints {
  // The threshold sits 10 units inside the northern end; the hold short is directly abeam it
  // on Alpha, so a holding aircraft turns straight onto the runway. (An offset hold short
  // makes roundedPath render a visible S-bend between two nearby coordinates.)
  const thresholdZ = runway.minZ + 10;
  const rollLength = runway.maxZ - thresholdZ;
  return {
    holdShort: [TAXIWAY_ALPHA.centreX, 0, thresholdZ],
    threshold: [runway.centreX, 0, thresholdZ],
    // A third of the way down the roll.
    rotate: [runway.centreX, 0, thresholdZ + rollLength * 0.379],
    departureEnd: [runway.centreX, 0, runway.maxZ],
  };
}

export const RUNWAY_WAYPOINTS: Record<RunwaySpec['id'], RunwayWaypoints> = {
  runway1: runwayWaypointsFor(RUNWAY_1),
  runway2: runwayWaypointsFor(RUNWAY_2),
};

/** Hold-short point for the primary runway — kept as a named export for readability. */
export const RUNWAY_HOLD_SHORT: [number, number, number] = RUNWAY_WAYPOINTS.runway1.holdShort;
export const RUNWAY_THRESHOLD: [number, number, number] = RUNWAY_WAYPOINTS.runway1.threshold;
export const RUNWAY_ROTATE: [number, number, number] = RUNWAY_WAYPOINTS.runway1.rotate;
export const RUNWAY_DEPARTURE_END: [number, number, number] =
  RUNWAY_WAYPOINTS.runway1.departureEnd;


/**
 * WHERE EVERYTHING STANDS — the authoritative site plan, read left-to-right and top-to-bottom
 * as the plan drawing does (-X is left, -Z is the top of the plan).
 *
 *   TOP ROW, along the service road   : Terminal, Tower, Departure Board — adjacent, in that
 *                                       order, as a row rather than the 94-unit column they
 *                                       used to form down the western edge.
 *   MIDDLE LEFT                       : Group of flights — the gate apron.
 *   MIDDLE, between apron and runways : Single flights — the hero stand, the hub the taxi
 *                                       network routes through.
 *   BOTTOM LEFT                       : the company's own operations — service pad and fuel
 *                                       farm.
 *   RIGHT                             : runways 1 and 2, the vertical parallel pair.
 *
 * The client's airport (CLIENT_AIRPORT, further down this file) sits beyond the southern
 * departure end, off the built site — it is the customer's ground, not the company's.
 */
export const AIRPORT_ZONES: Record<ZoneId, Zone> = {
  // ── Top row ────────────────────────────────────────────────────────────────
  // Step 2. The main building, at the western end of the landside row. It faces +Z (south,
  // toward the apron), which is where its queue, its doors and step 2's camera all are.
  checkIn: {
    id: 'checkIn',
    centre: [-112, 0, -118],
    // 28 deep against a 13-unit clearance, NOT 26 against 14: the terminal is 26.3 units
    // deep so the footprint has to cover it, and growing the ENVELOPE instead would move
    // CONTENT_BOUNDS and every framing derived from it.
    footprint: [46, 28],
    clearance: 13,
    yaw: 0,
    // Back and high enough to hold the whole hall AND read the building as the main
    // building: the facade is 20 units tall and the queue runs well out in front of it.
    approach: [-6, 24, 56],
    link: { kind: 'road', point: [-112, 0, SERVICE_ROAD.centreZ] },
  },

  // Step 7. Beside the terminal in the row, with sightlines down both runways and over the
  // apron — the middle of the three, exactly as the site plan draws it.
  controlTower: {
    id: 'controlTower',
    centre: [-45, 0, -118],
    footprint: [14, 14],
    clearance: 12,
    yaw: 0,
    approach: [14, 7, 13],
    link: { kind: 'road', point: [-45, 0, SERVICE_ROAD.centreZ] },
  },

  // Step 6. The eastern end of the row. The board IS the interface — it carries the live
  // project rows and each one is clickable — so its approach is near and head-on.
  departureBoard: {
    id: 'departureBoard',
    centre: [12, 0, -118],
    footprint: [24, 14],
    clearance: 12,
    yaw: 0,
    // Stood off 34 rather than 29. The board is 24 units wide and step 6 exists to READ it,
    // so the whole face plus its frame has to fit beside the 340px right panel that opens
    // when a row is picked; at 29 the far column ran off the edge of the viewport.
    //
    // The height is the LIVE FACE's centre, ~7.5 rather than the 10 this was tuned to before
    // the face grew a footer, and it is the camera's y AND the keyframe's look-at height —
    // equal on purpose, because that is what makes the view dead level and leaves the rows
    // free of vertical keystone. A board is the one structure on this site worth framing
    // square. The 2 units of lateral offset are all the angle it takes to read as an object
    // standing in a place rather than as a flat texture.
    approach: [2, 7.5, 34],
    link: { kind: 'road', point: [12, 0, SERVICE_ROAD.centreZ] },
  },

  // ── Middle: the group of flights ───────────────────────────────────────────
  // Step 3. Footprint is a budget — the real extent comes from computeStandLayout(), so the
  // apron stays dense at any project count.
  gateApron: {
    id: 'gateApron',
    // Widened and pushed west to hold EIGHT stands a row. The footprint is a clearance
    // BUDGET, not the concrete — Airfield draws the apron at the stand grid's real extent,
    // which grows with the fleet. What this reserves is the room for that growth: west to
    // the site's own edge, and stopping four units clear of the single-flight pad.
    centre: [-82, 0, -10],
    footprint: [116, 80],
    clearance: 12,
    yaw: 0,
    approach: [10, 40, 62],
    // Links to the SINGLE FLIGHT pad, not to the taxiway. Pointed at Alpha it ran due east
    // at the apron's own latitude — which is the pad's latitude too, so the paved strip cut
    // straight across the circle. The site plan's chain is group of flights -> single flight
    // -> runway, and this is the first leg of it; the pad carries the second.
    link: { kind: 'taxiway', point: [13, 0, 5] },
  },

  // ── Middle right: the single flight ────────────────────────────────────────
  // Steps 4 and 5. BETWEEN the apron and the runways, which is where the site plan puts it
  // and what it means: the hub a project passes through on its way from the fleet to the
  // runway. Isolated on every side so the highlighted project reads as singular.
  heroStand: {
    id: 'heroStand',
    centre: [30, 0, 5],
    footprint: [40, 34],
    clearance: 18,
    yaw: 0,
    approach: [21, 14, 29],
    link: { kind: 'taxiway', point: [TAXIWAY_ALPHA.centreX, 0, 5] },
  },

  // ── Bottom left: the company's own operations ──────────────────────────────
  // Step 8 — hangar plus the apron the aircraft taxis onto to be worked on.
  servicePad: {
    id: 'servicePad',
    // Drawn in toward the fuel farm. At x -40 against the farm's +40 the two stood at
    // opposite ends of their shared hardstanding with 48 units of empty concrete between
    // them, which read as one slab someone had forgotten to finish rather than as a working
    // compound. The clearance comes down with the spacing — these two belong together, and
    // the ring exists to keep UNRELATED zones apart.
    // The hangar takes the WESTERN half of the compound and the fuel farm the eastern one.
    // The compound sits where the single-flight pad's own column crosses it, so its link to
    // the pad is one straight run north rather than a dog-leg.
    centre: [-18, 0, 105],
    footprint: [36, 28],
    // Clearance 2, not 9. The ring exists to keep UNRELATED zones apart; these two are one
    // compound and are meant to read as joined, so their envelopes are set to touch exactly
    // (assertZonesDisjoint treats touching as disjoint) and their structures stand four
    // units apart.
    clearance: 2,
    // 0, not PI: the hangar is authored with its mouth already facing -Z, toward
    // SERVICE_STAND_POSITION.
    yaw: 0,
    approach: [24, 17, 34],
    link: { kind: 'taxiway', point: [TAXIWAY_ALPHA.centreX, 0, 105] },
  },

  // Tanks and bowsers, pushed to the periphery like real fuel farms.
  fuelFarm: {
    id: 'fuelFarm',
    // EAST side of the compound, where it started. The compound's link to the pad leaves
    // from its northern edge rather than running east through it, so nothing taxis through
    // the tanks and the original arrangement stands.
    centre: [18, 0, 105],
    footprint: [28, 22],
    clearance: 2,
    yaw: 0,
    approach: [12, 9, 18],
    link: { kind: 'taxiway', point: [TAXIWAY_ALPHA.centreX, 0, 112] },
  },
};

export const ZONE_IDS = Object.keys(AIRPORT_ZONES) as ZoneId[];

export interface Envelope {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** The zone's footprint grown by its reserved clearance ring. */
export function zoneEnvelope(zone: Zone): Envelope {
  const [w, d] = zone.footprint;
  const halfW = w / 2 + zone.clearance;
  const halfD = d / 2 + zone.clearance;
  return {
    minX: zone.centre[0] - halfW,
    maxX: zone.centre[0] + halfW,
    minZ: zone.centre[2] - halfD,
    maxZ: zone.centre[2] + halfD,
  };
}

/** The zone's structures only, without the clearance ring. */
export function zoneFootprintBounds(zone: Zone): Envelope {
  const [w, d] = zone.footprint;
  return {
    minX: zone.centre[0] - w / 2,
    maxX: zone.centre[0] + w / 2,
    minZ: zone.centre[2] - d / 2,
    maxZ: zone.centre[2] + d / 2,
  };
}

function envelopesOverlap(a: Envelope, b: Envelope): boolean {
  return a.minX < b.maxX && b.minX < a.maxX && a.minZ < b.maxZ && b.minZ < a.maxZ;
}

/**
 * Dev-only invariant: no two zones may intrude on each other's clearance ring.
 *
 * This is the mechanism behind "every component gets architectural space" — without it,
 * the spacing is just a set of numbers someone can quietly erode, which is how the
 * terminal and the gate grid ended up 3 units apart. The runway, taxiway and service road
 * are deliberately exempt: they are the connective network, and real towers and aprons sit
 * hard against a taxiway.
 */
export function assertZonesDisjoint(): void {
  for (let i = 0; i < ZONE_IDS.length; i += 1) {
    for (let j = i + 1; j < ZONE_IDS.length; j += 1) {
      const a = AIRPORT_ZONES[ZONE_IDS[i]];
      const b = AIRPORT_ZONES[ZONE_IDS[j]];
      if (envelopesOverlap(zoneEnvelope(a), zoneEnvelope(b))) {
        throw new Error(
          `Airport layout invariant violated: zones "${a.id}" and "${b.id}" overlap. ` +
            `Move one apart or reduce its clearance in lib/three/airportLayout.ts.`,
        );
      }
    }
  }
}

// Run the invariant at module load in development. Putting the call here rather than in a
// component means it cannot be forgotten: anything that touches the layout at all imports
// this module, so a bad edit fails immediately and loudly instead of shipping a scene where
// two zones quietly overlap.
if (process.env.NODE_ENV !== 'production') {
  assertZonesDisjoint();
}

// ---------------------------------------------------------------------------
// Site extents — everything sized to the whole airport reads from here
// ---------------------------------------------------------------------------

const SITE_MARGIN = 45;

/**
 * Everything that is actually BUILT — zone envelopes plus the airfield, with no margin.
 *
 * Kept separate from SITE_BOUNDS because the two answer different questions. Framing the
 * establishing shot on the padded bounds put the airport in the top-left of the frame with
 * a quarter of the screen given over to bare ground; the camera has to frame the content,
 * while the ground plane has to extend past it.
 */
export const CONTENT_BOUNDS: Envelope = (() => {
  // The runways and Taxiway Alpha run along Z, so they set the site's DEPTH and only their
  // lateral width contributes to its span. The service road is the one X-aligned piece.
  let minX = Math.min(
    ...RUNWAYS.map((runway) => runway.centreX - runway.width),
    TAXIWAY_ALPHA.centreX - TAXIWAY_ALPHA.width,
    SERVICE_ROAD.minX,
  );
  let maxX = Math.max(
    ...RUNWAYS.map((runway) => runway.centreX + runway.width),
    TAXIWAY_ALPHA.centreX + TAXIWAY_ALPHA.width,
    SERVICE_ROAD.maxX,
  );
  let minZ = Math.min(...RUNWAYS.map((runway) => runway.minZ), SERVICE_ROAD.centreZ - SERVICE_ROAD.width);
  let maxZ = Math.max(...RUNWAYS.map((runway) => runway.maxZ), SERVICE_ROAD.centreZ + SERVICE_ROAD.width);
  for (const id of ZONE_IDS) {
    const box = zoneEnvelope(AIRPORT_ZONES[id]);
    minX = Math.min(minX, box.minX);
    maxX = Math.max(maxX, box.maxX);
    minZ = Math.min(minZ, box.minZ);
    maxZ = Math.max(maxZ, box.maxZ);
  }
  return { minX, maxX, minZ, maxZ };
})();

/** The content, plus a skirt of open ground so the site does not end at a visible edge. */
export const SITE_BOUNDS: Envelope = {
  minX: CONTENT_BOUNDS.minX - SITE_MARGIN,
  maxX: CONTENT_BOUNDS.maxX + SITE_MARGIN,
  minZ: CONTENT_BOUNDS.minZ - SITE_MARGIN,
  maxZ: CONTENT_BOUNDS.maxZ + SITE_MARGIN,
};

/**
 * The green belt: planted ground that follows the built site rather than covering the plain.
 *
 * A third bound is needed because the other two answer different questions. CONTENT_BOUNDS is
 * what is built; SITE_BOUNDS is how far the ground plane has to reach so nothing happens off
 * the edge of the world. The belt is what makes the airport look like it stands somewhere:
 * grass between the runway, the taxiway and the aprons, and a margin of it around the whole
 * thing, with the plain beyond staying neutral.
 *
 * The paving, aprons and structures all draw ON TOP of this one rectangle, so a single plane
 * gives both the surround and every pocket of infield grass for free.
 */
const GREEN_BELT_MARGIN = 30;

/**
 * Extra planted ground on the WEST side only.
 *
 * The client reception stands well outside the built site's western edge, and with the plain
 * margin its hardstanding sat at the belt's own rim — so the establishing shot
 * showed the building with a hard light/dark ground edge running past its front door, which
 * reads as the site ending rather than as open country beyond it. This is asymmetric on
 * purpose: nothing stands off any other edge, and widening all four would move the four
 * corner floodlights outward for no reason.
 */
const GREEN_BELT_WEST_SKIRT = 30;

export const GREEN_BELT_BOUNDS: Envelope = {
  minX: CONTENT_BOUNDS.minX - GREEN_BELT_MARGIN - GREEN_BELT_WEST_SKIRT,
  maxX: CONTENT_BOUNDS.maxX + GREEN_BELT_MARGIN,
  minZ: CONTENT_BOUNDS.minZ - GREEN_BELT_MARGIN,
  maxZ: CONTENT_BOUNDS.maxZ + GREEN_BELT_MARGIN,
};

export const GREEN_BELT_WIDTH = GREEN_BELT_BOUNDS.maxX - GREEN_BELT_BOUNDS.minX;
export const GREEN_BELT_DEPTH = GREEN_BELT_BOUNDS.maxZ - GREEN_BELT_BOUNDS.minZ;
export const GREEN_BELT_CENTRE: [number, number, number] = [
  (GREEN_BELT_BOUNDS.minX + GREEN_BELT_BOUNDS.maxX) / 2,
  0,
  (GREEN_BELT_BOUNDS.minZ + GREEN_BELT_BOUNDS.maxZ) / 2,
];

/**
 * Where the stadium floodlight towers stand.
 *
 * These are FEATURE lighting — the tall, detailed masts that read at the places the camera
 * actually stops — as distinct from the forty slim instanced masts that line the runway,
 * taxiway and perimeter road. Nine towers of a real model is affordable; forty of it is not.
 *
 * Every anchor is derived from an existing zone rather than typed, and every one sits INSIDE
 * that zone's own footprint, so none of them claims new ground and assertZonesDisjoint keeps
 * passing untouched.
 */
export const FLOODLIGHT_ANCHORS: [number, number, number][] = (() => {
  // EXACTLY FOUR, one per corner of the green belt — the "four tall corner towers over a
  // green pitch" of the miniature-stadium reference. Nine scattered towers read as more of
  // the same slim masts that already line the taxiways; four big ones at the corners is what
  // makes the site read as a lit pitch, and it is also four spotlights instead of nine.
  //
  // The ~40 instanced masts in AirfieldLighting are a SEPARATE layer and stay: those are the
  // runway and taxiway edge lighting, at two draw calls for the whole field.
  const inset = 8;
  return [
    [GREEN_BELT_BOUNDS.minX + inset, 0, GREEN_BELT_BOUNDS.minZ + inset],
    [GREEN_BELT_BOUNDS.maxX - inset, 0, GREEN_BELT_BOUNDS.minZ + inset],
    [GREEN_BELT_BOUNDS.minX + inset, 0, GREEN_BELT_BOUNDS.maxZ - inset],
    [GREEN_BELT_BOUNDS.maxX - inset, 0, GREEN_BELT_BOUNDS.maxZ - inset],
  ];
})();

/**
 * The contractor's compound — hardstanding, spoil heaps and parked plant.
 *
 * An Envelope rather than a Zone, deliberately. A Zone carries a camera `approach` and a
 * `clearance` ring, and it feeds CONTENT_BOUNDS, which the establishing shot and the
 * portfolio framing both fit to. A works area has no camera step of its own and needs no
 * architectural clearance, so making it a ZoneId would churn every exhaustive
 * Record<ZoneId, …> and perturb the overview framing to describe scenery. PAVED_STRIPS is
 * the established precedent for a non-zone ground feature.
 *
 * Derived from its neighbours' envelopes rather than typed, so it cannot silently overlap
 * them when a zone moves.
 */
// ---------------------------------------------------------------------------
// The terminal building
// ---------------------------------------------------------------------------

/**
 * The main terminal's MEASURED raw extent, in the model's own axes.
 *
 * public/models/terminal-building.glb, verified with `node scripts/measure-model.mjs`.
 * This is the source module `07.Modulo1` cut out by name — the file previously shipped a
 * welded sliver of the neighbouring module and measured 151.8 on its long axis instead of
 * 70.6, which halved the building on screen because useFittedModel scales by Math.min over
 * the bay. Terminal.tsx asserts the runtime fit against these numbers in dev, so a
 * replacement asset that changes shape fails loudly here instead of silently sliding the
 * check-in desks off the facade.
 */
export const TERMINAL_MODEL_SIZE = { x: 42.2, y: 32.42, z: 70.6 } as const;

/**
 * The bay the building is fitted into — ONE axis, deliberately.
 *
 * useFittedModel scales UNIFORMLY by `Math.min` over whichever axes the bay supplies, so
 * every extra axis can only ever shrink the result. The old bay named all three
 * (44 x 22 x 12) and only `depth` ever bound; naming a width and height that suit a wide
 * flat terminal would now bind instead and hand back a 19-unit building. Bind the facade
 * and let the asset's own proportions follow.
 */
export const TERMINAL_BAY = { depth: 44 } as const;

/**
 * Where the terminal actually is in the world, derived rather than typed.
 *
 * The component bakes a -90 degree authoring rotation about Y, so the model's LONG axis (z)
 * becomes the world facade width (x) and the model's x becomes the world depth (z).
 * `frontFaceZ` is the concourse face — the side the check-in queue stands on and the side
 * step 2's camera looks at. Every desk and queue constant in lib/three/checkInLayout.ts is
 * measured off it, which is what stops the desks drifting onto open apron again.
 */
export const TERMINAL_FOOTPRINT = (() => {
  const scale = TERMINAL_BAY.depth / TERMINAL_MODEL_SIZE.z;
  const width = TERMINAL_MODEL_SIZE.z * scale;
  const height = TERMINAL_MODEL_SIZE.y * scale;
  const depth = TERMINAL_MODEL_SIZE.x * scale;
  const [centreX, , centreZ] = AIRPORT_ZONES.checkIn.centre;
  return {
    scale,
    /** World X extent of the facade. */
    width,
    /** World Y — the building is grounded at y = 0 by useFittedModel. */
    height,
    /** World Z extent, front face to back. */
    depth,
    centreX,
    centreZ,
    /** Terminal-local z of the concourse face. Desks and queues hang off this. */
    frontFaceZ: depth / 2,
  };
})();

/**
 * Where the company's stats board stands: on the terminal forecourt, beside the doors.
 *
 * Derived from TERMINAL_FOOTPRINT rather than typed, exactly as the check-in gates and
 * queues are, so it cannot drift onto open apron or into the building the next time the
 * terminal's bay changes. It is a board on the concourse the crowd is already queueing on —
 * the first thing the experience looks at, finally saying what the company is.
 */
export const COMPANY_STATS_BOARD = {
  /**
   * OUTBOARD of the westernmost queue lane, not merely "off to one side".
   *
   * The first placement put it at 0.36 of the facade width, which landed it at x = -130.8 —
   * squarely inside the lane at x = -133, so the board stood in the middle of a queue of
   * people. The lanes are pitched 9 apart across the measured facade and the outermost sits
   * at its west end, so the only gap wide enough for a 7.2-unit board is beside the
   * building rather than between two lanes. `assertStatsBoardClearOfQueues()` in
   * checkInLayout.ts holds this to it — the assert lives there because that module already
   * depends on this one, and the reverse would be a cycle.
   */
  position: [
    TERMINAL_FOOTPRINT.centreX - TERMINAL_FOOTPRINT.width / 2 - 4,
    0,
    TERMINAL_FOOTPRINT.centreZ + TERMINAL_FOOTPRINT.frontFaceZ + 5.5,
  ] as [number, number, number],
  /** Facing the concourse (+Z), which is where step 2's camera and the queue both are. */
  yaw: 0,
  /** Board width in world units; the height follows the face's own aspect. */
  width: 7.2,
  /** Height of the board's centre above the ground. */
  centreHeight: 4.2,
} as const;

export const WORKS_AREA: Envelope = (() => {
  // A contractor's compound on open ground WEST of the gate apron.
  //
  // It used to be derived as the gap between the departure board and the apron, which was
  // right when those two were left-right neighbours and became meaningless the moment the
  // board joined the landside row across the top — the old expression produced minX 26,
  // maxX -108, an inside-out rectangle. The dev assert below is what said so immediately
  // instead of leaving the compound silently un-paved for another two phases.
  //
  // Derived from the apron's FOOTPRINT-adjacent envelope edge rather than typed, so it moves
  // with the apron, and sized rather than clamped between two neighbours — a width that is
  // the difference of two other numbers is exactly how it became degenerate.
  const apron = zoneEnvelope(AIRPORT_ZONES.gateApron);
  const maxX = apron.minX - 4;
  const area = {
    minX: maxX - 24,
    maxX,
    minZ: AIRPORT_ZONES.gateApron.centre[2] - 15,
    maxZ: AIRPORT_ZONES.gateApron.centre[2] + 15,
  };
  if (process.env.NODE_ENV !== 'production' && area.maxX <= area.minX) {
    throw new Error(
      `WORKS_AREA is degenerate (minX ${area.minX}, maxX ${area.maxX}). Re-derive the ` +
        'contractor compound in airportLayout.ts.',
    );
  }
  return area;
})();

/**
 * The company's own operations block — the site plan's "Company aerodrome".
 *
 * One piece of hardstanding spanning the service pad, the fuel farm and the ground between
 * them, so that corner of the site reads as a single working compound rather than as two
 * small unrelated pads floating on grass. An Envelope, not a Zone: it has no camera step of
 * its own and needs no clearance ring, and promoting it would churn every exhaustive
 * Record<ZoneId, ...>. Derived from the two zones it covers, so it follows them.
 */
export const AERODROME_AREA: Envelope = (() => {
  const pad = zoneFootprintBounds(AIRPORT_ZONES.servicePad);
  const fuel = zoneFootprintBounds(AIRPORT_ZONES.fuelFarm);
  const margin = 8;
  return {
    minX: Math.min(pad.minX, fuel.minX) - margin,
    maxX: Math.max(pad.maxX, fuel.maxX) + margin,
    minZ: Math.min(pad.minZ, fuel.minZ) - margin,
    maxZ: Math.max(pad.maxZ, fuel.maxZ) + margin,
  };
})();

/**
 * The control tower's MEASURED raw extent, in the model's own axes.
 *
 * public/models/control-tower.glb — abass20's "Air Traffic Control Tower", CC-BY — verified
 * with `node scripts/measure-model.mjs` BOTH before and after the Meshopt pass, because
 * `quantize` moves scale onto the node and a figure taken from the uncompressed file is not a
 * claim about the shipped one. It measures 23 x 90.17 x 23 and is grounded at y = 0.
 * ControlTower.tsx asserts the runtime fit against these in dev, the Terminal.tsx guard.
 */
export const CONTROL_TOWER_MODEL_SIZE = { x: 23, y: 90.17, z: 23 } as const;

/**
 * The bay the tower is fitted into — ONE axis, and for a tower that axis is HEIGHT.
 *
 * useFittedModel scales uniformly by `Math.min` over every axis supplied, so a second axis can
 * only ever shrink the building (the trap that halved the terminal). Height is the meaningful
 * dimension here: a control tower is a landmark because it is the tallest thing on the field,
 * and 30 units puts it clearly above the terminal's 26.3 while its own footprint comes out at
 * 7.7 — comfortably inside the 14-unit controlTower zone, and slender, which is what stops it
 * reading as a second terminal.
 */
export const CONTROL_TOWER_BAY = { height: 30 } as const;

/**
 * Landmark heights on the FITTED tower, as fractions of the model's own height.
 *
 * Derived rather than typed so they follow CONTROL_TOWER_BAY: the beacon and the lit glazing
 * have to sit on the real cab, and a hand-typed world Y silently stops meaning anything the
 * moment the bay changes. Measured off the asset's own nodes — see ControlTower.tsx.
 */
export const CONTROL_TOWER_MARKS = (() => {
  const scale = CONTROL_TOWER_BAY.height / CONTROL_TOWER_MODEL_SIZE.y;
  return {
    scale,
    height: CONTROL_TOWER_BAY.height,
    footprint: CONTROL_TOWER_MODEL_SIZE.x * scale,
    /** Centre of the radar/beacon dome (model y 80.34..83.94). */
    beaconY: 82.14 * scale,
    /** Centre of the cab glazing (model y 64.13..70.37) — the tower's signature band. */
    cabY: 67.25 * scale,
  };
})();

/**
 * The client reception building's MEASURED raw extent, in the model's own axes.
 *
 * public/models/client-reception.glb, verified with `node scripts/measure-model.mjs` BOTH
 * before and after the Meshopt pass — `quantize` moves scale onto the node, so a figure
 * taken from the uncompressed file is not a claim about the shipped one. ClientReception.tsx
 * asserts the runtime fit against these numbers in dev, the same guard Terminal.tsx carries,
 * so a replacement asset that changes shape fails loudly instead of quietly sliding the
 * alcove and the sign off the facade.
 */
export const CLIENT_RECEPTION_MODEL_SIZE = { x: 0.36271, y: 0.22849, z: 0.17707 } as const;

/**
 * The bay the reception is fitted into — ONE axis, deliberately, for the reason spelled out
 * on TERMINAL_BAY: useFittedModel scales by `Math.min` over every axis supplied, so a second
 * axis can only ever shrink the building. 30 units of facade against the terminal's 44 — a
 * substantial building that still reads as secondary to the one the company works out of.
 */
export const CLIENT_RECEPTION_BAY = { width: 30 } as const;

/**
 * The client reception building, in the site's SOUTH-WEST CORNER.
 *
 * That corner was the last genuinely empty ground inside the site: flat, unpaved, with no
 * trees (nothing can plant inside CONTENT_BOUNDS + LEVEL_MARGIN) and no taxi route within
 * 80 units, so from the establishing shot it read as a hole in an otherwise built-up field.
 *
 * AN ENVELOPE AND CONSTANTS, NOT A Zone — the WORKS_AREA / AERODROME_AREA / CLIENT_AIRPORT
 * precedent. A Zone feeds CONTENT_BOUNDS, which sets SITE_CENTRE and therefore re-aims the
 * establishing shot; it would also hand this building an apron slab and a taxiway link strip
 * (Airfield.tsx maps ZONE_IDS), four light masts and a point light (AirfieldLighting.tsx does
 * too), none of which a landmark on grass wants. Nothing taxis here, so there is nothing to
 * keep clear of.
 */
export const CLIENT_RECEPTION = (() => {
  const scale = CLIENT_RECEPTION_BAY.width / CLIENT_RECEPTION_MODEL_SIZE.x;
  const width = CLIENT_RECEPTION_MODEL_SIZE.x * scale;
  const height = CLIENT_RECEPTION_MODEL_SIZE.y * scale;
  const depth = CLIENT_RECEPTION_MODEL_SIZE.z * scale;

  // World-space half-extents AFTER the turn. The asset's own frontage runs along its local x,
  // so at a quarter turn the 30-unit facade becomes the building's extent in world Z —
  // deriving the corner margin from the raw width would push it 8 units off the boundary it
  // is supposed to sit against.
  const provisionalYaw = Math.PI / 2;
  const halfX =
    Math.abs(Math.cos(provisionalYaw)) * (width / 2) + Math.abs(Math.sin(provisionalYaw)) * (depth / 2);
  const halfZ =
    Math.abs(Math.sin(provisionalYaw)) * (width / 2) + Math.abs(Math.cos(provisionalYaw)) * (depth / 2);

  /**
   * x — THE END OF THE GROUND: just past the western edge of everything that is BUILT, so the
   * whole building stands clear of the site's own column with open country beyond it.
   *
   * Derived from CONTENT_BOUNDS and not from GREEN_BELT_BOUNDS, deliberately. The belt carries
   * a west skirt precisely so this building has ground to stand on; deriving the building from
   * the belt would make the two chase each other, and widening the skirt would push the
   * reception further west instead of putting more grass behind it.
   */
  const EDGE_GAP = 2;
  const centreX = CONTENT_BOUNDS.minX - EDGE_GAP - halfX;

  /**
   * z — THE ONE LINE THAT RUNS UNBROKEN FROM THE DOORS TO THE RUNWAY.
   *
   * The road out of the doors goes DIRECTLY to runway 1: one straight leg, no stop at the
   * company's operations compound and no detour through the fuel centre. It passes SOUTH of the
   * upgrade hangar and the fuel tanks, along the southern strip of the compound's shared
   * hardstanding, and is still abeam the runway when it gets there — which the alternatives are
   * not: the lane between the apron's ring and the compound sits barely 20 units behind the
   * group of flights, and past z = 130 runway 1 has ended.
   *
   * Both ends are derived, and both are guarded below: the clearance comes off the two compound
   * zones' own rings, and the runway end is asserted rather than assumed.
   */
  const compoundReachZ = Math.max(
    zoneEnvelope(AIRPORT_ZONES.servicePad).maxZ,
    zoneEnvelope(AIRPORT_ZONES.fuelFarm).maxZ,
  );
  /** Open ground kept between the road and the compound's southernmost clearance ring. */
  const COMPOUND_CLEARANCE = 4;
  const centreZ = compoundReachZ + COMPOUND_CLEARANCE;

  // The doors look along that road. Because the building sits exactly abeam the runway, the
  // bearing to it is due east EXACTLY — so the grid snap below is not an approximation of the
  // direction, it IS the direction, and the road is a single leg with no corner in it.
  // Square to the grid is what every other structure on this site is.
  const bearing = Math.atan2(RUNWAY_1.centreX - centreX, 0);
  const yaw = Math.round(bearing / (Math.PI / 2)) * (Math.PI / 2);
  /** Unit XZ vector the doors look along. A +Z-authored asset faces (sin yaw, cos yaw). */
  const facing: [number, number] = [Math.sin(yaw), Math.cos(yaw)];

  /** Hard-standing in front of the doors, where the roads meet. */
  const FORECOURT = 8;
  /** Radius of that hard-standing. Exported so Airfield.tsx cannot disagree with the paving. */
  const FORECOURT_RADIUS = 9;

  const along = (distance: number): [number, number, number] => [
    centreX + facing[0] * distance,
    0,
    centreZ + facing[1] * distance,
  ];

  /**
   * The building, its forecourt and the ground they stand on.
   *
   * This is HARDSTANDING, not just a planting exclusion. The reception used to stand on bare
   * belt grass with a 3-unit road and a circle drawn on it, which read as a building dropped
   * on a field next to the company compound's proper slab. Airfield.tsx paves this rectangle
   * for the same reason it paves AERODROME_AREA.
   */
  const footprint: Envelope = {
    minX: centreX - halfX - 4,
    maxX: centreX + halfX + FORECOURT + FORECOURT_RADIUS,
    minZ: centreZ - halfZ - 4,
    maxZ: centreZ + halfZ + 4,
  };

  // An Envelope is invisible to assertZonesDisjoint(), so the derivation has to be right by
  // construction and this is what says so if a neighbour ever moves under it. WORKS_AREA
  // carries the same kind of guard for the same reason — it spent two phases silently
  // degenerate because nothing checked it.
  if (process.env.NODE_ENV !== 'production') {
    for (const id of ZONE_IDS) {
      const box = zoneEnvelope(AIRPORT_ZONES[id]);
      const overlaps =
        footprint.minX < box.maxX &&
        box.minX < footprint.maxX &&
        footprint.minZ < box.maxZ &&
        box.minZ < footprint.maxZ;
      if (overlaps) {
        throw new Error(
          `CLIENT_RECEPTION overlaps zone "${id}". Re-derive it in airportLayout.ts — its ` +
            'x is a margin off the site\'s western edge, its z is the line that clears the ' +
            'compound on a straight run east to the runway.',
        );
      }
    }
    // A direct road is only direct if it reaches the runway and misses everything standing on
    // the way. Move the compound south, grow the fuel farm or shorten runway 1 and these are
    // what say the line has closed up, rather than letting the road run over a hangar.
    if (centreZ > RUNWAY_1.maxZ - 4 || centreZ < RUNWAY_1.minZ) {
      throw new Error(
        `CLIENT_RECEPTION sits at z=${centreZ}, past runway 1's usable length ` +
          `(${RUNWAY_1.minZ}..${RUNWAY_1.maxZ}). The straight road east can no longer reach it.`,
      );
    }
    const apronRearZ =
      AIRPORT_ZONES.gateApron.centre[2] + AIRPORT_ZONES.gateApron.footprint[1] / 2;
    if (centreZ - halfZ < apronRearZ + 20) {
      throw new Error(
        `CLIENT_RECEPTION is only ${(centreZ - halfZ - apronRearZ).toFixed(1)} units behind the ` +
          'group of flights. It is meant to stand well clear of them.',
      );
    }
  }

  return {
    centre: [centreX, 0, centreZ] as [number, number, number],
    /** Y rotation on top of the asset's authored orientation, aiming the doors at the airfield. */
    yaw,
    facing,
    scale,
    /** Post-fit world extent, so the sign and the alcove hang off the real building. */
    width,
    height,
    depth,
    /** World-space half-extents after the turn. */
    halfX,
    halfZ,
    /** Centre of the doorway, on the building's own front face. */
    doorFace: along(depth / 2),
    /**
     * Where the arrival road ends and the airfield road leaves — one junction, squarely in
     * front of the doors, so the reception sits ON the network rather than at the end of a
     * spur.
     */
    forecourt: along(depth / 2 + FORECOURT),
    forecourtRadius: FORECOURT_RADIUS,
    /** Building, forecourt and the paved ground they stand on. */
    footprint,
  } as const;
})();

/**
 * THE ROADS THAT PUT THE RECEPTION ON THE AIRPORT'S NETWORK.
 *
 * A building nobody can reach is scenery. One road runs from its doors DIRECTLY to runway 1 —
 * unbroken, behind the whole airport, with no stop at the operations compound and no detour
 * through the fuel centre — and one link comes down from the group of flights so they are on it
 * too.
 *
 * EVERY LEG IS A SINGLE STRAIGHT RUN ON AN AXIS, and every waypoint is derived — from the
 * building's own door axis, from the runway's own pavement edge and from the apron's own
 * centreline — so no leg can pick up a corner the next time a zone moves. A dogleg here would
 * be the signal that the BUILDING is in the wrong place, not that a road needs another
 * waypoint.
 */
export const RECEPTION_ROUTES = (() => {
  const { forecourt } = CLIENT_RECEPTION;
  const line = forecourt[2];
  const apronEdgeZ =
    AIRPORT_ZONES.gateApron.centre[2] + AIRPORT_ZONES.gateApron.footprint[1] / 2;

  return {
    width: 3.2,
    /**
     * The reception -> RUNWAY 1, direct. One straight run east on the building's own door
     * axis, ending on the runway's western pavement edge. It passes SOUTH of the upgrade
     * hangar and the fuel tanks — clear of both, not calling at either — and crosses Taxiway
     * Alpha on the way, which is what a service road does.
     */
    toRunway: [
      forecourt,
      [RUNWAY_1.centreX - RUNWAY_1.width, 0, line] as [number, number, number],
    ],
    /**
     * Group of flights -> that road. One straight link south on the apron's OWN centreline,
     * meeting it at right angles.
     *
     * It branches off the road rather than starting at the forecourt, because the reception
     * stands at the western end of the ground, past the apron's own column — a link from its
     * doors to the apron would have to turn a corner, and a corner is the thing this whole
     * network is built to avoid.
     */
    fromApron: [
      [AIRPORT_ZONES.gateApron.centre[0], 0, apronEdgeZ] as [number, number, number],
      [AIRPORT_ZONES.gateApron.centre[0], 0, line] as [number, number, number],
    ],
    /**
     * Where those two meet — a PLAIN CROSSING. It was a roundabout carrying a retired
     * airframe as a gate guard; both were removed at the user's request, leaving the two
     * roads simply crossing as a normal taxiway would.
     *
     * Derived from the two roads rather than typed, so the crossing cannot drift: it IS the
     * point where the apron link ends and the runway road passes.
     */
    junction: [AIRPORT_ZONES.gateApron.centre[0], 0, line] as [number, number, number],
  };
})();

/**
 * THE CLIENT'S AIRPORT — where a delivered project actually lands.
 *
 * This is the far end of the product's story: the company aerodrome builds and tests a
 * project, and when it is ready the aircraft flies it to the customer, who receives it.
 * Everything here is DELIBERATELY MINIMAL — a short strip, one stand, one small building and
 * the people meeting the aircraft. All the rich aerodrome machinery stays on the COMPANY
 * side, because the contrast is the point: this must read as the customer's small airport,
 * clearly subordinate to the aerodrome that built the thing.
 *
 * AN ENVELOPE AND CONSTANTS, NOT A Zone — deliberately, for the same reason WORKS_AREA is.
 * A Zone carries a camera approach and a clearance ring and it feeds CONTENT_BOUNDS, which
 * the establishing shot and the portfolio framing are both fitted to. Making this a ZoneId
 * would drag the overview far south to frame a site the establishing shot is not about.
 *
 * It lies SOUTH of runway 1's departure end and off to the west — the plan drawing's
 * bottom-left "Airport" block. The strip runs along Z like the company's runways, so the
 * aircraft rolls south off runway 1, climbs, cruises, eases west, descends and lands still
 * pointing the same way; only the lateral offset is flown out, during the descent.
 */
export const CLIENT_AIRPORT = {
  /** The landing strip: 46 units (~410 m), a fraction of the company runway's 260. */
  strip: {
    centreX: -70,
    minZ: 250,
    maxZ: 296,
    width: 3.2,
  },
  /** The single stand the aircraft taxis onto and stops on. */
  stand: [-52, 0, 282] as [number, number, number],
  /**
   * Hardstanding under the onward leg's teardrop turnaround at the northern threshold —
   * the backtracking aircraft swings east of the centreline there, and wheels on bare
   * grass read as a bug. ClientAirport draws it and PAVED_STRIPS excludes planting from
   * the same numbers, so paving and exclusion cannot drift.
   */
  turnPad: { centre: [-69, 0, 252.5] as [number, number, number], radius: 5 },
  /** Parked heading — the hull faces west across the stand, clear of the strip. */
  standHeading: Math.PI,
  /** One small building, the only structure on the site. */
  terminalBlock: {
    centre: [-45, 0, 282] as [number, number, number],
    size: [3, 2.6, 7] as [number, number, number],
  },
  /**
   * Level ground + planting exclusion. terrainSurface.ts flattens inside this exactly as it
   * flattens inside CONTENT_BOUNDS, so the strip and pad are not laid over procedural relief.
   */
  bounds: { minX: -100, maxX: -20, minZ: 236, maxZ: 310 } as Envelope,
  /** Where the camera settles to watch the arrival, roll-out, taxi-in and hand-over. */
  cameraArrival: {
    position: [-30, 9, 264] as [number, number, number],
    lookAt: [-52, 1.2, 282] as [number, number, number],
    fov: 40,
  },
} as const;

/**
 * THE CREW WALK — terminal to the group of flights.
 *
 * The company's people arrive in the terminal and then go to the aircraft they are building.
 * That journey used to be a queue pointing INTO the building, which told the story backwards:
 * the terminal is where the company is, and the work is out on the apron. So the crowd now
 * comes OUT of the terminal doors and walks this route to the gate apron.
 *
 * Waypoints run from the terminal forecourt to the apron's northern edge, derived from the
 * two zones so the path follows either of them if it moves. It crosses the service road and
 * the gate exit lane, which is what a crew walkway does; it is paint and pavement, not a
 * taxiway, so nothing asserts against it.
 */
export const CREW_WALK = (() => {
  const terminal = AIRPORT_ZONES.checkIn.centre;
  const apron = AIRPORT_ZONES.gateApron.centre;
  const forecourtZ = terminal[2] + TERMINAL_FOOTPRINT.frontFaceZ + 6;
  const apronEdgeZ = apron[2] - AIRPORT_ZONES.gateApron.footprint[1] / 2;
  // Muster point on the forecourt, where the lanes out of the five doors converge.
  const musterX = terminal[0] + 6;
  return {
    width: 3.4,
    muster: [musterX, 0, forecourtZ] as [number, number, number],
    /** Corners of the walk, muster -> apron. Fillets are the renderer's business. */
    waypoints: [
      [musterX, 0, forecourtZ] as [number, number, number],
      [musterX, 0, forecourtZ + 18] as [number, number, number],
      [apron[0] - 14, 0, forecourtZ + 30] as [number, number, number],
      [apron[0] - 14, 0, apronEdgeZ + 4] as [number, number, number],
    ],
  };
})();

/**
 * The company compound -> the single-flight stand.
 *
 * One straight run north on the stand's own column, which is why the compound sits where it
 * does. The site plan runs the aerodrome's line up to the single-flight circle, and the circle
 * is what carries on to the runways.
 *
 * It lives here rather than inline in Airfield.tsx because two files now need the same numbers:
 * the paving that draws it and the street lighting that lines it. If two files need the same
 * number it belongs in the layout module.
 */
export const COMPOUND_TO_STAND: [number, number, number][] = [
  [AIRPORT_ZONES.heroStand.centre[0], 0, AERODROME_AREA.minZ],
  [
    AIRPORT_ZONES.heroStand.centre[0],
    0,
    AIRPORT_ZONES.heroStand.centre[2] + Math.min(...AIRPORT_ZONES.heroStand.footprint) / 2,
  ],
];

/**
 * Small envelopes stepped along each leg of a route, so a diagonal road excludes planting
 * along the road rather than across its whole bounding rectangle.
 */
function pavingAlong(routes: [number, number, number][][], width: number): Envelope[] {
  const half = width * 0.75;
  const out: Envelope[] = [];
  for (const route of routes) {
    for (let i = 0; i < route.length - 1; i += 1) {
      const [ax, , az] = route[i];
      const [bx, , bz] = route[i + 1];
      // An axis-aligned leg IS a rectangle, so one exact envelope covers it. Only a diagonal
      // needs stepping — and its bounding box would strip the grass from the whole rectangle
      // the diagonal spans, which is the case this helper exists for.
      if (Math.abs(bx - ax) < 1e-9 || Math.abs(bz - az) < 1e-9) {
        out.push({
          minX: Math.min(ax, bx) - half,
          maxX: Math.max(ax, bx) + half,
          minZ: Math.min(az, bz) - half,
          maxZ: Math.max(az, bz) + half,
        });
        continue;
      }
      const length = Math.hypot(bx - ax, bz - az);
      const steps = Math.max(1, Math.ceil(length / half));
      for (let step = 0; step <= steps; step += 1) {
        const t = step / steps;
        const x = ax + (bx - ax) * t;
        const z = az + (bz - az) * t;
        out.push({ minX: x - half, maxX: x + half, minZ: z - half, maxZ: z + half });
      }
    }
  }
  return out;
}

/** Paved strips a tree may never stand on. */
export const PAVED_STRIPS: Envelope[] = [
  ...RUNWAYS.map((runway) => ({
    minX: runway.centreX - runway.width,
    maxX: runway.centreX + runway.width,
    minZ: runway.minZ - 6,
    maxZ: runway.maxZ + 6,
  })),
  // The client's strip and stand, so the vegetation seeder does not plant a treeline across
  // the runway a delivery lands on.
  {
    minX: CLIENT_AIRPORT.strip.centreX - CLIENT_AIRPORT.strip.width,
    maxX: CLIENT_AIRPORT.strip.centreX + CLIENT_AIRPORT.strip.width,
    minZ: CLIENT_AIRPORT.strip.minZ - 6,
    maxZ: CLIENT_AIRPORT.strip.maxZ + 6,
  },
  { minX: CLIENT_AIRPORT.stand[0] - 12, maxX: CLIENT_AIRPORT.stand[0] + 12, minZ: CLIENT_AIRPORT.stand[2] - 12, maxZ: CLIENT_AIRPORT.stand[2] + 12 },
  {
    minX: CLIENT_AIRPORT.turnPad.centre[0] - CLIENT_AIRPORT.turnPad.radius,
    maxX: CLIENT_AIRPORT.turnPad.centre[0] + CLIENT_AIRPORT.turnPad.radius,
    minZ: CLIENT_AIRPORT.turnPad.centre[2] - CLIENT_AIRPORT.turnPad.radius,
    maxZ: CLIENT_AIRPORT.turnPad.centre[2] + CLIENT_AIRPORT.turnPad.radius,
  },
  { minX: TAXIWAY_ALPHA.centreX - 4, maxX: TAXIWAY_ALPHA.centreX + 4, minZ: TAXIWAY_ALPHA.minZ - 6, maxZ: TAXIWAY_ALPHA.maxZ + 6 },
  { minX: SERVICE_ROAD.minX - 4, maxX: SERVICE_ROAD.maxX + 4, minZ: SERVICE_ROAD.centreZ - 3, maxZ: SERVICE_ROAD.centreZ + 3 },
  // The works compound is hardstanding — without this entry the service-road tree band
  // plants maples straight across it.
  WORKS_AREA,
  // Same for the company's operations compound.
  AERODROME_AREA,
  // The reception building and its forecourt. REQUIRED, not cosmetic: trees can never plant
  // inside CONTENT_BOUNDS + LEVEL_MARGIN, but GRASS is scattered over GREEN_BELT_BOUNDS and
  // tested only against PAVED_STRIPS and HARDSTANDING — so without this entry roughly three
  // dozen tufts grow straight through the building's floor.
  CLIENT_RECEPTION.footprint,
  // The two roads serving it, so the grass seeder does not scatter tufts down the middle of
  // a paved road.
  //
  // Sampled along each leg rather than taken as the route's bounding box. Both legs are axial
  // today, so pavingAlong returns one exact rectangle each — but CREW_WALK's own bbox entry
  // gets away with a box only because its legs are NEARLY axis-aligned, and the box around a
  // diagonal here would strip the grass from a 28 x 50 rectangle of open field to pave a
  // 3-unit road across it. The helper makes that a choice rather than luck.
  ...pavingAlong([RECEPTION_ROUTES.fromApron, RECEPTION_ROUTES.toRunway], RECEPTION_ROUTES.width),
  // The crew walk, so the tree band does not plant across the path people use.
  {
    minX: Math.min(...CREW_WALK.waypoints.map((p) => p[0])) - CREW_WALK.width,
    maxX: Math.max(...CREW_WALK.waypoints.map((p) => p[0])) + CREW_WALK.width,
    minZ: Math.min(...CREW_WALK.waypoints.map((p) => p[2])) - CREW_WALK.width,
    maxZ: Math.max(...CREW_WALK.waypoints.map((p) => p[2])) + CREW_WALK.width,
  },
];

/** Centre of the BUILT airport — what the camera, key light and atmosphere all key off. */
export const SITE_CENTRE: [number, number, number] = [
  (CONTENT_BOUNDS.minX + CONTENT_BOUNDS.maxX) / 2,
  0,
  (CONTENT_BOUNDS.minZ + CONTENT_BOUNDS.maxZ) / 2,
];

export const CONTENT_WIDTH = CONTENT_BOUNDS.maxX - CONTENT_BOUNDS.minX;
export const CONTENT_DEPTH = CONTENT_BOUNDS.maxZ - CONTENT_BOUNDS.minZ;
export const SITE_WIDTH = SITE_BOUNDS.maxX - SITE_BOUNDS.minX;
export const SITE_DEPTH = SITE_BOUNDS.maxZ - SITE_BOUNDS.minZ;

/**
 * Shared elevated via-point for non-adjacent step jumps. At 48 units a straight camera
 * line between any two steps was forgivable; across ~270 units a jump from step 2 to
 * step 8 either clips through the terminal or reads as a teleport, so CameraDirector
 * routes long jumps through here.
 */
/**
 * The establishing shot. Every number below was DERIVED rather than nudged, because a shot
 * that has to hold seven components inside a frame the dashboard chrome is eating three
 * edges of cannot be found by eye at one frame per second.
 *
 * It was re-derived when the airfield rotated to run north-south. The site used to be a wide
 * shallow strip (335 x 168) where WIDTH bound the standoff at every elevation; it is now
 * very nearly square (277 x 278), so depth binds instead and the old pose cropped the
 * southern corners clean off the bottom of the frame while burying the service pad and fuel
 * farm under the progress strip.
 *
 * These values come from `scripts/verify/_framing_search.ts`, which projects every zone
 * centre and all four site corners through a real PerspectiveCamera across a grid of
 * candidate poses and keeps the one with the largest frame area that crops nothing and
 * leaves no zone under the chrome. Verify a framing that way BEFORE spending screenshot
 * cycles on it — a settle costs two minutes here, a projection costs milliseconds.
 *
 * The search requires real MARGIN (corners inside 0.08..0.92), not merely "inside the
 * frame". A pose tuned to the frame edge looked correct in the probe and still clipped when
 * rendered, because the live canvas carries the opening swoop and the viewer's own zoom on
 * top of this pose. 66% frame area with margin beats 90% without it.
 */
const OVERVIEW_DISTANCE = 260;
/** Height as a fraction of the ground-plane offset's length — tan(40 deg) at this standoff. */
const OVERVIEW_HEIGHT_FACTOR = 0.85;

export const OVERVIEW_POSE = {
  // The x offset stays small: a larger one swings the eye over the runways and looms them in
  // the foreground while the terminal shrinks into the far corner.
  position: [
    SITE_CENTRE[0] + OVERVIEW_DISTANCE * 0.06,
    OVERVIEW_DISTANCE * OVERVIEW_HEIGHT_FACTOR,
    SITE_CENTRE[2] + OVERVIEW_DISTANCE * 0.86,
  ] as [number, number, number],
  // Aimed SOUTH of the content centroid, which biases the airport up in frame — into the
  // band the chrome leaves free (the top bar takes 48px, the progress strip the bottom
  // ~150). Note the sign: aiming NEARER the camera pushes distant geometry UP the frame.
  // Moving the LOOK-AT rather than the camera keeps the authored approach angle, the same
  // trick the step keyframes use via offsetLookAt.
  lookAt: [SITE_CENTRE[0], 0, SITE_CENTRE[2] + 50] as [number, number, number],
  fov: 50,
};

export const CAMERA_FAR = 900;
/** Nothing ever gets closer than MIN_CAMERA_HEIGHT (0.8), so this keeps the depth ratio sane. */
export const CAMERA_NEAR = 0.5;

export function zoneCentre(id: ZoneId): [number, number, number] {
  return AIRPORT_ZONES[id].centre;
}

// ---------------------------------------------------------------------------
// Where the selected aircraft physically stands, per step
// ---------------------------------------------------------------------------

/**
 * Steps 4 and 5. The highlighted project is towed out of the fleet onto its own pad, so
 * the signature interaction happens somewhere singular rather than in the middle of a
 * row of identical aircraft.
 */
export const HERO_STAND_POSITION: [number, number, number] = [...AIRPORT_ZONES.heroStand.centre];

/** Step 8. The aircraft taxis here to be refuelled and worked on. */
export const SERVICE_STAND_POSITION: [number, number, number] = [
  AIRPORT_ZONES.servicePad.centre[0],
  0,
  AIRPORT_ZONES.servicePad.centre[2] - 10,
];

/** The hangar itself sits at the back of the service pad, opening onto that stand. */
export const SERVICE_HANGAR_POSITION: [number, number, number] = [
  AIRPORT_ZONES.servicePad.centre[0],
  0,
  AIRPORT_ZONES.servicePad.centre[2] + 4,
];

/** Aircraft on the hero and service stands face the same way parked aircraft do. */
export const FEATURE_STAND_HEADING = Math.PI / 2;
