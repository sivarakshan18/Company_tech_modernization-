import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FeaturesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * The reusable-feature catalog: what has already been built, by whom, and who to
   * ask about it. The point is discovery — a team about to build fingerprint auth
   * should find the project that already shipped it — so search spans the feature's
   * own text AND the technologies it was built with.
   */
  findAll(query?: string) {
    const q = query?.trim();

    return this.prisma.feature.findMany({
      where: {
        deletedAt: null,
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' as const } },
                { description: { contains: q, mode: 'insensitive' as const } },
                {
                  technologies: {
                    some: {
                      technology: {
                        name: { contains: q, mode: 'insensitive' as const },
                      },
                    },
                  },
                },
                {
                  project: {
                    name: { contains: q, mode: 'insensitive' as const },
                  },
                },
              ],
            }
          : {}),
      },
      include: {
        project: { select: { id: true, name: true, code: true } },
        ownerEmployee: {
          select: { id: true, name: true, email: true, team: true, role: true },
        },
        technologies: {
          include: {
            technology: { select: { id: true, name: true, version: true } },
          },
        },
      },
      orderBy: [{ reusabilityStatus: 'asc' }, { name: 'asc' }],
    });
  }
}
