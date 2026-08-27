import { PALETTE } from '@/lib/three/palette';
import { FLIGHT_STATUS_COLOR } from '@/lib/hud/flightStatus';
import { getReadiness } from '@/lib/hud/readiness';
import type { Flight } from '@/types';
import type { AircraftInstanceState } from '@/store/types';

// THE PROJECT LIFECYCLE — one derivation, one vocabulary.
//
// The experience already had every station of the journey (crew, project, readiness, the
// hold-short, the delivery run, the recorded delivery) but no single answer to "where is this
// project?". The departure board printed the raw FlightStatus, which is a relabelled
// ProjectStatus and therefore says things the scene contradicts — "Departed" for an aircraft
// parked at its gate, because someone set the project's status to Active.
//
// This module is the single owner of that answer. It DERIVES, it does not store: every input
// is a fact something else already owns —
//
//   flight.status        the workbook, via repository.ts and adapters.ts
//   flight.progressPct   the workbook (completionPct)
//   flight.readiness     the data layer's decision (lib/data/derive/readiness.ts)
//   instanceState        the scene, for the ONE flight currently flying the delivery run
//   arrivedThisSession   uiOverlaySlice.arrivedFlights
//   cleared              uiOverlaySlice.towerClearances
//
// There is deliberately NO 'testing' stage and no stored "tested" flag. Readiness is
// continuous and server-owned; a snapshot of it would go stale the moment the roster, the
// stack or the status changed, and keeping it fresh would mean a second implementation of a
// judgement the API already makes. That is exactly why lib/hud/insights.ts was deleted. The
// testing STATION is the Test flight action, which asks the server and shows what it says.
//
// IMPORTANT: the store import is TYPE-ONLY. Type imports are erased before node's
// strip-types runs, which is what lets scripts/verify/lifecycle.ts import this module
// directly (a runtime import of @/store would hit the enum trap the resolve hook stubs).

export type LifecycleStage =
  | 'delivered'
  | 'atDestination'
  | 'finalApproach'
  | 'onwardFlight'
  | 'clientHandover'
  | 'atClient'
  | 'enRoute'
  | 'departing'
  | 'holdingShort'
  | 'hold'
  | 'review'
  | 'readyToDeploy'
  | 'development';

/** The live state of the aircraft flying the delivery run, or null when nothing is flying it. */
export type LiveInstanceState = AircraftInstanceState['state'] | null;

/**
 * Exhaustive Records, so the compiler enumerates every consumer the day a stage is added.
 * Colours come from the STATUS family — a lifecycle stage is a status, so it is allowed to
 * spend emerald/amber/coral — with the two motion stages in quiet slate, because being in
 * the air is not a health claim.
 */
export const LIFECYCLE_LABEL: Record<LifecycleStage, string> = {
  delivered: 'Delivered',
  atDestination: 'At destination',
  finalApproach: 'Final approach',
  onwardFlight: 'Departed client',
  clientHandover: 'Client handover',
  atClient: 'At client',
  enRoute: 'En route',
  departing: 'Departing',
  holdingShort: 'Holding short',
  hold: 'On hold',
  review: 'In review',
  readyToDeploy: 'Ready to deploy',
  development: 'Building',
};

export const LIFECYCLE_COLOR: Record<LifecycleStage, string> = {
  delivered: PALETTE.emerald,
  // Physically finished — the emerald of an arrival, even before the record is written.
  atDestination: PALETTE.emerald,
  atClient: PALETTE.emerald,
  // The boarding colour IS the Boarding colour — reused, not re-picked.
  clientHandover: FLIGHT_STATUS_COLOR.Boarding,
  // The quiet slate the board already spends on Departed — reused rather than re-picked, so
  // "in motion" reads the same wherever it appears. PALETTE.slate itself is a STRUCTURE
  // value (#202A33) and would be all but invisible on a near-black board.
  enRoute: FLIGHT_STATUS_COLOR.Departed,
  onwardFlight: FLIGHT_STATUS_COLOR.Departed,
  finalApproach: FLIGHT_STATUS_COLOR.Departed,
  departing: FLIGHT_STATUS_COLOR.Departed,
  holdingShort: PALETTE.amber,
  hold: PALETTE.coral,
  review: PALETTE.amber,
  readyToDeploy: PALETTE.emerald,
  development: PALETTE.cyan,
};

