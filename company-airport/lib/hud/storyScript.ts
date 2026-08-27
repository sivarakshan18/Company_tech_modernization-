import { deploymentEligibility, getReadiness } from '@/lib/hud/readiness';
import { SceneStep } from '@/store/types';
import type { AppState } from '@/store/types';
import type { Flight } from '@/types';

/**
 * The narrative content for both cinematics — the single owner of story copy.
 *
 * Every caption is a FUNCTION of the live store, resolved when its beat begins, so the
 * tour narrates the portfolio that exists rather than one written into a string at build
 * time. If the airport has four projects the tour says four; if someone adds a fifth
 * mid-tour, the next beat says five.
 */

/** A beat's optional call to action — a real control, not a caption decoration. */
export interface StoryAction {
  label: string;
  /** Runs against the live store. Exits the story first unless `stay` is set. */
  run: (state: AppState) => void;
  stay?: boolean;
}

export interface StoryCaption {
  title: string;
  body: string;
  action?: StoryAction;
}

export interface StoryBeat {
  id: string;
  step: SceneStep;
  /** How long to hold AFTER the camera transition settles. */
  dwellMs: number;
  buildCaption: (state: AppState) => StoryCaption;
  /**
   * Hold this beat until something actually HAPPENS, instead of for `dwellMs`.
   *
   * The delivery beat needs this and nothing else does yet. A departure takes 14-47 seconds
   * depending on the project's velocity, so any fixed dwell is either a lie or a wait: at
   * the old 12 s the caption exited while the aircraft was still climbing, and a viewer was
   * told a project had been delivered while watching it halfway there. Now the scene writes
   * a discrete 'delivered' state when the client has physically received the aircraft, and
   * this predicate waits for it.
   *
   * `dwellMs` is still honoured as the hold AFTER the predicate fires, and `timeoutMs` is a
   * backstop so a beat can never wedge the story if the event never comes.
   */
  until?: {
    predicate: (state: AppState) => boolean;
    timeoutMs: number;
  };
}

/**
 * Dwell scale, read once at module scope.
 *
 * The verification driver passes ?storyDwell=0.1 to compress a six-beat tour that would
 * otherwise take a minute of wall clock on a renderer managing about one frame a second.
 * Read once rather than per beat, the same way the quality tier's ?tier= override is.
 */
const DWELL_SCALE = (() => {
  if (typeof window === 'undefined') return 1;
  const raw = new URLSearchParams(window.location.search).get('storyDwell');
  const parsed = raw === null ? Number.NaN : Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 4) : 1;
})();

export function scaledDwell(ms: number): number {
  return Math.max(250, Math.round(ms * DWELL_SCALE));
}

function countBy<T>(items: T[], pick: (item: T) => string | null): number {
  return new Set(items.map(pick).filter((value): value is string => Boolean(value))).size;
}

function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** People, not "persons" — the default -s plural is wrong for this one word. */
function people(count: number): string {
  return plural(count, 'person', 'people');
}

