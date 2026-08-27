/**
 * The Power BI / spreadsheet extracts, built in the browser.
 *
 * Ported from company-airport-api/src/export/{csv.ts,export.service.ts}. They used to be
 * `GET /export/*.csv` on the backend, proxied through a Next route handler and served to an
 * `<a download>`; the nav rail now builds the same bytes from the loaded dataset and hands
 * them to the browser as a Blob.
 *
 * Same principle as before: these read the SAME derived values the airport shows, through
 * `repository.ts`, rather than re-deriving them. A report that disagreed with the airport
 * would be worse than no report.
 *
 * One consumer did not survive the migration and could not: Power BI's Web connector used
 * to poll `http://localhost:3001/export/projects.csv`. There is no server to poll now, so a
 * reporting tool reads the workbook — or one of these downloads — directly.
 */

import { getDataset } from '@/lib/data/current';
import {
  buildApiFeatures,
  buildApiProjects,
  buildApiTechnologies,
} from '@/lib/data/repository';
import type { Dataset } from '@/lib/data/schema';

export type CsvValue = string | number | boolean | Date | null | undefined;

function escapeCell(value: CsvValue): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  const text = String(value);
  // Quote when the cell could otherwise break the row, doubling embedded quotes.
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(columns: string[], rows: CsvValue[][]): string {
  const lines = [columns.map(escapeCell).join(',')];
  for (const row of rows) lines.push(row.map(escapeCell).join(','));
  // Trailing newline so the last record is well-formed for strict readers.
  return `${lines.join('\r\n')}\r\n`;
}

/** The reports the nav rail offers, in menu order. */
export const REPORT_NAMES = [
  'projects',
  'technologies',
  'features',
  'employee-skills',
  'skill-gaps',
] as const;

export type ReportName = (typeof REPORT_NAMES)[number];

function projectsCsv(dataset: Dataset): string {
  const projects = buildApiProjects(dataset);
  const lifecycleById = new Map(
    dataset.technologies.map((tech) => [tech.id, tech.lifecycleState]),
  );
  const stackByProject = new Map<string, string[]>();
  for (const link of dataset.projectTechnologies) {
    const bucket = stackByProject.get(link.projectId);
    if (bucket) bucket.push(link.technologyId);
    else stackByProject.set(link.projectId, [link.technologyId]);
  }
  const actualById = new Map(
    dataset.projects.map((row) => [row.id, row.actualDeliveryDate]),
  );

  return toCsv(
    [
      'project_id',
      'code',
      'name',
      'status',
      'priority',
      'readiness_level',
      'readiness_reasons',
      'completion_pct',
      'health_score',
      'business_criticality',
      'skill_gap_level',
      'skill_gap_coverage',
      'missing_skills',
      'technology_count',
      'deprecated_technology_count',
      'team_size',
      'project_manager',
      'business_capability',
      'start_date',
      'target_date',
      'predicted_delivery_date',
      'actual_delivery_date',
    ],
    projects.map((project) => {
      const stack = stackByProject.get(project.id) ?? [];
      return [
        project.id,
        project.code,
        project.name,
        project.status,
        project.priority,
        project.readiness.level,
        project.readiness.reasons.join(' | '),
        project.completionPct,
        project.healthScore,
        project.businessCriticalityRating,
        project.skillGap.level,
        project.skillGap.coverage,
        project.skillGap.missing.map((entry) => entry.skill).join(' | '),
        stack.length,
        stack.filter((id) => lifecycleById.get(id) === 'Deprecated').length,
        project.teamEmployees.length,
        project.projectManager?.name ?? '',
        project.businessCapability?.name ?? '',
        project.startDate,
        project.targetDate,
        project.predictedDeliveryDate,
        actualById.get(project.id) ?? null,
      ];
    }),
  );
}

