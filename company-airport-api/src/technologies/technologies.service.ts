import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TechnologiesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.technology.findMany({
      where: { deletedAt: null },
      include: {
        recommendationsAsCurrent: {
          where: { status: 'Pending' },
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { name: 'asc' },
    });
  }
}
