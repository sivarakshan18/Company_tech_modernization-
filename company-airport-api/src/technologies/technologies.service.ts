import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { deriveTechRisk } from './tech-risk';

@Injectable()
export class TechnologiesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * The catalog with its derived governance signals attached: lifecycle risk (from
   * `eolDate`, computed at read time) and duplicate detection (two rows sharing a
   * `name` means two versions of the same technology are in use somewhere).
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
        projects: { where: { project: { deletedAt: null } } },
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
      projectCount: technology.projects.length,
      duplicate: {
        isDuplicate: (versionsByName.get(technology.name) ?? 1) > 1,
        versionsInUse: versionsByName.get(technology.name) ?? 1,
      },
    }));
  }
}
