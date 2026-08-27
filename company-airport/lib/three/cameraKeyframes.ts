import {
  AIRPORT_ZONES,
  CONTENT_BOUNDS,
  HERO_STAND_POSITION,
  OVERVIEW_POSE,
  RUNWAY,
  SERVICE_STAND_POSITION,
  SITE_CENTRE,
  type ZoneId,
} from '@/lib/three/airportLayout';
import {
  destinationStandPose,
  getDestinationPosition,
  resolveDepartureStart,
} from '@/lib/three/departureLayout';
import { computePortfolioPoses } from '@/lib/three/portfolioLayout';
import { gateApronFootprint } from '@/lib/three/gateLayout';
import { SceneStep } from '@/store';
import type { Flight } from '@/types';

// Camera framing per step. Scene authoring, not business state, so these are constants by
// design — but they are now DERIVED from lib/three/airportLayout.ts rather than being
// hand-typed world coordinates. Every literal in the old version was authored against a
// 48-unit site; on a 456-unit one they all pointed at open ground, and step 6's pointed at
// nothing at all.

export interface CameraTarget {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  duration: number;
  ease: string;
}

/**
 * Which zone each step is about. Drives the authored framing below and the zone-fitted
 * shadow camera in components/experience/ShadowFocus.tsx — one directional light cannot
 * hold usable shadow resolution over the whole site, so it follows the active zone.
 *
 * `null` means "not about one place": step 1 takes in the whole site and step 9 follows a
 * moving aircraft down the runway.
 */
export const STEP_FOCUS_ZONE: Record<SceneStep, ZoneId | null> = {
  [SceneStep.OpenAirport]: null,
  [SceneStep.CheckIn]: 'checkIn',
  [SceneStep.OurFlights]: 'gateApron',
  [SceneStep.SelectFlight]: 'heroStand',
  [SceneStep.FlightBreakdown]: 'heroStand',
  [SceneStep.DepartureBoard]: 'departureBoard',
  [SceneStep.ControlTower]: 'controlTower',
  [SceneStep.Optimization]: 'servicePad',
  [SceneStep.TakeoffDestination]: null,
  // The portfolio takes in the whole site AND the destination field beyond it, so no single
  // zone can hold the shadow frustum — same reason as steps 1 and 9.
  [SceneStep.Portfolio]: null,
};

const EASE = 'power2.inOut';

function fromZone(id: ZoneId, fov: number, duration: number, lookAtHeight = 1): CameraTarget {
  const zone = AIRPORT_ZONES[id];
  const [cx, , cz] = zone.centre;
  const [ax, ay, az] = zone.approach;
  return {
    position: [cx + ax, ay, cz + az],
    lookAt: [cx, lookAtHeight, cz],
    fov,
    duration,
    ease: EASE,
  };
}

/**
 * Slides the look-at across the ground plane. +x is very close to screen-right for every
 * approach authored here and +z is very close to screen-up, so this is how a step nudges its
 * subject out from behind its own HUD panel without disturbing the zone's approach angle.
 */
function offsetLookAt(target: CameraTarget, dx: number, dz = 0): CameraTarget {
  return { ...target, lookAt: [target.lookAt[0] + dx, target.lookAt[1], target.lookAt[2] + dz] };
}

