/**
 * Every write the product can make, against the in-memory tables.
 *
 * Ported from company-airport-api's ProjectsService and EmployeesService. Prisma is gone,
 * but the RULES are not: a database can be re-derived from a backup, whereas a spreadsheet
 * corrupted by a write path that forgot an invariant is just wrong from then on. The
 * service-layer invariants — the ones Prisma could never enforce either — are carried here
 * deliberately and are listed against each function.
 *
 * These functions are PURE: each takes a Dataset and returns a new one, replacing only the
 * arrays it touches. That is what makes `refreshStore()` a plain rebuild, and it means a
 * failed write throws before anything has been mutated rather than half-way through.
 *
 * `MutationError` carries the message the old API put in its `message` field, so
 * `lib/api/mutations.ts` surfaces exactly the text the HUD already renders.
 */

import type {
  Dataset,
  DepartmentValue,
  PriorityValue,
  ProjectRow,
  ProjectStatusValue,
  ProjectTypeValue,
} from '@/lib/data/schema';

export class MutationError extends Error {}

/**
 * Ids were cuids from Prisma. Nothing reads their shape — they are opaque keys, and the
 * scene hashes them for aircraft type and destination skyline, which works on any string.
 * The prefix makes a row created in the app recognisable in an exported workbook.
 */
function newId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '')
      : Math.random().toString(36).slice(2).padEnd(12, '0');
  return `${prefix}_${random.slice(0, 20)}`;
}

const nowIso = () => new Date().toISOString();

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function liveProject(dataset: Dataset, id: string): ProjectRow {
  const project = dataset.projects.find((row) => row.id === id && row.deletedAt === null);
  if (!project) throw new MutationError(`Project "${id}" not found`);
  return project;
}

function assertLiveProject(dataset: Dataset, id: string): void {
  liveProject(dataset, id);
}

/**
 * `PRJ-<STEM>-NN`, the seed data's format.
 *
 * The collision scan must NOT skip soft-deleted rows: `code` was `@unique` across every
 * row, so a deleted project still owns its code and reissuing it would collide on the next
 * import. Same trap as `Employee.email` below.
 */
function generateProjectCode(dataset: Dataset, name: string): string {
  const stem = name.toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 4) || 'NEW';
  const prefix = `PRJ-${stem}-`;
  const taken = new Set(
    dataset.projects.filter((row) => row.code.startsWith(prefix)).map((row) => row.code),
  );
  for (let n = 1; ; n += 1) {
    const candidate = `${prefix}${String(n).padStart(2, '0')}`;
    if (!taken.has(candidate)) return candidate;
  }
}

/** `Feature.slug` was globally unique too — dedupe with -2, -3... suffixes. */
function dedupeFeatureSlug(dataset: Dataset, base: string, claimed: Set<string>): string {
  const slug = base || 'feature';
  const taken = new Set([...dataset.features.map((row) => row.slug), ...claimed]);
  if (!taken.has(slug)) return slug;
  for (let n = 2; ; n += 1) {
    const candidate = `${slug}-${n}`;
    if (!taken.has(candidate)) return candidate;
  }
}

// Projects.

export interface CreateProjectInput {
  name: string;
  description?: string;
  status?: ProjectStatusValue;
  priority: PriorityValue;
  projectType?: ProjectTypeValue | null;
  startDate: string;
  targetDate: string;
  completionPct?: number;
  businessCriticalityRating: number;
  businessCapabilityId?: string | null;
  projectManagerId?: string | null;
  technologyIds?: string[];
  teamEmployeeIds?: string[];
  features?: { name: string; description?: string; technologyIds?: string[] }[];
}

/**
 * Create a project with its optional relations.
 *
 * Invariants carried from ProjectsService.create:
 *   * the initial ProjectStatusHistory row is written with the project, never after — a
 *     status the row has held must exist in the audit trail, including the first;
 *   * referential checks run BEFORE anything is written, so a bad id produces a named
 *     error instead of a half-created project;
 *   * one project per employee, so any other open assignment is closed first;
 *   * `code` is generated here and never taken from the form.
 */