function technologiesCsv(dataset: Dataset): string {
  const technologies = buildApiTechnologies(dataset);
  // eolDate and latestVersion are raw columns the wire shape never carried — the HUD has no
  // use for them, but the governance report does.
  const rawById = new Map(dataset.technologies.map((row) => [row.id, row]));

  return toCsv(
    [
      'technology_id',
      'name',
      'version',
      'category',
      'risk_level',
      'risk_label',
      'days_to_eol',
      'eol_date',
      'latest_version',
      'lifecycle_state',
      'modernization_readiness',
      'modernization_score',
      'health_pct',
      'security_rating',
      'reliability_score',
      'is_modern',
      'project_count',
      'is_duplicate',
      'versions_in_use',
    ],
    technologies.map((technology) => {
      const raw = rawById.get(technology.id);
      return [
        technology.id,
        technology.name,
        technology.version,
        technology.category,
        technology.risk.level,
        technology.risk.label,
        technology.risk.daysToEol,
        raw?.eolDate ?? null,
        raw?.latestVersion ?? null,
        technology.lifecycleState,
        technology.modernizationReadiness,
        technology.modernizationScore,
        technology.healthPct,
        technology.securityRating,
        technology.reliabilityScore,
        technology.isModern,
        technology.projectCount,
        technology.duplicate.isDuplicate,
        technology.duplicate.versionsInUse,
      ];
    }),
  );
}

/** One row per (project, missing skill) — the shape a Power BI matrix wants. */
function skillGapsCsv(dataset: Dataset): string {
  const projects = buildApiProjects(dataset);
  return toCsv(
    [
      'project_id',
      'project_code',
      'project_name',
      'gap_level',
      'coverage',
      'missing_skill',
      'best_proficiency_on_team',
      'team_size',
    ],
    projects.flatMap((project) =>
      project.skillGap.missing.map((entry) => [
        project.id,
        project.code,
        project.name,
        project.skillGap.level,
        project.skillGap.coverage,
        entry.skill,
        entry.bestProficiency,
        project.teamEmployees.length,
      ]),
    ),
  );
}

function featuresCsv(dataset: Dataset): string {
  const features = buildApiFeatures(dataset)
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));

  return toCsv(
    [
      'feature_id',
      'name',
      'slug',
      'description',
      'reusability_status',
      'source_project_code',
      'source_project_name',
      'owner_name',
      'owner_email',
      'owner_team',
      'technologies',
      'doc_url',
    ],
    features.map((feature) => [
      feature.id,
      feature.name,
      feature.slug,
      feature.description,
      feature.reusabilityStatus,
      feature.project.code,
      feature.project.name,
      feature.ownerEmployee?.name ?? '',
      feature.ownerEmployee?.email ?? '',
      feature.ownerEmployee?.team ?? '',
      feature.technologies
        .map((link) => `${link.technology.name} ${link.technology.version}`)
        .join(' | '),
      feature.docUrl,
    ]),
  );
}

/** One row per (employee, skill) — feeds capability heatmaps. */
function employeeSkillsCsv(dataset: Dataset): string {
  const projectCodeById = new Map(dataset.projects.map((row) => [row.id, row.code]));
  const employees = dataset.employees
    .filter((row) => row.deletedAt === null)
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));

  const skillsByEmployee = new Map<string, { name: string; proficiency: number }[]>();
  for (const skill of dataset.employeeSkills) {
    const bucket = skillsByEmployee.get(skill.employeeId);
    if (bucket) bucket.push(skill);
    else skillsByEmployee.set(skill.employeeId, [skill]);
  }

  return toCsv(
    [
      'employee_id',
      'name',
      'email',
      'department',
      'team',
      'role',
      'experience_years',
      'available_for_assignment',
      'skill',
      'proficiency',
      'assigned_projects',
    ],
    employees.flatMap((employee) => {
      const assigned = dataset.projectEmployees
        .filter((link) => link.employeeId === employee.id && link.unassignedAt === null)
        .map((link) => projectCodeById.get(link.projectId) ?? '')
        .join(' | ');

      return (skillsByEmployee.get(employee.id) ?? [])
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((skill) => [
          employee.id,
          employee.name,
          employee.email,
          employee.department,
          employee.team,
          employee.role,
          employee.experienceYears,
          employee.isAvailableForAssignment,
          skill.name,
          skill.proficiency,
          assigned,
        ]);
    }),
  );
}

const BUILDERS: Record<ReportName, (dataset: Dataset) => string> = {
  projects: projectsCsv,
  technologies: technologiesCsv,
  features: featuresCsv,
  'employee-skills': employeeSkillsCsv,
  'skill-gaps': skillGapsCsv,
};

export function buildReport(name: ReportName, dataset: Dataset = getDataset()): string {
  return BUILDERS[name](dataset);
}