export const CAMERA_KEYFRAMES: Record<SceneStep, CameraTarget> = {
  // Step 1. High three-quarter establishing shot framing the entire site — runway,
  // both aprons, the tower and the service area in one readable image.
  [SceneStep.OpenAirport]: {
    position: OVERVIEW_POSE.position,
    lookAt: OVERVIEW_POSE.lookAt,
    fov: OVERVIEW_POSE.fov,
    duration: 2.6,
    ease: EASE,
  },
  // Same treatment as step 6, for the same reason: the subject of check-in is the QUEUE,
  // which stands on the concourse a dozen units nearer the camera than the zone centre. A
  // centred framing left it sitting on the bottom edge with half the frame given to roof,
  // and the terminal roster panel covered its left end.
  [SceneStep.CheckIn]: offsetLookAt(fromZone('checkIn', 44, 1.8, 9), -6, 17),
  // Step 3's distance is computed from the fleet size at resolve time — see
  // resolveCameraTarget. This entry is the no-data fallback.
  [SceneStep.OurFlights]: fromZone('gateApron', 48, 2.0),
  [SceneStep.SelectFlight]: fromZone('heroStand', 38, 1.6, 1.5),
  [SceneStep.FlightBreakdown]: fromZone('heroStand', 40, 1.8, 2),
  // Step 6 frames the board itself, level and square, because the board IS the interface for
  // this step — its rows carry the live project data and are clickable. The look-at height
  // matches the centre of the live face rather than the structure's base.
  //
  // THE OFFSET'S SIGN IS THE OPPOSITE OF WHAT IT WAS, and the old one was a leftover. It
  // read -4.5 to "clear the left rail where the contextual panel opens" — but Phase 28
  // deleted ProjectContextPanel, and a picked row now opens the 340px RIGHT panel. A
  // negative dx slides the board RIGHT, so the offset was pushing the board under the very
  // panel it was supposed to dodge, and off the right edge of the viewport with it. Positive
  // dx aims the camera to the right of the board, which puts the board left of centre in the
  // frame, clear of the panel and clear of nothing on the other side but the 62px rail.
  [SceneStep.DepartureBoard]: offsetLookAt(fromZone('departureBoard', 38, 1.8, 7.5), 2.8),
  [SceneStep.ControlTower]: fromZone('controlTower', 44, 2.2, 7),
  // Step 8 frames the AIRCRAFT on the service stand, not the middle of the pad. Framing
  // the zone centre put the camera on the far side of the hangar looking at its back wall,
  // with the aircraft hidden behind it — the hangar's mouth faces -Z, toward the stand, so
  // the only useful vantage is from that side too.
  [SceneStep.Optimization]: {
    position: [
      SERVICE_STAND_POSITION[0] + 26,
      14,
      SERVICE_STAND_POSITION[2] - 22,
    ],
    lookAt: [SERVICE_STAND_POSITION[0], 3, SERVICE_STAND_POSITION[2] + 4],
    fov: 42,
    duration: 1.8,
    ease: EASE,
  },
  // Step 9 hands over to CameraDirector's per-frame chase as soon as this arrival tween
  // lands; see resolveCameraTarget for where it puts the camera.
  [SceneStep.TakeoffDestination]: {
    position: [HERO_STAND_POSITION[0] - 4, 6, HERO_STAND_POSITION[2] + 14],
    lookAt: [HERO_STAND_POSITION[0], 1.5, HERO_STAND_POSITION[2]],
    fov: 44,
    duration: 2.0,
    ease: EASE,
  },
  // The portfolio looks SOUTH ALONG THE DEPARTURE AXIS from a high vantage north of the
  // site, rather than down onto the airport from above. Departures roll south and the
  // destinations recede along +z, so this is the one angle that holds the airport in the
  // foreground and the whole spread of in-flight projects beyond it in the same frame; a
  // plan view would need several hundred more units of standoff and push the far arrivals
  // past the far plane.
  //
  // Framed on the WHOLE journey field, which is far deeper than the airport: the site runs
  // z -145..133 but destinations reach past z = 350, so the subject is ~500 units deep.
  [SceneStep.Portfolio]: {
    // Eye and look-at sit at similar x on purpose: the view axis then runs almost straight
    // down +z, which is the departure axis, so the airport and the destination field beyond
    // it stack along the frame's long dimension instead of one being pushed into a corner.
    position: [RUNWAY.centreX - 55, 135, SITE_CENTRE[2] - 190],
    lookAt: [RUNWAY.centreX - 8, 18, 150],
    fov: 56,
    duration: 2.4,
    ease: EASE,
  },
};

// Step 5 orbits the exploded aircraft rather than sitting still. Sized for the hero
// aircraft at HERO_SCALE with its tech parts fully separated (~18 units across), so the
// whole breakdown stays in frame through a full revolution.
export const FLIGHT_BREAKDOWN_ORBIT_RADIUS = 30;
export const FLIGHT_BREAKDOWN_ORBIT_HEIGHT = 14;
export const FLIGHT_BREAKDOWN_ORBIT_ANGULAR_SPEED = 0.15; // radians/sec

/** Unit direction the step-3 camera looks from — a high three-quarter over the apron. */
const APRON_VIEW_DIRECTION: [number, number, number] = [0.3, 0.58, 0.76];
/** Vertical half-angle of the step-3 fov, precomputed. */
const APRON_HALF_FOV = ((48 / 2) * Math.PI) / 180;
/** Margin past the outermost stand so piers and jet bridges stay inside the frame. */
const APRON_FRAME_MARGIN = 6;

/** Breathing room past the furthest destination, so arrivals are not glued to the edge. */
const PORTFOLIO_FRAME_MARGIN = 40;
const PORTFOLIO_HALF_FOV = ((56 / 2) * Math.PI) / 180;
/** Assumed viewport aspect for the fit. Conservative — a narrower window crops slightly
 *  rather than a wider one leaving dead space on every side. */
