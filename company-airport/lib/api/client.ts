import type { Employee, Feature, Flight, Technology } from '@/types';
import { getDataset } from '@/lib/data/current';
import {
  buildApiEmployees,
  buildApiFeatures,
  buildApiProjects,
  buildApiTechnologies,
} from '@/lib/data/repository';

import { adaptEmployee, adaptFeature, adaptProject, adaptTechnology } from './adapters';

// Reads the uploaded workbook, held in memory by lib/data/current.ts.
//
// This used to be a server-only module doing `fetch(API_BASE_URL + path)` against the
// NestJS API from a Server Component. The four function signatures are unchanged on
// purpose: `lib/data/repository.ts` produces the same `Api*` shapes the HTTP responses had,
// so the adapters below — and therefore the store, the HUD and the whole 3D scene — did not
// have to change at all. Only where the bytes come from did.
//
// The functions stay `async` even though nothing awaits: every caller is already written
// around promises, and keeping the shape means the call sites did not move either.

export async function getEmployees(): Promise<Employee[]> {
  return buildApiEmployees(getDataset()).map(adaptEmployee);
}

export async function getFlights(): Promise<Flight[]> {
  const projects = buildApiProjects(getDataset());
  // Stands are assigned by index, so the index must be STABLE: sorted by creation time
  // (id tiebreak for equal timestamps), a new project always APPENDS — it takes the next
  // free stand instead of alphabetically reshuffling every existing gate, livery and
  // departure-board row the way the name-sorted order would.
  projects.sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
  );
  return projects.map((project, index) => adaptProject(project, index, projects.length));
}

export async function getTechnologies(): Promise<Technology[]> {
  return buildApiTechnologies(getDataset()).map(adaptTechnology);
}

/** The reusable-feature catalog behind the Feature Hangar. */
export async function getFeatures(): Promise<Feature[]> {
  return buildApiFeatures(getDataset()).map(adaptFeature);
}
