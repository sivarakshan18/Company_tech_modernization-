import type { CurvePath, Vector3 } from 'three';

import { departureCeiling, getReadiness } from '@/lib/hud/readiness';
import { getDepartureRoute, getDestinationPosition } from '@/lib/three/departureLayout';
import type { Flight } from '@/types';
import type { ReadinessLevel } from '@/types';

// The Portfolio view — every project in the air at once.
//
// The whole point is that POSITION IS THE PROGRESS BAR: a viewer scanning the airfield reads
// which deliveries are nearly home and which have barely left, without reading a number.
// That works because a project's route LENGTH already encodes its completion (see
// journeyFraction in departureLayout) — so "far along its own route" and "far from the
// airport" are the same thing, and progress is never encoded twice.
//
// Readiness is obeyed physically here exactly as it is in step 9, and for the same reason:
// a Hold project that flew anyway would say the tower's decision does not matter.
//
//   ready / cleared -> airborne, cruising toward its own destination
//   review          -> queued on Taxiway Alpha behind the hold-short, waiting on the tower
//   hold            -> still on its stand

/** Spacing between review aircraft queued along Alpha, in path-length units. */
const QUEUE_SPACING = 14;
/** How much of the airborne leg a cruising aircraft has flown. Not 1: at exactly 1 it sits
 *  inside the destination marker; just short of it reads as still arriving. */
const CRUISE_OF_AIRBORNE_LEG = 0.9;

export interface PortfolioPose {
  flightId: string;
  position: Vector3;
  /** This flight's own route. Held so the per-frame sampler reuses it rather than
   *  rebuilding a CurvePath every tick. */
  route: CurvePath<Vector3>;
  /** Radians about Y for a +X-forward hull. Never via Object3D.lookAt — see CLAUDE.md. */
  yaw: number;
  pitch: number;
  readiness: ReadinessLevel;
  airborne: boolean;
  /** 0..1 along this flight's own route — also written to the store as `taxiT`. */
  progress: number;
}

function startPositionOf(flight: Flight): [number, number, number] {
  const [x, , z] = flight.parkingSlotPosition;
  return [x, 0.02, z];
}

/**
 * Where every project sits when the whole portfolio is shown at once.
 *
 * Returns one pose per flight. Pure maths — no store writes, no per-frame allocation beyond
 * the poses themselves, so the caller can rebuild it whenever the data changes and simply
 * sample along each route in its single useFrame.
 */
export function computePortfolioPoses(
  flights: Flight[],
  clearances: Record<string, boolean>,
): PortfolioPose[] {
  let queueIndex = 0;

  return flights.map((flight) => {
    const readiness = getReadiness(flight);
    const cleared = Boolean(clearances[flight.id]);
    const start = startPositionOf(flight);
    const destination = getDestinationPosition(flight.id, flight.progressPct);
    const route = getDepartureRoute(start, destination, 'gate');

    // The same gate every other step uses. Shared so the handoff into and out of this view
    // is invisible rather than a jump.
    const ceiling = departureCeiling(readiness, cleared, route.holdShortProgress);

    let progress: number;
    if (ceiling <= 0) {
      progress = 0;
    } else if (ceiling < 1) {
      // Review: hold short, and stack the queue backwards along Alpha so two waiting
      // projects never occupy the same metre of taxiway.
      const backoff = (queueIndex * QUEUE_SPACING) / Math.max(route.path.getLength(), 1);
      queueIndex += 1;
      progress = Math.max(0, ceiling - backoff);
    } else {
      // Cleared to fly: airborne, most of the way along its own climb-out.
      //
      // Deliberately NOT scaled by progressPct again — the route's own LENGTH is already a
      // function of it (a 30% project's destination is 90 units out, a 95% project's is 220),
      // so every cleared aircraft sits near the end of its route and the resulting spread
      // across the sky IS the portfolio's progress spread. Scaling here too would square the
      // encoding and bunch everything back over the runway.
      progress = route.rotateProgress + (1 - route.rotateProgress) * CRUISE_OF_AIRBORNE_LEG;
    }

    const position = route.path.getPointAt(clamp01(progress));
    const tangent = route.path.getTangentAt(clamp01(progress)).normalize();

    return {
      flightId: flight.id,
      position,
      route: route.path,
      // +X-forward hull: yaw from the tangent's x/z, pitch from its y. Object3D.lookAt aims
      // +Z and would fly the aircraft wing-first (CLAUDE.md).
      yaw: Math.atan2(-tangent.z, tangent.x),
      pitch: Math.asin(clamp(tangent.y, -1, 1)),
      readiness: readiness.level,
      airborne: ceiling >= 1,
      progress,
    };
  });
}

function clamp01(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

function clamp(value: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}