export function createProject(
  dataset: Dataset,
  input: CreateProjectInput,
): { dataset: Dataset; id: string } {
  const technologyIds = [...new Set(input.technologyIds ?? [])];
  const teamEmployeeIds = [...new Set(input.teamEmployeeIds ?? [])];

  if (input.businessCapabilityId) {
    const exists = dataset.businessCapabilities.some(
      (row) => row.id === input.businessCapabilityId,
    );
    if (!exists) {
      throw new MutationError(
        `Business capability "${input.businessCapabilityId}" not found`,
      );
    }
  }
  if (input.projectManagerId) {
    const exists = dataset.employees.some(
      (row) => row.id === input.projectManagerId && row.deletedAt === null,
    );
    if (!exists) throw new MutationError(`Employee "${input.projectManagerId}" not found`);
  }
  for (const technologyId of technologyIds) {
    const exists = dataset.technologies.some(
      (row) => row.id === technologyId && row.deletedAt === null,
    );
    if (!exists) throw new MutationError(`Technology "${technologyId}" not found`);
  }
  for (const employeeId of teamEmployeeIds) {
    const exists = dataset.employees.some(
      (row) => row.id === employeeId && row.deletedAt === null,
    );
    if (!exists) throw new MutationError(`Employee "${employeeId}" not found`);
  }

  const id = newId('prj');
  const now = nowIso();
  const status = input.status ?? 'Planning';

  const project: ProjectRow = {
    id,
    code: generateProjectCode(dataset, input.name),
    name: input.name.trim(),
    description: input.description ?? null,
    status,
    priority: input.priority,
    projectType: input.projectType ?? null,
    startDate: new Date(input.startDate).toISOString(),
    targetDate: new Date(input.targetDate).toISOString(),
    actualDeliveryDate: null,
    completionPct: input.completionPct ?? 0,
    businessCriticalityRating: input.businessCriticalityRating,
    projectManagerId: input.projectManagerId ?? null,
    businessCapabilityId: input.businessCapabilityId ?? null,
    deletedAt: null,
    // The stable order stands are allocated by. `now` puts a new project at the END of the
    // fleet, which is what makes it take the "+" gate it was created from rather than
    // renumbering every existing gate, livery and board row.
    createdAt: now,
  };

  const claimedSlugs = new Set<string>();
  const newFeatures = (input.features ?? []).map((feature) => {
    const slug = dedupeFeatureSlug(dataset, slugify(feature.name), claimedSlugs);
    claimedSlugs.add(slug);
    return {
      row: {
        id: newId('ftr'),
        name: feature.name.trim(),
        slug,
        description: feature.description ?? null,
        docUrl: null,
        reusabilityStatus: 'Internal' as const,
        projectId: id,
        ownerEmployeeId: null,
        deletedAt: null,
      },
      technologyIds: [...new Set(feature.technologyIds ?? [])],
    };
  });

  return {
    id,
    dataset: {
      ...dataset,
      projects: [...dataset.projects, project],
      projectStatusHistory: [
        ...dataset.projectStatusHistory,
        {
          id: newId('psh'),
          projectId: id,
          status,
          note: 'Initial status on project creation.',
          changedAt: now,
          changedById: null,
        },
      ],
      projectTechnologies: [
        ...dataset.projectTechnologies,
        ...technologyIds.map((technologyId) => ({ projectId: id, technologyId })),
      ],
      projectEmployees: [
        ...closeOtherAssignments(dataset.projectEmployees, teamEmployeeIds, id, now),
        ...teamEmployeeIds.map((employeeId) => ({
          projectId: id,
          employeeId,
          roleOnProject: null,
          assignedAt: now,
          unassignedAt: null,
        })),
      ],
      features: [...dataset.features, ...newFeatures.map((entry) => entry.row)],
      featureTechnologies: [
        ...dataset.featureTechnologies,
        ...newFeatures.flatMap((entry) =>
          entry.technologyIds.map((technologyId) => ({
            featureId: entry.row.id,
            technologyId,
          })),
        ),
      ],
    },
  };
}

