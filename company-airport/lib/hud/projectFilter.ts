import { FLIGHT_STATUS_LABEL } from '@/lib/hud/flightStatus';
import type { Flight, FlightStatus } from '@/types';

/**
 * The portfolio filter — one active value at a time (Phase 28).
 *
 * Two dimensions share one control on purpose: the reference dashboard's chip row mixes
 * delivery type and delivery state, and single-active keeps every count unambiguous. A
 * multi-select would have to define an intersection ("client AND at risk") and the chip
 * counts would then no longer be readable as portfolio totals.
 */
export type PortfolioFilter =
  | 'all'
  | 'client'
  | 'product'
  | 'inProgress'
  | 'atRisk'
  | 'completed';

/** Status buckets. These PARTITION the fleet, so the three status counts sum to All. */
const IN_PROGRESS: ReadonlySet<FlightStatus> = new Set<FlightStatus>([
  'Boarding',
  'OnTime',
  'Departed',
]);
const AT_RISK: ReadonlySet<FlightStatus> = new Set<FlightStatus>(['AtRisk', 'Delayed']);
const COMPLETED: ReadonlySet<FlightStatus> = new Set<FlightStatus>(['Arrived']);

/**
 * Does this project pass the current filter?
 *
 * The filter changes what is VISIBLE, never what exists. In particular it must not change
 * how stands are allocated: gates are assigned by fleet index in lib/api/adapters.ts, so
 * filtering the fleet before that point would renumber every gate the moment someone
 * clicked "Client projects" — and a gate that moves is not a gate. Each flight keeps the
 * stand it was given for the full portfolio; filtering only decides whether it is drawn.
 */
export function matchesProjectFilter(flight: Flight, filter: PortfolioFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'client':
      return flight.projectType === 'Client Project';
    case 'product':
      return flight.projectType === 'Company Product';
    case 'inProgress':
      return IN_PROGRESS.has(flight.status);
    case 'atRisk':
      return AT_RISK.has(flight.status);
    case 'completed':
      return COMPLETED.has(flight.status);
  }
}

/** Ids to draw, in the portfolio's stable order. */
export function visibleFlightIds(
  flightOrder: string[],
  flights: Record<string, Flight>,
  filter: PortfolioFilter,
): string[] {
  if (filter === 'all') return flightOrder;
  return flightOrder.filter((id) => {
    const flight = flights[id];
    return flight ? matchesProjectFilter(flight, filter) : false;
  });
}

export interface FilterChipMeta {
  id: PortfolioFilter;
  label: string;
  /** Chip dot colour. `null` for the neutral "All" chip. */
  color: string | null;
}

/** The chip row, in reference order. Colours come from the status/type channels. */
export const PORTFOLIO_FILTERS: readonly FilterChipMeta[] = [
  { id: 'all', label: 'All projects', color: null },
  { id: 'client', label: 'Client', color: '#35D6F0' },
  { id: 'product', label: 'Product', color: '#E14FD0' },
  { id: 'inProgress', label: 'In progress', color: '#35E07F' },
  { id: 'atRisk', label: 'At risk', color: '#FFB52E' },
  { id: 'completed', label: 'Completed', color: '#00E5FF' },
];

/**
 * Live counts for every chip, computed in ONE pass.
 *
 * Call this from a component body, never from inside a Zustand selector: it returns a
 * fresh object every call, and a selector that derives a new reference each render trips
 * subscribeWithSelector into an infinite update loop.
 */
export function portfolioCounts(
  flightOrder: string[],
  flights: Record<string, Flight>,
): Record<PortfolioFilter, number> {
  const counts: Record<PortfolioFilter, number> = {
    all: 0,
    client: 0,
    product: 0,
    inProgress: 0,
    atRisk: 0,
    completed: 0,
  };
  for (const id of flightOrder) {
    const flight = flights[id];
    if (!flight) continue;
    counts.all += 1;
    if (flight.projectType === 'Client Project') counts.client += 1;
    if (flight.projectType === 'Company Product') counts.product += 1;
    if (IN_PROGRESS.has(flight.status)) counts.inProgress += 1;
    else if (AT_RISK.has(flight.status)) counts.atRisk += 1;
    else if (COMPLETED.has(flight.status)) counts.completed += 1;
  }
  return counts;
}

/** Human sentence for the empty state, so "nothing here" says which filter hid it. */
export function filterEmptyMessage(filter: PortfolioFilter): string {
  const meta = PORTFOLIO_FILTERS.find((chip) => chip.id === filter);
  return `No projects match ${meta ? meta.label.toLowerCase() : 'this filter'}.`;
}

/** Re-exported so the timeline's legend and the chips agree on status wording. */
export { FLIGHT_STATUS_LABEL };
