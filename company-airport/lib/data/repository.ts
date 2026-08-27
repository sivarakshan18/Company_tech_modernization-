/**
 * Dataset -> the four wire shapes `lib/api/adapters.ts` already knows how to read.
 *
 * This is the port of what NestJS used to do between Prisma and the response: the
 * includes, the soft-delete joins, the derivations, and the AI-owned fields the batch used
 * to cache onto rows. Producing the SAME `ApiProject`/`ApiEmployee`/`ApiTechnology`/
 * `ApiFeature` objects is the whole regression strategy - adapters, the store, every HUD
 * component and the entire 3D scene are downstream of this seam and none of them changed.
 *
 * Ported from:
 *   company-airport-api/src/projects/projects.service.ts       (findAll)
 *   company-airport-api/src/employees/employees.service.ts     (EMPLOYEE_INCLUDE, findAll)
 *   company-airport-api/src/technologies/technologies.service.ts
 *   company-airport-api/src/features/features.service.ts
 *
 * Two joins here are load-bearing and were both real bugs once:
 *   * a project's crew filters on `unassignedAt === null` AND `employee.deletedAt === null`
 *     - the join row survives a soft delete on purpose, so filtering on unassignedAt alone
 *     left departed people crewing projects, and team size feeds readiness and velocity;
 *   * an employee's `projectAssignments` takes the MOST RECENT open assignment only, which
 *     is what `assignedFlightId` means.
 */

import type {
  ApiEmployee,
  ApiFeature,
  ApiProject,
  ApiTechnology,
} from '@/lib/api/adapters';
import type { TechnologyUsage } from '@/types';

import { predictVelocity, scoreTechnologies } from '@/lib/data/derive/aiScoring';
import { deriveReadiness } from '@/lib/data/derive/readiness';
import { deriveSkillGap, type SkillGap } from '@/lib/data/derive/skillGap';
import { deriveTechRisk } from '@/lib/data/derive/techRisk';
import { deriveVelocity } from '@/lib/data/derive/velocity';
import type { Dataset, EmployeeRow, TechnologyRow } from '@/lib/data/schema';

/**
 * `ApiProject` plus the skill gap.
 *
 * The old API returned `skillGap` on every project row; `ApiProject` simply never declared
 * it, because skill-gap reporting was removed from the interface and only its
 * *consequences* (a readiness reason, a velocity component) are shown. The CSV export still
 * reports it and Power BI reads that, so it is carried here rather than re-derived inside
 * the export — which would be a second implementation of one decision.
 */
export type ApiProjectWithGap = ApiProject & { skillGap: SkillGap };