/** Close every open assignment these employees hold on some OTHER project. */
function closeOtherAssignments(
  links: Dataset['projectEmployees'],
  employeeIds: string[],
  keepProjectId: string,
  at: string,
): Dataset['projectEmployees'] {
  if (employeeIds.length === 0) return links;
  const affected = new Set(employeeIds);
  return links.map((link) =>
    affected.has(link.employeeId) &&
    link.unassignedAt === null &&
    link.projectId !== keepProjectId
      ? { ...link, unassignedAt: at }
      : link,
  );
}

/**
 * Set a project's status.
 *
 * Invariants carried from ProjectsService.updateStatus:
 *   * a status write ALWAYS appends a ProjectStatusHistory row;
 *   * `Delivered` is refused below 100% — a delivery is a claim about the work, and the
 *     frontend gate is advisory while this is the record;
 *   * `actualDeliveryDate` is stamped once and never moved by a later re-application.
 */
export function updateProjectStatus(
  dataset: Dataset,
  id: string,
  status: ProjectStatusValue,
  note: string | null = null,
  changedById: string | null = null,
): Dataset {
  const existing = liveProject(dataset, id);

  if (status === 'Delivered' && existing.completionPct < 100) {
    throw new MutationError(
      `Project "${id}" is ${existing.completionPct}% complete — only a project at 100% can be marked Delivered.`,
    );
  }

  const now = nowIso();
  const stampDelivery = status === 'Delivered' && !existing.actualDeliveryDate;

  return {
    ...dataset,
    projects: dataset.projects.map((row) =>
      row.id === id
        ? {
            ...row,
            status,
            actualDeliveryDate: stampDelivery ? now : row.actualDeliveryDate,
          }
        : row,
    ),
    projectStatusHistory: [
      ...dataset.projectStatusHistory,
      { id: newId('psh'), projectId: id, status, note, changedAt: now, changedById },
    ],
  };
}

/**
 * Record work done on a project.
 *
 * Writes NO history row, deliberately: completion is a MEASUREMENT and status is a
 * JUDGEMENT. The append-only trail exists to record transitions, and an entry here would
 * fill a project's timeline with rows saying nothing changed.
 *
 * A delivered project's completion is settled — letting it move would also un-anchor the
 * `Delivered` guard above, which is the only thing standing between a 40% project and a
 * delivery record.
 */
export function updateProjectProgress(
  dataset: Dataset,
  id: string,
  completionPct: number,
): Dataset {
  const existing = liveProject(dataset, id);

  if (!Number.isFinite(completionPct) || completionPct < 0 || completionPct > 100) {
    throw new MutationError('body.completionPct must be a number between 0 and 100');
  }
  if (existing.status === 'Delivered') {
    throw new MutationError(
      `Project "${id}" has been delivered — its completion is settled.`,
    );
  }

  return {
    ...dataset,
    projects: dataset.projects.map((row) =>
      row.id === id ? { ...row, completionPct } : row,
    ),
  };
}

/**
 * Modernization action: swap one technology on a project for another.
 *
 * `status` is deliberately untouched, so no history row is required — the project's
 * readiness simply recomputes on the next read, which is what makes the aircraft
 * re-assess.
 */
