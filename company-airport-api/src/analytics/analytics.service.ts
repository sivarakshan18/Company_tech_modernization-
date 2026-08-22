import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async overview() {
    const definitions = await this.prisma.metricDefinition.findMany({
      where: { isActive: true },
      orderBy: { displayName: 'asc' },
    });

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

    return { metrics };
  }
}