const PORTFOLIO_ASPECT = 1.6;
/**
 * Fraction of the fitted distance actually used. Below 1 the apron overfills the frame
 * slightly, which is what "our flights" wants — at 1.15 a four-project fleet sat as four
 * specks in the middle of a mostly empty screen.
 */
const APRON_FRAME_FILL = 0.92;

/**
 * Step 3's framing scales with the fleet.
 *
 * The apron is sized to the number of projects (lib/three/gateLayout.ts), so a fixed eye
 * point would either crop a large fleet or leave four aircraft as specks on a huge
 * concrete field. Fitting the camera to the actual apron keeps the "our flights" shot
 * reading the same at any project count.
 */
function apronTarget(fleetSize: number): CameraTarget {
  const zone = AIRPORT_ZONES.gateApron;
  const [width, depth] = gateApronFootprint(fleetSize);
  const radius = Math.hypot(width + APRON_FRAME_MARGIN, depth + APRON_FRAME_MARGIN) / 2;
  const distance = (radius / Math.tan(APRON_HALF_FOV)) * APRON_FRAME_FILL;
  const [dx, dy, dz] = APRON_VIEW_DIRECTION;
  return {
    position: [zone.centre[0] + dx * distance, dy * distance, zone.centre[2] + dz * distance],
    lookAt: [zone.centre[0], 1, zone.centre[2]],
    fov: 48,
    duration: 2.0,
    ease: EASE,
  };
}

/**
 * Frames the portfolio on what is ACTUALLY out there.
 *
 * The occupied field depends entirely on the data — how many projects exist, how far along
 * each is, and how many the tower has cleared to fly — so a fixed keyframe either crops the
 * far arrivals or leaves most of the frame empty when everything is still on the ground.
 * This is the same reasoning that makes step 3's distance a function of fleet size.
 */
function portfolioTarget(flights: Flight[], clearances: Record<string, boolean>): CameraTarget {
  const base = CAMERA_KEYFRAMES[SceneStep.Portfolio];
  if (flights.length === 0) return base;

  // Fit to where the aircraft ACTUALLY ARE, not to where they are all headed.
  //
  // Including every destination framed the full 540-unit journey field even when three of
  // four projects were still on their stands, so the airport shrank into a corner of a
  // mostly empty sky. A destination only earns space in the frame once something is flying
  // to it — which is exactly the readiness rule the rest of the view obeys.
  let minX = CONTENT_BOUNDS.minX;
  let maxX = CONTENT_BOUNDS.maxX;
  let minZ = CONTENT_BOUNDS.minZ;
  let maxZ = CONTENT_BOUNDS.maxZ;
  let maxY = 0;
  for (const pose of computePortfolioPoses(flights, clearances)) {
    minX = Math.min(minX, pose.position.x);
    maxX = Math.max(maxX, pose.position.x);
    minZ = Math.min(minZ, pose.position.z);
    maxZ = Math.max(maxZ, pose.position.z);
    maxY = Math.max(maxY, pose.position.y);
    if (!pose.airborne) continue;
    const flight = flights.find((entry) => entry.id === pose.flightId);
    if (!flight) continue;
    const [x, y, z] = getDestinationPosition(flight.id, flight.progressPct);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
    maxY = Math.max(maxY, y);
  }

  const centreX = (minX + maxX) / 2;
  const centreZ = (minZ + maxZ) / 2;
  const halfWidth = (maxX - minX) / 2 + PORTFOLIO_FRAME_MARGIN;
  const halfDepth = (maxZ - minZ) / 2 + PORTFOLIO_FRAME_MARGIN;

  // Fit width against the HORIZONTAL fov and depth against the vertical one, then take
  // whichever needs more room. Measuring the width against the vertical fov (the obvious
  // shortcut) over-pulls by the aspect ratio — about 58% on a 16:10 viewport — which is
  // what left the airport as a small dark patch in a mostly empty frame.
  const extent = Math.max(halfWidth, halfDepth);
  const distance = Math.max(
    halfWidth / (Math.tan(PORTFOLIO_HALF_FOV) * PORTFOLIO_ASPECT),
    halfDepth / Math.tan(PORTFOLIO_HALF_FOV),
  );

  return {
    ...base,
    // East of the field and above it, looking WEST along the departure axis: destinations
    // recede along -x, so this is the one angle that stacks airport and arrivals along the
    // frame's long dimension instead of pushing one into a corner.
    position: [centreX + distance * 0.82, maxY + distance * 0.42, centreZ - distance * 0.16],
    lookAt: [centreX - extent * 0.12, maxY * 0.45, centreZ + extent * 0.05],
  };
}

