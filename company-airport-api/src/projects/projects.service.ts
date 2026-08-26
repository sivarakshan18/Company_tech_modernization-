import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectProgressDto } from './dto/update-project-progress.dto';
import { UpdateProjectStatusDto } from './dto/update-project-status.dto';
import { ReplaceTechnologyDto } from './dto/replace-technology.dto';
import { deriveSkillGap } from './skill-gap';
import { deriveReadiness } from './readiness';
import { deriveVelocity } from './velocity';

/** Kebab-case slug, matching the hand-written slugs in the seed data. */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Every project with its derived intelligence attached: skill gap and departure
   * readiness are computed here rather than in the client so the 3D experience, the
   * analytics roll-up and the Power BI export all read the same decision.
   */
  async findAll() {
    const projects = await this.prisma.project.findMany({
      where: { deletedAt: null },
      include: {
        projectManager: true,
        businessCapability: true,
        technologies: { include: { technology: true } },
        // The employee AND their skills are needed here — a gap cannot be computed
        // from join rows alone, which is all this used to select.
        // Soft-deleted people are NOT on the crew. The join row survives a soft delete by
        // design (history is never destroyed), so filtering on unassignedAt alone kept
        // departed employees staffing projects forever — and because team size, their
        // skills and their experience all feed readiness, velocity and the skill gap, a
        // project could read fully crewed with nobody actually on it. Found when the crew
        // panel showed "Team 4 / Crew · 1": three of the four no longer existed.
        teamEmployees: {
          where: { unassignedAt: null, employee: { deletedAt: null } },
          include: { employee: { include: { skills: true } } },
        },
        // The append-only audit trail, oldest first — this is the project's real
        // timeline, and it was being written on every status change but never read.
        // Included here rather than behind a second endpoint so it arrives with the
        // 60-second refresh the frontend already runs.
        statusHistory: {
          orderBy: { changedAt: 'asc' },
          include: { changedBy: { select: { name: true } } },
        },
      },
      orderBy: { name: 'asc' },
    });

    const now = new Date();

    return projects.map((project) => {
      const technologies = project.technologies.map((link) => link.technology);

      const skillGap = deriveSkillGap({
        requiredSkills: technologies.map((technology) => technology.name),
        teamSkills: project.teamEmployees.flatMap((member) =>
          member.employee.skills.map((skill) => ({
            name: skill.name,
            proficiency: skill.proficiency,
          })),
        ),
      });

      const readiness = deriveReadiness({
        status: project.status,
        completionPct: project.completionPct,
        healthScore: project.healthScore,
        teamSize: project.teamEmployees.length,
        skillGap,
      });

      // Execution velocity, derived at read time and never persisted — it must not be
      // confused with `healthScore`, which the AI batch owns and which answers a different
      // question. Before this existed the frontend simply renamed healthScore "velocity",
      // so team changes had no effect on how fast an aircraft moved.
      const velocity = deriveVelocity(
        {
          status: project.status,
          completionPct: project.completionPct,
          startDate: project.startDate,
          targetDate: project.targetDate,
          requiredSkills: technologies.map((technology) => technology.name),
          team: project.teamEmployees.map((member) => ({
            experienceYears: member.employee.experienceYears,
            skills: member.employee.skills.map((skill) => ({
              name: skill.name,
              proficiency: skill.proficiency,
            })),
          })),
          skillGap,
        },
        now,
      );

      return { ...project, skillGap, readiness, velocity };
    });
  }

  /**
   * One project, enriched exactly as the list is.
   *
   * Deliberately implemented on top of findAll() rather than as a second query with its
   * own derivation block: skill gap, readiness and velocity are decisions, and two code
   * paths computing a decision is how they drift. The list is four rows here and bounded
   * by the fleet size by construction, so the cost is not worth a divergence risk.
   */
  async findOne(id: string) {
    const project = (await this.findAll()).find((entry) => entry.id === id);
    if (!project) throw new NotFoundException(`Project "${id}" not found`);
    return project;
  }

  /**
   * Create a project with its optional relations in one transaction.
   *
   * The write order mirrors the seed script, which is the reference implementation of the
   * create-time invariant: the project row, then the initial ProjectStatusHistory row
   * (never a status without history), then the technology and team joins, then any
   * features. `code` is server-generated — the form never asks for it — and
   * `healthScore`/`predictedDeliveryDate` stay at their schema defaults until the AI
   * batch picks the new row up.
   */
  async create(dto: CreateProjectDto) {
    const technologyIds = [...new Set(dto.technologyIds ?? [])];
    const teamEmployeeIds = [...new Set(dto.teamEmployeeIds ?? [])];

    // Referential pre-checks outside the transaction, so the caller gets a named 404
    // instead of a foreign-key error.
    if (dto.businessCapabilityId) {
      const capability = await this.prisma.businessCapability.findUnique({
        where: { id: dto.businessCapabilityId },
      });
      if (!capability) {
        throw new NotFoundException(
          `Business capability "${dto.businessCapabilityId}" not found`,
        );
      }
    }
    if (dto.projectManagerId) {
      const manager = await this.prisma.employee.findFirst({
        where: { id: dto.projectManagerId, deletedAt: null },
      });
      if (!manager) {
        throw new NotFoundException(
          `Employee "${dto.projectManagerId}" not found`,
        );
      }
    }
    if (technologyIds.length > 0) {
      const found = await this.prisma.technology.findMany({
        where: { id: { in: technologyIds }, deletedAt: null },
        select: { id: true },
      });
      const missing = technologyIds.filter(
        (id) => !found.some((row) => row.id === id),
      );
      if (missing.length > 0) {
        throw new NotFoundException(`Technology "${missing[0]}" not found`);
      }
    }
    if (teamEmployeeIds.length > 0) {
      const found = await this.prisma.employee.findMany({
        where: { id: { in: teamEmployeeIds }, deletedAt: null },
        select: { id: true },
      });
      const missing = teamEmployeeIds.filter(
        (id) => !found.some((row) => row.id === id),
      );
      if (missing.length > 0) {
        throw new NotFoundException(`Employee "${missing[0]}" not found`);
      }
    }

    const code = await this.generateProjectCode(dto.name);
    const status = dto.status ?? 'Planning';
    const now = new Date();

    const created = await this.prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          code,
          name: dto.name.trim(),
          description: dto.description ?? null,
          status,
          priority: dto.priority,
          projectType: dto.projectType ?? null,
          startDate: new Date(dto.startDate),
          targetDate: new Date(dto.targetDate),
          completionPct: dto.completionPct ?? 0,
          businessCriticalityRating: dto.businessCriticalityRating,
          businessCapabilityId: dto.businessCapabilityId ?? null,
          projectManagerId: dto.projectManagerId ?? null,
        },
      });

      // The status/history invariant: every status value the row has ever held exists in
      // the audit trail, including the first. Note text matches the seed script's.
      await tx.projectStatusHistory.create({
        data: {
          projectId: project.id,
          status,
          note: 'Initial status on project creation.',
        },
      });

      if (technologyIds.length > 0) {
        await tx.projectTechnology.createMany({
          data: technologyIds.map((technologyId) => ({
            projectId: project.id,
            technologyId,
          })),
        });
      }

      if (teamEmployeeIds.length > 0) {
        // One project per employee is a scene assumption (the crowd shows each person in
        // one queue) — close any other active assignment first, exactly as
        // EmployeesService.assignToProject does for a single employee.
        await tx.projectEmployee.updateMany({
          where: { employeeId: { in: teamEmployeeIds }, unassignedAt: null },
          data: { unassignedAt: now },
        });
        await tx.projectEmployee.createMany({
          data: teamEmployeeIds.map((employeeId) => ({
            projectId: project.id,
            employeeId,
          })),
        });
      }

      for (const feature of dto.features ?? []) {
        const slug = await this.dedupeFeatureSlug(tx, slugify(feature.name));
        const createdFeature = await tx.feature.create({
          data: {
            name: feature.name.trim(),
            slug,
            description: feature.description ?? null,
            reusabilityStatus: 'Internal',
            projectId: project.id,
          },
        });
        const links = [...new Set(feature.technologyIds ?? [])];
        if (links.length > 0) {
          await tx.featureTechnology.createMany({
            data: links.map((technologyId) => ({
              featureId: createdFeature.id,
              technologyId,
            })),
          });
        }
      }

      return project;
    });

    // Same shape as replaceTechnology's response: the fully derived row (skill gap,
    // readiness, includes), so the client learns everything in one round trip.
    const [enriched] = await this.findAll().then((projects) =>
      projects.filter((entry) => entry.id === created.id),
    );
    return enriched;
  }

  /**
   * `PRJ-<STEM>-NN`, the seed data's format, deduped by prefix. The collision query must
   * NOT filter soft-deleted rows: `code` is @unique across ALL rows (the same trap as
   * Employee.email), so a deleted project still occupies its code.
   */
  private async generateProjectCode(name: string): Promise<string> {
    const stem =
      name
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '')
        .slice(0, 4) || 'NEW';
    const prefix = `PRJ-${stem}-`;
    const existing = await this.prisma.project.findMany({
      where: { code: { startsWith: prefix } },
      select: { code: true },
    });
    const taken = new Set(existing.map((row) => row.code));
    for (let n = 1; ; n += 1) {
      const candidate = `${prefix}${String(n).padStart(2, '0')}`;
      if (!taken.has(candidate)) return candidate;
    }
  }

  /** Feature.slug is @unique across ALL rows too — dedupe with -2, -3… suffixes. */
  private async dedupeFeatureSlug(
    tx: Pick<PrismaService, 'feature'>,
    base: string,
  ): Promise<string> {
    const slug = base || 'feature';
    const existing = await tx.feature.findMany({
      where: { slug: { startsWith: slug } },
      select: { slug: true },
    });
    const taken = new Set(existing.map((row) => row.slug));
    if (!taken.has(slug)) return slug;
    for (let n = 2; ; n += 1) {
      const candidate = `${slug}-${n}`;
      if (!taken.has(candidate)) return candidate;
    }
  }

  // Status transitions always pair the denormalized current value with an
  // append-only ProjectStatusHistory row — see CLAUDE.md's Gotchas.
  async updateStatus(id: string, dto: UpdateProjectStatusDto) {
    const existing = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Project "${id}" not found`);
    }

    // A DELIVERY IS A CLAIM ABOUT THE WORK, not a label anyone may apply. The 3D experience
    // flies a project to the client's airport and offers to record the delivery when it
    // lands, and the UI only offers that for a finished project — but a frontend gate is
    // advisory, and this is the record other people read. A project that is not complete
    // cannot be Delivered.
    if (dto.status === 'Delivered' && existing.completionPct < 100) {
      throw new BadRequestException(
        `Project "${id}" is ${existing.completionPct}% complete — only a project at 100% can be marked Delivered.`,
      );
    }

    const [project] = await this.prisma.$transaction([
      this.prisma.project.update({
        where: { id },
        data: {
          status: dto.status,
          // Stamped once and never overwritten: the date a project was delivered is a fact
          // about the first delivery, so re-applying the status (or a later correction that
          // passes back through Delivered) must not move it.
          ...(dto.status === 'Delivered' && !existing.actualDeliveryDate
            ? { actualDeliveryDate: new Date() }
            : {}),
        },
      }),
      this.prisma.projectStatusHistory.create({
        data: {
          projectId: id,
          status: dto.status,
          note: dto.note,
          changedById: dto.changedById,
        },
      }),
    ]);

    // Return the ENRICHED row, as create() and replaceTechnology() already do. This route
    // used to hand back the bare Prisma row — the one write in the module whose response
    // shape disagreed with the rest, which is the kind of difference a caller only discovers
    // by reading a `readiness` that is undefined.
    return this.enriched(project.id);
  }

  /**
   * Record work done on a project.
   *
   * Completion is a MEASUREMENT and status is a JUDGEMENT, which is why this is its own route
   * and why it writes NO ProjectStatusHistory row: the append-only history exists to record
   * status transitions, and inserting a row here would fill the project's timeline with
   * entries that say nothing changed. (See CLAUDE.md's Gotchas — the invariant binds status
   * writes, not every write.)
   */
  async updateProgress(id: string, dto: UpdateProjectProgressDto) {
    const existing = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Project "${id}" not found`);
    }

    // A delivered project's completion is settled. Letting it move would also un-anchor the
    // Delivered guard above, which is the only thing standing between a 40% project and a
    // delivery record.
    if (existing.status === 'Delivered') {
      throw new BadRequestException(
        `Project "${id}" has been delivered — its completion is settled.`,
      );
    }

    await this.prisma.project.update({
      where: { id },
      data: { completionPct: dto.completionPct },
    });

    return this.enriched(id);
  }

  /** One project, through the single derivation path, so no write invents its own shape. */
  private async enriched(id: string) {
    const [project] = await this.findAll().then((projects) =>
      projects.filter((entry) => entry.id === id),
    );
    return project;
  }

  /**
   * Modernization action: swap one technology on a project for another.
   *
   * This is the write half of the Fuel & Upgrade Station — without it "queue upgrade"
   * is theatre. `Project.status` is deliberately NOT touched here (so no
   * ProjectStatusHistory row is required); the project's readiness simply recomputes
   * on the next read, which is what makes the aircraft re-assess.
   */
  async replaceTechnology(id: string, dto: ReplaceTechnologyDto) {
    const project = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
      include: { technologies: true },
    });
    if (!project) {
      throw new NotFoundException(`Project "${id}" not found`);
    }

    const holdsCurrent = project.technologies.some(
      (link) => link.technologyId === dto.currentTechnologyId,
    );
    if (!holdsCurrent) {
      throw new BadRequestException(
        `Project "${id}" does not use technology "${dto.currentTechnologyId}"`,
      );
    }

    const replacement = await this.prisma.technology.findFirst({
      where: { id: dto.replacementTechnologyId, deletedAt: null },
    });
    if (!replacement) {
      throw new NotFoundException(
        `Technology "${dto.replacementTechnologyId}" not found`,
      );
    }

    const alreadyHasReplacement = project.technologies.some(
      (link) => link.technologyId === dto.replacementTechnologyId,
    );

    await this.prisma.$transaction([
      this.prisma.projectTechnology.delete({
        where: {
          projectId_technologyId: {
            projectId: id,
            technologyId: dto.currentTechnologyId,
          },
        },
      }),
      // A project can already carry the replacement (consolidating two versions),
      // in which case the swap is purely a removal.
      ...(alreadyHasReplacement
        ? []
        : [
            this.prisma.projectTechnology.create({
              data: {
                projectId: id,
                technologyId: dto.replacementTechnologyId,
              },
            }),
          ]),
      // Resolve the recommendation that suggested this move, so reruns of the AI
      // batch do not keep proposing something already done.
      this.prisma.technologyRecommendation.updateMany({
        where: {
          currentTechnologyId: dto.currentTechnologyId,
          recommendedTechnologyId: dto.replacementTechnologyId,
          status: 'Pending',
        },
        data: { status: 'Accepted', resolvedAt: new Date() },
      }),
    ]);

    const [updated] = await this.findAll().then((projects) =>
      projects.filter((entry) => entry.id === id),
    );
    return updated;
  }
}
