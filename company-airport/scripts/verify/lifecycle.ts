import {
  LIFECYCLE_COLOR, LIFECYCLE_LABEL, LIFECYCLE_ORDER, lifecycleLabel, lifecycleStage,
} from '@/lib/hud/lifecycle';
import type { LifecycleStage, LiveInstanceState } from '@/lib/hud/lifecycle';
import { canDepart, deploymentEligibility, deliveryCeiling, getReadiness } from '@/lib/hud/readiness';
import type { Flight, FlightStatus, Readiness, ReadinessLevel } from '@/types';

// The lifecycle derivation, checked in plain node — no browser, no database, milliseconds.
//
// The claims here are the ones a screenshot cannot make: that the stage function is TOTAL,
// that the database beats every session fact, that nothing claims to be moving without an
// aircraft actually moving it, and — the load-bearing one — that the deployment GATE and the
// lifecycle LABEL can never disagree. Those two are derived in different modules by different
// rules, and the whole point of the feature is that every surface tells one story.

let failed = 0;
const check = (ok: boolean, label: string, detail = '') => {
  if (!ok) failed += 1;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
};

const STATUSES: FlightStatus[] = ['OnTime', 'Boarding', 'AtRisk', 'Delayed', 'Departed', 'Arrived'];
const LEVELS: ReadinessLevel[] = ['ready', 'review', 'hold'];
const COMPLETIONS = [0, 60, 99.5, 100, 100.4];
const INSTANCE_STATES: LiveInstanceState[] = [
  null, 'parked', 'taxiing', 'holding', 'airborne', 'landing', 'arrived',
  'boarding', 'onward', 'finalApproach', 'atDestination', 'delivered',
];

function readinessOf(level: ReadinessLevel): Readiness {
  return {
    level,
    reasons: level === 'ready' ? ['team covers the stack'] : [`${level} reason A`, `${level} reason B`],
    clearable: level === 'review',
  };
}

/** A Flight carrying only what the lifecycle actually reads. */
function flightOf(status: FlightStatus, progressPct: number, level: ReadinessLevel): Flight {
  return { id: 'p1', status, progressPct, readiness: readinessOf(level) } as unknown as Flight;
}

interface Case {
  flight: Flight;
  status: FlightStatus;
  progressPct: number;
  level: ReadinessLevel;
  instanceState: LiveInstanceState;
  arrived: boolean;
  cleared: boolean;
  stage: LifecycleStage;
}

const cases: Case[] = [];
for (const status of STATUSES) {
  for (const progressPct of COMPLETIONS) {
    for (const level of LEVELS) {
      for (const instanceState of INSTANCE_STATES) {
        for (const arrived of [false, true]) {
          for (const cleared of [false, true]) {
            const flight = flightOf(status, progressPct, level);
            cases.push({
              flight, status, progressPct, level, instanceState, arrived, cleared,
              stage: lifecycleStage(flight, instanceState, arrived, cleared),
            });
          }
        }
      }
    }
  }
}

console.log(`== ${cases.length} derivations ==`);

const STAGES = new Set<LifecycleStage>(LIFECYCLE_ORDER);
check(
  cases.every((c) => STAGES.has(c.stage)),
  'every case lands in a declared stage — the function is total',
  `${STAGES.size} stages`,
);
check(
  LIFECYCLE_ORDER.length === new Set(LIFECYCLE_ORDER).size
    && Object.keys(LIFECYCLE_LABEL).length === LIFECYCLE_ORDER.length
    && Object.keys(LIFECYCLE_COLOR).length === LIFECYCLE_ORDER.length,
  'label, colour and order maps cover exactly the same stage set',
);
const reached = new Set(cases.map((c) => c.stage));
check(
  LIFECYCLE_ORDER.every((stage) => reached.has(stage)),
  'every declared stage is reachable — none is dead',
  `missing: ${LIFECYCLE_ORDER.filter((s) => !reached.has(s)).join(', ') || 'none'}`,
);

console.log('\n== the database dominates session state ==');
check(
  cases.filter((c) => c.status === 'Arrived').every((c) => c.stage === 'delivered'),
  'a delivered project reads delivered whatever the scene is doing',
  `${cases.filter((c) => c.status === 'Arrived').length} cases`,
);

console.log('\n== nothing claims to move without an aircraft moving it ==');
const MOTION: LifecycleStage[] = ['departing', 'holdingShort', 'enRoute', 'onwardFlight', 'finalApproach'];
/** Stages only a LIVE journey (or the session arrival fact) can produce. */
const JOURNEY: LifecycleStage[] = [...MOTION, 'atClient', 'clientHandover', 'atDestination'];
check(
  cases.filter((c) => c.instanceState === null || c.instanceState === 'parked')
    .every((c) => !MOTION.includes(c.stage)),
  'a flight with no live instance state never reads as in motion',
);
check(
  cases.filter((c) => MOTION.includes(c.stage)).every((c) => c.status !== 'Arrived'),
  'and a delivered project is never re-flown by the label',
);

