import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { deriveTechRisk } from './tech-risk';

@Injectable()
export class TechnologiesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * The catalog, with ADOPTION attached: which projects use each technology.
   *
   * This is the reverse of the project panel's "technologies used" list, and together the
   * two directions are the whole of what technology means in this product now —
   * Project -> Technologies, Technology -> Projects. The `ProjectTechnology` join already
   * held it; nothing new is stored.
   *
   * `risk` and `duplicate` are still computed and still returned, because analytics and
   * the CSV export read them. They are simply no longer the point, and the product UI no
   * longer presents technology as something to be modernised.
   */
  async findAll() {
    const technologies = await this.prisma.technology.findMany({
      where: { deletedAt: null },
      include: {
        recommendationsAsCurrent: {
          where: { status: 'Pending' },
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
        // The project rows themselves, not just the join — the reverse view names them.
        projects: {
          where: { project: { deletedAt: null } },
          include: {
            project: {
              select: {
                id: true,
                code: true,
                name: true,
                status: true,
                projectType: true,
                completionPct: true,
              },
            },
          },
        },
      },
      orderBy: [{ name: 'asc' }, { version: 'asc' }],
    });

    // Same technology, several versions in the estate — the standardization signal.
    const versionsByName = new Map<string, number>();
    for (const technology of technologies) {
      versionsByName.set(
        technology.name,
        (versionsByName.get(technology.name) ?? 0) + 1,
      );
    }

    const now = new Date();

    return technologies.map((technology) => ({
      ...technology,
      risk: deriveTechRisk(technology, now),
      /** Adoption: the projects actually using this technology. */
      usedByProjects: technology.projects.map((link) => link.project),
      projectCount: technology.projects.length,
      duplicate: {
        isDuplicate: (versionsByName.get(technology.name) ?? 1) > 1,
        versionsInUse: versionsByName.get(technology.name) ?? 1,
      },
    }));
  }
}
