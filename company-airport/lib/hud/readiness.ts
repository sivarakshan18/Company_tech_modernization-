import { PALETTE } from '@/lib/three/palette';
import type { Flight, Readiness, ReadinessLevel } from '@/types';

// Departure readiness — the Control Tower's actual job.
//
// The tower does not just watch flights; it decides which technology projects are allowed to
// move forward. The DECISION itself lives in the data layer
// (lib/data/derive/readiness.ts), because more than one consumer needs the same answer: this
// 3D experience and the CSV exports. Re-deriving it here would be a second implementation
// free to drift from the one the reports quote.
//
// What stays here is everything the derivation cannot know: the colour language, and how far
// along the departure route each level is physically allowed to get.
//
// The three levels map onto the existing STATUS colour family (not the identity family):
// readiness IS a status, so it is allowed to spend emerald/amber/coral.

export type { Readiness, ReadinessLevel };

export const READINESS_LABEL: Record<ReadinessLevel, string> = {
  ready: 'Ready',
  review: 'Review',
  hold: 'Hold',
};

export const READINESS_COLOR: Record<ReadinessLevel, string> = {
  ready: PALETTE.emerald,
  review: PALETTE.amber,
  hold: PALETTE.coral,
};

export const READINESS_SUMMARY: Record<ReadinessLevel, string> = {
  ready: 'Cleared for departure',
  review: 'Awaiting Control Tower clearance',
  hold: 'Held — delivery risk too high',
};

/** Defensive fallback for a payload that predates server-side readiness. */
const UNKNOWN_READINESS: Readiness = {
  level: 'review',
  reasons: ['Readiness not yet assessed'],
  clearable: true,
};

/**
 * Reason strings this product no longer shows.
 *
 * Skill-gap reporting was removed from the interface at the user's request. The API still
 * WEIGHS a team's skill coverage when it decides between Ready and Review — that rule is
 * deliberately untouched, so nothing about which aircraft may fly has changed — but the
 * phrasing it produces ("Significant skill gap: AWS, NestJS, Next.js") must not reach a
 * screen. Filtering here rather than at each call site is the point: six surfaces render
 * these strings (the tower's clearance queue, the clearance banner, the project panel's
 * header tooltip, its Metrics tab, the Test-flight verdict and two story captions) and any
 * one of them forgetting would put the removed vocabulary straight back in front of the
 * viewer.
 */
// "Delivery health" joined the hidden set when the user removed the rule from the API's
// derivation outright — the server no longer produces the phrase, and this filter is the
// backstop that keeps a stale cached payload from resurrecting it on screen.
const HIDDEN_REASON = /skill gap|delivery health/i;

/**
 * The project's readiness as the API decided it.
 *
 * A thin accessor rather than a computation on purpose — see the module note. It stays a
 * function so every call site reads the same way it did when this was derived locally,
 * and so a missing value has exactly one defensive answer.
 *
 * The only thing it changes about the API's answer is which REASONS are quotable (above);
 * `level` and `clearable` are passed through untouched, because they are the decision and
 * the decision is not this layer's to make. A readiness left with no quotable reason falls
 * back to the level's own summary rather than to an empty list — a project sitting in the
 * queue with no explanation at all is worse than a general one.
 */
export function getReadiness(flight: Flight): Readiness {
  const readiness = flight.readiness ?? UNKNOWN_READINESS;
  const reasons = readiness.reasons.filter((reason) => !HIDDEN_REASON.test(reason));
  if (reasons.length === readiness.reasons.length) return readiness;
  return {
    ...readiness,
    reasons: reasons.length > 0 ? reasons : [READINESS_SUMMARY[readiness.level]],
  };
}

/**
 * Whether this flight may actually depart right now.
 *
 * Ready departs on its own authority. Review departs only once the tower has granted
 * clearance in this session. Hold never departs.
 */
export function canDepart(readiness: Readiness, cleared: boolean): boolean {
  if (readiness.level === 'ready') return true;
  if (readiness.level === 'review') return cleared;
  return false;
}

/**
 * How far along the departure route this flight is allowed to get.
 *
 * Shared by the aircraft and by CameraDirector's chase, and shared deliberately: they run on
 * separate per-frame clocks and, when only the aircraft clamped its progress, the camera flew
 * the entire departure while the aeroplane sat on its stand — a chase shot of empty runway.
 * Two consumers of one route need one gate.
 */
export function departureCeiling(
  readiness: Readiness,
  cleared: boolean,
  holdShortProgress: number,
): number {
  if (canDepart(readiness, cleared)) return 1;
  return readiness.level === 'review' ? holdShortProgress : 0;
}

/**
 * THE DEPLOYMENT GATE — one function, every consumer.
 *
 * Readiness answers "is this project fit to fly?". It does NOT answer "is the work
 * finished?" — the API's derivation has no completion rule at all, so a 60% project with a
 * good team reads `ready`. Deployment needs both, and before this existed each surface
 * decided for itself: [Take off] was gated only on `hold`, the delivery banner hand-rolled
 * its own `progressPct >= 100 && canDepart(...)` pair, and the story script asked neither.
 * Three places, three chances to disagree about whether a project may deploy.
 *
 * Composed, never re-derived: `canDepart` still speaks for readiness, and this adds the one
 * stored fact the API leaves out.
 */
export interface DeploymentEligibility {
  /** May this project begin its delivery run right now? */
  eligible: boolean;
  /** Is the work itself finished? */
  complete: boolean;
  /** Why not — completion first, then the API's own readiness reasons. Empty when eligible. */
  reasons: string[];
}

export function deploymentEligibility(
  flight: Flight,
  cleared: boolean,
): DeploymentEligibility {
  const readiness = getReadiness(flight);
  // `>=`, never `===`: completionPct is a float column and a project nudged to 100 by an
  // arithmetic step can land a hair above it.
  const complete = flight.progressPct >= 100;
  const permitted = canDepart(readiness, cleared);

  const reasons: string[] = [];
  if (!complete) {
    reasons.push(`Still building — ${Math.round(flight.progressPct)}% complete`);
  }
  if (!permitted) reasons.push(...readiness.reasons);

  return { eligible: complete && permitted, complete, reasons };
}

/**
 * How far along the route a DELIVERY is allowed to get — the physical half of the gate.
 *
 * Deliberately a wrapper rather than a rule inside `departureCeiling`, because that function
 * is also consumed by lib/three/portfolioLayout.ts, where every project is in the air at once
 * and route length IS the completion encoding. Teaching it about completion would clamp every
 * sub-100% portfolio flight at the hold-short and empty the sky — destroying the one thing
 * that view exists to say.
 *
 * An incomplete project that reaches step 9 by some other path taxis out and HOLDS SHORT
 * rather than being pinned to its stand: it is the same honest picture a review flight gets,
 * and it keeps the review story's taxi-out intact.
 */
export function deliveryCeiling(
  flight: Flight,
  cleared: boolean,
  holdShortProgress: number,
  /**
   * This run is a REPLAY of a delivery that already happened (see replayFlightId).
   *
   * It flies the whole route, because it is not asking the tower for anything: the project
   * is at its destination and the customer has it. Clamping a replay at the hold-short would
   * make "fly it again" show an aircraft taxiing out and stopping, which is not what
   * happened — the aeroplane went. The gate still governs every real departure.
   */
  replay = false,
): number {
  if (replay) return 1;
  const ceiling = departureCeiling(getReadiness(flight), cleared, holdShortProgress);
  if (deploymentEligibility(flight, cleared).complete) return ceiling;
  return Math.min(ceiling, holdShortProgress);
}