/** The business capability list, as `ProjectForm` consumes it. */
export interface ApiBusinessCapability {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

const live = <T extends { deletedAt: string | null }>(rows: T[]): T[] =>
  rows.filter((row) => row.deletedAt === null);

function byName<T extends { name: string }>(a: T, b: T): number {
  return a.name.localeCompare(b.name);
}

function groupBy<T, K>(rows: T[], key: (row: T) => K): Map<K, T[]> {
  const out = new Map<K, T[]>();
  for (const row of rows) {
    const bucket = out.get(key(row));
    if (bucket) bucket.push(row);
    else out.set(key(row), [row]);
  }
  return out;
}

interface SkillRef {
  name: string;
  proficiency: number;
}

/**
 * Indexes every join once per read, so the four builders below are linear rather than
 * quadratic. `findAll()` on the server let Prisma do this; here it is explicit.
 */
function index(dataset: Dataset) {
  const employeeById = new Map(dataset.employees.map((row) => [row.id, row]));
  const technologyById = new Map(dataset.technologies.map((row) => [row.id, row]));
  const projectById = new Map(dataset.projects.map((row) => [row.id, row]));
  const capabilityById = new Map(dataset.businessCapabilities.map((row) => [row.id, row]));

  const skillsByEmployee = groupBy(dataset.employeeSkills, (row) => row.employeeId);
  const techLinksByProject = groupBy(dataset.projectTechnologies, (row) => row.projectId);
  const crewLinksByProject = groupBy(dataset.projectEmployees, (row) => row.projectId);
  const crewLinksByEmployee = groupBy(dataset.projectEmployees, (row) => row.employeeId);
  const historyByProject = groupBy(dataset.projectStatusHistory, (row) => row.projectId);
  const featureTechByFeature = groupBy(dataset.featureTechnologies, (row) => row.featureId);

  return {
    employeeById,
    technologyById,
    projectById,
    capabilityById,
    skillsByEmployee,
    techLinksByProject,
    crewLinksByProject,
    crewLinksByEmployee,
    historyByProject,
    featureTechByFeature,
  };
}

type Index = ReturnType<typeof index>;

function skillsOf(idx: Index, employeeId: string): SkillRef[] {
  // Ordered exactly as EMPLOYEE_INCLUDE did: strongest first, then alphabetical.
  return (idx.skillsByEmployee.get(employeeId) ?? [])
    .map((row) => ({ name: row.name, proficiency: row.proficiency }))
    .sort((a, b) => b.proficiency - a.proficiency || a.name.localeCompare(b.name));
}

/** The one open assignment an employee has, most recent first. */
function activeAssignment(idx: Index, employeeId: string) {
  return (idx.crewLinksByEmployee.get(employeeId) ?? [])
    .filter((link) => link.unassignedAt === null)
    .sort((a, b) => b.assignedAt.localeCompare(a.assignedAt))[0];
}

/** A project's real crew: still assigned AND not soft-deleted. */
function crewOf(idx: Index, projectId: string): EmployeeRow[] {
  return (idx.crewLinksByProject.get(projectId) ?? [])
    .filter((link) => link.unassignedAt === null)
    .map((link) => idx.employeeById.get(link.employeeId))
    .filter((employee): employee is EmployeeRow => !!employee && employee.deletedAt === null);
}

function stackOf(idx: Index, projectId: string): TechnologyRow[] {
  return (idx.techLinksByProject.get(projectId) ?? [])
    .map((link) => idx.technologyById.get(link.technologyId))
    .filter((tech): tech is TechnologyRow => !!tech);
}

// Employees.

export function buildApiEmployees(dataset: Dataset): ApiEmployee[] {
  const idx = index(dataset);
  return live(dataset.employees)
    .slice()
    .sort(byName)
    .map((employee) => {
      const assignment = activeAssignment(idx, employee.id);
      return {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        avatarUrl: employee.avatarUrl,
        department: employee.department,
        team: employee.team,
        role: employee.role,
        skills: skillsOf(idx, employee.id),
        experienceYears: employee.experienceYears,
        isAvailableForAssignment: employee.isAvailableForAssignment,
        projectAssignments: assignment ? [{ projectId: assignment.projectId }] : [],
      };
    });
}

// Projects.

export function buildApiProjects(
  dataset: Dataset,
  now: Date = new Date(),
): ApiProjectWithGap[] {
  const idx = index(dataset);

  return live(dataset.projects)
    .slice()
    .sort(byName)
    .map((project) => {
      const stack = stackOf(idx, project.id);
      const crew = crewOf(idx, project.id);
      const requiredSkills = stack.map((tech) => tech.name);

      const skillGap = deriveSkillGap({
        requiredSkills,
        teamSkills: crew.flatMap((member) => skillsOf(idx, member.id)),
      });

      // `healthScore` was cached on the row by the 30-minute AI batch; it is derived on
      // read now, so a progress edit moves the predicted date immediately instead of
      // after the next batch. Delivered projects keep the delivery date they recorded.
      const prediction = predictVelocity(
        {
          startDate: new Date(project.startDate),
          targetDate: new Date(project.targetDate),
          progressPct: project.completionPct,
        },
        now,
      );

      const readiness = deriveReadiness({
        status: project.status,
        completionPct: project.completionPct,
        healthScore: prediction.healthScore,
        teamSize: crew.length,
        skillGap,
      });

      const velocity = deriveVelocity(
        {
          status: project.status,
          completionPct: project.completionPct,
          startDate: new Date(project.startDate),
          targetDate: new Date(project.targetDate),
          requiredSkills,
          team: crew.map((member) => ({
            experienceYears: member.experienceYears,
            skills: skillsOf(idx, member.id),
          })),
          skillGap,
        },
        now,
      );

      const capability = project.businessCapabilityId
        ? idx.capabilityById.get(project.businessCapabilityId)
        : undefined;
      const manager = project.projectManagerId
        ? idx.employeeById.get(project.projectManagerId)
        : undefined;

      const statusHistory = (idx.historyByProject.get(project.id) ?? [])
        .slice()
        .sort((a, b) => a.changedAt.localeCompare(b.changedAt))
        .map((entry) => ({
          status: entry.status,
          note: entry.note,
          changedAt: entry.changedAt,
          changedBy: entry.changedById
            ? { name: idx.employeeById.get(entry.changedById)?.name ?? 'Unknown' }
            : null,
        }));

      return {
        id: project.id,
        code: project.code,
        createdAt: project.createdAt,
        name: project.name,
        status: project.status,
        priority: project.priority,
        startDate: project.startDate,
        targetDate: project.targetDate,
        predictedDeliveryDate:
          project.actualDeliveryDate ?? prediction.predictedDeliveryDate.toISOString(),
        completionPct: project.completionPct,
        healthScore: prediction.healthScore,
        businessCriticalityRating: project.businessCriticalityRating,
        projectManager: manager ? { name: manager.name } : null,
        businessCapability: capability ? { name: capability.name } : null,
        technologies: stack.map((tech) => ({ technologyId: tech.id })),
        teamEmployees: crew.map((member) => ({ employeeId: member.id })),
        readiness,
        velocity,
        skillGap,
        projectType: project.projectType,
        statusHistory,
      };
    });
}

// Technologies.

export function buildApiTechnologies(
  dataset: Dataset,
  now: Date = new Date(),
): ApiTechnology[] {
  const technologies = live(dataset.technologies)
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));

  // `modernizationScore` and the replacement recommendation were both written by the AI
  // batch into columns; they are derived here from the estate itself, so a recommendation
  // cannot go stale against a technology that has since been updated.
  const scores = scoreTechnologies(
    technologies.map((tech) => ({
      id: tech.id,
      category: tech.category,
      isModern: tech.isModern,
      healthPct: tech.healthPct,
      securityRating: tech.securityRating,
      reliabilityScore: tech.reliabilityScore,
      lifecycleState: tech.lifecycleState,
      eolDate: tech.eolDate ? new Date(tech.eolDate) : null,
    })),
    now,
  );

  const liveProjects = live(dataset.projects);
  const projectById = new Map(liveProjects.map((row) => [row.id, row]));
  const usageByTechnology = groupBy(
    dataset.projectTechnologies.filter((link) => projectById.has(link.projectId)),
    (link) => link.technologyId,
  );

  // A name shared by more than one row means two versions of the same technology are in
  // use somewhere in the estate - the duplicate signal the governance view reads.
  const versionsByName = new Map<string, number>();
  for (const tech of technologies) {
    versionsByName.set(tech.name, (versionsByName.get(tech.name) ?? 0) + 1);
  }

  return technologies.map((tech) => {
    const usedByProjects: TechnologyUsage[] = (usageByTechnology.get(tech.id) ?? [])
      .map((link) => projectById.get(link.projectId))
      .filter((project): project is NonNullable<typeof project> => !!project)
      .map((project) => ({
        id: project.id,
        code: project.code,
        name: project.name,
        status: project.status,
        projectType: project.projectType,
        completionPct: project.completionPct,
      }));

    const score = scores.get(tech.id);
    const versionsInUse = versionsByName.get(tech.name) ?? 1;

    return {
      id: tech.id,
      name: tech.name,
      version: tech.version,
      category: tech.category,
      logoUrl: tech.logoUrl,
      isModern: tech.isModern,
      modernizationScore: score?.modernizationScore ?? 0,
      healthPct: tech.healthPct,
      lifecycleState: tech.lifecycleState,
      securityRating: tech.securityRating,
      reliabilityScore: tech.reliabilityScore,
      modernizationReadiness: tech.modernizationReadiness,
      recommendationsAsCurrent: score?.recommendedReplacementId
        ? [{ recommendedTechnologyId: score.recommendedReplacementId }]
        : [],
      risk: deriveTechRisk(
        { lifecycleState: tech.lifecycleState, eolDate: tech.eolDate ? new Date(tech.eolDate) : null },
        now,
      ),
      duplicate: { isDuplicate: versionsInUse > 1, versionsInUse },
      usedByProjects,
      projectCount: usedByProjects.length,
    };
  });
}