/** The order the tower lists them in: the journey, start to finish. */
export const LIFECYCLE_ORDER: LifecycleStage[] = [
  'development',
  'review',
  'hold',
  'readyToDeploy',
  'departing',
  'holdingShort',
  'enRoute',
  'atClient',
  'clientHandover',
  'onwardFlight',
  'finalApproach',
  'atDestination',
  'delivered',
];

/** Motion is only claimable when the scene is actually moving the aircraft. */
const MOTION_STATES = new Set<AircraftInstanceState['state']>([
  'taxiing',
  'holding',
  'airborne',
  'landing',
  'onward',
  'finalApproach',
]);

export function isMotionState(state: LiveInstanceState): boolean {
  return state !== null && MOTION_STATES.has(state);
}

/**
 * Where this project is in its journey. A TOTAL function — every project lands in exactly
 * one stage, so the tower's per-stage counts partition the fleet and sum to the portfolio
 * total, the same invariant portfolioCounts() carries.
 *
 * Precedence, first match wins, and each rule earns its position:
 *
 *  1 delivered      The DATABASE dominates every session fact. A delivered project that is
 *                   being looked at again is delivered, not "at client" again.
 *  2 atDestination  Physically at the final destination but not yet recorded — the moment
 *                   between wheels-stop and DeliveryRecorder's write, or a story-flown run
 *                   (stories never mutate data). Session only, and truthfully so.
 *  3 finalApproach  \
 *  4 onwardFlight    ) The onward leg, in motion. Live instance state only.
 *  5 clientHandover  The client party is receiving and boarding the aircraft.
 *  6 atClient        Stopped on the client's stand, hand-over not yet begun. Defensive:
 *                    the live journey moves straight through it.
 *  7 enRoute        \
 *  8 departing       ) Motion. Requires a LIVE instance state, so a project nobody is flying
 *  9 holdingShort   /  can never claim to be moving.
 * 10 hold           Readiness outranks completion deliberately: a Delayed project at 100% is
 * 11 review         still held, and the board keeps its risk saliency rather than painting a
 *                   blocked project "Ready to deploy".
 * 12 readyToDeploy  Complete AND permitted — by construction, since 10 and 11 already caught
 *                   everything canDepart() would refuse.
 * 13 development    Everything else: the work is not finished.
 */
export function lifecycleStage(
  flight: Flight,
  instanceState: LiveInstanceState,
  arrivedThisSession: boolean,
  cleared: boolean,
): LifecycleStage {
  // 'Arrived' is the Flight-vocabulary relabel of the database's 'Delivered' — see
  // PROJECT_STATUS_TO_FLIGHT_STATUS in lib/api/adapters.ts.
  if (flight.status === 'Arrived') return 'delivered';

  if (arrivedThisSession || instanceState === 'atDestination' || instanceState === 'delivered') {
    return 'atDestination';
  }

  if (instanceState === 'finalApproach') return 'finalApproach';
  if (instanceState === 'onward') return 'onwardFlight';
  if (instanceState === 'boarding') return 'clientHandover';
  if (instanceState === 'arrived') return 'atClient';

  if (instanceState === 'airborne' || instanceState === 'landing') return 'enRoute';
  if (instanceState === 'taxiing') return 'departing';
  if (instanceState === 'holding') return 'holdingShort';

  const readiness = getReadiness(flight);
  if (readiness.level === 'hold') return 'hold';
  if (readiness.level === 'review' && !cleared) return 'review';

  if (flight.progressPct >= 100) return 'readyToDeploy';
  return 'development';
}

/**
 * The stage as it should READ. 'Building' alone says nothing a viewer can act on, and the
 * departure board has a whole column for this — so development carries its percentage.
 */
export function lifecycleLabel(stage: LifecycleStage, flight: Flight): string {
  if (stage === 'development') {
    return `${LIFECYCLE_LABEL.development} ${Math.round(flight.progressPct)}%`;
  }
  return LIFECYCLE_LABEL[stage];
}

/**
 * Whether a stage means the project's work is done and the delivery has been recorded.
 * Kept here rather than inlined so the tower and the board cannot disagree about what
 * "finished" means.
 */
export function isTerminalStage(stage: LifecycleStage): boolean {
  return stage === 'delivered';
}

/** The lifecycle stage for a flight nobody is currently flying — the data-only answer. */
export function dataOnlyStage(flight: Flight, arrivedThisSession: boolean, cleared: boolean) {
  return lifecycleStage(flight, null, arrivedThisSession, cleared);
}
