import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from '../projects/projects.service';
import { TechnologiesService } from '../technologies/technologies.service';
import { TECH_RISK_WEIGHT } from '../technologies/tech-risk';

/**
 * The Control Tower's intelligence layer.
 *
 * This used to be a passthrough of the latest MetricValue per definition — it computed
 * nothing. It now answers the questions the tower exists to answer: which projects are
 * healthy, which technologies are outdated or duplicated, where the skill gaps are, and
 * what should be modernized first. Everything is derived from the same
 * ProjectsService/TechnologiesService reads the 3D experience uses, so the dashboard and
 * the airport can never disagree.
 */
@Injectable()
export class AnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly projects: ProjectsService,
    private readonly technologies: TechnologiesService,
  ) {}

  async overview() {
    const [projects, technologies, features, definitions] = await Promise.all([
      this.projects.findAll(),
      this.technologies.findAll(),
      this.prisma.feature.findMany({
        where: { deletedAt: null },
        include: { project: { select: { name: true } } },
      }),
      this.prisma.metricDefinition.findMany({
        where: { isActive: true },
        orderBy: { displayName: 'asc' },
      }),
    ]);

    // ── Metrics (the original passthrough, kept) ───────────────────────
    const metrics = await Promise.all(
      definitions.map(async (definition) => {
        const latest = await this.prisma.metricValue.findFirst({
          where: { metricDefinitionId: definition.id },
          orderBy: { recordedAt: 'desc' },
        });
        return {
          key: definition.key,
          displayName: definition.displayName,
          unit: definition.unit,
          value: latest?.value ?? null,
          recordedAt: latest?.recordedAt ?? null,
        };
      }),
    );

    // ── Project health & readiness ─────────────────────────────────────
    const byStatus = countBy(projects, (project) => project.status);
    const byReadiness = countBy(projects, (project) => project.readiness.level);

    const avgCompletion = mean(
      projects.map((project) => project.completionPct),
    );
    const avgHealth = mean(projects.map((project) => project.healthScore));

    // ── Technology risk ────────────────────────────────────────────────
    const byRisk = countBy(technologies, (technology) => technology.risk.level);
    const atRiskTechnologies = technologies
      .filter((technology) => technology.risk.level !== 'supported')
      .sort(
        (a, b) =>
          TECH_RISK_WEIGHT[b.risk.level] - TECH_RISK_WEIGHT[a.risk.level] ||
          a.modernizationScore - b.modernizationScore,
      )
      .map((technology) => ({
        id: technology.id,
        name: technology.name,
        version: technology.version,
        category: technology.category,
        risk: technology.risk,
        modernizationScore: technology.modernizationScore,
        projectCount: technology.projectCount,
      }));

    // ── Duplicate technologies (standardization opportunities) ─────────
    const duplicateGroups = groupBy(
      technologies,
      (technology) => technology.name,
    )
      .filter((group) => group.items.length > 1)
      .map((group) => ({
        name: group.key,
        versionsInUse: group.items.length,
        projectCount: group.items.reduce(
          (sum, item) => sum + item.projectCount,
          0,
        ),
        versions: group.items.map((item) => ({
          id: item.id,
          version: item.version,
          risk: item.risk,
          projectCount: item.projectCount,
          modernizationScore: item.modernizationScore,
        })),
      }))
      .sort(
        (a, b) =>
          b.versionsInUse - a.versionsInUse || b.projectCount - a.projectCount,
      );

    // ── Skill gaps ─────────────────────────────────────────────────────
    const skillGaps = projects
      .filter((project) => project.skillGap.level !== 'none')
      .map((project) => ({
        projectId: project.id,
        projectName: project.name,
        level: project.skillGap.level,
        coverage: project.skillGap.coverage,
        missing: project.skillGap.missing,
      }))
      .sort((a, b) => a.coverage - b.coverage);

    // Which skills are scarcest across the whole portfolio.
    const scarcity = new Map<string, number>();
    for (const gap of skillGaps) {
      for (const entry of gap.missing) {
        scarcity.set(entry.skill, (scarcity.get(entry.skill) ?? 0) + 1);
      }
    }
    const scarcestSkills = [...scarcity.entries()]
      .map(([skill, projectCount]) => ({ skill, projectCount }))
      .sort(
        (a, b) =>
          b.projectCount - a.projectCount || a.skill.localeCompare(b.skill),
      )
      .slice(0, 8);

    // ── Modernization priorities ───────────────────────────────────────
    const pendingRecommendations =
      await this.prisma.technologyRecommendation.findMany({
        where: { status: 'Pending' },
        include: {
          currentTechnology: {
            select: { id: true, name: true, version: true },
          },
          recommendedTechnology: {
            select: { id: true, name: true, version: true },
          },
        },
        orderBy: { confidenceScore: 'desc' },
      });

    const modernizationPriorities = pendingRecommendations.map(
      (recommendation) => {
        const current = technologies.find(
          (item) => item.id === recommendation.currentTechnologyId,
        );
        return {
          recommendationId: recommendation.id,
          current: recommendation.currentTechnology,
          recommended: recommendation.recommendedTechnology,
          confidenceScore: recommendation.confidenceScore,
          rationale: recommendation.rationale,
          risk: current?.risk ?? null,
          projectCount: current?.projectCount ?? 0,
        };
      },
    );

    // ── Feature reuse ──────────────────────────────────────────────────
    const featureReuse = {
      total: features.length,
      readyForReuse: features.filter(
        (feature) => feature.reusabilityStatus === 'ReadyForReuse',
      ).length,
      byProject: groupBy(features, (feature) => feature.project.name)
        .map((group) => ({ project: group.key, count: group.items.length }))
        .sort((a, b) => b.count - a.count),
    };

    return {
      metrics,
      projects: {
        total: projects.length,
        byStatus,
        byReadiness,
        avgCompletion,
        avgHealth,
        atRisk: projects
          .filter((project) => project.readiness.level !== 'ready')
          .map((project) => ({
            id: project.id,
            name: project.name,
            status: project.status,
            readiness: project.readiness,
            completionPct: project.completionPct,
          })),
      },
      technology: {
        total: technologies.length,
        byRisk,
        atRisk: atRiskTechnologies,
        duplicates: duplicateGroups,
      },
      skills: { gaps: skillGaps, scarcest: scarcestSkills },
      modernization: { priorities: modernizationPriorities },
      features: featureReuse,
    };
  }

  /**
   * Full time series per metric — the trend view. The overview returns only the latest
   * point per definition, which cannot show a direction.
   */
  async trends(keys?: string[]) {
    const definitions = await this.prisma.metricDefinition.findMany({
      where: { isActive: true, ...(keys?.length ? { key: { in: keys } } : {}) },
      orderBy: { displayName: 'asc' },
      include: { values: { orderBy: { recordedAt: 'asc' } } },
    });

    return {
      series: definitions.map((definition) => ({
        key: definition.key,
        displayName: definition.displayName,
        unit: definition.unit,
        points: definition.values.map((value) => ({
          recordedAt: value.recordedAt,
          value: value.value,
        })),
      })),
    };
  }
}

// ── Small local helpers (no lodash dependency in this project) ─────────

function countBy<T>(
  items: T[],
  key: (item: T) => string,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const item of items) {
    const k = key(item);
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

function groupBy<T>(
  items: T[],
  key: (item: T) => string,
): { key: string; items: T[] }[] {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    const bucket = map.get(k);
    if (bucket) bucket.push(item);
    else map.set(k, [item]);
  }
  return [...map.entries()].map(([k, groupItems]) => ({
    key: k,
    items: groupItems,
  }));
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  const total = values.reduce((sum, value) => sum + value, 0);
  return Number((total / values.length).toFixed(3));
}