// Features.

/** Enum declaration order, which is what the API's `orderBy` on the enum produced. */
const REUSABILITY_ORDER = ['ReadyForReuse', 'NeedsAdaptation', 'Internal'];

export function buildApiFeatures(dataset: Dataset): ApiFeature[] {
  const idx = index(dataset);
  const projectById = new Map(dataset.projects.map((row) => [row.id, row]));

  return live(dataset.features)
    .slice()
    .sort(
      (a, b) =>
        REUSABILITY_ORDER.indexOf(a.reusabilityStatus) -
          REUSABILITY_ORDER.indexOf(b.reusabilityStatus) || a.name.localeCompare(b.name),
    )
    .flatMap((feature) => {
      const project = projectById.get(feature.projectId);
      // A feature whose source project is gone has nothing to point at; the API's
      // `Restrict` foreign key made this impossible, and dropping it is the equivalent.
      if (!project) return [];

      const owner = feature.ownerEmployeeId
        ? idx.employeeById.get(feature.ownerEmployeeId)
        : undefined;

      return [
        {
          id: feature.id,
          name: feature.name,
          slug: feature.slug,
          description: feature.description,
          docUrl: feature.docUrl,
          reusabilityStatus: feature.reusabilityStatus,
          project: { id: project.id, name: project.name, code: project.code },
          ownerEmployee: owner
            ? {
                id: owner.id,
                name: owner.name,
                email: owner.email,
                team: owner.team,
                role: owner.role,
              }
            : null,
          technologies: (idx.featureTechByFeature.get(feature.id) ?? [])
            .map((link) => idx.technologyById.get(link.technologyId))
            .filter((tech): tech is TechnologyRow => !!tech)
            .map((tech) => ({
              technology: { id: tech.id, name: tech.name, version: tech.version },
            })),
        },
      ];
    });
}

// Business capabilities.

export function buildApiCapabilities(dataset: Dataset): ApiBusinessCapability[] {
  return dataset.businessCapabilities.slice().sort(byName);
}