/** The guided airport tour — the whole portfolio in six beats. */
export const TOUR_BEATS: readonly StoryBeat[] = [
  {
    id: 'overview',
    step: SceneStep.OpenAirport,
    dwellMs: 5000,
    buildCaption: (state) => {
      const flights = state.flightOrder.map((id) => state.flights[id]).filter(Boolean);
      const capabilities = countBy(flights, (flight) => flight.businessCapability);
      return {
        title: 'Company Airport',
        body: `Every project the company is delivering, as one airfield. ${plural(
          flights.length,
          'project',
        )} on the ground and in the air, serving ${plural(capabilities, 'business goal')}.`,
      };
    },
  },
  {
    id: 'crew',
    step: SceneStep.CheckIn,
    dwellMs: 5000,
    buildCaption: (state) => {
      const employees = state.employeeOrder
        .map((id) => state.employees[id])
        .filter(Boolean);
      const departments = countBy(employees, (employee) => employee.department);
      const available = employees.filter((employee) => employee.readyToBoard).length;
      return {
        title: 'Check-in',
        body: `${people(employees.length)} across ${plural(
          departments,
          'department',
        )} queue at the terminal. ${available} are available to be assigned to a project.`,
      };
    },
  },
  {
    id: 'fleet',
    step: SceneStep.OurFlights,
    dwellMs: 5500,
    buildCaption: (state) => {
      const flights = state.flightOrder.map((id) => state.flights[id]).filter(Boolean);
      const client = flights.filter((flight) => flight.projectType === 'Client Project').length;
      const product = flights.filter(
        (flight) => flight.projectType === 'Company Product',
      ).length;
      return {
        title: 'The fleet',
        body: `Each aircraft is a project, parked at its own numbered gate. ${client} client ${
          client === 1 ? 'project flies' : 'projects fly'
        } in blue, ${product} internal ${
          product === 1 ? 'product' : 'products'
        } in violet. The glowing cross is a free stand — a new project taxis in there.`,
      };
    },
  },
  {
    id: 'departures',
    step: SceneStep.DepartureBoard,
    dwellMs: 5500,
    buildCaption: (state) => {
      const flights = state.flightOrder.map((id) => state.flights[id]).filter(Boolean);
      // "Next out" is the soonest predicted delivery among projects still running.
      const upcoming = flights
        .filter((flight) => flight.eta && flight.status !== 'Arrived')
        .sort((a, b) => new Date(a.eta as string).getTime() - new Date(b.eta as string).getTime());
      const next = upcoming[0];
      return {
        title: 'Departures',
        body: next
          ? `The board carries every project's status, gate and predicted date. Next out is ${
              next.name
            } from gate ${next.gate}, forecast ${new Date(
              next.eta as string,
            ).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}.`
          : 'The board carries every project’s status, gate and predicted delivery date, live from the delivery database.',
      };
    },
  },
  {
    id: 'tower',
    step: SceneStep.ControlTower,
    dwellMs: 6000,
    buildCaption: (state) => {
      const flights = state.flightOrder.map((id) => state.flights[id]).filter(Boolean);
      const atRisk = flights.filter(
        (flight) => flight.status === 'AtRisk' || flight.status === 'Delayed',
      ).length;
      const held = flights.filter((flight) => getReadiness(flight).level !== 'ready').length;
      return {
        title: 'Control tower',
        body: `The analytics view: delivery, crew and reuse across the portfolio. ${plural(
          atRisk,
          'project is',
          'projects are',
        )} at risk, and ${held} cannot depart without review.`,
      };
    },
  },
  {
    id: 'portfolio',
    step: SceneStep.Portfolio,
    dwellMs: 6000,
    buildCaption: (state) => {
      const flights = state.flightOrder.map((id) => state.flights[id]).filter(Boolean);
      const flying = flights.filter((flight) => getReadiness(flight).level === 'ready').length;
      const average =
        flights.length > 0
          ? Math.round(
              flights.reduce((sum, flight) => sum + flight.progressPct, 0) / flights.length,
            )
          : 0;
      return {
        title: 'The portfolio in the air',
        body: `Everything at once. How far each aircraft has flown is how complete its project is — average ${average}% across the portfolio, with ${flying} cleared to fly.`,
      };
    },
  },
];

/**
 * One project's story, built from its own data.
 *
 * READINESS DECIDES THE SCRIPT, at build time. A grounded project does not get a departure
 * beat that then shows an empty runway: the beat is simply not in its story, and the last
 * caption says why it is on the ground. That is the honest version, and it is also the
 * only one that matches the physics — departureCeiling() holds a Review flight at the
 * hold-short and a Hold flight on its stand no matter what any caption claims.
 */
