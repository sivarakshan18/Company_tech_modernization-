import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { UpdateProjectStatusDto } from './dto/update-project-status.dto';
import { ReplaceTechnologyDto } from './dto/replace-technology.dto';
import { deriveSkillGap } from './skill-gap';
import { deriveReadiness } from './readiness';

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
        teamEmployees: {
          where: { unassignedAt: null },
          include: { employee: { include: { skills: true } } },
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

      const readiness = deriveReadiness(
        {
          status: project.status,
          completionPct: project.completionPct,
          healthScore: project.healthScore,
          technologies: technologies.map((technology) => ({
            name: technology.name,
            version: technology.version,
            lifecycleState: technology.lifecycleState,
            eolDate: technology.eolDate,
          })),
          skillGap,
        },
        now,
      );

      return { ...project, skillGap, readiness };
    });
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

    const [project] = await this.prisma.$transaction([
      this.prisma.project.update({
        where: { id },
        data: { status: dto.status },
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
