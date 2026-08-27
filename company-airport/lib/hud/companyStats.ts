import { portfolioCounts } from '@/lib/hud/projectFilter';
import type { Employee, Flight, Technology } from '@/types';

// What the company is, in six numbers — the values the terminal's stats board carries.
//
// THIS FILE EXISTS SO THE BOARD AND THE TOWER CANNOT DISAGREE. Both read the same
// portfolioCounts() the top filter chips read, which is the single owner of the portfolio
// buckets. Two hand-rolled counts of "how many projects have we delivered" would drift the
// first time a status was added, and a physical sign contradicting the dashboard behind it
// is worse than no sign.
//
// Every value here is a COUNT over data the store already holds. Nothing is judged, nothing
// is estimated, and nothing is invented: the judgements these lean on (status, readiness,
// velocity) are all computed by the API and carried on the rows.

export interface StatsLine {
  label: string;
  value: string;
}

export function companyStatsLines(
  flightOrder: string[],
  flights: Record<string, Flight>,
  employees: Employee[],
  technologies: Technology[],
): StatsLine[] {
  const counts = portfolioCounts(flightOrder, flights);
  const teams = new Set(employees.map((employee) => employee.team).filter(Boolean)).size;
  return [
    { label: 'Projects', value: String(counts.all) },
    { label: 'Active', value: String(counts.inProgress) },
    { label: 'Delivered', value: String(counts.completed) },
    { label: 'Crew', value: String(employees.length) },
    { label: 'Teams', value: String(teams) },
    { label: 'Technologies', value: String(technologies.length) },
  ];
}

/**
 * Memo key for the drawn face — what the sign SHOWS, not the identity of the data it came
 * from. The 60-second refresh poll rebuilds the flights record wholesale, so memoizing on
 * the object would redraw and re-upload the texture every minute for no change at all.
 */
export function statsSignature(lines: StatsLine[]): string {
  return lines.map((line) => `${line.label}:${line.value}`).join('|');
}

/**
 * What the client reception building carries, in three numbers.
 *
 * The client side of the same portfolio, from the same portfolioCounts() the stats board and
 * the filter chips read — for the reason stated at the top of this file: two hand-rolled
 * counts of "how many client projects are there" drift the first time a status is added, and
 * a sign on a building contradicting the dashboard behind it is worse than no sign at all.
 *
 * Deliberately three lines, not six. This is a plaque beside a door, not a second stats
 * board; the terminal's board is where the whole company is described.
 */
export function clientReceptionLines(
  flightOrder: string[],
  flights: Record<string, Flight>,
): StatsLine[] {
  const counts = portfolioCounts(flightOrder, flights);
  return [
    { label: 'Client projects', value: String(counts.client) },
    { label: 'In progress', value: String(counts.inProgress) },
    { label: 'Delivered', value: String(counts.completed) },
  ];
}