export function projectStoryBeats(flight: Flight): StoryBeat[] {
  const readiness = getReadiness(flight);
  const beats: StoryBeat[] = [
    {
      id: 'intro',
      step: SceneStep.SelectFlight,
      dwellMs: 5000,
      buildCaption: (state) => {
        const current = state.flights[flight.id] ?? flight;
        return {
          title: current.name,
          body: `${current.projectType ?? 'Unclassified'} at gate ${current.gate}${
            current.code ? ` · ${current.code}` : ''
          }. ${Math.round(current.progressPct)}% complete, run by ${
            current.projectManager
          }, bound for ${current.businessCapability ?? 'delivery'}.`,
        };
      },
    },
    {
      id: 'breakdown',
      step: SceneStep.FlightBreakdown,
      dwellMs: 6500,
      buildCaption: (state) => {
        const current = state.flights[flight.id] ?? flight;
        const names = current.techStack
          .map((mapping) => state.technologies[mapping.technologyId]?.name)
          .filter((name): name is string => Boolean(name));
        return {
          title: 'What it is built from',
          body:
            names.length > 0
              ? `${plural(names.length, 'system')} make up this aircraft: ${names
                  .slice(0, 5)
                  .join(', ')}${names.length > 5 ? ', and more' : ''}. Each part is a real technology the project records.`
              : 'No technologies are recorded for this project yet, so the airframe has no systems to take apart.',
        };
      },
    },
    {
      id: 'crew',
      step: SceneStep.Optimization,
      dwellMs: 6500,
      buildCaption: (state) => {
        const current = state.flights[flight.id] ?? flight;
        const crew = current.teamEmployeeIds
          .map((id) => state.employees[id])
          .filter(Boolean);
        const who =
          crew.length > 0
            ? `${people(crew.length)} aboard — ${crew
                .slice(0, 3)
                .map((member) => member.name.split(' ')[0])
                .join(', ')}${crew.length > 3 ? ' and others' : ''}.`
            : 'Nobody is assigned to this project.';
        // The velocity half of this caption went with the rest of the execution velocity
        // reporting, at the user's request. What is left is the readiness verdict, which is
        // the judgement this beat's stand actually belongs to.
        const why = ` ${getReadiness(current).reasons.join(' · ')}`;
        return { title: 'Who flies it', body: `${who}${why}` };
      },
    },
  ];

  if (readiness.level === 'hold') {
    // No departure beat. Ending on the stand is the truth; a takeoff step would chase an
    // aircraft that never moves.
    beats.push({
      id: 'grounded',
      step: SceneStep.Optimization,
      dwellMs: 7000,
      buildCaption: (state) => {
        const current = state.flights[flight.id] ?? flight;
        const level = getReadiness(current);
        const unstaffed = current.teamEmployeeIds.length === 0;
        return {
          title: 'Grounded',
          body: `This aircraft stays on its stand. ${level.reasons.join(' · ')}`,
          action: unstaffed
            ? {
                label: 'Assign a crew',
                run: (live) => {
                  live.selectFlight(current.id);
                  live.setRightPanelTab('team');
                  live.setAssignTeamOpen(true);
                },
              }
            : {
                label: 'Open optimization',
                run: (live) => {
                  live.selectFlight(current.id);
                  live.setRightPanelTab('metrics');
                },
              },
        };
      },
    });
    return beats;
  }

  // A READY BUT UNFINISHED PROJECT DOES NOT FLY, and the story must not pretend otherwise.
  //
  // Readiness answers "is this project fit to fly?" and has no completion rule at all, so a
  // 60% project with a good team reads `ready`. Flying it to the client and narrating a
  // delivery would be exactly the fake successful journey this script exists to avoid — and
  // the physics would refuse anyway (deliveryCeiling holds it at the hold-short), so the
  // beat would film an aircraft stopped on a taxiway while the caption said it had arrived.
  //
  // Scoped to `ready` deliberately: a REVIEW project keeps its hold-short beat whatever its
  // completion, because stopping at the hold-short is honest at any percentage and that beat
  // already narrates the real reasons it was stopped.
  if (readiness.level === 'ready' && !deploymentEligibility(flight, false).complete) {
    beats.push({
      id: 'stillBuilding',
      step: SceneStep.Optimization,
      dwellMs: 7000,
      buildCaption: (state) => {
        const current = state.flights[flight.id] ?? flight;
        return {
          title: 'Still building',
          body:
            `The crew is fit to fly it, but the work is not finished — ` +
            `${Math.round(current.progressPct)}% complete. It deploys when it reaches 100%.`,
          action: {
            label: 'Open optimization',
            run: (live) => {
              live.selectFlight(current.id);
              live.setRightPanelTab('metrics');
            },
          },
        };
      },
    });
    return beats;
  }

  const isReview = readiness.level === 'review';

  beats.push({
    id: 'departure',
    step: SceneStep.TakeoffDestination,
    // A review flight stops at the hold-short and never goes anywhere, so its beat stays
    // time-boxed. A ready flight is flown all the way to the customer, and how long that
    // takes depends on its velocity — so that one waits for the arrival rather than
    // guessing at it.
    dwellMs: isReview ? 9000 : 1500,
    until: isReview
      ? undefined
      : {
          // SET-based, not a single-state match: at a slow frame rate a discrete state can
          // be written and superseded between two drawn frames, and a predicate watching
          // only 'arrived' would miss the journey moving past it.
          predicate: (state) => {
            const instance = state.aircraftInstances.find((i) => i.flightId === flight.id);
            return (
              instance?.state === 'arrived' ||
              instance?.state === 'boarding' ||
              instance?.state === 'onward' ||
              instance?.state === 'finalApproach' ||
              instance?.state === 'atDestination' ||
              instance?.state === 'delivered'
            );
          },
          // Generous: the slowest project flies for ~47 s, and this machine's frame rate
          // stretches wall clock further. The backstop only exists so a missing event can
          // never wedge the story.
          timeoutMs: 120000,
        },
    buildCaption: (state) => {
      const current = state.flights[flight.id] ?? flight;
      const level = getReadiness(current);
      if (level.level === 'review') {
        return {
          title: 'Holding short',
          body: `Cleared to taxi, not to depart. ${level.reasons.join(' · ')}`,
          action: {
            label: 'Review in tower',
            run: (live) => {
              live.selectFlight(current.id);
              live.goToStep(SceneStep.ControlTower);
            },
          },
        };
      }
      return {
        title: 'Departing',
        body: `Rolling for ${current.businessCapability ?? 'delivery'} at ${Math.round(
          current.progressPct,
        )}% complete — bound for the client's airport.`,
      };
    },
  });

  // The hand-over. Same camera mode, so there is no transition to wait on — the aircraft is
  // already standing on the client's stand and the shot is already framed on it. The beat
  // ends when the boarding completes and the onward leg begins.
  if (!isReview) {
    beats.push({
      id: 'handover',
      step: SceneStep.TakeoffDestination,
      dwellMs: 1000,
      until: {
        predicate: (state) => {
          const instance = state.aircraftInstances.find((i) => i.flightId === flight.id);
          return (
            instance?.state === 'onward' ||
            instance?.state === 'finalApproach' ||
            instance?.state === 'atDestination' ||
            instance?.state === 'delivered'
          );
        },
        // The hand-over dwell plus the boarding window is ~11 s of sim time.
        timeoutMs: 30000,
      },
      buildCaption: (state) => {
        const current = state.flights[flight.id] ?? flight;
        return {
          title: 'Client handover',
          body: `${current.name} has reached the client's airport. The client is receiving it and coming aboard for the final leg.`,
        };
      },
    });

    // The onward leg — from the client's strip to the project's own destination.
    beats.push({
      id: 'onward',
      step: SceneStep.TakeoffDestination,
      dwellMs: 1000,
      until: {
        predicate: (state) => {
          const instance = state.aircraftInstances.find((i) => i.flightId === flight.id);
          return instance?.state === 'atDestination' || instance?.state === 'delivered';
        },
        // The hop is 8..25 s of sim time; headless frame rates stretch it.
        timeoutMs: 90000,
      },
      buildCaption: (state) => {
        const current = state.flights[flight.id] ?? flight;
        return {
          title: 'The final leg',
          body: `Bound for ${current.businessCapability ?? 'its destination'} — from the client's strip to where the project will live.`,
        };
      },
    });

    beats.push({
      id: 'delivered',
      step: SceneStep.TakeoffDestination,
      dwellMs: 6500,
      buildCaption: (state) => {
        const current = state.flights[flight.id] ?? flight;
        const destination = current.businessCapability ?? 'its destination';
        return {
          title: 'Delivered',
          body: `${current.name} has reached ${destination}. The client received it, and the project is standing at its destination.`,
          action: {
            label: 'See the timeline',
            run: (live) => {
              live.selectFlight(current.id);
              live.setRightPanelTab('timeline');
            },
          },
        };
      },
    });
  }

  return beats;
}
