import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from '../projects/projects.service';
import { TechnologiesService } from '../technologies/technologies.service';
import { toCsv } from './csv';

/**
 * Flat, one-row-per-entity extracts for Power BI (Web connector) and any other
 * reporting tool.
 *
 * These reuse ProjectsService/TechnologiesService rather than re-querying, so the
 * derived columns — readiness, skill gap, technology risk — are byte-for-byte the same
 * decisions the 3D experience shows. A report that disagreed with the airport would be
 * worse than no report.
 */
@Injectable()
export class ExportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly projects: ProjectsService,
    private readonly technologies: TechnologiesService,
  ) {}

  async projectsCsv(): Promise<string> {
    const projects = await this.projects.findAll();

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
      projects.map((project) => [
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
        project.technologies.length,
        project.technologies.filter(
          (link) => link.technology.lifecycleState === 'Deprecated',
        ).length,
        project.teamEmployees.length,
        project.projectManager?.name ?? '',
        project.businessCapability?.name ?? '',
        project.startDate,
        project.targetDate,
        project.predictedDeliveryDate,
        project.actualDeliveryDate,
      ]),
    );
  }

  async technologiesCsv(): Promise<string> {
    const technologies = await this.technologies.findAll();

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
      technologies.map((technology) => [
        technology.id,
        technology.name,
        technology.version,
        technology.category,
        technology.risk.level,
        technology.risk.label,
        technology.risk.daysToEol,
        technology.eolDate,
        technology.latestVersion,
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
      ]),
    );
  }

  /** One row per (project, missing skill) — the shape a Power BI matrix wants. */
  async skillGapsCsv(): Promise<string> {
    const projects = await this.projects.findAll();

    const rows = projects.flatMap((project) =>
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
    );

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
      rows,
    );
  }

  async featuresCsv(): Promise<string> {
    const features = await this.prisma.feature.findMany({
      where: { deletedAt: null },
      include: {
        project: { select: { code: true, name: true } },
        ownerEmployee: { select: { name: true, email: true, team: true } },
        technologies: {
          include: { technology: { select: { name: true, version: true } } },
        },
      },
      orderBy: { name: 'asc' },
    });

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
  async employeeSkillsCsv(): Promise<string> {
    const employees = await this.prisma.employee.findMany({
      where: { deletedAt: null },
      include: {
        skills: { orderBy: { name: 'asc' } },
        projectAssignments: {
          where: { unassignedAt: null },
          include: { project: { select: { code: true, name: true } } },
        },
      },
      orderBy: { name: 'asc' },
    });

    const rows = employees.flatMap((employee) =>
      employee.skills.map((skill) => [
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
        employee.projectAssignments
          .map((assignment) => assignment.project.code)
          .join(' | '),
      ]),
    );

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
      rows,
    );
  }
}