export function replaceProjectTechnology(
  dataset: Dataset,
  id: string,
  currentTechnologyId: string,
  replacementTechnologyId: string,
): Dataset {
  assertLiveProject(dataset, id);

  const holdsCurrent = dataset.projectTechnologies.some(
    (link) => link.projectId === id && link.technologyId === currentTechnologyId,
  );
  if (!holdsCurrent) {
    throw new MutationError(
      `Project "${id}" does not use technology "${currentTechnologyId}"`,
    );
  }

  const replacementExists = dataset.technologies.some(
    (row) => row.id === replacementTechnologyId && row.deletedAt === null,
  );
  if (!replacementExists) {
    throw new MutationError(`Technology "${replacementTechnologyId}" not found`);
  }

  // The project can already carry the replacement (consolidating two versions of one
  // technology), in which case the swap is purely a removal.
  const alreadyHasReplacement = dataset.projectTechnologies.some(
    (link) => link.projectId === id && link.technologyId === replacementTechnologyId,
  );

  const without = dataset.projectTechnologies.filter(
    (link) => !(link.projectId === id && link.technologyId === currentTechnologyId),
  );

  return {
    ...dataset,
    projectTechnologies: alreadyHasReplacement
      ? without
      : [...without, { projectId: id, technologyId: replacementTechnologyId }],
  };
}

// Employees.

export interface EmployeeInput {
  name: string;
  email: string;
  department: DepartmentValue;
  team: string;
  role: string;
  experienceYears: number;
  isAvailableForAssignment?: boolean;
  avatarUrl?: string | null;
  skills?: { name: string; proficiency: number }[];
  /** Tri-state: absent leaves staffing alone, a string staffs, explicit null unassigns. */
  projectId?: string | null;
  roleOnProject?: string | null;
}

/**
 * Create, or RESURRECT.
 *
 * `email` was `@unique` across every row including soft-deleted ones, with no
 * soft-delete-aware partial index. Failing on a collision would report a clash against a
 * row the user cannot see or restore, so a create against a deleted employee's address
 * revives that row and applies the new values. Their assignment history and audit trail
 * survive, which is the whole point of soft-deleting them.
 */
export function createEmployee(
  dataset: Dataset,
  input: EmployeeInput,
): { dataset: Dataset; id: string } {
  const existing = dataset.employees.find((row) => row.email === input.email);
  if (existing && existing.deletedAt === null) {
    throw new MutationError(`Email "${input.email}" is already in use`);
  }
  if (input.projectId) assertLiveProject(dataset, input.projectId);

  const id = existing?.id ?? newId('emp');
  const scalars = {
    name: input.name,
    email: input.email,
    department: input.department,
    team: input.team,
    role: input.role,
    experienceYears: input.experienceYears,
    isAvailableForAssignment: input.isAvailableForAssignment ?? true,
    avatarUrl: input.avatarUrl ?? null,
  };

  const employees = existing
    ? dataset.employees.map((row) =>
        row.id === id ? { ...row, ...scalars, deletedAt: null } : row,
      )
    : [...dataset.employees, { id, ...scalars, deletedAt: null, createdAt: nowIso() }];

  let next: Dataset = {
    ...dataset,
    employees,
    // Skills are replaced wholesale, never merged — the editor sends the whole set.
    employeeSkills: [
      ...dataset.employeeSkills.filter((skill) => skill.employeeId !== id),
      ...(input.skills ?? []).map((skill) => ({ employeeId: id, ...skill })),
    ],
  };

  if (input.projectId) {
    next = assignEmployeeToProject(next, id, input.projectId, input.roleOnProject ?? null);
  }

  return { dataset: next, id };
}