console.log('\n== the onward journey reads truthfully ==');
check(
  cases.filter((c) => c.instanceState === 'boarding' && c.status !== 'Arrived' && !c.arrived)
    .every((c) => c.stage === 'clientHandover'),
  'a boarding aircraft reads Client handover',
);
check(
  cases.filter((c) => c.instanceState === 'atDestination' && c.status !== 'Arrived')
    .every((c) => c.stage === 'atDestination'),
  'an aircraft stopped at the destination reads At destination until the record is written',
);
check(
  cases.filter((c) => c.arrived && c.status !== 'Arrived').every((c) => c.stage === 'atDestination'),
  'the session arrival fact reads At destination, never a motion stage',
);

console.log('\n== readiness outranks completion, completion outranks nothing ==');
check(
  cases.filter((c) => c.stage === 'readyToDeploy')
    .every((c) => c.progressPct >= 100 && canDepart(getReadiness(c.flight), c.cleared)),
  'readyToDeploy implies complete AND permitted',
);
check(
  cases.filter((c) => c.level === 'hold' && !JOURNEY.includes(c.stage) && c.stage !== 'delivered')
    .every((c) => c.stage === 'hold'),
  'a held project never reads ready, even at 100%',
);
check(
  cases.filter((c) => c.stage === 'development').every((c) => c.progressPct < 100),
  'nothing complete is still labelled Building',
);

console.log('\n== the gate and the label cannot disagree ==');
// The claim the whole feature rests on: deploymentEligibility (lib/hud/readiness.ts) and
// lifecycleStage (lib/hud/lifecycle.ts) are separate derivations, and a parked, undelivered
// project must be called "Ready to deploy" by exactly the cases the gate lets through.
const parked = cases.filter(
  (c) => (c.instanceState === null || c.instanceState === 'parked') && !c.arrived && c.status !== 'Arrived',
);
const disagreements = parked.filter(
  (c) => deploymentEligibility(c.flight, c.cleared).eligible !== (c.stage === 'readyToDeploy'),
);
check(
  disagreements.length === 0,
  'eligible ⇔ readyToDeploy, for every parked undelivered case',
  `${parked.length} cases, ${disagreements.length} disagreements`,
);
check(
  cases.every((c) => {
    const e = deploymentEligibility(c.flight, c.cleared);
    return e.eligible ? e.reasons.length === 0 : e.reasons.length > 0;
  }),
  'a blocked project always says why, an eligible one never does',
);
check(
  cases.filter((c) => c.progressPct < 100)
    .every((c) => deploymentEligibility(c.flight, c.cleared).reasons.some((r) => r.startsWith('Still building'))),
  'incomplete always leads with the completion reason',
);

console.log('\n== the physical ceiling agrees with the gate ==');
const HOLD_SHORT = 0.37;
check(
  cases.every((c) => {
    const ceiling = deliveryCeiling(c.flight, c.cleared, HOLD_SHORT);
    return deploymentEligibility(c.flight, c.cleared).eligible ? ceiling === 1 : ceiling <= HOLD_SHORT;
  }),
  'only an eligible project may fly the whole route; everything else stops at the hold-short',
);
check(
  cases.filter((c) => c.level === 'hold').every((c) => deliveryCeiling(c.flight, c.cleared, HOLD_SHORT) === 0),
  'a held project never leaves its stand',
);
check(
  cases.filter((c) => c.progressPct < 100 && c.level === 'ready')
    .every((c) => deliveryCeiling(c.flight, c.cleared, HOLD_SHORT) === HOLD_SHORT),
  'a ready but unfinished project taxis out and holds short rather than being pinned',
);

console.log('\n== labels read truthfully ==');
check(
  lifecycleLabel('development', flightOf('OnTime', 72, 'ready')) === 'Building 72%',
  'development carries its percentage',
  lifecycleLabel('development', flightOf('OnTime', 72, 'ready')),
);
check(
  LIFECYCLE_ORDER.filter((s) => s !== 'development')
    .every((s) => lifecycleLabel(s, flightOf('OnTime', 72, 'ready')) === LIFECYCLE_LABEL[s]),
  'every other stage reads as its plain label',
);
check(
  new Set(Object.values(LIFECYCLE_LABEL)).size === LIFECYCLE_ORDER.length,
  'no two stages share a label',
);

console.log(failed ? `\n${failed} CHECK(S) FAILED.` : '\nAll lifecycle checks passed.');
if (failed) process.exit(1);