/**
 * Where the camera settles to watch the aircraft stop at the project's final destination —
 * the destination's own twin of CLIENT_AIRPORT.cameraArrival, DERIVED rather than constant
 * because the destination is hash-placed per project.
 *
 * Behind and beside the settled aircraft, looking along its own approach direction. Shared
 * by CameraDirector's leg-2 arrival blend and resolveCameraTarget's already-delivered
 * branch — two camera consumers, one pose, so the live settle and the reopen agree.
 */
export function destinationArrivalCamera(flightId: string): {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
} {
  const stand = destinationStandPose(flightId);
  // yaw = atan2(-dir.z, dir.x) for a +X-forward hull, so the approach direction is:
  const dirX = Math.cos(stand.yaw);
  const dirZ = -Math.sin(stand.yaw);
  const [x, , z] = stand.position;
  // y 14, not lower: the arrival ring is a ground ellipse, and below ~20 degrees of
  // elevation it forshortens behind the hull — on the low tier (no bloom to lift it) the
  // arrival then reads as an aircraft on bare ground. The extra height also keeps the
  // skyline a backdrop instead of a wall.
  return {
    position: [x - dirX * 34 - dirZ * 10, 14, z - dirZ * 34 + dirX * 10],
    lookAt: [x, 1.0, z],
    fov: 40,
  };
}

export function resolveCameraTarget(
  step: SceneStep,
  selectedFlight: Flight | null,
  fleetSize = 0,
  /** Every project, for the portfolio framing. Omitted elsewhere. */
  flights: Flight[] = [],
  /** Session clearances — they decide which projects are airborne, and so what must fit. */
  clearances: Record<string, boolean> = {},
  /** Decides where a departure begins, and so where step 9's arrival tween must land. */
  previousStep: SceneStep | null = null,
  /** Flights already delivered this session — step 9 opens on the client's stand for those. */
  arrivedFlights: Record<string, boolean> = {},
  /** The one delivered flight the user has asked to see flown again, if any. */
  replayFlightId: string | null = null,
): CameraTarget {
  if (step === SceneStep.OurFlights && fleetSize > 0) {
    return apronTarget(fleetSize);
  }

  if (step === SceneStep.Portfolio) {
    return portfolioTarget(flights, clearances);
  }

  if (step === SceneStep.TakeoffDestination && selectedFlight) {
    // ALREADY DELIVERED: the aircraft is standing at the project's DESTINATION, not at a
    // gate waiting to leave. Tween straight to the destination arrival pose, which is where
    // ExplodedAircraft parks it — otherwise the camera flies to an empty stand on the wrong
    // side of the map and the chase never picks up, because there is no departure left to run.
    // ...unless the user has asked to watch it again, in which case the camera must go back
    // to the stand and pick up the chase, exactly as it does for a first delivery.
    if (
      (arrivedFlights[selectedFlight.id] || selectedFlight.status === 'Arrived') &&
      selectedFlight.id !== replayFlightId
    ) {
      const arrival = destinationArrivalCamera(selectedFlight.id);
      return {
        position: arrival.position,
        lookAt: arrival.lookAt,
        fov: arrival.fov,
        duration: 2.2,
        ease: EASE,
      };
    }
    // Land the arrival tween just behind and above the aircraft on the stand it will
    // actually push back from, which is where CameraDirector's per-frame chase picks up —
    // otherwise the handover from GSAP to the chase is a visible jump. A flight launched
    // from the departure board starts at its GATE, so hard-coding the service stand here
    // would tween the camera to the wrong end of the airfield.
    const [x, , z] = resolveDepartureStart(previousStep, selectedFlight).startPos;
    return {
      position: [x + 6, 6, z + 14],
      lookAt: [x, 1.5, z],
      fov: 44,
      duration: 1.8,
      ease: EASE,
    };
  }

  return CAMERA_KEYFRAMES[step];
}

/** Where step 5's orbit and steps 4/8's framing centre — the aircraft, not its old gate. */
export function featureStandFor(step: SceneStep): [number, number, number] {
  return step === SceneStep.Optimization || step === SceneStep.TakeoffDestination
    ? SERVICE_STAND_POSITION
    : HERO_STAND_POSITION;
}

export { SITE_CENTRE };