export function updateEmployee(
  dataset: Dataset,
  id: string,
  patch: Partial<EmployeeInput>,
): Dataset {
  const existing = dataset.employees.find(
    (row) => row.id === id && row.deletedAt === null,
  );
  if (!existing) throw new MutationError(`Employee "${id}" not found`);

  if (patch.email) {
    const clash = dataset.employees.find((row) => row.email === patch.email);
    if (clash && clash.id !== id && clash.deletedAt === null) {
      throw new MutationError(`Email "${patch.email}" is already in use`);
    }
  }
  if (patch.projectId) assertLiveProject(dataset, patch.projectId);

  const scalarKeys = [
    'name',
    'email',
    'department',
    'team',
    'role',
    'experienceYears',
    'isAvailableForAssignment',
  ] as const;

  const changes: Record<string, unknown> = {};
  for (const key of scalarKeys) {
    if (patch[key] !== undefined) changes[key] = patch[key];
  }
  if (patch.avatarUrl !== undefined) changes.avatarUrl = patch.avatarUrl ?? null;

  let next: Dataset = {
    ...dataset,
    employees: dataset.employees.map((row) =>
      row.id === id ? { ...row, ...changes } : row,
    ),
    employeeSkills:
      patch.skills === undefined
        ? dataset.employeeSkills
        : [
            ...dataset.employeeSkills.filter((skill) => skill.employeeId !== id),
            ...patch.skills.map((skill) => ({ employeeId: id, ...skill })),
          ],
  };

  // Tri-state, exactly as the API had it: absent leaves staffing alone, a string re-staffs,
  // an explicit null takes them off whatever they are on.
  if (patch.projectId) {
    next = assignEmployeeToProject(next, id, patch.projectId, patch.roleOnProject ?? null);
  } else if (patch.projectId === null) {
    next = unassignEmployee(next, id);
  }

  return next;
}

/**
 * SOFT delete, always.
 *
 * The join and history rows referencing this person survive on purpose — history is never
 * destroyed. Closing their active assignments at the same time keeps "who is on this
 * project" honest the moment somebody leaves.
 */
export function deleteEmployee(dataset: Dataset, id: string): Dataset {
  const existing = dataset.employees.find(
    (row) => row.id === id && row.deletedAt === null,
  );
  if (!existing) throw new MutationError(`Employee "${id}" not found`);

  const now = nowIso();
  return {
    ...dataset,
    employees: dataset.employees.map((row) =>
      row.id === id
        ? { ...row, deletedAt: now, isAvailableForAssignment: false }
        : row,
    ),
    projectEmployees: dataset.projectEmployees.map((link) =>
      link.employeeId === id && link.unassignedAt === null
        ? { ...link, unassignedAt: now }
        : link,
    ),
  };
}

/**
 * Staff an employee onto a project.
 *
 * An UPSERT on the (projectId, employeeId) pair, not an insert: somebody returning to a
 * project they previously left already has a row, and re-staffing clears its
 * `unassignedAt`. Any other open assignment is closed first, because the scene shows one
 * project per person — with two, `projectAssignments[0]` becomes an arbitrary pick.
 */
export function assignEmployeeToProject(
  dataset: Dataset,
  employeeId: string,
  projectId: string,
  roleOnProject: string | null = null,
): Dataset {
  const employee = dataset.employees.find(
    (row) => row.id === employeeId && row.deletedAt === null,
  );
  if (!employee) throw new MutationError(`Employee "${employeeId}" not found`);
  assertLiveProject(dataset, projectId);

  const now = nowIso();
  const closed = closeOtherAssignments(
    dataset.projectEmployees,
    [employeeId],
    projectId,
    now,
  );

  const hasRow = closed.some(
    (link) => link.employeeId === employeeId && link.projectId === projectId,
  );

  return {
    ...dataset,
    projectEmployees: hasRow
      ? closed.map((link) =>
          link.employeeId === employeeId && link.projectId === projectId
            ? { ...link, unassignedAt: null, assignedAt: now, roleOnProject }
            : link,
        )
      : [
          ...closed,
          { projectId, employeeId, roleOnProject, assignedAt: now, unassignedAt: null },
        ],
  };
}

/** Close every open assignment this person holds. */
export function unassignEmployee(dataset: Dataset, employeeId: string): Dataset {
  const employee = dataset.employees.find(
    (row) => row.id === employeeId && row.deletedAt === null,
  );
  if (!employee) throw new MutationError(`Employee "${employeeId}" not found`);

  const now = nowIso();
  return {
    ...dataset,
    projectEmployees: dataset.projectEmployees.map((link) =>
      link.employeeId === employeeId && link.unassignedAt === null
        ? { ...link, unassignedAt: now }
        : link,
    ),
  };
}
